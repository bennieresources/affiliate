import {validSlug,validateArticle,ORGANIC_ORIGIN} from './organicEngine.ts';
import {readNativeArticle,readNativeControl} from './nativeEditorialWriter.ts';
import {sourceDigest,supabaseClient} from './supabaseEditorialBridge.ts';
type Remote=ReturnType<typeof supabaseClient>;
export async function publishNativeDue(remote:Remote=supabaseClient(),now=new Date()){
 const control=await readNativeControl(remote);
 if(control.authority!=='supabase'||!control.nativeWritesEnabled)return {state:'disabled',published:[]};
 const settings=await remote('/organic_settings?select=enabled,max_per_day&singleton=eq.true');
 if(settings.length!==1||settings[0].enabled!==true)return {state:'paused',published:[]};
 const max=settings[0].max_per_day;
 if(!Number.isInteger(max)||max<1||max>5)throw Error('Invalid publication cap.');
 const rows=await remote('/organic_articles?select=slug,revision&status=eq.approved&publish_at=lte.'+encodeURIComponent(now.toISOString())+'&order=publish_at.asc,slug.asc&limit='+max);
 const items=await Promise.all(rows.map(async(row:any)=>{
  const prior=await readNativeArticle(row.slug,remote);
  if(!prior||prior.status!=='approved'||prior.revision!==row.revision)throw Error('Publication inventory changed.');
  const article={...prior,status:'published' as const,revision:prior.revision+1,publishedAt:now.toISOString(),updatedAt:now.toISOString()};
  validateArticle(article);return {article,digest:sourceDigest(article)};
 }));
 return remote('/rpc/organic_publish_batch','POST',{p_day:now.toISOString().slice(0,10),p_articles:items});
}
export async function drainNativeIndexJobs(submit:(urls:string[])=>Promise<any>,allowed:boolean,remote:Remote=supabaseClient()){
 if(!allowed||!process.env.INDEXNOW_KEY)return {skipped:true};
 const control=await readNativeControl(remote);
 if(control.authority!=='supabase'||!control.nativeWritesEnabled)return {skipped:true};
 const jobs=await remote('/rpc/organic_claim_index_jobs','POST',{p_limit:4});
 let submitted=0,failed=0;
 for(const job of jobs){
  if(!validSlug(job.slug)||!Number.isSafeInteger(job.revision)||!Number.isSafeInteger(job.attempts))throw Error('Invalid indexing job.');
  let ok=false;try{ok=(await submit([ORGANIC_ORIGIN+'/learn/'+job.slug])).status==='submitted';}catch{}
  const finished=await remote('/rpc/organic_finish_index_job','POST',{p_slug:job.slug,p_revision:job.revision,p_attempt:job.attempts,p_success:ok});
  if(finished!==true)throw Error('Index outcome could not be recorded.');
  if(ok)submitted++;else failed++;
 }
 return {submitted,failed};
}
