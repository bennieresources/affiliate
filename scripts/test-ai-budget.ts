import assert from 'node:assert/strict';
import {
  AI_MODEL, quoteAIRequest, measuredAICost, updateAIBudget, reserveAIRequest,
  completeAIRequest, flagAIRequestUnknown, getAIBudgetOverview, callBudgetedOpenAI
} from '../server/aiBudget.ts';

/** In-memory serializable transaction fixture: tests concurrency without touching Neon. */
class BudgetMemoryStore {
  private docs=new Map<string,any>();
  private gate=Promise.resolve();
  collection(collection:string) {
    return {doc:(id:string)=>{
      const path=collection+'/'+id;
      return {path,async get(){const data=store.docs.get(path);
        return {exists:data!==undefined,data:()=>data===undefined?undefined:structuredClone(data)};}};
    }};
  }
  async runTransaction<T>(fn:(tx:any)=>Promise<T>) {
    const previous=this.gate;
    let unlock!:()=>void;
    this.gate=new Promise<void>(resolve=>unlock=resolve);
    await previous;
    const writes:Array<()=>void>=[];
    const tx={
      get:async(ref:any)=>{const data=this.docs.get(ref.path);
        return {exists:data!==undefined,data:()=>data===undefined?undefined:structuredClone(data)};},
      set:(ref:any,value:any)=>writes.push(()=>this.docs.set(ref.path,structuredClone(value))),
      update:(ref:any,value:any)=>writes.push(()=>{
        if(!this.docs.has(ref.path)) throw new Error('Document not found');
        this.docs.set(ref.path,{...this.docs.get(ref.path),...structuredClone(value)});
      }),
      create:(ref:any,value:any)=>writes.push(()=>{
        if(this.docs.has(ref.path)) throw new Error('Document already exists');
        this.docs.set(ref.path,structuredClone(value));
      })
    };
    try {const result=await fn(tx);for(const write of writes)write();return result;}
    finally{unlock();}
  }
}
const store:any=new BudgetMemoryStore();
const request={operation:'draft' as const,model:AI_MODEL,prompt:'Write a factual purchasing guide',maxOutputTokens:4500,maxWebSearchCalls:0};
const start=new Date('2026-10-28T08:00:00Z');
const nextMonth=new Date('2026-11-01T00:00:00Z');

assert.throws(()=>quoteAIRequest('test',4500,0,'gpt-5-mini'),/restricted/);
assert.throws(()=>quoteAIRequest('A'.repeat(24001),4500,0,AI_MODEL),/too large/);
assert.throws(()=>quoteAIRequest('text',4500,2,AI_MODEL),/single/);
assert.ok(quoteAIRequest(request.prompt,4500,0,AI_MODEL).reservedMicros > 0);
assert.ok(measuredAICost({usage:{input_tokens:1500,output_tokens:1000},output:[]},0).accountedMicros > 0);
assert.ok(measuredAICost({usage:{input_tokens:1500,output_tokens:1000},output:[{type:'web_search_call'}]},1).accountedMicros > 10000);
assert.throws(()=>measuredAICost({usage:{input_tokens:900}},0),/lacks trustworthy/);
assert.equal((await getAIBudgetOverview(store,start)).status,'paused');
assert.equal((await getAIBudgetOverview(store,start)).monthlyLimitUsd,5,'new installs default to a paused five-dollar monthly cap');
await assert.rejects(()=>reserveAIRequest(store,request,start),/paused/);

await assert.rejects(()=>updateAIBudget(store,{enabled:true,monthlyLimitUsd:0},'admin',start),/positive/);
await assert.rejects(()=>updateAIBudget(store,{enabled:true,monthlyLimitUsd:0.001},'admin',start),/valid USD/);
await updateAIBudget(store,{enabled:true,monthlyLimitUsd:0.03},'admin',start);
const reservations=await Promise.allSettled([
  reserveAIRequest(store,request,start),reserveAIRequest(store,request,start)
]);
assert.equal(reservations.filter(x=>x.status==='fulfilled').length,1,'only one concurrent reservation may succeed');
assert.equal(reservations.filter(x=>x.status==='rejected').length,1);
const one=reservations.find(x=>x.status==='fulfilled') as PromiseFulfilledResult<any>;
let status=await getAIBudgetOverview(store,start);
assert.equal(status.calls,1);
assert.ok(status.reservedUsd > 0);
assert.ok(status.remainingUsd < 0.03);
await assert.rejects(()=>updateAIBudget(store,{enabled:true,monthlyLimitUsd:0.01},'admin',start),/below usage/);

await completeAIRequest(store,one.value,{status:'completed',usage:{input_tokens:1000,output_tokens:800},output:[]},start);
const settled=await getAIBudgetOverview(store,start);
assert.equal(settled.calls,1);
assert.equal(settled.reservedUsd,0);
assert.ok(settled.spentUsd > 0);
assert.ok(settled.estimatedProviderCostUsd < settled.spentUsd);
await completeAIRequest(store,one.value,{status:'completed',usage:{input_tokens:1000,output_tokens:800},output:[]},start);
assert.equal((await getAIBudgetOverview(store,start)).spentUsd,settled.spentUsd,'settlement is idempotent');

const inNovember=await reserveAIRequest(store,request,nextMonth);
await flagAIRequestUnknown(store,inNovember,'TimeoutError',nextMonth);
const november=await getAIBudgetOverview(store,nextMonth);
assert.equal(november.uncertainCalls,1);
assert.equal(november.reservedUsd,inNovember.reservedMicros / 1e6);
assert.equal((await getAIBudgetOverview(store,start)).spentUsd,settled.spentUsd,'UTC monthly accounting remains separate');
await updateAIBudget(store,{enabled:false,monthlyLimitUsd:0.03},'admin',nextMonth);
await assert.rejects(()=>reserveAIRequest(store,request,nextMonth),/paused/);

// Verify fail-closed gate prevents external HTTP calls when the budget blocks.
const originalFetch=globalThis.fetch,originalKey=process.env.OPENAI_API_KEY;
let outboundCalls=0;
process.env.OPENAI_API_KEY='unit-test-never-call-real-api';
globalThis.fetch=async()=>{outboundCalls++;return new Response('{}',{status:200});};
try {
  await assert.rejects(()=>callBudgetedOpenAI(store,{...request,requestBody:{input:request.prompt},timeoutMs:100}),/paused/);
  assert.equal(outboundCalls,0,'paused budget must not contact OpenAI');
} finally {
  globalThis.fetch=originalFetch;
  if(originalKey===undefined)delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY=originalKey;
}

console.log('AI budget tests passed: fail closed, concurrent limits, pause, idempotent settlement, uncertainty, UTC rollover.');
