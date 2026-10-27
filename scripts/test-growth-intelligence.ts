import assert from 'node:assert/strict';
import { assessOrganicGrowth } from '../server/growthIntelligence.ts';
import { organicProductRecommendation } from '../server/organicEngine.ts';
import { summarizeSearchDateRows } from '../server/trafficEngine.ts';
import type { OrganicArticle } from '../src/types/organic.ts';

const base: OrganicArticle = {
  slug:'etsy-pod-margin-workbook', title:'A practical Etsy POD pricing worksheet',
  description:'A seller worksheet for comparing production, shipping, fees, returns and the actual contribution of each sale.',
  keyword:'etsy print on demand pricing', coverImage:undefined, program:'printify',
  sources:[{label:'Etsy help',url:'https://help.etsy.com/'}],
  body:'Example workbook with original unit-cost calculations and source references.',
  status:'published', publishAt:'2026-01-01T05:00:00Z', publishedAt:'2026-01-02T05:00:00Z',
  updatedAt:'2026-06-01T00:00:00.000Z',revision:3,
};
const report = {isLiveGsc:true,opportunities:[
  {page:'https://resources.bennietay.com/learn/etsy-pod-margin-workbook', query:'etsy pod pricing', impressions:140,clicks:1,ctr:0.7,position:8},
  {page:'https://another.example/learn/etsy-pod-margin-workbook', query:'unrelated', impressions:800,ctr:0.1,position:10},
]};
const health=assessOrganicGrowth([base],report,new Date('2026-10-27T05:00:00.000Z'));
assert.equal(health.publishedCount,1);
assert.equal(health.approvedCount,0);
assert.equal(health.gscConnected,true);
assert.ok(health.issues.some(x=>x.kind==='missing_social_image'));
assert.ok(health.issues.some(x=>x.kind==='content_refresh'));
assert.ok(health.issues.some(x=>x.kind==='low_search_ctr'));
assert.ok(health.issues.every(x=>x.reviewRequired));
const next=assessOrganicGrowth([base,{...base,slug:'approved-playbook',status:'approved',keyword:'unrelated',coverImage:'/og-image.png'}],report);
assert.equal(next.approvedCount,1);
assert.ok(next.nextScheduledAt);
const duplicate=assessOrganicGrowth([base,{...base,slug:'another-pod-margin-worksheet',coverImage:'/og-image.png'}],report);
assert.ok(duplicate.issues.some(x=>x.kind==='topic_overlap'));
assert.equal(assessOrganicGrowth([], {isLiveGsc:false,opportunities:[]}).issueCount,0);

const summary=summarizeSearchDateRows([
  {clicks:3,impressions:100,position:8},
  {clicks:2,impressions:50,position:2},
], '2026-10-01','2026-10-14');
assert.equal(summary.clicks,5);
assert.equal(summary.impressions,150);
assert.equal(summary.ctrPercent,3.33);
assert.equal(summary.averagePosition,6);
assert.equal(summarizeSearchDateRows([],'2026-10-01','2026-10-14').averagePosition,null);

assert.match(organicProductRecommendation({title:'POD product margin and pricing',keyword:'shipping cost'}).path,/etsy-pod-pricing/);
assert.match(organicProductRecommendation({title:'Pinterest content calendar',keyword:'pinterest'}).path,/pinterest/);
assert.match(organicProductRecommendation({title:'First product launch checklist',keyword:'supplier'}).path,/pod-launch-qa/);
assert.equal(organicProductRecommendation({title:'Shopify configuration',keyword:'Shopify online store'}).path,'/toolkit');
console.log('PASS: evidence-first growth reviews, deduped issues, comparable GSC aggregation and topic-matched product CTAs.');
