import fs from 'fs';
import path from 'path';
import assert from 'node:assert/strict';
for(const slug of ['', 'free-pod-resources','toolkit','print-on-demand','services','tools','printify','shopify','calculators','printify-premium-calculator','pod-provider-cost-calculator','kdp-royalty-calculator','digital-product-pricing-calculator','etsy-vs-shopify-cost-calculator','advertising-break-even-calculator']) {
  const html=fs.readFileSync(path.join('dist',slug,'index.html'),'utf8');
  assert.match(html,/<main><article>/,'Semantic main required');
  assert.match(html,/<h1>/,'H1 required');
  assert.match(html,/application\/ld\+json/,'Schema required');
  assert.match(html,/rel="canonical"/,'Canonical required');
  assert.match(html,/data-static-page="true"/,'Crawler-visible content must be in initial HTML');
}
console.log('Crawlable SEO release tests passed');
