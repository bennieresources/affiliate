import {getDigitalProductBySlug} from '../src/data/digitalProducts.ts';
import crypto from 'node:crypto';
import {isLiveCheckoutOrder,validGrossCents} from './monetizationIntegrity.ts';
export const funnelTargets=[
 {page:'/kdp-royalty-calculator',product:'/products/kdp-publishing-planner',control:'Explore the $19 KDP publishing planner',alternative:'Plan your publishing costs with the $19 workbook'},
 {page:'/digital-product-pricing-calculator',product:'/products/digital-product-launch-planner',control:'Explore the $19 digital product launch planner',alternative:'Build your launch budget with the $19 workbook'},
 {page:'/launch-kits/print-on-demand',product:'/products/etsy-pod-pricing',control:'Preview the paid workbook',alternative:'See the seven-sheet pricing workbook'},
 {page:'/launch-kits/ecommerce',product:'/products/digital-product-launch-planner',control:'Preview the paid workbook',alternative:'See the detailed digital product budget'},
 {page:'/launch-kits/kdp',product:'/products/kdp-publishing-planner',control:'Preview the paid workbook',alternative:'See the six-sheet publishing planner'}
] as const;
const scope='calculator-product-cta';
export const idFor=(page:string)=>'owned-funnel-'+page.slice(1).replaceAll('/','-');
const hash=(text:string)=>crypto.createHash('sha256').update(text).digest('hex');
export function chooseVariant(visitor:string,id:string){return (Math.abs([...visitor+':'+id].reduce((n,c)=>((n<<5)-n+c.charCodeAt(0))|0,0))%2)===0?'control':'decision';}
const token=(v:any)=>typeof v==='string'&&/^[a-zA-Z0-9_-]{16,120}$/.test(v);
export async function startFunnelExperiment(db:any,input:any,actor:string,now=new Date()){
 const target=funnelTargets.find(t=>t.page===input?.page);
 if(!target||input?.reviewed!==true)throw Error('Select a supported calculator and confirm the experiment.');
 const control=(await db.collection('affiliate_os').doc('control').get()).data();
 if(control?.killSwitches?.maintenanceMode===true||control?.killSwitches?.automaticEdits===true)throw Error('Experiments paused by control plane.');
 const ref=db.collection('experiments').doc(idFor(target.page));
 return db.runTransaction(async(tx:any)=>{
  const previous=(await tx.get(ref)).data();if(previous?.status==='active'&&Date.parse(previous.endsAt)>now.getTime())throw Error('Experiment already running.');
  const runId=crypto.randomUUID(),endsAt=new Date(now.getTime()+28*86400000).toISOString();
  const data={key:ref.id,source:'owned_funnel',page:target.page,slot:scope,status:'active',runId,startedAt:now.toISOString(),endsAt,updatedAt:now.toISOString(),updatedBy:actor,hypothesis:'Decision-specific wording may improve qualified clicks to the same paid product. Review separately reported campaign-tagged paid orders.',minimumExposuresPerVariant:200,variants:[{id:'control',name:'Control',content:{buttonText:target.control}},{id:'decision',name:'Decision',content:{buttonText:target.alternative}}]};
  tx.set(ref,data);tx.create(db.collection('owned_funnel_runs').doc(runId),{...data,experimentId:ref.id});return {id:ref.id,runId,endsAt};
 });
}
export async function pauseFunnelExperiment(db:any,input:any,actor:string){
 const target=funnelTargets.find(t=>t.page===input?.page);if(!target)throw Error('Unsupported calculator.');
 const ref=db.collection('experiments').doc(idFor(target.page));
 return db.runTransaction(async(tx:any)=>{const row=(await tx.get(ref)).data();if(!row||row.status!=='active')throw Error('No active experiment.');
 const update={status:'paused',updatedBy:actor,updatedAt:new Date().toISOString()};tx.set(ref,update,{merge:true});tx.set(db.collection('owned_funnel_runs').doc(row.runId),update,{merge:true});return update;});
}
export async function getActiveFunnel(db:any,page:string,now=new Date()){
 const target=funnelTargets.find(t=>t.page===page);if(!target||!db)return {experiment:null};
 const control=(await db.collection('affiliate_os').doc('control').get()).data();
 if(control?.killSwitches?.maintenanceMode===true||control?.killSwitches?.automaticEdits===true)return {experiment:null};
 const id=idFor(page),row=(await db.collection('experiments').doc(id).get()).data();
 return {experiment:row?.source==='owned_funnel'&&row.status==='active'&&Date.parse(row.endsAt)>now.getTime()?{id,runId:row.runId,variants:row.variants}:null};
}
export async function recordFunnelEvent(db:any,input:any,now=new Date()){
 const target=funnelTargets.find(t=>t.page===input?.page);
 if(!db||!target||input.consent!==true||!token(input.visitorId)||!token(input.runId)||!['exposure','cta_click'].includes(input.event))throw Error('Invalid consented event.');
 const expId=idFor(target.page),variant=chooseVariant(input.visitorId,expId);
 if(input.variantId!==variant)throw Error('Invalid assignment.');
 const active=await getActiveFunnel(db,target.page,now);if(active.experiment?.runId!==input.runId)throw Error('Experiment is not active.');
 const run=db.collection('owned_funnel_runs').doc(input.runId);
 const participant=run.collection('participants').doc(hash(input.visitorId));
 return db.runTransaction(async(tx:any)=>{
  const [current,prior]=await Promise.all([tx.get(run),tx.get(participant)]);
  const r=current.data(),p=prior.data();if(r?.status!=='active'||Date.parse(r.endsAt)<=now.getTime())throw Error('Experiment ended.');
  if(input.event==='cta_click'&&!p)throw Error('Exposure required before click.');
  if(p&&p.variantId!==variant)throw Error('Assignment mismatch.');
  if(p&&(input.event==='exposure'||p.clicked===true))return {accepted:true,duplicate:true};
  tx.set(participant,{variantId:variant,exposedAt:p?.exposedAt||now.toISOString(),clicked:input.event==='cta_click',...(input.event==='cta_click'?{clickedAt:now.toISOString()}:{})});return {accepted:true,duplicate:false};
 });
}
export function summarizeFunnel(rows:any[],capped:boolean,ended:boolean,min=200){
 const variants=['control','decision'].map(id=>{const data=rows.filter(r=>r.variantId===id),n=data.length,k=data.filter(r=>r.clicked===true).length;const rate=n?k/n:0,z=1.96,den=1+z*z/Math.max(1,n),center=(rate+z*z/(2*Math.max(1,n)))/den,margin=z*Math.sqrt(rate*(1-rate)/Math.max(1,n)+z*z/(4*Math.max(1,n)**2))/den;
 return {id,exposures:n,clicks:k,rate:n?rate:null,interval:n?[Math.max(0,center-margin),Math.min(1,center+margin)]:null};});
 const [a,b]=variants;
 const eligible=!capped&&ended&&variants.every(v=>v.exposures>=min);
 const candidate=eligible&&a.interval&&b.interval?(b.interval[0]>a.interval[1]?'decision':a.interval[0]>b.interval[1]?'control':null):null;
 return {variants,capped,ended,eligible,reviewCandidate:candidate,note:'Unique consented browser exposures and first CTA clicks only. Conservative non-overlap of 95% Wilson intervals; purchase attribution is reported separately, not proof of revenue lift. No automatic winner promotion.'};
}
export async function getFunnelExperiments(db:any,now=new Date()){
 return {experiments:await Promise.all(funnelTargets.map(async t=>{
  const id=idFor(t.page),row=(await db.collection('experiments').doc(id).get()).data();
  if(!row?.runId)return {...t,id,status:'not_started',report:null};
  const [snap,orderSnap]=await Promise.all([db.collection('owned_funnel_runs').doc(row.runId).collection('participants').limit(5000).get(),db.collection('revenue_orders').where('campaign','in',['funnel_'+row.runId+'_control','funnel_'+row.runId+'_decision']).limit(500).get()]);
  const orders=orderSnap.docs.map((d:any)=>({...d.data(),id:d.id})).filter((o:any)=>isLiveCheckoutOrder(o)&&o.status==='paid'&&String(o.currency).toUpperCase()==='USD'&&validGrossCents(o.grossAmountCents)&&o.source===(t.page.startsWith('/launch-kits/')?'launch_kit':'calculator')&&o.sourcePage===t.product&&o.productId===getDigitalProductBySlug(t.product.split('/').pop()||'')?.id);
  const purchaseAttribution=['control','decision'].map(variantId=>{const matched=orders.filter((o:any)=>o.campaign==='funnel_'+row.runId+'_'+variantId);return {variantId,orders:matched.length,grossUsd:Math.round(matched.reduce((sum:number,o:any)=>sum+o.grossAmountCents,0))/100};});
  return {...t,id,runId:row.runId,status:row.status==='active'&&Date.parse(row.endsAt)<=now.getTime()?'window_ended':row.status,startedAt:row.startedAt,endsAt:row.endsAt,purchaseAttribution,purchaseSampleCapped:orderSnap.size>=500,report:summarizeFunnel(snap.docs.map((d:any)=>d.data()),snap.size>=5000,Date.parse(row.endsAt)<=now.getTime()&&row.status==='active',row.minimumExposuresPerVariant||200)};
 })),note:'28-day fixed window. Same product and price in both variants; owner must review evidence before any permanent copy change.'};
}
