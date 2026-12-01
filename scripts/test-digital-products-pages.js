import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
for (const slug of ['products','products/etsy-pod-pricing','products/pod-pinterest-system','products/pod-launch-qa','products/kdp-publishing-planner','products/digital-product-launch-planner','products/pod-margin-starter','products/kdp-book-budget-starter','products/digital-offer-starter','products/creator-launch-bundle']) {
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

for(const slug of ['pod-margin-starter','kdp-book-budget-starter','digital-offer-starter','creator-launch-bundle']){const sample=readFileSync(join('dist','product-previews',slug+'.csv'),'utf8');assert.equal(sample.trim().split('\r\n').length,2);assert.ok(readFileSync(join('dist','product-previews',slug+'.svg'),'utf8').includes('SAMPLE EXCERPT'));}

import {existsSync} from 'node:fs';for(const id of ['pod-margin-starter','kdp-book-budget-starter','digital-offer-starter','creator-launch-bundle','kdp-publishing-planner','digital-product-launch-planner','etsy-pod-pricing-pack','pod-first-launch-qa-pack','pod-pinterest-conversion-pack','pod-business-workbook']){for(const dir of ['public','dist','public/product-previews','dist/product-previews','public/downloads','dist/downloads']){assert.equal(existsSync(join(dir,id+'.xlsx')),false,'Paid workbook must not be public: '+id);assert.equal(existsSync(join(dir,id+'-clean.xlsx')),false,'Clean paid workbook must not be public: '+id);}}
