import assert from 'node:assert/strict';
import {buildStaticDistribution,createNewDistribution,distributionPath,assertDistributionDestination,dedupeMeasuredClicks} from '../server/acquisitionPipeline.ts';
import {persistCallApplication,updateCallApplication,summarizeCalls,sanitizeCallAttribution,callDueAt,safeBookingUrl} from '../server/callsPipeline.ts';
import {validateXCopy} from '../server/socialPublishing.ts';
import {validatePin} from '../server/pinterestPublishing.ts';
class DB{
 rows=new Map<string,any>();
 collection(name:string){return {doc:(id:string)=>({path:name+'/'+id,get:async()=>this.snap(name+'/'+id)})};}
 snap(path:string){return {exists:this.rows.has(path),data:()=>this.rows.get(path)};}
 async runTransaction(fn:any){return fn({get:async(r:any)=>this.snap(r.path),create:(r:any,v:any)=>{assert.ok(!this.rows.has(r.path));this.rows.set(r.path,v)},update:(r:any,v:any)=>this.rows.set(r.path,{...this.rows.get(r.path),...v})});}
}
const db=new DB(),now=new Date('2026-11-27T12:00:00Z');
const drafts=buildStaticDistribution(now);
assert.equal(drafts.length,49);assert.equal(new Set(drafts.map(r=>r.id)).size,49);
const launch=drafts.filter(r=>r.destinationPath.startsWith('/launch-kits/'));assert.equal(launch.length,25);assert.equal(launch.filter(r=>r.channel==='pinterest').length,15);for(const r of launch){assert.equal(distributionPath(r.destinationUrl),r.destinationPath);if(r.channel==='pinterest'){assert.equal(r.assetStatus,'master_ready_for_export');assert.match((r as any).creativeMaster,/^\/marketing\/launch-[a-z-]+-[1-3]\.svg$/);}}
assert.equal((await createNewDistribution(db,drafts,3)).created,3);
assert.equal((await createNewDistribution(db,drafts,3)).created,3);
assert.equal(db.rows.size,6);
assert.equal(distributionPath(drafts[0].destinationUrl),drafts[0].destinationPath);
assert.throws(()=>distributionPath('https://evil.example/services'));
assert.throws(()=>distributionPath('https://resources.bennietay.com/admin'));
await db.runTransaction((tx:any)=>assertDistributionDestination(tx,db,drafts[0]));
await assert.rejects(()=>db.runTransaction((tx:any)=>assertDistributionDestination(tx,db,{...drafts[0],destinationPath:'/services'})));
assert.match(validateXCopy('Compare the real cost',drafts[0].destinationUrl),/highlevel-pricing-total-cost/);
assert.equal(validatePin({title:'Cost checklist',description:'Compare costs',altText:'Checklist',imageUrl:'https://resources.bennietay.com/images/check.png'},drafts[1]).link,drafts[1].destinationUrl);
assert.equal(dedupeMeasuredClicks([{clickId:'a'},{clickId:'a'},{clickId:'b'}]).length,2);
assert.equal(callDueAt(now),'2026-12-01T12:00:00.000Z');
assert.equal(safeBookingUrl('javascript:alert(1)'),'');
assert.equal(sanitizeCallAttribution({analyticsConsent:false,trafficSource:'pinterest'}).source,'services-page');
assert.equal(sanitizeCallAttribution({analyticsConsent:true,trafficSource:'pinterest',landingPage:'/learn/valid',campaign:'c'}).landingPage,'/learn/valid');
const application={name:'Fixture',email:'fixture@example.com',service:'seo-audit',goal:'A representative test application',source:'pinterest'};
const one=await persistCallApplication(db,application,'test-idempotency-key-1',now);
const two=await persistCallApplication(db,application,'test-idempotency-key-1',now);
assert.ok(one.created);assert.equal(two.created,false);assert.equal(one.record.id,two.record.id);
await assert.rejects(()=>persistCallApplication(null,application,'test-idempotency-key-1',now));
await assert.rejects(()=>updateCallApplication(db,one.record.id,{collectedRevenue:-1},now));
const updated=await updateCallApplication(db,one.record.id,{status:'booked',followUpNote:'Fixture only; no contact made'},now);
assert.equal(updated.bookedAt,now.toISOString());
assert.equal(summarizeCalls([updated],now).booked,1);
assert.equal(summarizeCalls([{id:'legacy',status:'new'}],now).overdue,0);
assert.equal(updated.lastReviewedAt,now.toISOString());
assert.equal(updated.lastContactedAt,undefined);
console.log('PASS traffic acquisition queue, safe static distribution, deduplication and durable calls capture.');

import {normalizeShopifyChangelog} from '../server/launchWatch.ts';
import {launchResearchHypothesis} from '../server/launchResearchPipeline.ts';
const xml='<rss><channel><item><title>New checkout customization for merchants</title><link>https://shopify.dev/changelog/checkout-customization</link><pubDate>Thu, 26 Nov 2026 12:00:00 GMT</pubDate><description>Official change</description></item></channel></rss>';
const signal=normalizeShopifyChangelog(xml,now)[0];assert.ok(signal);assert.equal(launchResearchHypothesis(signal)?.program,'shopify');assert.equal(launchResearchHypothesis({...signal,title:'API version deprecation'}),null);assert.throws(()=>normalizeShopifyChangelog('<!DOCTYPE rss><rss/>',now));assert.equal(normalizeShopifyChangelog(xml.replace('shopify.dev','evil.example'),now).length,0);
console.log('PASS merchant-facing launch feed and bounded research candidate validation.');
