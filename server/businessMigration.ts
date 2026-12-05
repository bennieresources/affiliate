import type {Firestore} from 'firebase-admin/firestore';
import {sourceDigest,supabaseClient} from './supabaseEditorialBridge.ts';
// Explicit initial inventory, not a claim that all Firestore collections have been migrated.
// Credential-bearing settings and delivery secrets require separate encrypted migration.
export const businessCollections=['leads','contacts','suppressions','commissions','commission_review_audit','tracking_clicks','tracking_pageviews','revenue_orders','lead_asset_events','lead_asset_grants','service_applications','email_events','sales_lifecycle_jobs','marketing_delivery_claims','marketplace_offers','experiments','experiment_events','decision_engine_snapshots'] as const;
type Remote=ReturnType<typeof supabaseClient>;
export async function businessInventory(db:Firestore){
 const collections=await db.listCollections();
 return {collections:collections.map(c=>c.id).sort(),supported:[...businessCollections]};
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
