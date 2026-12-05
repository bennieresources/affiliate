import type {Firestore,Transaction} from 'firebase-admin/firestore';
const origin='https://resources.bennietay.com';
export const indexJobId=(slug:string,revision:number)=>slug+'-'+revision;
export function enqueueIndexJob(tx:Transaction,db:Firestore,slug:string,revision:number,at:string){
 tx.set(db.collection('seo_index_jobs').doc(indexJobId(slug,revision)),{slug,revision,url:origin+'/learn/'+slug,status:'pending',attempts:0,createdAt:at,nextAttemptAt:at});
}
export async function drainIndexJobs(db:any,submit:(urls:string[])=>Promise<any>,now=new Date()){
 const control=(await db.collection('affiliate_os').doc('control').get()).data();
 if(control?.killSwitches?.externalRequests||control?.killSwitches?.maintenanceMode)return {skipped:true,reason:'External requests paused'};
 if(!process.env.INDEXNOW_KEY)return {skipped:true,reason:'IndexNow not configured'};
 const at=now.toISOString();
 const snap=await db.collection('seo_index_jobs').where('nextAttemptAt','<=',at).orderBy('nextAttemptAt','asc').limit(4).get();
 let submitted=0,failed=0,obsolete=0;
 for(const doc of snap.docs){
  const claim=await db.runTransaction(async(tx:any)=>{
   const row=(await tx.get(doc.ref)).data();
   if(!row||!['pending','retry','sending'].includes(row.status)||row.nextAttemptAt>at)return null;
   const article=(await tx.get(db.collection('organic_articles').doc(row.slug))).data();
   if(article?.status!=='published'||article.revision!==row.revision){tx.update(doc.ref,{status:'obsolete',nextAttemptAt:'9999-12-31T00:00:00.000Z',updatedAt:at});return {obsolete:true};}
   tx.update(doc.ref,{status:'sending',attempts:row.attempts+1,nextAttemptAt:new Date(now.getTime()+600000).toISOString()});return row;
  });
  if(!claim)continue;if(claim.obsolete){obsolete++;continue;}
  let result:any;try{result=await submit([claim.url]);}catch{result={status:'error'};}
  const ok=result.status==='submitted',attempt=claim.attempts+1;
  await db.runTransaction(async(tx:any)=>{
   const current=(await tx.get(doc.ref)).data();
   if(current?.status!=='sending'||current.attempts!==attempt)return;
   tx.update(doc.ref,{status:ok?'submitted':attempt>=6?'needs_review':'retry',nextAttemptAt:ok||attempt>=6?'9999-12-31T00:00:00.000Z':new Date(now.getTime()+Math.min(86400000,60000*2**attempt)).toISOString(),updatedAt:at,httpStatus:result.httpStatus??null});
  });
  if(ok)submitted++;else failed++;
 }
 return {submitted,failed,obsolete,note:'IndexNow acceptance is not proof of Google or Bing indexing.'};
}
