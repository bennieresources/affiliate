import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { buildGrowthDiagnostics } from '../server/growthIntelligence.ts';

const now=new Date('2026-11-12T00:00:00.000Z');
const at='2026-11-11T12:00:00.000Z';
const search={isLiveGsc:true,source:'google_search_console_api',
  checkedAt:'2026-11-11T11:00:00.000Z',period:{startDate:'2026-10-10',endDate:'2026-11-08'},
  totals:{clicks:35,impressions:4000,ctr:0.875,position:11.2},
  pages:[{page:'https://resources.bennietay.com/learn/test',clicks:10,impressions:1000}],
  opportunities:[{query:'printify vs printful',page:'https://resources.bennietay.com/compare',
    clicks:5,impressions:500,position:8,ctr:1.0,recommendation:'Review comparison coverage.'}]};
const growth=buildGrowthDiagnostics({
  search,now,checkoutConfigured:true,
  pageviews:[
    {timestamp:at,pagePath:'/learn/test',trafficSource:'google',sessionId:'aa'},
    {timestamp:at,pagePath:'/learn/test',trafficSource:'bing',sessionId:'bb'},
    {timestamp:at,pagePath:'/learn/test',trafficSource:'google',utmMedium:'cpc',sessionId:'cc'},
    {timestamp:at,pagePath:'/admin',trafficSource:'google'},
    {timestamp:at,pagePath:'/learn/test',trafficSource:'google',userAgent:'Googlebot'},
    {timestamp:'2026-09-01T12:00:00.000Z',pagePath:'/learn/test',trafficSource:'google'}
  ],
  clicks:[{timestamp:at,pagePath:'/learn/test',isAffiliate:true,sessionId:'aa'}],
  commissions:[{timestamp:at,status:'approved',amount:12,currency:'USD',source:'network_webhook',verificationStatus:'merchant_verified'},
    {timestamp:at,status:'pending',amount:40,currency:'USD'},
    {timestamp:at,status:'approved',amount:60,currency:'EUR',source:'network_webhook',verificationStatus:'merchant_verified'}],
  orders:[{id:'cs_live_fixture',livemode:true,createdAt:at,status:'paid',currency:'USD',grossAmountCents:7900},
    {createdAt:at,status:'paid',currency:'USD',grossAmountCents:999999},
    {id:'cs_test_fixture',livemode:false,createdAt:at,status:'paid',currency:'USD',grossAmountCents:999999},
    {createdAt:at,status:'refunded',currency:'USD',grossAmountCents:7900}],
  programs:[{isConfigured:true,approvalStatus:'unverified'}]
});
assert.equal(growth.search.connected,true);
assert.equal(growth.search.totals.clicks,35);
assert.equal(growth.measurement.publicPageviews,3);
assert.equal(growth.measurement.organicAttributedPageviews,2);
assert.equal(growth.measurement.affiliateClicks,1);
assert.equal(growth.measurement.approvedCommissionUsd,12);
assert.equal(growth.measurement.paidProductOrders,1);
assert.equal(growth.measurement.productGrossUsd,79);
assert.equal(growth.measurement.combinedGrossUsd,91);
assert.equal(growth.merchantReadiness.approvalEvidenced,0);
assert.equal(growth.goal.verifiedSitewideOrganicPageviews28d,null);
assert.equal(growth.topPages[0].organicPageviews,2);
assert.equal(growth.merchantReadiness.active,1);
assert.ok(!growth.blockers.some(b=>b.label==='No active affiliate destinations'));

const disconnected=buildGrowthDiagnostics({now,search:null,pageviews:[],clicks:[],commissions:[],orders:[],programs:[],checkoutConfigured:false});
assert.equal(disconnected.search.connected,false);
assert.equal(disconnected.search.totals,null);
assert.ok(disconnected.blockers.some(b=>b.label==='Search Console baseline unavailable'));
assert.ok(disconnected.blockers.some(b=>b.label==='Digital-product checkout unavailable'));

const server=readFileSync(new URL('../server.ts',import.meta.url),'utf8');
const article=readFileSync(new URL('../server/organicEngine.ts',import.meta.url),'utf8');
const tracker=readFileSync(new URL('../public/organic-tracking.js',import.meta.url),'utf8');
assert.match(server,/app\.get\('\/api\/growth-intelligence\/overview', requireDb, requireAdmin/);
assert.match(article,/src="\/organic-tracking\.js"/);
assert.match(tracker,/cookie-consent/);
assert.match(tracker,/if\(readConsent\(\)==='accepted'\)logVisit\(\)/);
assert.match(tracker,/\/api\/track-pageview/);
console.log('Growth intelligence: revenue, consent and route tests passed');
