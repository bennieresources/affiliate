// Deliberately manual, per-post approval; never called by a cron.
export const xPublishingConfigured=()=>Boolean(process.env.X_USER_ACCESS_TOKEN&&process.env.X_PUBLISH_ACCOUNT);
export function validateXCopy(copy:unknown,destination:unknown){
 if(typeof copy!=='string'||typeof destination!=='string')throw Error('Copy and tracked destination are required.');
 const url=new URL(destination);
 if(url.origin!=='https://resources.bennietay.com'||!/^\/learn\/[a-z0-9-]+$/.test(url.pathname)||url.username||url.password)throw Error('Choose a published first-party article destination.');
 const cleaned=copy.trim();
 if(!cleaned||/https?:\/\/|\[VERIFY:|lorem ipsum|guaranteed (?:income|earnings)/i.test(cleaned))throw Error('Review the text and use the separately verified destination.');
 // Conservative weighted count: each UTF-16 unit may count as two on X; URL counts as 23.
 if(cleaned.length*2+24>280)throw Error('Use a concise caption of up to 128 characters.');
 return cleaned+' '+url.href;
}
export async function getXPublishingStatus(){
 return {configured:xPublishingConfigured(),account:process.env.X_PUBLISH_ACCOUNT||null,note:'Manual owner-reviewed text posts only. Requires a user-context OAuth token with write access and the expected account. No automatic retry after an ambiguous response.'};
}
export async function publishReviewedX(db:any,input:any,actor:string,fetcher:typeof fetch=fetch){
 const control=(await db.collection('affiliate_os').doc('control').get()).data();
 if(control?.killSwitches?.externalRequests===true||control?.killSwitches?.maintenanceMode===true)throw Error('External requests or maintenance kill switch enabled.');
 if(!xPublishingConfigured())throw Error('Configure X_USER_ACCESS_TOKEN and X_PUBLISH_ACCOUNT.');
 if(input?.reviewed!==true||input?.account!==process.env.X_PUBLISH_ACCOUNT||!/^dist_[a-f0-9]{24}$/.test(String(input?.id||'')))throw Error('Explicit review, expected account and a valid draft are required.');
 const ref=db.collection('traffic_autopilot_distribution').doc(input.id);
 const state=await db.runTransaction(async(tx:any)=>{
  const draft=(await tx.get(ref)).data();
  if(!draft||draft.channel!=='x'||draft.status!=='ready'||draft.xPublication?.status)throw Error('Draft is unavailable or has already been submitted. Reconcile it manually before retrying.');
  const article=(await tx.get(db.collection('organic_articles').doc(draft.articleSlug))).data();
  if(article?.status!=='published')throw Error('Article is not published.');
  const text=validateXCopy(input.copy,draft.destinationUrl);
  if(new URL(draft.destinationUrl).pathname!=='/learn/'+draft.articleSlug)throw Error('Destination does not match the article.');
  tx.set(ref,{xPublication:{status:'submitting',text,actor,account:input.account,startedAt:new Date().toISOString()}},{merge:true});return {text};
 });
 try{
  // Validate the account before allowing the irreversible public action.
  const headers={Authorization:'Bearer '+process.env.X_USER_ACCESS_TOKEN,'Content-Type':'application/json'};
  const me=await fetcher('https://api.x.com/2/users/me',{headers,signal:AbortSignal.timeout(8000),redirect:'error'});
  const identity=await me.json().catch(()=>({}));
  if(!me.ok||String(identity?.data?.username||'').toLowerCase()!==String(input.account).replace(/^@/,'').toLowerCase())throw Error('Account identity could not be confirmed.');
  const response=await fetcher('https://api.x.com/2/tweets',{method:'POST',headers,body:JSON.stringify({text:state.text,made_with_ai:true}),signal:AbortSignal.timeout(12000),redirect:'error'});
  const result=await response.json().catch(()=>({}));
  const id=String(result?.data?.id||'');
  if(!response.ok||!/^\d{1,19}$/.test(id))throw Error('No confirmed post ID.');
  const publication={status:'published',text:state.text,actor,account:input.account,postId:id,url:'https://x.com/i/web/status/'+id,publishedAt:new Date().toISOString()};
  await ref.set({status:'published',xPublication:publication,updatedAt:new Date().toISOString()},{merge:true});return publication;
 }catch{
  const publication={status:'reconciliation_required',text:state.text,actor,account:input.account,updatedAt:new Date().toISOString(),note:'No confirmed stored post ID. Check the account directly; do not blindly retry.'};
  await ref.set({xPublication:publication},{merge:true});return publication;
 }
}
