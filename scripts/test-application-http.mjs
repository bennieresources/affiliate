// Exercises actual Express routes, in an isolated local process with no
// production account connections and no customer writes.
import assert from 'node:assert/strict';
import http from 'node:http';
for(const k of Object.keys(process.env)){
 if(/^(DATABASE|POSTGRES|PGHOST|PGUSER|PGPASSWORD|PGDATABASE|NEON|FIREBASE|STRIPE|SMTP|AFFILIATE_|CRON_SECRET|GSC_|GOOGLE_CLIENT_|GOOGLE_PRIVATE_|GOOGLE_APPLICATION_CREDENTIALS|INDEXNOW_)/.test(k))delete process.env[k];
}
process.env.VERCEL='1';
process.env.NODE_ENV='test';
const {startServer}=await import('../server.ts');
const app=await startServer();
const httpServer=http.createServer(app);
await new Promise((resolve,reject)=>{httpServer.once('error',reject);httpServer.listen(0,'127.0.0.1',resolve);});
const address=httpServer.address();
assert.ok(address && typeof address!=='string');
const base='http://127.0.0.1:'+address.port;
const results=[];
async function probe(path,expected,options={}){
 const response=await fetch(base+path,{redirect:'manual',signal:AbortSignal.timeout(8000),...options});
 assert.ok(expected.includes(response.status),path+' returned '+response.status+', expected '+expected.join(','));
 const text=await response.text();
 results.push(path+' -> '+response.status);
 return {response,text};
}
const post={method:'POST',headers:{'Content-Type':'application/json'},body:'{}'};
try {
 const health=await probe('/api/health',[503]);
 assert.equal(JSON.parse(health.text).backendReady,false,'No real DB must fail closed');
 const payment=await probe('/api/revenue/status',[200]);
 assert.equal(JSON.parse(payment.text).checkoutReady,false,'Unconfigured Stripe must fail closed');
 await probe('/api/revenue/checkout',[503],post);
 await probe('/api/revenue/stripe-webhook',[400],{method:'POST',headers:{'Content-Type':'application/json','stripe-signature':'fake'},body:'{"id":"evt_test"}'});
 await probe('/api/leads',[400],post);
 await probe('/api/service-applications',[400],post);
 await probe('/api/admin/verify',[503]);
 await probe('/api/admin/integration-readiness',[503]);
 const partners=await probe('/api/public/partner-status',[200]);
 const partnerJson=JSON.parse(partners.text);
 assert.ok(Array.isArray(partnerJson.programs));
 assert.ok(partnerJson.programs.every(x=>typeof x.active==='boolean' && !('approvalVerified' in x)),'Partner status reports configured-link availability without an internal approval field');
 for(const path of ['/','/free-pod-resources','/toolkit','/products','/services','/tools','/printify-vs-printful']){
   const page=await probe(path,[200]);
   assert.match(page.text,/<html/i,path+' missing HTML');
   if(path==='/printify-vs-printful'){
     assert.match(page.text,/<title>Printify vs Printful/i,'comparison has its own title');
     assert.ok(page.text.toLowerCase().includes('fulfillment models'),'comparison fallback is substantive');
   }
 }
 for(const [path,title] of [
   ['/learn/etsy-pod-listing-launch-checklist','An Etsy print-on-demand listing launch checklist'],
   ['/learn/pod-first-thirty-days-review','Your first 30 days of POD: what to measure before expanding']
 ]){
   const page=await probe(path,[200]);
   assert.ok(page.text.includes(title),path+' serves the recovered article');
   assert.ok(page.text.includes('rel="canonical"'),path+' declares its canonical URL');
 }
 const organicHub=await probe('/learn',[200]);
 assert.ok(organicHub.text.includes('etsy-pod-listing-launch-checklist')||organicHub.text.includes('An Etsy print-on-demand listing launch checklist'),'organic hub has approved recovery content during DB outage');
 const organicFeed=await probe('/feed.xml',[200]);
 assert.match(organicFeed.text,/rss|feed/i,'organic feed remains available for recovered content without a database');
 const sitemap=await probe('/sitemap.xml',[200]);
 assert.match(sitemap.text,/application|xml/i,'Sitemap route returns XML');
 for(const slug of ['etsy-pod-listing-launch-checklist','pod-first-thirty-days-review'])
   assert.ok(sitemap.text.includes('/learn/'+slug),slug+' is discoverable in sitemap');
 assert.ok(sitemap.text.includes('/printify-vs-printful'),'provider comparison is discoverable in sitemap');
 const sitemapPaths=[...new Set([...sitemap.text.matchAll(/<loc>https:\/\/resources\.bennietay\.com([^<]*)<\/loc>/g)].map(match=>match[1]||'/'))];
 const crawledLinks=new Set();
 for(const path of sitemapPaths){
   const response=await fetch(base+path,{redirect:'manual',signal:AbortSignal.timeout(8000)});
   assert.equal(response.status,200,'Sitemap URL must resolve locally: '+path);
   const html=await response.text();
   for(const match of html.matchAll(/\bhref=["']([^"']+)["']/gi)){
     try{
       const target=new URL(match[1],base);
       if(target.origin===base&&target.pathname!=='/robots.txt'&&!target.pathname.startsWith('/api/')) crawledLinks.add(target.pathname+target.search);
     }catch{}
   }
 }
 for(const path of crawledLinks){
   const response=await fetch(base+path,{redirect:'manual',signal:AbortSignal.timeout(8000)});
   assert.notEqual(response.status,404,'Public internal link must not be a 404: '+path);
 }
 console.log('[isolated-http] Crawled '+sitemapPaths.length+' sitemap URLs and '+crawledLinks.size+' internal link targets.');
 await probe('/this-page-does-not-exist-qa',[404]);
 console.log('[isolated-http] Actual Express route checks passed:\n'+results.join('\n'));
} finally {await new Promise(resolve=>httpServer.close(resolve));}
