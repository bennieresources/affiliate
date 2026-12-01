import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {classifyCluster,clusterDefinitions,queueBlueprintBatch} from '../server/growthBlueprint.ts';
import {normalizeReleases,releaseSources,runLaunchWatch,setLaunchWatch} from '../server/launchWatch.ts';
import {buildProfitability,monthRange,validateCostRecord} from '../server/growthProfitability.ts';
import {getDigitalProduct,DIGITAL_PRODUCTS} from '../src/data/digitalProducts.ts';
import {getMiniProductFiles} from '../server/miniProductAssets.ts';
import {getPurchasedProduct} from '../server/revenueAutopilot.ts';
import {reviewSerpRecord,releaseCandidate} from '../server/researchIntake.ts';
import {validateXCopy} from '../server/socialPublishing.ts';
import {parseKeywordOverview,parseSerpSignals} from '../server/keywordResearchAutomation.ts';
import {validateArticle,renderOrganicPage} from '../server/organicEngine.ts';
import {normalizeVercelGenericApiPath} from '../server/vercelGenericApiPath.ts';

assert.equal(clusterDefinitions.length,8);
assert.equal(classifyCluster('mailerlite pricing','mailerlite'),'email-audience');
assert.equal(classifyCluster('thinkific course pricing','thinkific'),'course-commerce');
assert.equal(classifyCluster('make pricing credits','make'),'automation');
assert.equal(classifyCluster('kdp royalty calculator',''),'publishing');
assert.equal(classifyCluster('digital product pricing',''),'digital-products');
assert.equal(classifyCluster('printify cost','printify'),'pod-economics');
assert.equal(classifyCluster('etsy fees','shopify'),'marketplace-decisions');
await assert.rejects(()=>queueBlueprintBatch(null,{ids:['a','a']},'test'),/distinct/);

const now=new Date('2026-11-27T12:00:00Z');
const keywordFixture={status_code:20000,cost:0.01,tasks:[{status_code:20000,result:[{location_code:2840,language_code:'en',items:[{keyword:'book planner',keyword_info:{last_updated_time:'2026-11-20T00:00:00Z',search_volume:100,cpc:1.2},keyword_properties:{keyword_difficulty:8}},{keyword:'unknown',keyword_info:{search_volume:10}}]}]}]};
const parsed=parseKeywordOverview(keywordFixture,['book planner','unknown','omitted'],'US',now);
assert.equal(parsed.returned,1);
assert.equal(parsed.requested,3);
assert.equal(parsed.rows[0].volume,100);
assert.equal(parsed.rows[0].difficulty,8);
assert.equal(parsed.rows[0].observedAt,'2026-11-20');
assert.equal(parsed.rows[0].competitors.length,0);
assert.throws(()=>parseKeywordOverview({status_code:40000},['test'],'US',now));
const serpFixture={status_code:20000,tasks:[{status_code:20000,data:{location_code:2840,language_code:'en'},result:[{keyword:'book planner',items:[{type:'organic',title:'Example',url:'https://example.com/a',rank_group:1},{type:'paid',title:'Ad',url:'https://example.com/ad'},{type:'organic',title:'Duplicate',url:'https://example.com/a'}]}]}]};
assert.equal(parseSerpSignals(serpFixture,'book planner','US',now).results.length,1);
assert.equal(parseSerpSignals(serpFixture,'book planner','GB',now).results.length,0);
assert.equal(validateXCopy('Read the guide','https://resources.bennietay.com/learn/book-planner?utm_source=x'),'Read the guide https://resources.bennietay.com/learn/book-planner?utm_source=x');
assert.throws(()=>validateXCopy('Text','https://example.com/learn/book-planner'));
assert.throws(()=>validateXCopy('https://example.com','https://resources.bennietay.com/learn/book-planner'));
assert.throws(()=>validateXCopy('a'.repeat(129),'https://resources.bennietay.com/learn/book-planner'));
const article={slug:'book-planner-guide',title:'Book planning with actual costs',description:'A practical guide to choosing a book budget with real source evidence and transparent calculations.',keyword:'book planner',body:'## First\n'+('Useful evidence. '.repeat(180))+'\n## Second\n## Third',program:'owned-kdp' as const,sources:[{label:'KDP',url:'https://kdp.amazon.com/'}],status:'approved' as const,publishAt:now.toISOString(),updatedAt:now.toISOString(),revision:1};
validateArticle(article);
assert.throws(()=>validateArticle({...article,body:article.body+' [VERIFY: check price]'}));
const ownedHtml=renderOrganicPage([],{...article,status:'published',publishedAt:now.toISOString()});
assert.ok(ownedHtml.includes('/products/kdp-publishing-planner?'));
assert.ok(!ownedHtml.includes('/go/owned-kdp'));
const source=releaseSources[0];
const release={tag_name:'v1.0.0',html_url:'https://github.com/'+source.repo+'/releases/tag/v1.0.0',published_at:'2026-11-26T00:00:00Z',name:'Fixture release',body:'Fixture notes'};
const signals=normalizeReleases(source,[release,{...release,draft:true},{...release,prerelease:true},{...release,html_url:'https://example.com/release'},{...release,published_at:'2026-01-01T00:00:00Z'},{...release,published_at:'2027-01-01T00:00:00Z'}],now);
assert.equal(signals.length,1);
const reviewed={reviewed:true,url:'https://example.com/a',notes:'Actual comparison page omits the requested cost scenario.'};
const run={status:'complete',mode:'competitor',query:'book planner',market:'US',checkedAt:now.toISOString(),results:[{url:reviewed.url}]};
const intake=reviewSerpRecord(run,reviewed,now);
assert.equal(intake.kind,'evidence');
if(intake.kind==='evidence'){assert.equal(intake.record.volume,null);assert.equal(intake.record.competitors[0].url,reviewed.url);}
assert.throws(()=>reviewSerpRecord(run,{...reviewed,reviewed:false},now));
assert.throws(()=>reviewSerpRecord(run,{...reviewed,url:'https://example.com/other'},now));
assert.throws(()=>reviewSerpRecord({...run,mode:'affiliate'},reviewed,now));
const offer=reviewSerpRecord({...run,mode:'affiliate'},{...reviewed,officialPageConfirmed:true,officialUrl:'https://example.org/partners',slug:'example-offer',name:'Example',category:'software'},now);
assert.equal(offer.kind,'offer');
const releaseIntake=releaseCandidate(signals[0],{reviewed:true,slug:'reviewed-release',title:'Review the release with a practical use case',query:'release use case',program:'owned-digital',intent:'commercial',effort:2,format:'guide',notes:'Reviewed official notes and identified audience needs.'});
assert.equal(releaseIntake.releaseSource.id,signals[0].id);
assert.throws(()=>releaseCandidate(signals[0],{reviewed:false}));
assert.equal(signals[0].status,'research_required');
assert.equal(normalizeReleases(source,[release],now)[0].id,signals[0].id);
class FakeDb{
 rows=new Map<string,any>();
 collection(name:string){return {doc:(id:string)=>this.doc(name+'/'+id)};}
 doc(path:string){return {path,get:async()=>({exists:this.rows.has(path),data:()=>this.rows.get(path)}),set:async(v:any)=>{this.rows.set(path,v);}};}
 async runTransaction(fn:any){return fn({get:(r:any)=>r.get(),create:(r:any,v:any)=>this.rows.set(r.path,v)});}
}
const db=new FakeDb();
const fakeFetch=async(url:any)=>{const repo=String(url).split('/repos/')[1].split('/releases')[0];return new Response(JSON.stringify([{...release,html_url:'https://github.com/'+repo+'/releases/tag/v1.0.0'}]),{status:200});};
const beforeEnable=await runLaunchWatch(db,'scheduler',fakeFetch as typeof fetch,now);
assert.ok('skipped' in beforeEnable && beforeEnable.skipped,'Disabled schedule must skip');
await setLaunchWatch(db,{enabled:true},'test');
const firstRun=await runLaunchWatch(db,'admin',fakeFetch as typeof fetch,now);
assert.ok('added' in firstRun,'Manual launch watch should run');
assert.equal(firstRun.added,releaseSources.length);
const secondRun=await runLaunchWatch(db,'admin',fakeFetch as typeof fetch,now);
assert.ok('added' in secondRun,'Manual launch watch should run again');
assert.equal(secondRun.added,0);
const scheduledRun=await runLaunchWatch(db,'scheduler',fakeFetch as typeof fetch,now);
assert.ok('skipped' in scheduledRun && scheduledRun.skipped,'Schedule without consent must skip');
assert.throws(()=>normalizeReleases(source,{},now),/Unexpected/);

for(const id of ['kdp-publishing-planner','digital-product-launch-planner']){
 const product=getDigitalProduct(id)!;
 assert.equal(product.priceCents,1900);
 assert.equal(product.sheets,16);
 const files=getMiniProductFiles(id);
 assert.equal(Object.keys(files.files).filter(n=>n.endsWith('.csv')).length,16);
 assert.ok(files.files['START-HERE.html'].includes('CUSTOMER EDITION'));
 assert.equal(files.workbook.subarray(0,2).toString(),'PK');
 assert.equal(files.bundle.subarray(0,2).toString(),'PK');
 const session={mode:'payment',status:'complete',payment_status:'paid',metadata:{productId:id},currency:'usd',amount_total:1900};
 assert.equal(getPurchasedProduct(session)?.id,id);
 assert.equal(getPurchasedProduct({...session,amount_total:1800}),null);
 assert.equal(getPurchasedProduct({...session,payment_status:'unpaid'}),null);
}
assert.equal(DIGITAL_PRODUCTS.length,9);

const costs=validateCostRecord({period:'2026-10',costs:{paymentFees:2,advertising:5,softwareHosting:3,contentProduction:4,taxesOther:1,refundAdjustments:0},source:'Reconciled fixture statement',reviewed:true});
const order={id:'cs_live_fixture12345678',productId:'kdp-publishing-planner',status:'paid',currency:'USD',grossAmountCents:2090,subtotalAmountCents:1900,livemode:true,createdAt:'2026-10-10T00:00:00Z'};
const commission={status:'approved',amount:10,currency:'USD',source:'network_webhook',verificationStatus:'merchant_verified',timestamp:'2026-10-11T00:00:00Z'};
const report=buildProfitability('2026-10',[order,{...order,id:'cs_test_fixture12345678',livemode:false},{...order,id:'cs_live_refunded123456',status:'refunded'}],[commission],costs,false,now);
assert.equal(report.orders,1);
assert.equal(report.grossProductUsd,20.9);
assert.equal(report.productSubtotalUsd,19);
assert.equal(report.approvedAffiliateUsd,10);
assert.equal(report.paidAffiliateUsd,0);
assert.equal(report.reversed,1);
assert.equal(report.excludedTestOrUnknown,1);
assert.equal(report.reviewedContributionUsd,14);
assert.equal(buildProfitability('2026-10',[order],[commission],null,false,now).reviewedContributionUsd,null);
assert.equal(buildProfitability('2026-10',[order],[commission],costs,true,now).reviewedContributionUsd,null);
assert.equal(buildProfitability('2026-10',[{...order,subtotalAmountCents:null}],[commission],costs,false,now).reviewedContributionUsd,null);
assert.equal(buildProfitability('2026-10',[order],[{...commission,currency:'EUR'}],costs,false,now).reviewedContributionUsd,null);
assert.equal(buildProfitability('2026-11',[],[],{...costs,period:'2026-11'},false,now).reviewedContributionUsd,null);
assert.throws(()=>validateCostRecord({...costs,costs:{...costs.costs,advertising:-1}}),/nonnegative/);
assert.throws(()=>monthRange('2026-13'));
assert.equal(normalizeVercelGenericApiPath({url:'/api/__dispatch?__api_route=commercial-growth%2Fprofit&period=2026-10'}),'/api/commercial-growth/profit?period=2026-10');

const server=readFileSync(new URL('../server.ts',import.meta.url),'utf8');
for(const route of ['blueprint','blueprint-queue','launch','launch-run','launch-settings','distribution','distribution-run','profit','profit-costs','keywords','keyword-settings','keyword-run','serp','serp-settings','serp-run','serp-review','launch-register','x-status','x-publish'])assert.ok(server.includes("'/api/commercial-growth/"+route+"',requireDb,requireAdmin"),route+' missing authorization');
assert.match(server,/runLaunchWatch\(db,'scheduler'\)/);
const panel=readFileSync(new URL('../src/components/admin/OrganicTrafficPanel.tsx',import.meta.url),'utf8');
assert.match(panel,/<CommercialGrowthPanel/);
const traffic=readFileSync(new URL('../server/trafficAutopilot.ts',import.meta.url),'utf8');
assert.match(traffic,/return reportableCommission\(item\)/);
assert.match(traffic,/validSearch/);
assert.match(traffic,/review_scale_candidate/);
const routes=readFileSync(new URL('./prerender.js',import.meta.url),'utf8');
assert.match(routes,/commercialV2Products\.map\(p=>\(\{path:'products\/'\+p.slug/);for(const p of DIGITAL_PRODUCTS.slice(0,5))assert.ok(routes.includes('products/'+p.slug),p.slug+' missing prerender');assert.equal(DIGITAL_PRODUCTS.filter(p=>p.priceCents===999).length,3);
console.log('PASS commercial growth: blueprint, release deduplication and schedule gate, product entitlements, verified revenue and cost reconciliation, authenticated routes.');
