import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
for (const slug of ['products','products/etsy-pod-pricing','products/pod-pinterest-system','products/pod-launch-qa','products/kdp-publishing-planner','products/digital-product-launch-planner']) {
 const html=readFileSync(join('dist',slug,'index.html'),'utf8');
 assert.match(html,/data-static-page="true"/,'Crawler-visible content for '+slug);
 assert.match(html,/<h1>/,'Semantic heading for '+slug);
 assert.match(html,/application\/ld\+json/,'Structured data for '+slug);
 assert.match(html,/rel="canonical"/,'Canonical for '+slug);
 assert.ok(html.includes('https://resources.bennietay.com/'+slug),'Correct canonical for '+slug);
 assert.ok(html.length>2000,'Useful non-JS copy '+slug);
}
const app=readFileSync('src/App.tsx','utf8');
assert.match(app,/MiniProductDetailView/);
assert.match(app,/DigitalProductsView/);
console.log('Public digital product pages prerender and routes verified.');
