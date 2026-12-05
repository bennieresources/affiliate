import crypto from 'node:crypto';
import type {Firestore} from 'firebase-admin/firestore';
import {articlesRef,validateArticle,validSlug} from './organicEngine.ts';
import {importArticleDraftBatch,parseDraftBatch} from './articleDraftImport.ts';
import type {OrganicArticle} from '../src/types/organic.ts';

const projectOrigin='https://cnymfxyoaqbecgcuenjk.supabase.co';
export function bridgeReady(){return process.env.RESOURCE_SUPABASE_URL?.replace(/\/$/,'')===projectOrigin&&Boolean(process.env.RESOURCE_SUPABASE_SERVER_KEY?.trim());}
type Fetcher=typeof fetch;
export function supabaseClient(fetcher:Fetcher=fetch){
 if(!bridgeReady())throw Error('Dedicated Supabase server connection not configured.');
 const key=process.env.RESOURCE_SUPABASE_SERVER_KEY!.trim();
 return async(path:string,method='GET',payload?:unknown)=>{
  if(!/^\/(?:rpc\/)?[a-z_]+(?:\?|$)/.test(path)||path.includes('#'))throw Error('Invalid internal database request.');
  const response=await fetcher(projectOrigin+'/rest/v1'+path,{method,headers:{apikey:key,...(key.startsWith('eyJ')?{Authorization:'Bearer '+key}:{}),'Content-Type':'application/json',Prefer:'return=representation'},...(payload===undefined?{}:{body:JSON.stringify(payload)}),redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error('Supabase request failed ('+response.status+').');
  return response.status===204?null:await response.json();
 };
}
function canonical(value:any):any{
 if(value===undefined)return null;
 if(Array.isArray(value))return value.map(canonical);
 if(value&&typeof value==='object'){
  if(typeof value.toDate==='function')return value.toDate().toISOString();
  if(value instanceof Date)return value.toISOString();
  return Object.fromEntries(Object.keys(value).sort().filter(k=>value[k]!==undefined).map(k=>[k,canonical(value[k])]));
 }
 return value;
}
export const sourceDigest=(value:unknown)=>crypto.createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');
export async function mirrorEditorialPage(db:Firestore,cursor?:string){
 if(cursor!==undefined&&!validSlug(cursor))throw Error('Invalid migration cursor.');
 const remote=supabaseClient();
 let query=articlesRef(db).orderBy('__name__').limit(20);
 if(cursor)query=query.startAfter(cursor);
 const docs=(await query.get()).docs;
 const rows:{slug:string;state:string}[]=[];let bytes=0;
 for(const doc of docs){
  try{
   const article=canonical(doc.data()) as OrganicArticle;
   if(article.slug!==doc.id||!Number.isInteger(article.revision)||article.revision<1)throw Error('Source identity mismatch.');
   validateArticle(article);
   bytes+=Buffer.byteLength(JSON.stringify(article));
   const state=await remote('/rpc/organic_mirror_article','POST',{p_article:article,p_digest:sourceDigest(article)});
   if(!['copied','verified','conflict'].includes(state))throw Error('Unexpected migration result.');
   rows.push({slug:doc.id,state});
  }catch{rows.push({slug:doc.id,state:'error'});}
 }
 await remote('/organic_migration_pages','POST',{id:crypto.randomUUID(),source_collection:'organic_articles',scanned:docs.length,copied:rows.filter(r=>r.state==='copied').length,conflicts:rows.filter(r=>r.state==='conflict'||r.state==='error').length,observed_bytes:bytes});
 return {mode:'shadow',source:'firestore',scanned:docs.length,rows,nextCursor:docs.length===20?docs[19].id:null,complete:docs.length<20,observedBytes:bytes};
}
export async function editorialBridgeStatus(db:Firestore){
 const configured=bridgeReady();
 if(!configured)return {configured:false,authoritative:'firestore',note:'Set dedicated server-side Supabase connection before migration.'};
 const remote=supabaseClient();
 const [pending,latest,config]=await Promise.all([
  remote('/organic_draft_inbox?select=slug,state,created_at&state=eq.pending&order=created_at.asc&limit=21'),
  remote('/organic_migration_pages?select=scanned,copied,conflicts,observed_bytes,finished_at&order=finished_at.desc&limit=20'),
  db.collection('organic_config').doc('settings').get()
 ]);
 return {configured:true,authoritative:'firestore',pendingSample:pending.slice(0,20),morePending:pending.length>20,recentMigrationPages:latest,publishingEnabled:config.data()?.enabled===true,note:'Migration samples do not establish complete reconciliation.'};
}
export async function drainEditorialInbox(db:Firestore,actor:string){
 const remote=supabaseClient();
 const control=(await db.collection('affiliate_os').doc('control').get()).data();
 if(control?.killSwitches?.maintenanceMode===true||control?.killSwitches?.contentGeneration===true)return {state:'paused',rows:[]};
 const pending=await remote('/organic_draft_inbox?select=slug,payload&state=eq.pending&order=created_at.asc,slug.asc&limit=5');
 const rows:{slug:string;state:string}[]=[];
 for(const row of pending){
  if(!validSlug(row.slug))continue;
  let state='pending',result='Retry required.';
  try{
   const article=parseDraftBatch([row.payload])[0];
   if(article.slug!==row.slug)throw Error('Inbox identity mismatch.');
   const outcome=await importArticleDraftBatch(db,[row.payload],actor);
   if(outcome.state==='paused')break;
   if(outcome.added.includes(row.slug)){state='imported';result='New draft created.';}
   else if(outcome.existing.includes(row.slug)){
    const previous=(await articlesRef(db).doc(row.slug).get()).data();
    const keys=['slug','title','description','keyword','program','body','sources','coverImage'];
    const project=(a:any)=>Object.fromEntries(keys.map(k=>[k,a?.[k]??null]));
    if(previous&&sourceDigest(project(previous))===sourceDigest(project(article))){state='imported';result='Identical article already present; preserved.';}
    else{state='conflict';result='Existing article differs; preserved.';}
   }else{state='conflict';result='Existing keyword preserved.';}
  }catch{
   try{parseDraftBatch([row.payload]);}catch{state='rejected';result='Draft failed editorial validation.';}
  }
  if(state!=='pending')await remote('/organic_draft_inbox?slug=eq.'+encodeURIComponent(row.slug)+'&state=eq.pending','PATCH',{state,result,processed_at:new Date().toISOString()});
  rows.push({slug:row.slug,state});
 }
 return {state:'complete',rows};
}
