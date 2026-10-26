// Read-only deployed smoke test: no purchases, email sends, clicks or record mutations.
import assert from 'node:assert/strict';
const raw=process.env.BASE_URL;
assert.ok(raw,'Set BASE_URL to an HTTPS preview or production origin');
const base=new URL(raw);
assert.ok(base.protocol==='https:' || (base.protocol==='http:' && ['localhost','127.0.0.1'].includes(base.hostname)),'Use HTTPS');
const checked=[];
async function read(path,expected,marker){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch(new URL(path,base),{redirect:'manual',signal:controller.signal});
  assert.ok(expected.includes(response.status),path+': HTTP '+response.status);
  const body=await response.text();
  if(marker)assert.ok(body.toLowerCase().includes(marker.toLowerCase()),path+' expected '+marker);
  checked.push(path+': '+response.status);
  return body;
 }finally{clearTimeout(timeout)}
}
for(const path of ['/','/free-pod-resources','/toolkit','/products','/tools','/services','/pod-profit-calculator','/print-on-demand']) await read(path,[200],'<html');
const health=JSON.parse(await read('/api/health',[200],'"status"'));
assert.equal(health.status,'ok','Backend/DB not ready');
const rev=JSON.parse(await read('/api/revenue/status',[200],'"checkoutReady"'));
assert.equal(typeof rev.checkoutReady,'boolean');
for(const path of ['/api/admin/verify','/api/lead-delivery/status']) await read(path,[401,403],null);
await read('/sitemap.xml',[200],'<urlset');
await read('/feed.xml',[200],'<rss');
console.log('Read-only E2E smoke passed:\n'+checked.join('\n'));
