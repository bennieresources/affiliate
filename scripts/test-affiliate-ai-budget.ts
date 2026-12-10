import assert from 'node:assert/strict';
import {AI_LIMITS,checkAIRequest,nextCounter,reserveAIRequest,readAIBudget,recordAIRequest} from '../server/affiliateAIBudget.ts';
assert.throws(()=>checkAIRequest('unpriced-model','hello'),/not approved/);
assert.throws(()=>checkAIRequest('gemini-2.5-flash','汉'.repeat(9000)),/input limit/);
assert.throws(()=>nextCounter({calls:10,reservedMicros:300000},1000000,10),/exhausted/);
assert.throws(()=>nextCounter({calls:0,reservedMicros:990000},1000000,10),/exhausted/);
assert.throws(()=>nextCounter({calls:-1},1000000,10),/Invalid/);
assert.equal(AI_LIMITS.monthlyCalls*AI_LIMITS.reservationMicros,4500000);
class Store {
  rows = new Map<string,any>();
  chain = Promise.resolve();
  collection(name:string){return {doc:(id:string)=>{const key=name+'/'+id;return {key,get:async()=>({data:()=>this.rows.get(key)}),update:async(v:any)=>{if(!this.rows.has(key))throw Error('missing');this.rows.set(key,{...this.rows.get(key),...v});}}}}}
  runTransaction<T>(fn:(tx:any)=>Promise<T>):Promise<T>{
    const run=this.chain.then(async()=>{const writes:any[]=[];const result=await fn({get:(r:any)=>r.get(),set:(r:any,v:any,opts:any)=>writes.push([r.key,opts?.merge?{...this.rows.get(r.key),...v}:v]),create:(r:any,v:any)=>writes.push([r.key,v])});for(const [key,value] of writes)this.rows.set(key,value);return result;});
    this.chain=run.then(()=>undefined,()=>undefined);return run;
  }
}
const db=new Store(),now=new Date('2026-12-10T00:00:00Z');
const req={model:'gemini-2.5-flash',prompt:'verified evidence',itemId:'a',actor:'test'};
const attempts=await Promise.allSettled(Array.from({length:11},()=>reserveAIRequest(db,req,now)));
assert.equal(attempts.filter(a=>a.status==='fulfilled').length,10);
assert.equal(attempts.filter(a=>a.status==='rejected').length,1);
const first=attempts.find(a=>a.status==='fulfilled');
if(first?.status==='fulfilled')await recordAIRequest(db,first.value.id,'failed');
assert.equal((await readAIBudget(db,now)).daily.calls,10);
assert.equal((await readAIBudget(db,now)).daily.reservedMicros,300000);
assert.equal((await readAIBudget(db,new Date('2026-12-11T00:00:00Z'))).daily.calls,0);
await assert.rejects(()=>reserveAIRequest(null,req,now),/unavailable/);
console.log('PASS AI budget: concurrency, token/model restrictions, fail closed and no refund for failures');

const leaseDb=new Store();
leaseDb.rows.set('affiliate_os_content_queue/a',{status:'planned',updatedAt:null});
const leaseReq={...req,queueState:{status:'planned',updatedAt:null}};
const simultaneous=await Promise.allSettled([reserveAIRequest(leaseDb,leaseReq,now),reserveAIRequest(leaseDb,leaseReq,now)]);
assert.equal(simultaneous.filter(r=>r.status==='fulfilled').length,1);
assert.equal((await readAIBudget(leaseDb,now)).daily.calls,1);
leaseDb.rows.set('affiliate_os_content_queue/a',{status:'dismissed',updatedAt:null});
await assert.rejects(()=>reserveAIRequest(leaseDb,leaseReq,new Date(now.getTime()+200000)),/changed/);
leaseDb.rows.set('affiliate_os/control',{killSwitches:{externalRequests:true}});
await assert.rejects(()=>reserveAIRequest(leaseDb,req,now),/paused/);
