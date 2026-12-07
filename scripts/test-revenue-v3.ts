import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildRevenueV3,validateRevenueGoal,saveRevenueGoal} from '../server/revenueV3.ts';
import {saveProfitCosts} from '../server/growthProfitability.ts';

const now=new Date('2026-12-07T12:00:00Z');
const missing=buildRevenueV3({period:'2026-12'},now);
assert.equal(missing.profit,null);
assert.equal(missing.merchantReady,null);
assert.equal(missing.providerReady,false);
assert.ok(missing.actions.some(a=>a.id==='ledger'));
assert.ok(missing.actions.some(a=>a.id==='payment'));
assert.ok(!missing.actions.some(a=>a.id==='first-sale'));
assert.deepEqual(missing.actions.map(a=>a.priority),missing.actions.map(a=>a.priority).sort());
const fixture={period:'2026-11',profit:{costRecord:{reviewed:true},capped:false,orders:4,approvedAffiliateUsd:30,reviewedContributionUsd:120},
 goal:{targetUsd:200},portfolio:{rows:[{slug:'one',linked:true,approvalEvidenced:true,contract:{confirmed:true},metrics:{paidUsd:10,approvedUsd:20,transactions:1}},{slug:'two',linked:true,approvalEvidenced:false,contract:{confirmed:true}}],ledgerCapped:false},
 calls:{overdue:2},lifecycle:{delivery:{pending:0},recovery:{pending:0},needsReview:1},review:{generatedAt:now.toISOString(),issues:[]},
 payment:{checkedAt:now.toISOString(),providerStatus:'authenticated',livemode:true,products:[{id:'one',assetCheck:true}]},recoveryEnabled:false};
const ready=buildRevenueV3(fixture,now);
assert.equal(ready.merchantReady,1);assert.equal(ready.merchantTotal,2);assert.equal(ready.merchants![1].paidUsd,null);assert.equal(ready.goal!.remainingUsd,80);
assert.equal(ready.providerReady,true);assert.ok(ready.actions.some(a=>a.id==='calls'&&a.priority==='P0'));assert.ok(ready.actions.some(a=>a.id==='lifecycle'));assert.ok(ready.actions.some(a=>a.id==='recovery'));
assert.equal(buildRevenueV3({...fixture,profit:{...fixture.profit,reviewedContributionUsd:null}},now).goal!.remainingUsd,null);
assert.equal(buildRevenueV3({...fixture,payment:{...fixture.payment,livemode:false}},now).providerReady,false);
assert.equal(buildRevenueV3({...fixture,payment:{...fixture.payment,checkedAt:'2026-10-01T00:00:00Z'}},now).providerReady,false);
assert.ok(buildRevenueV3({...fixture,profit:{...fixture.profit,capped:true,orders:0,approvedAffiliateUsd:0}},now).actions.some(a=>a.id==='coverage'));
assert.ok(!buildRevenueV3({...fixture,profit:{...fixture.profit,capped:true,orders:0,approvedAffiliateUsd:0}},now).actions.some(a=>a.id==='first-sale'));
assert.deepEqual(validateRevenueGoal({period:'2026-11',targetUsd:100.129}),{period:'2026-11',targetUsd:100.13});
for(const value of [0,0.001,-1,Infinity,'100'])assert.throws(()=>validateRevenueGoal({period:'2026-11',targetUsd:value}));
assert.throws(()=>validateRevenueGoal({period:'../../private',targetUsd:100}));
class Store{
 rows=new Map<string,any>();
 collection(name:string){return {doc:(id:string)=>{const key=name+'/'+id;return {key,set:async(v:any)=>{this.rows.set(key,v)},get:async()=>({exists:this.rows.has(key),data:()=>this.rows.get(key)})}}}}
 async runTransaction(fn:any){const pending:any[]=[];const result=await fn({get:(r:any)=>r.get(),set:(r:any,v:any)=>pending.push([r.key,v])});for(const [key,value] of pending)this.rows.set(key,value);return result;}
}
const db=new Store();
const costs={period:'2026-11',costs:{paymentFees:1,advertising:2,softwareHosting:3,contentProduction:4,taxesOther:5,refundAdjustments:6},source:'Owner reconciliation statement',reviewed:true,expectedRevision:0};
assert.equal((await saveProfitCosts(db,costs,'test')).revision,1);
await assert.rejects(()=>saveProfitCosts(db,costs,'test'),/changed/);
assert.equal((await saveProfitCosts(db,{...costs,expectedRevision:1,costs:{...costs.costs,advertising:4}},'test')).revision,2);
assert.equal(db.rows.get('commercial_cost_period_revisions/2026-11-1').costs.advertising,2);
assert.equal(db.rows.get('commercial_cost_periods/2026-11').costs.advertising,4);
await saveRevenueGoal(db,{period:'2026-11',targetUsd:300},'test');assert.equal(db.rows.get('revenue_v3_goals/2026-11').targetUsd,300);
const server=readFileSync('server.ts','utf8');
assert.match(server,/'\/api\/commercial-growth\/revenue-v3',requireDb,requireAdmin/);
assert.match(server,/'\/api\/commercial-growth\/revenue-goal',requireDb,requireAdmin/);
const link=readFileSync('src/components/common/RevenueTurnaround.tsx','utf8');
assert.match(link,/referrerPolicy:'no-referrer'/);
assert.match(link,/rel="noreferrer"/);
console.log('PASS Revenue V3: guarded goals, monthly ledger revision integrity, missing-data handling, priority action generation, merchant readiness, provider freshness and receipt referrer safeguards.');
