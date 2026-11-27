import {validateCandidate,validateKeyword,validateOffer,key,safeHttps} from './commercialOpportunityModel.ts';
import crypto from 'node:crypto';
const hash=(s:string)=>crypto.createHash('sha256').update(s).digest('hex').slice(0,40);
const clean=(v:unknown,n:number)=>typeof v==='string'?v.trim().slice(0,n):'';
export function reviewSerpRecord(run:any,input:any,now=new Date()){
 if(input?.reviewed!==true||run?.status!=='complete'||!Array.isArray(run.results))throw Error('Review the original result before importing.');
 const url=safeHttps(input.url),match=run.results.find((r:any)=>r.url===url);
 const checked=Date.parse(run.checkedAt);if(!Number.isFinite(checked)||checked>now.getTime()||now.getTime()-checked>90*86400000)throw Error('Search run is stale or invalid. Refresh research before reviewing.');
 if(!match)throw Error('Result is not in the stored search run.');
 const note=clean(input.notes,1000);
 if(note.length<20)throw Error('Provide at least 20 characters of original review notes.');
 const observedAt=now.toISOString().slice(0,10);
 if(run.mode==='competitor'){
  return {kind:'evidence' as const,record:validateKeyword({query:run.query,market:run.market,source:'Owner-reviewed SERP competitor',sourceUrl:url,observedAt,volume:null,difficulty:null,cpcUsd:null,competitors:[{url,gap:note}],notes:'Original search observation '+run.checkedAt+'; reviewed by owner on '+observedAt+'.'},now)};
 }
 if(run.mode==='affiliate'){
  // A ranking URL might be an aggregator; require a separate verified official URL.
  if(input.officialPageConfirmed!==true)throw Error('Confirm the official merchant programme page.');
  const officialUrl=safeHttps(input.officialUrl);
  return {kind:'offer' as const,record:validateOffer({slug:input.slug,name:input.name,category:input.category,url:officialUrl,observedAt,notes:note+' Discovery source: '+url+' ('+run.checkedAt+'). Not merchant approval.'},now)};
 }
 throw Error('Unsupported research mode.');
}
export async function reviewSerpSignal(db:any,input:any,actor:string){
 const runId=clean(input?.runId,10);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(runId))throw Error('Choose a stored research run.');
 const sourceRef=db.collection('commercial_serp_research').doc(runId);
 const reviewId=hash(runId+'|'+String(input.url||''));
 const reviewRef=db.collection('commercial_research_reviews').doc(reviewId);
 return db.runTransaction(async(tx:any)=>{
  const [source,prior]=await Promise.all([tx.get(sourceRef),tx.get(reviewRef)]);
  if(prior.exists)return {saved:false,duplicate:true,id:reviewId};
  const run=source.data(),review=reviewSerpRecord(run,input);
  const {kind,record}=review;
  const dest=kind==='evidence'?db.collection('commercial_keyword_evidence').doc(hash(key(record.query)+'|'+record.market+'|'+key(record.source)+'|'+record.observedAt+'|'+record.sourceUrl)):db.collection('commercial_offer_discovery').doc(record.slug);
  const existing=await tx.get(dest);
  if(kind==='offer'&&existing.exists)throw Error('Offer slug already exists. Review or update the existing discovery record.');
  tx.set(dest,{...record,updatedAt:new Date().toISOString(),updatedBy:actor});
  tx.create(reviewRef,{id:reviewId,kind,runId,url:input.url,reviewedAt:new Date().toISOString(),reviewedBy:actor,destination:dest.id});
  return {saved:true,kind,id:reviewId};
 });
}
export function releaseCandidate(signal:any,input:any){
 if(!signal?.id||input?.reviewed!==true)throw Error('Review the official release before registering.');
 const candidate=validateCandidate(input);
 if(clean(input.notes,1500).length<20)throw Error('Provide original review notes describing the audience and relevance.');
 return {...candidate,releaseSource:{id:signal.id,url:safeHttps(signal.url),repo:signal.repo,tag:signal.tag,publishedAt:signal.publishedAt},researchNotes:clean(input.notes,1500)};
}
export async function registerReleaseCandidate(db:any,input:any,actor:string){
 const id=clean(input?.signalId,32);
 if(!/^[a-f0-9]{32}$/.test(id))throw Error('Choose a valid release signal.');
 const ref=db.collection('commercial_launch_signals').doc(id);
 return db.runTransaction(async(tx:any)=>{
  const snap=await tx.get(ref),signal=snap.data();
  if(!signal)throw Error('Release signal not found.');
  if(signal.candidateId)return {id:signal.candidateId,duplicate:true};
  const candidate=releaseCandidate(signal,input);
  const dest=db.collection('commercial_candidates').doc(candidate.id);
  const old=await tx.get(dest);
  if(old.exists)throw Error('Candidate slug already registered.');
  tx.create(dest,{...candidate,updatedBy:actor,updatedAt:new Date().toISOString()});
  tx.set(ref,{candidateId:candidate.id,status:'candidate_registered',reviewedAt:new Date().toISOString(),reviewedBy:actor},{merge:true});
  return {id:candidate.id,duplicate:false};
 });
}
