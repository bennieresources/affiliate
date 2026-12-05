import type {Firestore} from 'firebase-admin/firestore';
import {sourceDigest,supabaseClient} from './supabaseEditorialBridge.ts';
// Explicit initial inventory, not a claim that all Firestore collections have been migrated.
// Credential-bearing settings and delivery secrets require separate encrypted migration.
export const businessCollections=['leads','contacts','suppressions','commissions','commission_review_audit','tracking_clicks','tracking_pageviews','revenue_orders','lead_asset_events','lead_asset_grants','service_applications','email_events','sales_lifecycle_jobs','marketing_delivery_claims','marketplace_offers','experiments','experiment_events','decision_engine_snapshots'] as const;
type Remote=ReturnType<typeof supabaseClient>;
export async function businessInventory(db:Firestore){
 const collections=await db.listCollections();
 const names=collections.map(c=>c.id).sort();
 return {collections:names,supported:[...businessCollections],unsupported:names.filter(n=>!businessCollections.includes(n as any))};
}
export async function mirrorBusinessPage(db:Firestore,collection:unknown,cursor?:string,remote:Remote=supabaseClient()){
 if(!businessCollections.includes(collection as any))throw Error('Unsupported business collection.');
 if(cursor!==undefined&&(typeof cursor!=='string'||!cursor||cursor.length>512||cursor.includes('/')))throw Error('Invalid migration cursor.');
 let query=db.collection(collection as string).orderBy('__name__').limit(10);
 if(cursor)query=query.startAfter(cursor);
 const docs=(await query.get()).docs;let copied=0,verified=0,conflicts=0,errors=0;
 for(const doc of docs){
  try{
   // Firestore Timestamp precision is preserved explicitly rather than coerced to milliseconds.
   const payload=encodeFirestoreValue(doc.data());
   const state=await remote('/rpc/resource_import_shadow','POST',{p_collection:collection,p_id:doc.id,p_digest:sourceDigest(payload),p_payload:payload});
   if(state==='copied')copied++;else if(state==='verified')verified++;else if(state==='conflict')conflicts++;else errors++;
  }catch{errors++;}
 }
 return {collection,scanned:docs.length,copied,verified,conflicts,errors,complete:docs.length<10,nextCursor:docs.length===10?docs[9].id:null};
}
export function encodeFirestoreValue(v:any):any{
 if(v===null||typeof v==='string'||typeof v==='boolean')return v;
 if(typeof v==='number'){if(!Number.isFinite(v))throw Error('Non-finite Firestore number.');return v;}
 if(Array.isArray(v))return v.map(encodeFirestoreValue);
 if(v&&typeof v==='object'){
  if(typeof v.toDate==='function'&&Number.isInteger(v.seconds)&&Number.isInteger(v.nanoseconds))return {$firestoreTimestamp:[v.seconds,v.nanoseconds]};
  if(Object.getPrototypeOf(v)!==Object.prototype&&Object.getPrototypeOf(v)!==null)throw Error('Unsupported Firestore value type; requires explicit migration.');
  if(Object.prototype.hasOwnProperty.call(v,'$firestoreTimestamp'))throw Error('Reserved migration marker.');
  return Object.fromEntries(Object.keys(v).sort().map(k=>[k,encodeFirestoreValue(v[k])]));
 }
 throw Error('Unsupported Firestore value.');
}

export async function businessCollectionCounts(db:Firestore,collection:unknown,remote:Remote=supabaseClient()){
 if(!businessCollections.includes(collection as any))throw Error('Unsupported business collection.');
 const [source,target]=await Promise.all([db.collection(collection as string).count().get(),remote('/rpc/resource_shadow_count','POST',{p_collection:collection})]);
 const sourceCount=source.data().count,targetCount=Number(target);
 if(!Number.isSafeInteger(targetCount)||targetCount<0)throw Error('Invalid target count.');
 return {collection,sourceCount,targetCount,countsMatch:sourceCount===targetCount};
}
export async function reconcileBusinessPage(db:Firestore,collection:unknown,cursor?:string,remote:Remote=supabaseClient()){
 if(!businessCollections.includes(collection as any))throw Error('Unsupported business collection.');
 if(cursor!==undefined&&(typeof cursor!=='string'||!cursor||cursor.length>512||cursor.includes('/')))throw Error('Invalid migration cursor.');
 let query=db.collection(collection as string).orderBy('__name__').limit(10);
 if(cursor)query=query.startAfter(cursor);
 const docs=(await query.get()).docs;
 const source=docs.map(doc=>{const payload=encodeFirestoreValue(doc.data());return {id:doc.id,digest:sourceDigest(payload),payload};});
 const rows=await remote('/rpc/resource_shadow_verify','POST',{p_collection:collection,p_documents:source});
 if(!Array.isArray(rows)||rows.length!==docs.length||new Set(rows.map((r:any)=>r.document_id)).size!==docs.length||rows.some((r:any)=>!source.some(s=>s.id===r.document_id)||!['verified','missing','mismatch'].includes(r.state)))throw Error('Invalid target manifest.');
 // A nested subcollection is an explicit blocker; a top-level document copy does not include it.
 const nested=await Promise.all(docs.map(doc=>doc.ref.listCollections()));
 return {collection,scanned:docs.length,matched:rows.filter((r:any)=>r.state==='verified').length,mismatches:rows.filter((r:any)=>r.state!=='verified').length,nestedCollections:nested.reduce((n,c)=>n+c.length,0),complete:docs.length<10,nextCursor:docs.length===10?docs[9].id:null};
}
