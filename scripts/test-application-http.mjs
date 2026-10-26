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
 assert.ok(partnerJson.programs.every(x=>!x.active && !x.approvalVerified),'No unapproved program may appear active');
 for(const path of ['/','/free-pod-resources','/toolkit','/products','/services','/tools']){
   const page=await probe(path,[200]);
   assert.match(page.text,/<html/i,path+' missing HTML');
 }
 await probe('/this-page-does-not-exist-qa',[404]);
 console.log('[isolated-http] Actual Express route checks passed:\n'+results.join('\n'));
} finally {await new Promise(resolve=>httpServer.close(resolve));}
