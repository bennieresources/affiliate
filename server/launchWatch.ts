import crypto from 'node:crypto';
// Fixed official repositories: no arbitrary user URL fetching or scraping.
// Release notifications are product-update leads, not proof of launch demand.
export const releaseSources=[
 {repo:'n8n-io/n8n',name:'n8n',category:'Automation'},
 {repo:'TryGhost/Ghost',name:'Ghost',category:'Publishing'},
 {repo:'WordPress/WordPress',name:'WordPress',category:'Website infrastructure'},
 {repo:'vercel/next.js',name:'Next.js',category:'Website infrastructure'},
 {repo:'payloadcms/payload',name:'Payload',category:'Content management'},
 {repo:'woocommerce/woocommerce',name:'WooCommerce',category:'Ecommerce'},
 {repo:'stripe/stripe-node',name:'Stripe Node SDK',category:'Payments'}
] as const;
type ReleaseSource=typeof releaseSources[number];
export function normalizeReleases(source:ReleaseSource,raw:unknown,now=new Date()){
 if(!Array.isArray(raw))throw new Error('Unexpected release response');
 const rows=[];for(const r of raw.slice(0,10)){
  if(!r||r.draft||r.prerelease||typeof r.tag_name!=='string'||typeof r.html_url!=='string'||!r.html_url.toLowerCase().startsWith(('https://github.com/'+source.repo+'/releases/tag/').toLowerCase()))continue;
  const when=Date.parse(r.published_at);if(!Number.isFinite(when)||when>now.getTime()||now.getTime()-when>60*86400000)continue;
  const tag=r.tag_name.slice(0,100),id=crypto.createHash('sha256').update(source.repo+'|'+tag).digest('hex').slice(0,32);
  rows.push({id,repo:source.repo,name:source.name,category:source.category,tag,title:String(r.name||tag).slice(0,180),url:r.html_url.slice(0,1000),publishedAt:new Date(when).toISOString(),summary:String(r.body||'').slice(0,1800),discoveredAt:now.toISOString(),status:'research_required',researchNote:'Verify user impact, search demand, monetisation and differentiation before registering a commercial opportunity.'});
 }return rows;
}
// Shopify's official RSS feed is a product/platform change source, not an estimate of demand.
export function normalizeShopifyChangelog(xml:string,now=new Date()){
 const text=(value:string)=>value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim();
 if(xml.length>2_000_000||/<!DOCTYPE|<!ENTITY/i.test(xml)||!/<rss\b/i.test(xml))throw Error('Unexpected changelog feed.');
 const rows=[];for(const item of (xml.match(/<item\b[^>]*>[\s\S]*?<\/item>/gi)||[]).slice(0,30)){
  const read=(key:string)=>text(item.match(new RegExp('<'+key+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+key+'>','i'))?.[1]||'');
  const url=read('link'),title=read('title'),summary=read('description'),when=Date.parse(read('pubDate'));
  let u:URL;try{u=new URL(url);}catch{continue;}
  if(u.origin!=='https://shopify.dev'||!u.pathname.startsWith('/changelog/')||u.username||u.password||!title||!Number.isFinite(when)||when>now.getTime()||now.getTime()-when>60*86400000)continue;
  const id=crypto.createHash('sha256').update('shopify-changelog|'+u.pathname).digest('hex').slice(0,32);
  rows.push({id,repo:'shopify.dev/changelog',name:'Shopify',category:'Ecommerce',tag:u.pathname.split('/').pop()||'update',title:title.slice(0,180),url:u.origin+u.pathname,publishedAt:new Date(when).toISOString(),summary:summary.slice(0,1800),discoveredAt:now.toISOString(),status:'research_required',researchNote:'Official product/platform change; verify merchant impact, demand and original value.'});
 }return rows;
}
export const commercialLaunchSources=[{name:'Shopify developer changelog',repo:'shopify.dev/changelog',url:'https://shopify.dev/changelog/feed.xml'}] as const;
export async function scanCommercialLaunchFeed(db:any,fetcher:typeof fetch=fetch,now=new Date()){
 try{
  const response=await fetcher(commercialLaunchSources[0].url,{headers:{Accept:'application/rss+xml, application/xml, text/xml'},signal:AbortSignal.timeout(8000),redirect:'error'});
  if(!response.ok)throw Error('HTTP '+response.status);
  const releases=normalizeShopifyChangelog(await response.text(),now);let added=0;
  for(const r of releases){const ref=db.collection('commercial_launch_signals').doc(r.id);const created=await db.runTransaction(async(tx:any)=>{if((await tx.get(ref)).exists)return false;tx.create(ref,r);return true;});if(created)added++;}
  return {repo:commercialLaunchSources[0].repo,ok:true,observed:releases.length,added};
 }catch(e){return {repo:commercialLaunchSources[0].repo,ok:false,error:String((e as Error).message).slice(0,180),observed:0,added:0};}
}
export async function getLaunchWatch(db:any){
 const [config,latest,rows]=await Promise.all([db.collection('commercial_growth').doc('launch-settings').get(),db.collection('commercial_growth').doc('launch-last-run').get(),db.collection('commercial_launch_signals').orderBy('publishedAt','desc').limit(100).get()]);
 return {enabled:config.data()?.enabled===true,lastRun:latest.data()||null,sources:[...releaseSources,...commercialLaunchSources],signals:rows.docs.map((d:any)=>d.data()),note:'Official public release signals only. No automatic reviews, affiliate approval, or publication.'};
}
export async function setLaunchWatch(db:any,input:any,actor:string){
 if(typeof input?.enabled!=='boolean')throw new Error('Specify enabled as a boolean.');
 await db.collection('commercial_growth').doc('launch-settings').set({enabled:input.enabled,updatedBy:actor,updatedAt:new Date().toISOString()},{merge:true});return {enabled:input.enabled};
}
export async function runLaunchWatch(db:any,actor:string,fetcher:typeof fetch=fetch,now=new Date()){
 const control=(await db.collection('affiliate_os').doc('control').get()).data();
 if(control?.killSwitches?.externalRequests===true||control?.killSwitches?.maintenanceMode===true)return {skipped:true,reason:'External requests or maintenance kill switch enabled.'};
 const config=(await db.collection('commercial_growth').doc('launch-settings').get()).data();
 if(actor==='scheduler'&&config?.enabled!==true)return {skipped:true,reason:'Launch monitoring disabled'};
 const last=(await db.collection('commercial_growth').doc('launch-last-run').get()).data();
 if(actor==='scheduler'&&last?.checkedAt&&now.getTime()-Date.parse(last.checkedAt)<20*3600000)return {skipped:true,reason:'Already checked recently'};
 const outcomes: Array<{repo:string;ok:boolean;observed:number;added:number;error?:string}>=await Promise.all(releaseSources.map(async source=>{
  try{
   const response=await fetcher('https://api.github.com/repos/'+source.repo+'/releases?per_page=10',{headers:{Accept:'application/vnd.github+json','User-Agent':'BennieTayResources-LaunchWatch'},signal:AbortSignal.timeout(8000),redirect:'error'});
   if(!response.ok)throw new Error('HTTP '+response.status);
   const releases=normalizeReleases(source,await response.json(),now);let added=0;
   for(const r of releases){
    const ref=db.collection('commercial_launch_signals').doc(r.id);
    const created=await db.runTransaction(async(tx:any)=>{const old=await tx.get(ref);if(old.exists)return false;tx.create(ref,r);return true;});if(created)added++;
   }
   return {repo:source.repo,ok:true,observed:releases.length,added};
  }catch(e){return {repo:source.repo,ok:false,error:String((e as Error).message).slice(0,180),observed:0,added:0};}
 }));
 outcomes.push(await scanCommercialLaunchFeed(db,fetcher,now));
 const result={checkedAt:now.toISOString(),actor,outcomes,added:outcomes.reduce((n,r)=>n+r.added,0),partial:outcomes.some(r=>!r.ok)};
 await db.collection('commercial_growth').doc('launch-last-run').set(result);return result;
}
