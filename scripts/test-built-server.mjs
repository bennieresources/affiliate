import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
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
 for(const p of ['/api/commercial-growth/readiness','/api/commercial-growth/cycle-health','/api/commercial-growth/scheduled-drafts','/api/commercial-growth/profit?period=2026-10','/api/commercial-opportunities/overview','/api/revenue/download?session_id=invalid&file=complete-pod-operating-kit.zip']){
  const r=await fetch(base+p);assert.ok([400,401,403,404,503].includes(r.status),p+' unexpected '+r.status);assert.ok(!String(r.headers.get('content-type')).includes('application/zip'));
 }
 const webhook=await fetch(base+'/api/revenue/stripe-webhook',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});assert.equal(webhook.status,400);
 console.log('PASS production bundle startup, public deep links and protected endpoints (no credentials).');
}finally{if(child.exitCode===null){child.kill('SIGTERM');await Promise.race([once(child,'exit'),new Promise(r=>setTimeout(r,1500))]);}}
