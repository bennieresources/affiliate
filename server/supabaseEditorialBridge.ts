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

export type ManifestRow={slug:string;revision:number;source_digest:string;consistent:boolean};
export function compareManifestPage(source:ManifestRow[],target:ManifestRow[],pageSize=20){
 // Compare only the shared scanned key range, not unrelated page boundaries.
 const sorted=(rows:ManifestRow[])=>[...rows].sort((a,b)=>a.slug<b.slug?-1:a.slug>b.slug?1:0);
 const a=sorted(source),b=sorted(target);
 const bounds=[a.length===pageSize?a[a.length-1].slug:null,b.length===pageSize?b[b.length-1].slug:null].filter((x):x is string=>x!==null).sort();
 const nextCursor=bounds[0]??null;
 const within=(rows:ManifestRow[])=>rows.filter(r=>nextCursor===null||r.slug<=nextCursor);
 const left=new Map(within(a).map(r=>[r.slug,r])),right=new Map(within(b).map(r=>[r.slug,r]));
 const keys=[...new Set([...left.keys(),...right.keys()])].sort();
 const rows=keys.map(slug=>{const s=left.get(slug),t=right.get(slug);
  return {slug,state:!s?'extra_target':!t?'missing_target':!t.consistent?'inconsistent_target':s.revision!==t.revision?'revision_mismatch':s.source_digest!==t.source_digest?'digest_mismatch':'verified'};
 });
 return {rows,nextCursor,complete:nextCursor===null,matched:rows.filter(r=>r.state==='verified').length,mismatches:rows.filter(r=>r.state!=='verified').length};
}
export async function reconcileEditorialPage(db:Firestore,cursor?:string){
 if(cursor!==undefined&&!validSlug(cursor))throw Error('Invalid reconciliation cursor.');
 const remote=supabaseClient();
 let query=articlesRef(db).orderBy('__name__').limit(20);
 if(cursor)query=query.startAfter(cursor);
 const [snap,manifest]=await Promise.all([query.get(),remote('/rpc/organic_shadow_manifest','POST',{p_after:cursor||'',p_limit:20})]);
 const source:ManifestRow[]=snap.docs.map(d=>({slug:d.id,revision:Number(d.data().revision),source_digest:sourceDigest(d.data()),consistent:d.data().slug===d.id}));
 const result=compareManifestPage(source,manifest);
 for(const row of result.rows)if(source.some(s=>s.slug===row.slug&&!s.consistent))row.state='invalid_source';
 return {...result,matched:result.rows.filter(r=>r.state==='verified').length,mismatches:result.rows.filter(r=>r.state!=='verified').length,checkedAt:new Date().toISOString(),note:'Page comparison only. Changes during the scan require a repeat; not authorization to switch databases.'};
}
const archiveCollections=['organic_article_revisions','organic_runs','seo_index_jobs','organic_settings'] as const;
export async function archiveEditorialPage(db:Firestore,collection:unknown,cursor?:string){
 if(!archiveCollections.includes(collection as any))throw Error('Unsupported editorial archive.');
 if(cursor!==undefined&&(typeof cursor!=='string'||!cursor||cursor.length>512||cursor.includes('/')))throw Error('Invalid archive cursor.');
 const remote=supabaseClient(), rows:{id:string;state:string}[]=[];
 let docs:{id:string;data:()=>any}[]=[];
 if(collection==='organic_settings'){
  if(cursor!==undefined)throw Error('Settings archive has no cursor.');
  const snap=await db.collection('organic_config').doc('settings').get();
  if(snap.exists)docs=[snap];
 }else{
  let query=db.collection(collection as string).orderBy('__name__').limit(10);
  if(cursor)query=query.startAfter(cursor);
  docs=(await query.get()).docs;
 }
 for(const doc of docs){
  try{const snapshot=canonical(doc.data());const state=await remote('/rpc/organic_archive_snapshot','POST',{p_collection:collection,p_id:doc.id,p_digest:sourceDigest(snapshot),p_snapshot:snapshot});rows.push({id:doc.id,state:state==='verified'?'verified':'conflict'});}
  catch{rows.push({id:doc.id,state:'error'});}
 }
 return {collection,rows,complete:docs.length<10,nextCursor:docs.length===10?docs[9].id:null};
}
export async function scanEditorialInventory(readPage:(cursor?:string)=>Promise<{nextCursor:string|null;complete:boolean;matched:number;mismatches:number;rows:{slug:string;state:string}[]}>,maxPages=20){
 let cursor:string|undefined,matched=0,mismatches=0;
 const seen=new Set<string>();
 const differences:{slug:string;state:string}[]=[];
 const fingerprint:{slug:string;state:string}[]=[];
 for(let i=0;i<maxPages;i++){
  const page=await readPage(cursor);
  for(const row of page.rows){
   if(!validSlug(row.slug)||seen.has(row.slug)||(cursor!==undefined&&row.slug<=cursor))throw Error('Invalid reconciliation page order or duplicate key.');
   seen.add(row.slug);fingerprint.push(row);
   if(row.state!=='verified'&&differences.length<50)differences.push(row);
  }
  if(page.matched+page.mismatches!==page.rows.length||page.matched!==page.rows.filter(r=>r.state==='verified').length)throw Error('Invalid reconciliation counts.');
  matched+=page.matched;mismatches+=page.mismatches;
  if(page.complete){
   if(page.nextCursor!==null)throw Error('Invalid terminal cursor.');
   return {complete:true,matched,mismatches,pages:i+1,differences,fingerprint:sourceDigest(fingerprint)};
  }
  if(!page.nextCursor||!validSlug(page.nextCursor)||(cursor!==undefined&&page.nextCursor<=cursor))throw Error('Reconciliation cursor did not advance.');
  cursor=page.nextCursor;
 }
 return {complete:false,matched,mismatches,pages:maxPages,differences,fingerprint:sourceDigest(fingerprint)};
}
export async function migrationReadiness(db:Firestore){
 const blockers=['Full write-path migration and a verified rollback procedure are not yet implemented.'];
 if(!bridgeReady())return {ready:false,authoritative:'firestore',blockers:['Dedicated Supabase server credential is missing.',...blockers]};
 const remote=supabaseClient();
 const [source,settings,control]=await Promise.all([articlesRef(db).count().get(),db.collection('organic_config').doc('settings').get(),remote('/organic_native_control?select=authority,native_writes_enabled&singleton=eq.true')]);
 const sourceCount=source.data().count;
 if(control.length!==1||control[0].authority!=='firestore'||control[0].native_writes_enabled!==false)blockers.unshift('Unexpected authority or native writer state.');
 if(settings.data()?.enabled!==false)blockers.unshift('Publishing has not been explicitly paused for final reconciliation.');
 // Bounded complete comparison, never a sample. If the cap is reached, do not certify parity.
 const scan=await scanEditorialInventory(cursor=>reconcileEditorialPage(db,cursor));
 const [after,afterSettings]=await Promise.all([articlesRef(db).count().get(),db.collection('organic_config').doc('settings').get()]);
 if(afterSettings.data()?.enabled!==false)blockers.unshift('Publishing was not paused at the end of the scan.');
 if(!scan.complete||scan.mismatches||scan.matched!==sourceCount||after.data().count!==sourceCount)blockers.unshift('Complete stable article inventory parity has not been established.');
 return {ready:false,authoritative:control[0]?.authority??'unknown',sourceCount,targetSample:scan.matched,inventory:scan,blockers,note:'Read-only preflight; an inventory match is not a write freeze, archive verification, or cutover authorization.'};
}
