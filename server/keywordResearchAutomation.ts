import {claimResearchRequest,recordResearchCost,readResearchBudget} from './seoResearchBudget.ts';
import { getCommercialOpportunityOverview,importCommercialEvidence } from './commercialOpportunityEngine.ts';
import {key,validateKeyword} from './commercialOpportunityModel.ts';

const endpoint='https://api.dataforseo.com/v3/dataforseo_labs/google/keyword_overview/live';
const sourceUrl='https://docs.dataforseo.com/v3/dataforseo_labs/google/keyword_overview/live/';
const marketCodes={US:2840,GB:2826,CA:2124,AU:2036,MY:2458,SG:2702} as const;
type Market=keyof typeof marketCodes;
async function externalPaused(db:any){const control=(await db.collection('affiliate_os').doc('control').get()).data();return control?.killSwitches?.externalRequests===true||control?.killSwitches?.maintenanceMode===true;}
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
 return {configured:configured(),enabled:settings.data()?.enabled===true&&settings.data()?.budgetAccepted===true,budget:await readResearchBudget(db),market:settings.data()?.market||'US',lastRun:latest.data()||null,limit:20,cadence:'weekly',note:'Paid provider calls require credentials and explicit owner opt-in. One request per seven UTC days, at most 20 keywords. Missing data stays unknown.'};
}
export async function setKeywordResearchSettings(db:any,input:any,actor:string){
 if(typeof input?.enabled!=='boolean'||!Object.prototype.hasOwnProperty.call(marketCodes,input.market))throw Error('Choose a supported market and enabled status.');
 if(input.enabled&&(!configured()||input.acceptProviderCharges!==true))throw Error('Configure server-side DataForSEO credentials and explicitly accept provider charges.');
 await db.collection('commercial_growth').doc('keyword-settings').set({enabled:input.enabled,budgetAccepted:input.enabled&&input.acceptProviderCharges===true,market:input.market,updatedBy:actor,updatedAt:new Date().toISOString()});return {enabled:input.enabled};
}
export async function runKeywordResearch(db:any,actor:string,fetcher:typeof fetch=fetch,now=new Date()){
 if(await externalPaused(db))return {skipped:true,reason:'External requests or maintenance kill switch enabled.'};
 const settings=(await db.collection('commercial_growth').doc('keyword-settings').get()).data();
 if(!configured()||(settings?.enabled!==true||settings?.budgetAccepted!==true))return {skipped:true,reason:'Keyword provider not configured or paid research disabled.'};
 const market=settings.market as Market;if(!Object.prototype.hasOwnProperty.call(marketCodes,market))throw Error('Invalid keyword market.');
 const overview=await getCommercialOpportunityOverview(db);
 const queries=[...new Set<string>(overview.rows.filter(r=>r.status==='research_required'&&!r.evidence.some(e=>e.market===market&&e.volume!==null&&now.getTime()-Date.parse(e.observedAt)>=0&&now.getTime()-Date.parse(e.observedAt)<=30*86400000)).sort((a,b)=>b.score-a.score).map(r=>key(r.query)))].filter(q=>q.length<=80&&q.split(' ').length<=10).slice(0,20);
 if(!queries.length)return {skipped:true,reason:'No eligible keyword refresh.'};
 const lease=db.collection('commercial_growth').doc('keyword-last-run');
 const claimed=await claimResearchRequest(db,lease,{actor,market,requested:queries.length},now,'keyword');
 if(!claimed)return {skipped:true,reason:'Weekly or monthly research budget limit reached, or owner opt-in missing.'};
 let costRecorded=false;
 try{
  const response=await fetcher(endpoint,{method:'POST',headers:{Authorization:'Basic '+Buffer.from(process.env.DATAFORSEO_LOGIN+':'+process.env.DATAFORSEO_PASSWORD).toString('base64'),'Content-Type':'application/json'},body:JSON.stringify([{keywords:queries,location_code:marketCodes[market],language_code:'en',include_serp_info:false}]),signal:AbortSignal.timeout(15000),redirect:'error'});
  if(!response.ok)throw Error('Keyword provider HTTP '+response.status);
  const parsed=parseKeywordOverview(await response.json(),queries,market,now);
  await recordResearchCost(db,now,parsed.costUsd);costRecorded=true;
  if(parsed.rows.length)await importCommercialEvidence(db,{rows:parsed.rows},actor);
  const result={status:'complete',checkedAt:now.toISOString(),actor,market,requested:parsed.requested,returned:parsed.returned,costUsd:parsed.costUsd};
  await lease.set(result);return result;
 }catch(e){if(!costRecorded)await recordResearchCost(db,now,null).catch(()=>{});const result={status:'failed',checkedAt:now.toISOString(),actor,market,error:'Provider request or evidence storage failed; no automatic retry to avoid duplicate charges.'};await lease.set(result);return result;}
}

const serpEndpoint='https://api.dataforseo.com/v3/serp/google/organic/live/advanced';
const affiliateQueries=['print on demand affiliate program','email marketing affiliate program','website builder affiliate program','digital product platform affiliate program','book publishing tools affiliate program','automation software affiliate program'];
export function parseSerpSignals(payload:any,query:string,market:Market,now=new Date()){
 const task=payload?.tasks?.[0];
 if(payload?.status_code!==20000||task?.status_code!==20000||!Array.isArray(task.result))throw Error('SERP provider returned an unsuccessful task.');
 const results=[];const seen=new Set<string>();
 for(const result of task.result){
  if(key(String(result.keyword||''))!==key(query)||Number(task.data?.location_code)!==marketCodes[market]||task.data?.language_code!=='en')continue;
  for(const item of Array.isArray(result.items)?result.items:[]){
   if(item.type!=='organic'||typeof item.url!=='string'||typeof item.title!=='string')continue;
   try{const url=new URL(item.url);if(url.protocol!=='https:'||url.username||url.password||seen.has(url.href))continue;seen.add(url.href);
    results.push({url:url.href.slice(0,1000),title:item.title.slice(0,180),snippet:String(item.description||'').slice(0,500),rank:num(item.rank_group,1000,true),query,market,observedAt:now.toISOString(),status:'unreviewed',note:'Search result only. Verify official merchant terms or actual competitor content before importing as evidence.'});
   }catch{}
  }
 }
 return {results:results.slice(0,10),costUsd:num(payload.cost,1e6)};
}
export async function getSerpResearchStatus(db:any){
 const [settings,latest]=await Promise.all([db.collection('commercial_growth').doc('serp-settings').get(),db.collection('commercial_growth').doc('serp-last-run').get()]);
 return {configured:configured(),enabled:settings.data()?.enabled===true&&settings.data()?.budgetAccepted===true,budget:await readResearchBudget(db),market:settings.data()?.market||'US',lastRun:latest.data()||null,candidates:(await getCommercialOpportunityOverview(db)).rows.filter(r=>r.status==='research_required'&&r.query.length<=80&&r.query.split(' ').length<=10).map(r=>({id:r.id,query:r.query})),limit:1,note:'Separate opt-in for one paid search-results request per seven days. Rotates affiliate discovery and competitive research. Results are not verified offers or established content gaps.'};
}
export async function setSerpResearchSettings(db:any,input:any,actor:string){
 if(typeof input?.enabled!=='boolean'||!Object.prototype.hasOwnProperty.call(marketCodes,input.market))throw Error('Choose a supported market and enabled status.');
 if(input.enabled&&(!configured()||input.acceptProviderCharges!==true))throw Error('Configure server-side DataForSEO credentials and explicitly accept provider charges.');
 await db.collection('commercial_growth').doc('serp-settings').set({enabled:input.enabled,budgetAccepted:input.enabled&&input.acceptProviderCharges===true,market:input.market,updatedBy:actor,updatedAt:new Date().toISOString()});return {enabled:input.enabled};
}
export async function runSerpResearch(db:any,actor:string,input:any={},fetcher:typeof fetch=fetch,now=new Date()){
 if(await externalPaused(db))return {skipped:true,reason:'External requests or maintenance kill switch enabled.'};
 const settings=(await db.collection('commercial_growth').doc('serp-settings').get()).data();
 if(!configured()||(settings?.enabled!==true||settings?.budgetAccepted!==true))return {skipped:true,reason:'SERP provider not configured or paid research disabled.'};
 const market=settings.market as Market;if(!Object.prototype.hasOwnProperty.call(marketCodes,market))throw Error('Invalid market.');
 const week=Math.floor(now.getTime()/(7*86400000));
 const overview=await getCommercialOpportunityOverview(db);
 const candidates=overview.rows.filter(r=>r.status==='research_required'&&r.query.length<=80&&r.query.split(' ').length<=10).sort((a,b)=>{const priority=(r:typeof a)=>r.evidence.some(e=>e.market===market&&e.volume!==null&&e.volume>0&&now.getTime()-Date.parse(e.observedAt)>=0&&now.getTime()-Date.parse(e.observedAt)<=90*86400000)&&!r.evidence.some(e=>e.market===market&&e.competitors.length>0&&now.getTime()-Date.parse(e.observedAt)>=0&&now.getTime()-Date.parse(e.observedAt)<=90*86400000)?100:0;return priority(b)-priority(a)||b.score-a.score;});
 const mode=actor==='scheduler'?(week%2===0?'affiliate':'competitor'):input.mode;
 if(!['affiliate','competitor'].includes(mode))throw Error('Select affiliate or competitor discovery.');
 const query=mode==='affiliate'?affiliateQueries[Math.floor(week/2)%affiliateQueries.length]:(actor==='scheduler'?candidates[0]?.query:candidates.find(c=>c.id===input.id)?.query);
 if(!query)return {skipped:true,reason:'No eligible research query.'};
 const lease=db.collection('commercial_growth').doc('serp-last-run');
 const claimed=await claimResearchRequest(db,lease,{actor,market,mode,query},now,'serp');
 if(!claimed)return {skipped:true,reason:'Weekly or monthly research budget limit reached, or owner opt-in missing.'};
 let costRecorded=false;
 try{
  const response=await fetcher(serpEndpoint,{method:'POST',headers:{Authorization:'Basic '+Buffer.from(process.env.DATAFORSEO_LOGIN+':'+process.env.DATAFORSEO_PASSWORD).toString('base64'),'Content-Type':'application/json'},body:JSON.stringify([{keyword:query,location_code:marketCodes[market],language_code:'en',device:'desktop',depth:10}]),signal:AbortSignal.timeout(15000),redirect:'error'});
  if(!response.ok)throw Error('SERP provider HTTP '+response.status);
  const parsed=parseSerpSignals(await response.json(),query,market,now);
  await recordResearchCost(db,now,parsed.costUsd);costRecorded=true;
  const result={status:'complete',checkedAt:now.toISOString(),actor,market,mode,query,...parsed};
  const batch=db.batch();batch.set(lease,result);batch.set(db.collection('commercial_serp_research').doc(now.toISOString().slice(0,10)),result);await batch.commit();return result;
 }catch(e){if(!costRecorded)await recordResearchCost(db,now,null).catch(()=>{});const result={status:'failed',checkedAt:now.toISOString(),actor,market,mode,query,error:'Provider request or evidence storage failed; no automatic retry.'};await lease.set(result);return result;}
}
