import fs from 'fs';
import path from 'path';
import assert from 'node:assert/strict';
for(const slug of ['', 'free-pod-resources','toolkit','print-on-demand','services','tools','printify','shopify','calculators','printify-premium-calculator','pod-provider-cost-calculator','kdp-royalty-calculator','digital-product-pricing-calculator','etsy-vs-shopify-cost-calculator','advertising-break-even-calculator','decisions/etsy-listing-conversion-audit','decisions/pod-provider-order-cost','decisions/kdp-advertising-budget','decisions/hosting-renewal-budget','decisions/crm-follow-up-economics']) {
  const html=fs.readFileSync(path.join('dist',slug,'index.html'),'utf8');
  assert.match(html,/<main><article>/,'Semantic main required');
  assert.match(html,/<h1>/,'H1 required');
  assert.match(html,/application\/ld\+json/,'Schema required');
  assert.match(html,/rel="canonical"/,'Canonical required');
  assert.match(html,/data-static-page="true"/,'Crawler-visible content must be in initial HTML');
}
for(const [slug,resource] of [['etsy-listing-conversion-audit','/pod-profit-calculator'],['pod-provider-order-cost','/pod-provider-cost-calculator'],['kdp-advertising-budget','/kdp-royalty-calculator'],['hosting-renewal-budget','/hostinger'],['crm-follow-up-economics','/stack-calculator']]){
 const html=fs.readFileSync(path.join('dist','decisions',slug,'index.html'),'utf8');
 assert.ok(html.includes('href="'+resource+'"'),slug+' missing relevant crawlable link');
 assert.match(html,/Worked decision example/,slug+' worked example missing from initial HTML');
 assert.match(html,/Primary references/,slug+' sources missing');
}
console.log('Crawlable SEO release tests passed');
