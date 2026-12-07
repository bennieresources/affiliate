import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildProfitability,validateCostRecord} from '../server/growthProfitability.ts';
import {assertAllocationBudget,buildAllocatedPerformance,validateAllocations,saveAllocations,makeDailySnapshot,revenueCampaignDrafts,saveRevenueCampaign} from '../server/revenueOperations.ts';
const now=new Date('2026-12-07T12:00:00Z');
const costs={...validateCostRecord({period:'2026-12',costs:{paymentFees:5,advertising:10,softwareHosting:3,contentProduction:2,taxesOther:0,refundAdjustments:0},source:'Actual owner statement',reviewed:false}),revision:2};
const order={id:'cs_live_fixture12345678',productId:'kdp-publishing-planner',status:'paid',currency:'USD',grossAmountCents:2090,subtotalAmountCents:1900,livemode:true,createdAt:'2026-12-03T00:00:00Z',source:'pinterest',campaign:'v3_book'};
const profit=buildProfitability('2026-12',[order],[],costs,false,now);
assert.equal(profit.products[0].subtotalUsd,19);assert.equal(profit.campaigns[0].subtotalUsd,19);
const input={period:'2026-12',expectedRevision:0,costRevision:2,confirmed:true,evidence:'Reconciled owner costs',rows:[{kind:'product',productId:order.productId,costUsd:10},{kind:'campaign',source:'pinterest',campaign:'v3_book',costUsd:5},{kind:'product',productId:'digital-offer-starter',costUsd:5}]};
const record=validateAllocations(input);assertAllocationBudget(record.rows,costs.costs);
assert.throws(()=>validateAllocations({...input,rows:[input.rows[0],input.rows[0]]}),/Duplicate/);
assert.throws(()=>validateAllocations({...input,rows:[{...input.rows[0],costUsd:1.001}]}));
assert.throws(()=>assertAllocationBudget(validateAllocations({...input,rows:[{...input.rows[0],costUsd:21}]}).rows,costs.costs));
assert.throws(()=>assertAllocationBudget(validateAllocations({...input,rows:[{...input.rows[1],costUsd:11}]}).rows,costs.costs));
const output=buildAllocatedPerformance(profit,record);
assert.equal(output.allocationCurrent,true);
const product=output.products.find(r=>r.id===order.productId);
assert.equal(product.allocatedContributionUsd,9);assert.equal(product.roiPct,90);
assert.equal(output.products.find(r=>r.id==='digital-offer-starter').roiPct,-100);
assert.equal(output.campaigns[0].roas,3.8);
assert.equal(buildAllocatedPerformance(profit,{...record,costRevision:1}).products.find(r=>r.id===order.productId).roiPct,null);
assert.equal(buildAllocatedPerformance({...profit,capped:true},record).products.find(r=>r.id===order.productId).roiPct,null);
assert.equal(buildAllocatedPerformance(profit,null).products.find(r=>r.id===order.productId).allocatedCostUsd,null);
const snap=makeDailySnapshot(profit,{targetUsd:100},now);
assert.equal(snap.day,'2026-12-07');assert.equal(snap.provisionalContributionUsd,-1);
assert.equal(makeDailySnapshot({...profit,capped:true},null,now).provisionalContributionUsd,null);
assert.throws(()=>makeDailySnapshot({...profit,period:'2026-11'},null,now));
assert.equal(revenueCampaignDrafts.length,16);
assert.equal(new Set(revenueCampaignDrafts.map(d=>d.id)).size,16);
for(const d of revenueCampaignDrafts){const url=new URL(d.url);assert.equal(url.origin,'https://resources.bennietay.com');assert.equal(url.searchParams.get('utm_source'),d.channel);assert.equal(url.searchParams.get('rt'),d.funnel);}
class Store{
 rows=new Map<string,any>();
 collection(name:string){return {doc:(id:string)=>{const key=name+'/'+id;return {key,get:async()=>({exists:this.rows.has(key),data:()=>this.rows.get(key)})}}}}
 async runTransaction(fn:any){const pending:any[]=[];const result=await fn({get:(r:any)=>r.get(),set:(r:any,v:any)=>pending.push([r.key,v])});for(const [key,value] of pending)this.rows.set(key,value);return result;}
}
const db=new Store();db.rows.set('commercial_cost_periods/2026-12',costs);
assert.equal((await saveAllocations(db,input,'test')).revision,1);
await assert.rejects(()=>saveAllocations(db,input,'test'),/changed/);
await saveAllocations(db,{...input,expectedRevision:1},'test');assert.ok(db.rows.has('revenue_cost_allocation_revisions/2026-12-1'));
const id='pod-margin-pinterest';
await assert.rejects(()=>saveRevenueCampaign(db,{id,status:'published_recorded',confirmed:true,evidence:'https://www.pinterest.com/pin/123/'},'test'),/Approve/);
await saveRevenueCampaign(db,{id,status:'approved',confirmed:true},'test');
await assert.rejects(()=>saveRevenueCampaign(db,{id,status:'published_recorded',confirmed:true,evidence:'https://pinterest.com.example.org/pin/123/'},'test'));
await saveRevenueCampaign(db,{id,status:'published_recorded',confirmed:true,evidence:'https://www.pinterest.com/pin/123/?secret=redact'},'test');
assert.equal(db.rows.get('revenue_campaign_execution/'+id).evidence,'https://www.pinterest.com/pin/123/');
await assert.rejects(()=>saveRevenueCampaign(db,{id,status:'draft',confirmed:true},'test'),/cannot be reset/);
const server=readFileSync('server.ts','utf8');
for(const route of ['revenue-operations','revenue-allocations','revenue-snapshot','revenue-campaigns','revenue-campaign-state'])assert.ok(server.includes("'/api/commercial-growth/"+route+"',requireDb,requireAdmin"));
assert.match(server,/dailyProfit=await captureDailyProfit\(db\)/);
console.log('PASS revenue operations: tax-exclusive attribution, cost ceilings, revision protection, missing data, snapshots, tracked drafts and authenticated owner approval.');
