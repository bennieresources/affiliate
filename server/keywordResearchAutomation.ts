import { getCommercialOpportunityOverview,importCommercialEvidence } from './commercialOpportunityEngine.ts';
import {key,validateKeyword} from './commercialOpportunityModel.ts';

const endpoint='https://api.dataforseo.com/v3/dataforseo_labs/google/keyword_overview/live';
const sourceUrl='https://docs.dataforseo.com/v3/dataforseo_labs/google/keyword_overview/live/';
const marketCodes={US:2840,GB:2826,CA:2124,AU:2036,MY:2458,SG:2702} as const;
type Market=keyof typeof marketCodes;
const configured=()=>!!(process.env.DATAFORSEO_LOGIN&&process.env.DATAFORSEO_PASSWORD);
const num=(v:unknown,max:number,integer=false)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=max&&(!integer||Number.isInteger(v))?v:null;
export function parseKeywordOverview(payload:any,queries:string[],market:Market,now=new Date()){
 const task=payload?.tasks?.[0];
 if(payload?.status_code!==20000||task?.status_code!==20000||!Array.isArray(task.result))throw Error('Keyword provider returned an unsuccessful task.');
 const requested=new Set(queries.map(key)),seen=new Set<string>();
 const rows=[];
 for(const result of task.result){
  if(result.location_code!==marketCodes[market]||result.language_code!=='en')continue;
  for(const i of Array.isArray(result.items)?result.items:[]){
   const q=String(i.keyword||'');if(!requested.has(key(q))||seen.has(key(q)))continue;seen.add(key(q));
   const info=i.keyword_info||{},props=i.keyword_properties||{};
   const updated=Date.parse(String(info.last_updated_time||''));
   // A recent retrieval does not make old or undated provider data fresh.
   const observedAt=Number.isFinite(updated)&&updated<=now.getTime()?new Date(updated).toISOString().slice(0,10):null;
   if(!observedAt)continue;
   rows.push(validateKeyword({query:q,market,source:'DataForSEO Labs keyword overview',sourceUrl,observedAt,volume:num(info.search_volume,1e9,true),difficulty:num(props.keyword_difficulty,100),cpcUsd:num(info.cpc,1e5),competitors:[],notes:'Provider estimate, retrieved '+now.toISOString()+'. No competitor gap is inferred.'},now));
  }
 }
 return {rows,requested:requested.size,returned:rows.length,costUsd:num(payload.cost,1e6)};
}
export async function getKeywordResearchStatus(db:any){
 const [settings,latest]=await Promise.all([db.collection('commercial_growth').doc('keyword-settings').get(),db.collection('commercial_growth').doc('keyword-last-run').get()]);
 return {configured:configured(),enabled:settings.data()?.enabled===true,market:settings.data()?.market||'US',lastRun:latest.data()||null,limit:20,cadence:'weekly',note:'Paid provider calls require credentials and explicit owner opt-in. One request per seven UTC days, at most 20 keywords. Missing data stays unknown.'};
}
export async function setKeywordResearchSettings(db:any,input:any,actor:string){
 if(typeof input?.enabled!=='boolean'||!Object.prototype.hasOwnProperty.call(marketCodes,input.market))throw Error('Choose a supported market and enabled status.');
 if(input.enabled&&(!configured()||input.acceptProviderCharges!==true))throw Error('Configure server-side DataForSEO credentials and explicitly accept provider charges.');
 await db.collection('commercial_growth').doc('keyword-settings').set({enabled:input.enabled,market:input.market,updatedBy:actor,updatedAt:new Date().toISOString()});return {enabled:input.enabled};
}
export async function runKeywordResearch(db:any,actor:string,fetcher:typeof fetch=fetch,now=new Date()){
 const settings=(await db.collection('commercial_growth').doc('keyword-settings').get()).data();
 if(!configured()||settings?.enabled!==true)return {skipped:true,reason:'Keyword provider not configured or paid research disabled.'};
 const market=settings.market as Market;if(!Object.prototype.hasOwnProperty.call(marketCodes,market))throw Error('Invalid keyword market.');
 const overview=await getCommercialOpportunityOverview(db);
 const queries=[...new Set<string>(overview.rows.filter(r=>r.status!=='blocked'&&!r.evidence.some(e=>e.market===market&&e.source==='DataForSEO Labs keyword overview'&&now.getTime()-Date.parse(e.observedAt)<=30*86400000)).map(r=>key(r.query)))].filter(q=>q.length<=80&&q.split(' ').length<=10).slice(0,20);
 if(!queries.length)return {skipped:true,reason:'No eligible keyword refresh.'};
 const lease=db.collection('commercial_growth').doc('keyword-last-run');
 const claimed=await db.runTransaction(async(tx:any)=>{const previous=(await tx.get(lease)).data();if(previous?.checkedAt&&now.getTime()-Date.parse(previous.checkedAt)<7*86400000)return false;tx.set(lease,{checkedAt:now.toISOString(),actor,market,status:'running',requested:queries.length});return true;});
 if(!claimed)return {skipped:true,reason:'Weekly provider request limit reached.'};
 try{
  const response=await fetcher(endpoint,{method:'POST',headers:{Authorization:'Basic '+Buffer.from(process.env.DATAFORSEO_LOGIN+':'+process.env.DATAFORSEO_PASSWORD).toString('base64'),'Content-Type':'application/json'},body:JSON.stringify([{keywords:queries,location_code:marketCodes[market],language_code:'en',include_serp_info:false}]),signal:AbortSignal.timeout(15000),redirect:'error'});
  if(!response.ok)throw Error('Keyword provider HTTP '+response.status);
  const parsed=parseKeywordOverview(await response.json(),queries,market,now);
  if(parsed.rows.length)await importCommercialEvidence(db,{rows:parsed.rows},actor);
  const result={status:'complete',checkedAt:now.toISOString(),actor,market,requested:parsed.requested,returned:parsed.returned,costUsd:parsed.costUsd};
  await lease.set(result);return result;
 }catch(e){const result={status:'failed',checkedAt:now.toISOString(),actor,market,error:'Provider request or evidence storage failed; no automatic retry to avoid duplicate charges.'};await lease.set(result);return result;}
}
