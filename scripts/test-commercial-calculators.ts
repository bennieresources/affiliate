import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import { premiumBreakEven,providerCost,bookRoyalty,digitalPrice,marketplaceCost,adBreakEven } from '../src/lib/commercialCalculatorMath.ts';
assert.deepEqual(premiumBreakEven(29,10,8,30),{saving:2,net:31,breakEven:15});
assert.equal(premiumBreakEven(29,8,10,30).breakEven,null);
assert.equal(premiumBreakEven(0,8,8,0).breakEven,0);
assert.deepEqual(providerCost(10,4,0,29,50),{variable:14,total:729,perOrder:14.58});
assert.equal(providerCost(10,4,0,29,0).perOrder,null);
assert.deepEqual(bookRoyalty(20,60,5,1,10),{gross:12,royalty:7,contribution:6,total:60});
assert.equal(bookRoyalty(10,150,2,0,1).gross,10);
assert.equal(digitalPrice(50,0.5,10,500,50),11.5/.9);
assert.equal(digitalPrice(50,0.5,100,500,50),null);
assert.equal(digitalPrice(50,0.5,10,500,0),null);
assert.equal(marketplaceCost(2000,50,10,0.5,0),225);
assert.equal(marketplaceCost(2000,50,3,0.3,39),114);
assert.equal(adBreakEven(30,18,2,0.3).maxCpa,12);
assert.equal(adBreakEven(30,18,2,0.3).breakEvenRoas,2.5);
assert.equal(adBreakEven(10,12,0,0.3).estimatedCpa,null);
const server=readFileSync(new URL('../server.ts',import.meta.url),'utf8');
const prerender=readFileSync(new URL('./prerender.js',import.meta.url),'utf8');
const view=readFileSync(new URL('../src/views/CommercialCalculatorsView.tsx',import.meta.url),'utf8');
for(const slug of ['printify-premium-calculator','pod-provider-cost-calculator','kdp-royalty-calculator','digital-product-pricing-calculator','etsy-vs-shopify-cost-calculator','advertising-break-even-calculator']){
 assert.ok(server.split('// Valid SPA Route checking')[1].includes("'/"+slug+"'"));
 assert.ok(prerender.includes(slug));
 assert.ok(view.includes(slug));
}
console.log('Commercial calculator math tests passed');
