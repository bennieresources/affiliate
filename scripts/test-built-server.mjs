import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {marketplacePages} from '../src/data/marketplaceCatalog.js';
// Run against a local production bundle, with no provider credentials or network calls.
const port=32187, base='http://127.0.0.1:'+port;
const env={PATH:process.env.PATH,HOME:process.env.HOME,NODE_ENV:'production',PORT:String(port)};
const child=spawn(process.execPath,['dist/server.cjs'],{env,stdio:['ignore','pipe','pipe']});
let logs='';child.stdout.on('data',x=>logs+=x);child.stderr.on('data',x=>logs+=x);
try{
 let ready=false;
 for(let i=0;i<60;i++){if(child.exitCode!==null)break;try{const r=await fetch(base+'/api/health',{signal:AbortSignal.timeout(1000)});if(r.ok){assert.equal((await r.json()).status,'ok');ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,250));}
 assert.ok(ready,'Production server did not start: '+logs.slice(-3000));
 for(const p of ['/calculators','/kdp-royalty-calculator','/products/kdp-publishing-planner','/products/digital-product-launch-planner']){
  const r=await fetch(base+p);assert.equal(r.status,200,p);assert.match(await r.text(),/<html/i,p);
 }
 for(const p of ['/api/commercial-growth/readiness','/api/commercial-growth/sales-lifecycle','/api/commercial-growth/daily-review','/api/commercial-growth/profit?period=2026-10','/api/commercial-opportunities/overview','/api/revenue/download?session_id=invalid&file=complete-pod-operating-kit.zip']){
  const r=await fetch(base+p);assert.ok([400,401,403,404,503].includes(r.status),p+' unexpected '+r.status);assert.ok(!String(r.headers.get('content-type')).includes('application/zip'));
 }
 for(const p of marketplacePages()){
  const r=await fetch(base+'/'+p.path);assert.equal(r.status,200,p.path);const html=await r.text();assert.ok(html.includes('data-static-page="true"'),p.path+' missing static HTML');
 }
 const workbench=await fetch(base+'/resource-centre');assert.equal(workbench.status,200);assert.match(await workbench.text(),/Free Business Resource Workbench/);
 for(const slug of ['printify','printful','shopify','hostinger','highlevel','systeme-io'])for(const suffix of ['-implementation-workflow.csv','-prompt-library.txt']){const response=await fetch(base+'/downloads/'+slug+suffix);assert.equal(response.status,200,slug+suffix);assert.ok((await response.text()).length>200,slug+suffix+' missing resource data');}
 for(const [slug,id] of [['printify','printify-first-product-kit'],['printful','printful-sample-qa-kit'],['shopify','shopify-first-store-kit'],['hostinger','hosting-three-year-budget-kit'],['highlevel','highlevel-crm-readiness-kit'],['systeme-io','systeme-first-funnel-kit']]){for(const endpoint of ['/downloads/'+slug+'-implementation-workbook.xlsx','/download/'+id]){const response=await fetch(base+endpoint);assert.equal(response.status,200,endpoint);assert.equal(Buffer.from(await response.arrayBuffer()).subarray(0,2).toString(),'PK',endpoint+' must deliver real XLSX bytes');}}
 for(const slug of ['print-on-demand','ecommerce','website','kdp','automation']){const page=await fetch(base+'/launch-kits/'+slug);assert.equal(page.status,200);assert.match(await page.text(),/Free workbook/);for(const endpoint of ['/downloads/'+slug+'-business-launch-kit.xlsx','/download/launch-kit-'+slug]){const response=await fetch(base+endpoint);assert.equal(response.status,200,endpoint);assert.equal(Buffer.from(await response.arrayBuffer()).subarray(0,2).toString(),'PK',endpoint+' must deliver XLSX');}}
 const sitemap=await fetch(base+'/sitemap.xml');assert.equal(sitemap.status,200);const xml=await sitemap.text();for(const slug of ['print-on-demand','ecommerce','website','kdp','automation'])assert.ok(xml.includes('<loc>https://resources.bennietay.com/launch-kits/'+slug+'</loc>'));assert.ok(xml.includes('<loc>https://resources.bennietay.com/resource-centre</loc>'),'Resource centre sitemap missing');
 for(const p of marketplacePages())assert.equal(xml.includes('<loc>https://resources.bennietay.com/'+p.path+'</loc>'),!p.noindex,p.path+' sitemap indexing mismatch');
 for(const method of ['GET','POST']){
  const r=await fetch(base+'/api/admin/marketplace-offers',{method,headers:{'Content-Type':'application/json'},...(method==='POST'?{body:JSON.stringify({action:'publish',offer:{slug:'printify'}})}:{})});
  assert.ok([401,403,503].includes(r.status),'Unauthenticated offer '+method+' returned '+r.status);
 }
 const stage=await fetch(base+'/api/commercial-growth/launch-creative-stage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:'website',variant:0,reviewed:true,pngBase64:'fixture'})});assert.ok([401,403,503].includes(stage.status),'Unauthenticated creative hosting must be blocked');
 const image=await fetch(base+'/pins/launch-website-1-0123456789abcdef01234567.png');assert.ok([404,503].includes(image.status),'Unknown staged creative must fail closed');
 const publicOffers=await fetch(base+'/api/public/marketplace-offers');assert.ok([200,503].includes(publicOffers.status));const body=await publicOffers.json();if(publicOffers.ok){assert.ok(Array.isArray(body.offers));assert.ok(body.offers.every(o=>!('evidence' in o)));}else assert.ok(!body.offers||body.offers.length===0);
 const webhook=await fetch(base+'/api/revenue/stripe-webhook',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});assert.equal(webhook.status,400);
 console.log('PASS production bundle startup, public deep links and protected endpoints (no credentials).');
}finally{if(child.exitCode===null){child.kill('SIGTERM');await Promise.race([once(child,'exit'),new Promise(r=>setTimeout(r,1500))]);}}
