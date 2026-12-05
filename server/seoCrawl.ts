import {ORGANIC_ORIGIN} from './organicEngine.ts';
import {sitePath,externalAllowed} from './seoExecution.ts';
import {claimRun,releaseRun} from './operationalGuards.ts';
import crypto from 'node:crypto';
const id=(path:string)=>crypto.createHash('sha256').update(path).digest('hex').slice(0,32);
async function readLimited(response:Response,limit=512000){
 const reader=response.body?.getReader();if(!reader)return {body:'',truncated:false};
 let size=0;const chunks:Uint8Array[]=[];let truncated=false;
 try{while(true){const {done,value}=await reader.read();if(done)break;if(size+value.length>limit){truncated=true;await reader.cancel();break;}chunks.push(value);size+=value.length;}}finally{reader.releaseLock();}
 return {body:Buffer.concat(chunks).toString('utf8'),truncated};
}
const request=(path:string,fetcher:typeof fetch)=>fetcher(ORGANIC_ORIGIN+path,{redirect:'manual',signal:AbortSignal.timeout(6000),headers:{'user-agent':'BennieResourcesSEOAudit/1.0'}});
export function sitemapPaths(xml:string){
 return [...new Set([...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map(m=>sitePath(m[1].trim())).filter((p):p is string=>!!p))].sort();
}
export function auditHtml(path:string,body:string,headers:Headers,status:number,truncated=false){
 const canonical=body.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)/i)?.[1]||null;
 const links=[...new Set([...body.matchAll(/<a\b[^>]*href=["']([^"']+)/gi)].map(m=>{try{return sitePath(new URL(m[1],ORGANIC_ORIGIN+path).href);}catch{return null;}}).filter((p):p is string=>!!p&&p!==path))].slice(0,200);
 const noindex=/\bnoindex\b/i.test(headers.get('x-robots-tag')||'')||/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*\bnoindex\b/i.test(body);
 const issues:string[]=[];
 if(status!==200)issues.push('http_'+status);
 if(status===200&&!truncated){
  if(canonical!==ORGANIC_ORIGIN+path)issues.push('canonical');
  if(noindex)issues.push('noindex');
  if((body.match(/<h1(?:\s|>)/gi)||[]).length!==1)issues.push('h1');
  if(!/<title>[^<]+<\/title>/i.test(body))issues.push('title');
  if(!/<meta\b[^>]*name=["']description["']/i.test(body))issues.push('description');
 }
 return {path,status,canonical,noindex,links,issues,truncated,redirect:headers.get('location')||null,bytes:Buffer.byteLength(body)};
}
export async function auditPublicPath(path:string,fetcher:typeof fetch=fetch){
 const started=Date.now();const first=await request(path,fetcher);const headersMs=Date.now()-started;
 const chain:{from:string;status:number;location:string|null}[]=[];let response=first,current=path;
 const seen=new Set([path]);let stop:string|null=null;
 for(let hop=0;response.status>=300&&response.status<400;hop++){
  const location=response.headers.get('location');chain.push({from:current,status:response.status,location});
  await response.body?.cancel().catch(()=>{});
  if(!location){stop='redirect_missing_location';break;}
  let next:string|null=null;try{next=sitePath(new URL(location,ORGANIC_ORIGIN+current).href);}catch{}
  if(!next){stop='redirect_external_or_unsupported';break;}
  if(seen.has(next)){stop='redirect_loop';break;}
  if(hop>=2){stop='redirect_chain_capped';break;}
  seen.add(next);current=next;response=await request(next,fetcher);
 }
 if(chain.length){
  if(!stop)await response.body?.cancel().catch(()=>{});
  return {path,status:first.status,canonical:null,noindex:false,links:[],issues:['http_'+first.status,...(chain.length>1?['redirect_chain']:[]),...(stop?[stop]:response.status>=400?['redirect_broken_target']:[])],truncated:false,redirect:chain[0].location,redirectChain:chain,finalPath:current,finalStatus:stop?null:response.status,bytes:null,headersMs};
 }
 const html=await readLimited(first);return {...auditHtml(path,html.body,first.headers,first.status,html.truncated),headersMs,redirectChain:[],finalPath:path,finalStatus:first.status};
}
export async function crawlSeoBatch(db:any,restart=false,fetcher:typeof fetch=fetch){
 if(!await externalAllowed(db))throw Error('External requests paused.');
 const lease=await claimRun(db,'seo-site-crawl',120000);if(!lease)throw Error('Crawl already running.');
 const stateRef=db.collection('seo_crawl').doc('current');
 try{
  let state=(await stateRef.get()).data();
  if(state?.status==='complete'&&!restart)return {runId:state.runId,cursor:state.cursor,total:state.paths.length,status:'complete',results:[]};
  if(restart||!state){
   const res=await request('/sitemap.xml',fetcher);if(!res.ok)throw Error('Sitemap unavailable.');
   const xml=await readLimited(res,2000000);if(xml.truncated)throw Error('Sitemap exceeds crawl inventory limit.');
   const paths=sitemapPaths(xml.body).filter(p=>p.length<=240);if(!paths.length||paths.length>3000)throw Error('Sitemap requires review or pagination.');
   state={runId:crypto.randomUUID(),paths,sitemapCount:paths.length,cursor:0,status:'running',startedAt:new Date().toISOString()};await stateRef.set(state);
  }
  const paths:string[]=state.paths.slice(state.cursor,state.cursor+12);
  const results:any[]=[];
  for(let i=0;i<paths.length;i+=4)results.push(...await Promise.all(paths.slice(i,i+4).map(async path=>{
   try{return await auditPublicPath(path,fetcher);}
   catch{return {path,status:null,issues:['unavailable'],links:[],headersMs:null,truncated:false};}
  })));
  const batch=db.batch();for(const r of results)batch.set(db.collection('seo_crawl_runs').doc(state.runId).collection('pages').doc(id(r.path)),{...r,checkedAt:new Date().toISOString()});
  const inventory=new Set<string>(state.paths);let discoveryCapped=state.discoveryCapped===true;
  for(const r of results)for(const next of r.links||[]){if(next.length>240||inventory.has(next))continue;if(inventory.size>=3000){discoveryCapped=true;continue;}inventory.add(next);}
  const nextPaths=[...inventory],cursor=state.cursor+paths.length,status=cursor>=nextPaths.length?'complete':'running';
  batch.update(stateRef,{paths:nextPaths,cursor,status,discoveryCapped,updatedAt:new Date().toISOString()});await batch.commit();
  return {runId:state.runId,cursor,total:nextPaths.length,status,results,discoveryCapped};
 }finally{await releaseRun(db,lease);}
}
export function linkGraph(rows:any[],inventory:string[]){
 const set=new Set(inventory),incoming=new Map<string,number>(),known=new Map(rows.map(r=>[r.path,r]));
 for(const r of rows)for(const p of r.links||[])if(set.has(p))incoming.set(p,(incoming.get(p)||0)+1);
 const complete=rows.length===inventory.length&&rows.every(r=>r.status===200&&!r.truncated);
 const underlinked=inventory.filter(p=>p!=='/'&&(incoming.get(p)||0)<=1).map(path=>({path,incoming:incoming.get(path)||0}));
 const broken=rows.flatMap(r=>(r.links||[]).filter((p:string)=>known.has(p)&&Number(known.get(p)?.status)>=400).map((p:string)=>({from:r.path,to:p,status:known.get(p)?.status}))).slice(0,100);
 return {complete,underlinked:underlinked.slice(0,100),broken,note:'Inbound counts use only links observed in this sitemap crawl. Uncrawled destinations and truncated pages are not classified as broken or orphaned.'};
}
export async function crawlOverview(db:any){
 const state=(await db.collection('seo_crawl').doc('current').get()).data();if(!state)return null;
 const snap=await db.collection('seo_crawl_runs').doc(state.runId).collection('pages').limit(5000).get();
 const rows=snap.docs.map((d:any)=>d.data());
 return {runId:state.runId,status:state.status,cursor:state.cursor,total:state.paths.length,sitemapCount:state.sitemapCount??null,discoveryCapped:state.discoveryCapped===true,updatedAt:state.updatedAt||state.startedAt,issues:rows.filter((r:any)=>r.issues?.length).slice(0,100).map((r:any)=>({path:r.path,status:r.status,issues:r.issues,redirect:r.redirect||null,redirectChain:r.redirectChain||[],finalPath:r.finalPath||null,finalStatus:r.finalStatus??null})),graph:linkGraph(rows,state.paths)};
}
export async function checkCrux(db:any,path:string,fetcher:typeof fetch=fetch){
 if(!await externalAllowed(db))throw Error('External requests paused.');
 const key=process.env.CRUX_API_KEY;if(!key)throw Error('CRUX_API_KEY not configured.');
 const clean=sitePath(path);if(!clean)throw Error('Choose a first-party page.');
 const lease=await claimRun(db,'seo-crux-'+id(clean),60000);if(!lease)throw Error('Performance check already running.');
 try{
  const ref=db.collection('seo_crux').doc(id(clean));const prior=(await ref.get()).data();
  if(prior?.checkedAt&&Date.now()-Date.parse(prior.checkedAt)<86400000)return prior;
  const res=await fetcher('https://chromeuxreport.googleapis.com/v1/records:queryRecord?key='+encodeURIComponent(key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:ORGANIC_ORIGIN+clean,formFactor:'PHONE',metrics:['largest_contentful_paint','interaction_to_next_paint','cumulative_layout_shift']}),signal:AbortSignal.timeout(10000),redirect:'error'});
  if(!res.ok&&res.status!==404)throw Error('CrUX request failed: '+res.status);
  const record=res.ok?(await res.json()).record:null;
  const data={path:clean,checkedAt:new Date().toISOString(),available:!!record,period:record?.collectionPeriod||null,metrics:record?.metrics||null,note:'Real Chrome mobile field data when available; missing data is not a passing score.'};await ref.set(data);return data;
 }finally{await releaseRun(db,lease);}
}
