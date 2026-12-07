import {getProfitability,monthRange,validateCostRecord} from './growthProfitability.ts';
import {DIGITAL_PRODUCTS} from '../src/data/digitalProducts.ts';
import {REVENUE_PRODUCT} from './revenueAutopilot.ts';
import {revenueCampaignLink,revenueCampaign} from '../src/data/revenueTurnaround.js';
import {claimRun,releaseRun} from './operationalGuards.ts';

const cents=(v:number)=>Math.round(v*100);
const dollars=(v:number)=>v/100;
const money=(v:any):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1e7&&Math.abs(v*100-Math.round(v*100))<0.00001;
const productIds=[REVENUE_PRODUCT.id,...DIGITAL_PRODUCTS.map(p=>p.id)];
const str=(v:any,n:number)=>typeof v==='string'?v.trim().slice(0,n):'';
export type AllocationRow={kind:'product'|'campaign';productId:string;source:string;campaign:string;costUsd:number};
const rowKey=(r:AllocationRow)=>r.kind==='product'?'product:'+r.productId:'campaign:'+JSON.stringify([r.source,r.campaign]);
export function validateAllocations(input:any){
 const period=str(input?.period,20);monthRange(period);
 if(!Number.isSafeInteger(input?.expectedRevision)||input.expectedRevision<0||!Number.isSafeInteger(input?.costRevision)||input.costRevision<0)throw Error('Reload current ledger and allocation revisions.');
 if(!Array.isArray(input.rows)||input.rows.length>100)throw Error('Enter at most 100 allocation rows.');
 const keys=new Set<string>();
 const rows:AllocationRow[]=input.rows.map((r:any)=>{
  if(!['product','campaign'].includes(r?.kind)||!money(r?.costUsd))throw Error('Enter a valid nonnegative USD cost, to two decimal places.');
  const row:AllocationRow={kind:r.kind,productId:str(r.productId,100),source:str(r.source,100),campaign:str(r.campaign,100),costUsd:r.costUsd};
  if(row.kind==='product'){if(!productIds.includes(row.productId))throw Error('Unknown product.');row.source='';row.campaign='';}
  else{if(!row.source)throw Error('Campaign source is required. Use exact recorded source and campaign.');row.productId='';}
  const key=rowKey(row);if(keys.has(key))throw Error('Duplicate allocation row.');keys.add(key);return row;
 });
 const evidence=str(input.evidence,1000);if(evidence.length<10||input.confirmed!==true)throw Error('Confirm actual allocation evidence; do not estimate or double count costs.');
 return {period,expectedRevision:input.expectedRevision,costRevision:input.costRevision,rows,evidence,confirmed:true};
}
const sums=(rows:AllocationRow[])=>({product:rows.filter(r=>r.kind==='product').reduce((n,r)=>n+cents(r.costUsd),0),campaign:rows.filter(r=>r.kind==='campaign').reduce((n,r)=>n+cents(r.costUsd),0)});
export function assertAllocationBudget(rows:AllocationRow[],costs:any){
 const totals=sums(rows);const budget=Object.values(costs).reduce<number>((n,v)=>n+cents(Number(v)),0);
 if(totals.product>budget||totals.campaign>cents(costs.advertising))throw Error('Product costs exceed total monthly costs or campaign ad spend exceeds monthly advertising. Views are separate and must not be added together.');
}
export async function saveAllocations(db:any,input:any,actor:string){
 const value=validateAllocations(input),ref=db.collection('revenue_cost_allocations').doc(value.period),costRef=db.collection('commercial_cost_periods').doc(value.period);
 return db.runTransaction(async(tx:any)=>{
  const [oldSnap,costSnap]=await Promise.all([tx.get(ref),tx.get(costRef)]);const old=oldSnap.data(),raw=costSnap.data();
  if(!raw)throw Error('Save monthly costs first.');const record=validateCostRecord(raw);
  const revision=old?.revision??0,costRevision=raw.revision??0;
  if(revision!==value.expectedRevision||costRevision!==value.costRevision)throw Error('Ledger or allocation changed. Reload before saving.');
  if(record.period!==value.period)throw Error('Ledger period mismatch.');
  assertAllocationBudget(value.rows,record.costs);
  const {expectedRevision,...data}=value;
  const next={...data,revision:revision+1,updatedBy:actor,updatedAt:new Date().toISOString()};
  if(old)tx.set(db.collection('revenue_cost_allocation_revisions').doc(value.period+'-'+revision),old);
  tx.set(ref,next);return {period:value.period,revision:next.revision};
 });
}
export function buildAllocatedPerformance(profit:any,record:any){
 if(!profit)return {available:false,products:[],campaigns:[],note:'Monthly report unavailable.'};
 const current=!!record&&record.costRevision===(profit.costRecord?.revision??0)&&!!profit.costRecord&&record.period===profit.period&&record.confirmed===true;
 let valid=current;try{if(valid)assertAllocationBudget(record.rows,profit.costRecord.costs);}catch{valid=false;}
 const rows:AllocationRow[]=valid?record.rows:[];
 const sourceOk=!profit.capped&&profit.productSubtotalUsd!==null&&profit.excludedInvalidPaidOrders===0;
 const productMap=new Map<string,any>((profit.products||[]).map((r:any)=>[r.id,r]));
 const campaignMap=new Map<string,any>((profit.campaigns||[]).map((r:any)=>[JSON.stringify([r.source,r.campaign]),r]));
 for(const row of rows)if(row.kind==='campaign'){const key=JSON.stringify([row.source,row.campaign]);if(!campaignMap.has(key))campaignMap.set(key,{source:row.source,campaign:row.campaign,orders:0,grossUsd:0,subtotalUsd:0});}
 const build=(kind:'product'|'campaign',r:any,key:string)=>{
  const cost=rows.find(row=>rowKey(row)===kind+':'+key)?.costUsd??null;
  const revenue=sourceOk&&typeof r.subtotalUsd==='number'?r.subtotalUsd:null;
  const delta=cost!==null&&revenue!==null?dollars(cents(revenue)-cents(cost)):null;
  return {...r,revenueUsd:revenue,allocatedCostUsd:cost,allocatedContributionUsd:kind==='product'?delta:null,roiPct:kind==='product'&&delta!==null&&cost!==null&&cost>0?Math.round(delta/cost*10000)/100:null,roas:kind==='campaign'&&revenue!==null&&cost!==null&&cost>0?Math.round(revenue/cost*100)/100:null};
 };
 const products=productIds.map(id=>build('product',productMap.get(id)||{id,orders:0,grossUsd:0,subtotalUsd:0},id));
 const campaigns=[...campaignMap.entries()].map(([k,r])=>build('campaign',r,k));
 const totals=sums(rows);
 return {available:true,allocationCurrent:valid,record:record||null,products,campaigns,productAllocatedUsd:valid?dollars(totals.product):null,campaignAdvertisingAllocatedUsd:valid?dollars(totals.campaign):null,
  provisional:!profit.closed||profit.reviewedContributionUsd===null,
  note:'Product ROI = (tax-exclusive recorded sales minus explicitly allocated costs) / allocated costs. Campaign ROAS = tax-exclusive recorded sales / allocated ad spend; not profit or causal lift. Views overlap and must never be added. No allocation or incomplete coverage means unavailable, not zero.'};
}
export function makeDailySnapshot(profit:any,goal:any,now=new Date()){
 const day=now.toISOString().slice(0,10),period=day.slice(0,7);
 if(!profit||profit.period!==period)throw Error('Current reporting month unavailable.');
 const provisional=!profit.capped&&typeof profit.productSubtotalUsd==='number'&&typeof profit.approvedAffiliateUsd==='number'&&typeof profit.costsUsd==='number'&&profit.excludedUnverifiedOrForeignCommissions===0&&profit.excludedInvalidPaidOrders===0?dollars(cents(profit.productSubtotalUsd)+cents(profit.approvedAffiliateUsd)-cents(profit.costsUsd)):null;
 return {day,period,generatedAt:now.toISOString(),grossProductUsd:profit.grossProductUsd,productSubtotalUsd:profit.productSubtotalUsd,approvedAffiliateUsd:profit.approvedAffiliateUsd,paidAffiliateUsd:profit.paidAffiliateUsd,costsUsd:profit.costsUsd,orders:profit.orders,capped:profit.capped,provisionalContributionUsd:provisional,targetUsd:money(goal?.targetUsd)?goal.targetUsd:null,costRevision:profit.costRecord?.revision??null,note:'Month-to-date snapshot. Draft cost totals may be incomplete or cover the full month. Not audited profit or cash flow.'};
}
export async function captureDailyProfit(db:any,now=new Date()){
 const day=now.toISOString().slice(0,10),period=day.slice(0,7),ref=db.collection('revenue_daily_snapshots').doc(day);
 const claim=await claimRun(db,'revenue-daily-snapshot',90000,now.getTime());if(!claim)return {state:'running',day};
 try{
  if((await ref.get()).exists)return {state:'already_recorded',day};
  const [profit,goal]=await Promise.all([getProfitability(db,period),db.collection('revenue_v3_goals').doc(period).get()]);
  const snapshot=makeDailySnapshot(profit,goal.data(),now);
  await db.runTransaction(async(tx:any)=>{if(!(await tx.get(ref)).exists)tx.create(ref,snapshot);});
  return {state:'recorded',day};
 }finally{await releaseRun(db,claim).catch(()=>{});}
}
export async function getRevenueOperations(db:any,period:string){
 const {end}=monthRange(period);const next=new Date(end).toISOString().slice(0,10);
 const [profit,allocation,history]=await Promise.all([getProfitability(db,period),db.collection('revenue_cost_allocations').doc(period).get(),db.collection('revenue_daily_snapshots').where('day','>=',period+'-01').where('day','<',next).orderBy('day','desc').limit(31).get()]);
 return {period,performance:buildAllocatedPerformance(profit,allocation.data()),history:history.docs.map((d:any)=>d.data()),costRevision:profit.costRecord?.revision??0,hasCosts:!!profit.costRecord,productBudgetUsd:profit.costsUsd,advertisingBudgetUsd:profit.costRecord?.costs.advertising??null};
}

const drafts=[
 {id:'pod-margin',funnel:'pod',path:'/pod-profit-calculator',headline:'Is your POD order actually profitable?',copy:'Check supplier cost, shipping, fees and your target margin before choosing a selling price. Use this free calculator to compare scenarios.'},
 {id:'book-budget',funnel:'creator',path:'/kdp-royalty-calculator',headline:'How many copies must your book sell to break even?',copy:'Model printing costs and royalties before spending on your next release. Start with the free royalty calculator.'},
 {id:'digital-pricing',funnel:'creator',path:'/digital-product-pricing-calculator',headline:'Price your digital product with real numbers',copy:'Compare fees, production costs and contribution before launching your download. Try the free pricing calculator.'},
 {id:'listing-audit',funnel:'service',path:'/decisions/etsy-listing-conversion-audit',headline:'Traffic but no Etsy sales?',copy:'Review listing clarity, buyer intent and the purchase decision before buying ads. Start with this free listing audit guide.'},
] as const;
const channels=['pinterest','linkedin','x','youtube'] as const;
export const revenueCampaignDrafts=drafts.flatMap(d=>channels.map(channel=>({...d,channel,id:d.id+'-'+channel,campaign:'v3_'+d.id.replaceAll('-','_'),url:revenueCampaignLink(d.path,d.funnel,channel,'v3_'+d.id.replaceAll('-','_'),channel+'_01'),recordedCampaign:revenueCampaign(d.funnel,'v3_'+d.id.replaceAll('-','_'))})));
export async function getRevenueCampaigns(db:any){
 const snap=await db.collection('revenue_campaign_execution').limit(100).get();const states=new Map<string,any>(snap.docs.map((d:any)=>[d.id,d.data()]));
 return revenueCampaignDrafts.map(d=>({...d,status:states.get(d.id)?.status||'draft',evidence:states.get(d.id)?.evidence||'',updatedAt:states.get(d.id)?.updatedAt||null}));
}
export async function saveRevenueCampaign(db:any,input:any,actor:string){
 const draft=revenueCampaignDrafts.find(d=>d.id===input?.id);if(!draft)throw Error('Unknown campaign.');
 if(!['approved','published_recorded','draft'].includes(input.status)||input.confirmed!==true)throw Error('Confirm campaign review or actual publication.');
 let evidence='';if(input.status==='published_recorded'){
  const url=new URL(str(input.evidence,500));const host=url.hostname.toLowerCase();
  const hosts:Record<string,string[]>={pinterest:['pinterest.com','pin.it'],linkedin:['linkedin.com'],x:['x.com','twitter.com'],youtube:['youtube.com','youtu.be']};
  if(url.protocol!=='https:'||url.username||url.password||url.port||!hosts[draft.channel].some(h=>host===h||host.endsWith('.'+h))||url.pathname==='/'||!url.pathname)throw Error('Enter the real post URL on the selected channel.');
  evidence=url.origin+url.pathname; // do not persist query credentials
 }
 const ref=db.collection('revenue_campaign_execution').doc(draft.id);
 return db.runTransaction(async(tx:any)=>{
  const old=(await tx.get(ref)).data();
  if(input.status==='published_recorded'&&old?.status!=='approved'&&old?.status!=='published_recorded')throw Error('Approve this campaign before recording publication.');
  if(old?.status==='published_recorded'&&input.status!=='published_recorded')throw Error('Published records cannot be reset; use a new campaign for a new post.');
  tx.set(ref,{id:draft.id,status:input.status,evidence,updatedBy:actor,updatedAt:new Date().toISOString()});return {id:draft.id,status:input.status};
 });
}
