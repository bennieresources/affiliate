import type {Firestore} from 'firebase-admin/firestore';
export async function editorialDatabaseUsage(db:Firestore){
 const articles=db.collection('organic_articles');
 const collections=['organic_articles','organic_article_revisions','organic_runs','seo_index_jobs','revenue_orders'];
 const requests=[
  ...collections.map(async collection=>({key:collection,count:(await db.collection(collection).count().get()).data().count})),
  ...['draft','approved','published'].map(async status=>({key:'articles_'+status,count:(await articles.where('status','==',status).count().get()).data().count}))
 ];
 const results=await Promise.allSettled(requests);
 const counts:Record<string,number|null>={};
 const keys=[...collections,'articles_draft','articles_approved','articles_published'];
 for(let i=0;i<keys.length;i++){const r=results[i];counts[keys[i]]=r.status==='fulfilled'?r.value.count:null;}
 // Read only a sample of article bodies; do not misrepresent JSON size as billed storage.
 const sample=await articles.limit(10).get().catch(()=>null);
 const bytes=sample?sample.docs.reduce((sum,d)=>sum+Buffer.byteLength(JSON.stringify(d.data())),0):null;
 return {checkedAt:new Date().toISOString(),authoritative:'firestore',counts,sampleDocuments:sample?.size??null,sampleJsonBytes:bytes,partial:results.some(r=>r.status==='rejected')||!sample,note:'Live document counts and a bounded serialized JSON sample. Not provider-billed reads, writes, index storage, or charges. Check Google Cloud billing for actual costs.'};
}
