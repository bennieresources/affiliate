import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {revenuePaths,revenueHref,revenueCampaign,revenueFunnelId,revenueAcquisition,revenueCampaignLink} from '../src/data/revenueTurnaround.js';
import {getDigitalProductBySlug} from '../src/data/digitalProducts';
assert.equal(revenuePaths.length,3);
for(const p of revenuePaths)for(const path of [p.paid,p.next,p.extraPaid]){if(path?.startsWith('/products/'))assert.ok(getDigitalProductBySlug(path.split('/').at(-1)!),path);}
for(const slug of ['pod-margin-starter','kdp-book-budget-starter','digital-offer-starter'])assert.equal(getDigitalProductBySlug(slug)?.priceCents,999);
assert.equal(revenueHref('/services?service=focused-audit#apply','service'),'/services?service=focused-audit&rt=service#apply');
assert.throws(()=>revenueHref('https://example.com','pod'));
assert.equal(revenueCampaign('pod','pinterest_dec'),'revenue_v1_pod__pinterest_dec');
assert.equal(revenueFunnelId('unknown'),'');
assert.ok(readFileSync('server.ts','utf8').includes("'focused-audit':99"));
assert.ok(readFileSync('public/downloads/crm-migration-checklist.csv','utf8').includes('Preserve opt-out and consent records'));
console.log('Revenue Turnaround V1: offer prices, campaign attribution, service route and CSV verified.');

const query=new URLSearchParams('utm_source=internal&utm_campaign=later');
const storage={getItem:(k:string)=>({'bt_utm_source':'pinterest','bt_utm_campaign':'december'} as Record<string,string>)[k]||null};
assert.deepEqual(revenueAcquisition(query,storage,true),{source:'pinterest',externalCampaign:'december'});
assert.deepEqual(revenueAcquisition(query,storage,false),{source:'site',externalCampaign:''});
assert.deepEqual(revenueAcquisition(query,{getItem:()=>{throw Error('blocked');}},true),{source:'internal',externalCampaign:'later'});
assert.equal(revenueCampaign('pod','revenue_v1_pod__december'),'revenue_v1_pod__december');
assert.equal(new URL(revenueCampaignLink('/services?service=focused-audit#apply','service','pinterest','december','pin_1')).hash,'#apply');
assert.throws(()=>revenueCampaignLink('https://evil.example','pod','pinterest','december','pin_1'));
assert.throws(()=>revenueCampaignLink('/toolkit','pod','invalid','december','pin_1'));
