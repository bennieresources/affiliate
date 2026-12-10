import {createHash} from 'node:crypto';
import {campaignPrograms} from './affiliateCampaignBlueprints.ts';
import {getCommercialOpportunityOverview,registerAffiliateCampaign,importCommercialEvidence,queueCommercialOpportunity} from './commercialOpportunityEngine.ts';
import {readAIBudget,readAIUsageReport} from './affiliateAIBudget.ts';
import {readResearchBudget} from './seoResearchBudget.ts';
import {getAffiliateGrowthOperations} from './affiliateGrowthOperations.ts';
import {reserveExtensionAction,EXTENSION_LIMITS} from './resourceExtensionAuth.ts';
type Session={uid:string;email:string;deviceId:string};
const digest=(v:string)=>createHash('sha256').update(v).digest('hex');
const trim=(v:unknown,n:number)=>typeof v==='string'?v.trim().replace(/\s+/g,' ').slice(0,n):'';
const allowedKinds=['offer','competitor','source','digital-product','book'] as const;
const metricLabels=['price','currency','gravity','averagePayout','epc','conversionRate','refundRate','rebill','rating','reviewCount','launchDate','commissionTerms','seller','format','availability'] as const;
const privatePath=/(?:^|\/)(?:account|accounts|login|logout|signin|sign-in|settings|profile|checkout|cart|orders|payments|billing|messages|inbox|admin|oauth|auth|password|reset|token|api)(?:\/|$)/i;
export function cleanCaptureUrl(raw:unknown){
 if(typeof raw!=='string'||raw.length>3000)throw Error('A public HTTPS page is required.');
 const u=new URL(raw);
 if(u.protocol!=='https:'||u.username||u.password||u.port||!u.hostname.includes('.')||/^(?:\d|\[)|(?:\.local|\.internal|\.localhost)$/i.test(u.hostname)||privatePath.test(decodeURIComponent(u.pathname)))throw Error('Private or unsupported page.');
 u.search='';u.hash='';return u.toString();
}
const hostMatches=(h:string,d:string)=>h===d||h.endsWith('.'+d);
export function classifyCapture(url:string){
 const h=new URL(url).hostname;
 for(const [d,name] of [['clickbank.com','clickbank'],['warriorplus.com','warriorplus'],['jvzoo.com','jvzoo'],['digistore24.com','digistore24'],['partnerstack.com','partnerstack'],['impact.com','impact'],['awin.com','awin'],['cj.com','cj'],['etsy.com','etsy'],['producthunt.com','producthunt'],['appsumo.com','appsumo']])if(hostMatches(h,d))return name;
 if(/(^|\.)amazon\.(?:com|co\.uk|de|ca|com\.au|sg|in|co\.jp)$/.test(h))return 'amazon';
 return 'website';
}
export function validateExtensionCapture(input:any,now=new Date()){
 if(!input||Buffer.byteLength(JSON.stringify(input),'utf8')>EXTENSION_LIMITS.maxCaptureBytes)throw Error('Capture exceeds size limit.');
 const url=cleanCaptureUrl(input.url),title=trim(input.title,180),kind=input.kind;
 if(title.length<3||!allowedKinds.includes(kind))throw Error('Choose a capture type and title.');
 const program=trim(input.program,40);
 if(program&&!Object.hasOwn(campaignPrograms,program))throw Error('Select a supported merchant or leave unassigned.');
 const metrics:Record<string,string>={};
 for(const key of metricLabels){const value=trim(input.metrics?.[key],300);if(value)metrics[key]=value;}
 const headings=Array.isArray(input.headings)?input.headings.slice(0,12).map((x:any)=>trim(x,160)).filter(Boolean):[];
 const links=Array.isArray(input.links)?[...new Set<string>(input.links.slice(0,12).flatMap((x:any)=>{try{return [cleanCaptureUrl(x)];}catch{return [];}}))]:[];
 const ctas=Array.isArray(input.ctas)?input.ctas.slice(0,12).flatMap((v:any)=>{try{const url=cleanCaptureUrl(v.url),label=trim(v.label,120),placement=trim(v.placement,50);return label?[{url,label,placement}]:[];}catch{return [];}}):[];
 const market=trim(input.market,2).toUpperCase();if(market&&!['US','GB','CA','AU','MY','SG','WW'].includes(market))throw Error('Unsupported market.');
 return {url,title,kind,program,platform:classifyCapture(url),description:trim(input.description,500),headings,links,ctas,metrics,market,query:trim(input.query,150),notes:trim(input.notes,1500),observedAt:now.toISOString(),verification:'owner_observation_unverified' as const};
}
export async function saveExtensionCapture(db:any,session:Session,input:any){
 if(input?.confirmed!==true)throw Error('Review and confirm capture first.');
 const record=validateExtensionCapture(input);await reserveExtensionAction(db,session,'capture');
 const id=digest(session.uid+'|'+record.kind+'|'+record.url).slice(0,40),ref=db.collection('resource_extension_captures').doc(id);
 // Keep distinct observations and preserve manual review metadata. Re-capture does not overwrite a reviewed record.
 const result=await db.runTransaction(async(tx:any)=>{
  const old=(await tx.get(ref)).data();
  if(old?.ownerUid!==undefined&&old.ownerUid!==session.uid)throw Error('Capture owner mismatch.');
  if(old?.reviewedAt)return {duplicate:true,reviewed:true};
  tx.set(ref,{...record,id,ownerUid:session.uid,createdAt:old?.createdAt||record.observedAt,reviewStatus:'unreviewed'},{merge:true});
  return {duplicate:!!old,reviewed:false};
 });
 return {id,...result,paidRequests:0};
}
export async function listExtensionCaptures(db:any,uid:string){
 const snap=await db.collection('resource_extension_captures').where('ownerUid','==',uid).limit(200).get();
 return {rows:snap.docs.map((d:any)=>{const {ownerUid,...rest}=d.data();return {...rest,id:d.id};}).sort((a:any,b:any)=>String(b.observedAt).localeCompare(String(a.observedAt))),capped:snap.size>=200};
}
async function ownCapture(db:any,uid:string,id:unknown){
 if(typeof id!=='string'||! /^[a-f0-9]{40}$/.test(id))throw Error('Invalid capture id.');
 const ref=db.collection('resource_extension_captures').doc(id),row=(await ref.get()).data();
 if(!row||row.ownerUid!==uid)throw Error('Capture not found.');
 return {ref,row};
}
export async function assessExtensionCapture(db:any,session:Session,id:unknown){
 const {row}=await ownCapture(db,session.uid,id),overview=await getCommercialOpportunityOverview(db);
 const q=String(row.query||'').trim().toLowerCase();
 const matches=overview.rows.filter(r=>(!row.program||r.program===row.program)&&q&&r.query.toLowerCase()===q);
 const programRows=overview.rows.filter(r=>row.program&&r.program===row.program);
 const publicOffer=overview.offers.find(o=>o.slug===row.program||(row.program==='systeme-io'&&o.slug==='systeme'));
 return {captureId:id,score:matches.length?matches[0].score:null,components:matches.length?matches[0].components:null,status:matches.length?matches[0].status:'research_required',reasons:matches.length?matches[0].reasons:['No exact matching researched query. Capture is not verified keyword or revenue evidence.'],merchant:publicOffer?{approvalStatus:publicOffer.approvalStatus,configured:publicOffer.configured}:null,existing:programRows.filter(r=>r.status==='review_existing').map(r=>({title:r.title,query:r.query,slug:r.slug})).slice(0,15),candidates:programRows.map(r=>({id:r.id,title:r.title,query:r.query,status:r.status})).slice(0,25),limits:overview.limits,note:'Existing commercial model score only; captured marketplace numbers are observations, not independently verified demand or sales.'};
}
export async function registerCapturedCampaign(db:any,session:Session,id:unknown){
 const {row}=await ownCapture(db,session.uid,id);
 if(row.kind!=='offer'||!row.program||!Object.hasOwn(campaignPrograms,row.program))throw Error('Select a supported merchant offer.');
 await reserveExtensionAction(db,session,'action');
 const result=await registerAffiliateCampaign(db,row.program,session.email);
 return {...result,captureId:id};
}
/** Only an already evidence-ready, matching merchant candidate may enter editorial planning.
 * No paid provider request, approval, or publication is triggered here. */
export async function queueCapturedCandidate(db:any,session:Session,id:unknown,candidateId:unknown){
 const {row}=await ownCapture(db,session.uid,id);
 if(row.kind!=='offer'||!row.program||typeof candidateId!=='string')throw Error('Select a supported merchant candidate.');
 const overview=await getCommercialOpportunityOverview(db);
 if(overview.limits.coverageCapped||overview.limits.candidatesCapped||overview.limits.evidenceCapped)throw Error('Incomplete inventory; use admin review.');
 const candidate=overview.rows.find(r=>r.id===candidateId&&r.program===row.program&&r.status==='ready_for_brief');
 if(!candidate)throw Error('Candidate is not evidence-ready for this merchant.');
 await reserveExtensionAction(db,session,'action');
 const result=await queueCommercialOpportunity(db,candidate.id,session.email);
 return {result,paidRequests:0};
}
export async function reviewExtensionCapture(db:any,owner:{uid:string;email:string},id:unknown,input:any){
 const {ref,row}=await ownCapture(db,owner.uid,id);
 if(input?.reviewed!==true)throw Error('Confirm your review.');
 const notes=trim(input.notes,1500);
 if(input.importCompetitor===true){
  if(row.kind!=='competitor'||!row.query||!row.market||notes.length<10)throw Error('Competitor import requires a focused query, market and original gap notes.');
  // No volume, KD, CPC or seller statistics are inferred from browser captures.
  await importCommercialEvidence(db,{rows:[{query:row.query,market:row.market,source:'Owner browser observation '+digest(row.url).slice(0,12),sourceUrl:row.url,observedAt:row.observedAt.slice(0,10),volume:null,difficulty:null,cpcUsd:null,competitors:[{url:row.url,gap:notes}],notes:'Manually reviewed observation; not independently verified keyword volume.'}]},owner.email);
 }
 await ref.set({reviewStatus:'reviewed',reviewedAt:new Date().toISOString(),reviewedBy:owner.email,reviewNotes:notes},{merge:true});
 return {reviewed:true};
}
export async function extensionBriefTargets(db:any,owner:{uid:string},id:unknown){
 const {row}=await ownCapture(db,owner.uid,id);
 if(!row.query)return {rows:[]};
 const snap=await db.collection('affiliate_os_content_queue').where('brief.query','==',row.query).limit(30).get();
 return {rows:snap.docs.flatMap((d:any)=>{const v=d.data();return ['planned','candidate','draft_generated'].includes(v.status)&&(!row.program||v.brief?.primaryProgram===row.program)?[{id:d.id,title:String(v.brief?.suggestedTitle||v.brief?.query||d.id),status:v.status}]:[];}),capped:snap.size>=30};
}
export async function attachExtensionObservation(db:any,owner:{uid:string;email:string},input:any){
 if(input?.confirmed!==true||typeof input.briefId!=='string'||! /^[a-zA-Z0-9_-]{1,200}$/.test(input.briefId))throw Error('Confirm a valid editorial brief.');
 const {ref}=await ownCapture(db,owner.uid,input.id),brief=db.collection('affiliate_os_content_queue').doc(input.briefId),control=db.collection('affiliate_os').doc('control');
 return db.runTransaction(async(tx:any)=>{
  const [c,b,config]=await Promise.all([tx.get(ref),tx.get(brief),tx.get(control)]),row=c.data(),target=b.data(),sw=config.data()?.killSwitches;
  if(sw?.maintenanceMode||sw?.contentGeneration||sw?.automaticEdits)throw Error('Editorial changes paused.');
  if(!row||row.ownerUid!==owner.uid||row.reviewStatus!=='reviewed'||!row.query||!target||target.brief?.query!==row.query||(row.program&&target.brief?.primaryProgram!==row.program)||!['planned','candidate','draft_generated'].includes(target.status)||Number(target.aiLeaseUntil||0)>Date.now())throw Error('Reviewed observation and matching open brief required.');
  const old=Array.isArray(target.researchPack?.browserObservations)?target.researchPack.browserObservations:[];
  if(old.some((o:any)=>o.id===row.id))return {attached:false,duplicate:true};
  if(old.length>=8)throw Error('Brief browser-observation limit reached.');
  const observation={id:row.id,url:row.url,title:row.title,kind:row.kind,observedAt:row.observedAt,metrics:row.metrics,notes:String(row.reviewNotes||row.notes||'').slice(0,800),verification:'owner-reviewed observation, not independently verified'};
  tx.set(brief,{researchPack:{browserObservations:[...old,observation]},updatedAt:new Date().toISOString(),approvalRequired:true},{merge:true});
  return {attached:true};
 });
}
export async function extensionMonitor(db:any,session:Session){
 const [captures,overview,ai,usage,seo,growth]=await Promise.all([listExtensionCaptures(db,session.uid),getCommercialOpportunityOverview(db),readAIBudget(db),readAIUsageReport(db),readResearchBudget(db),getAffiliateGrowthOperations(db)]);
 // Read-only aggregate evidence; never send raw affiliate destinations, customer or commission identifiers.
 return {captures:captures.rows.length,capturesCapped:captures.capped,summary:overview.summary,candidates:overview.rows.slice(0,30).map(r=>({program:r.program,title:r.title,status:r.status,score:r.score})),ai,usage,seo,scale:growth.scale,attributionCapped:growth.attribution.capped,scope:'Recorded data only; paid research, drafting and publishing stay in the admin workflow.'};
}
