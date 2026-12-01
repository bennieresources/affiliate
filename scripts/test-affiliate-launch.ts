import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buyingGuides } from '../src/data/buyingGuides.js';
import { primaryComparisonDetails } from '../src/data/primaryComparisonGuide.js';
import { resolveHostingerLink, validatedHostingerUrl } from '../src/config/hostingerLink.ts';
import { resolveOutboundClick } from '../server/affiliateEngine.ts';
import { validateHighLevelCustomerReferral, getPrimaryLinkState, SYSTEME_REFERRAL_URL } from '../server/primaryPartnerLinks.ts';

assert.ok(primaryComparisonDetails.length>=6,'Primary comparison needs useful research sections');
assert.ok(primaryComparisonDetails.map(item=>item.body).join(' ').split(/\s+/).length>700,'Primary comparison should have substantive decision guidance');
const active=buyingGuides.filter(g=>g.slug!=='kit-vs-beehiiv');
const editorialSlugs=['etsy-listing-conversion-audit','pod-provider-order-cost','kdp-advertising-budget','hosting-renewal-budget','crm-follow-up-economics'];
assert.equal(active.length,37,'Expected 17 established active guides and twenty launch-path decision guides');
for(const slug of editorialSlugs){
 const guide=active.find(g=>g.slug===slug);
 assert.ok(guide,slug+' missing');
 const links=(guide as {resourceLinks?:string[][]}).resourceLinks||[];
 assert.ok(links.length>=3,slug+' requires relevant conversion resources');
 for(const [label,url] of links){assert.ok(label.length>4);assert.match(url,/^\/(?!\/)/,slug+' resource must be a site-relative URL');}
}
assert.equal(new Set(buyingGuides.map(g=>g.slug)).size,buyingGuides.length,'Duplicate article slug');
for(const guide of active) {
 assert.match(guide.slug,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
 assert.ok(guide.title.length>=20&&guide.title.length<105,guide.slug+' title length');
 assert.ok(guide.description.length>=60&&guide.description.length<205,guide.slug+' description length');
 assert.ok(guide.sections.length>=5,guide.slug+' needs concrete research sections');
 assert.ok(guide.checks.length>=4,guide.slug+' needs useful decision checks');
 assert.ok((guide.sources||[]).length>=1,guide.slug+' needs source links');
 assert.ok((guide as any).exercise,guide.slug+' needs a transparent worked example');
 for(const pair of guide.sources)assert.match(pair[1],/^https:\/\//,guide.slug+' source must use HTTPS');
}
assert.equal(validateHighLevelCustomerReferral('https://affiliate.gohighlevel.com?sref=ykdkpr0').valid,true,'The owner-confirmed exact HighLevel link is allowed.');
assert.equal(validateHighLevelCustomerReferral('https://affiliate.gohighlevel.com?sref=unverified-other-id').valid,false,'Unknown affiliate portal links remain rejected.');
assert.equal(validateHighLevelCustomerReferral('https://www.gohighlevel.com/').valid,false,'Raw merchant homepage is not an affiliate link');
assert.equal(validateHighLevelCustomerReferral('https://www.gohighlevel.com/?fp_ref=verified-id').valid,true,'Accept direct official campaign URL');
assert.equal(validateHighLevelCustomerReferral('javascript:alert(1)').valid,false);
assert.ok(SYSTEME_REFERRAL_URL.startsWith('https://systeme.io/?sa=sa0023338785d3aed46dc97caea2f27ba53731b15e'));
const fallback=await getPrimaryLinkState(null);
assert.equal(fallback.highlevel.ready,true,'Owner-confirmed HighLevel link is active without a custom override.');
assert.equal(fallback.highlevel.url,'https://affiliate.gohighlevel.com?sref=ykdkpr0');
assert.equal(fallback.systeme.ready,true);
const verified=await getPrimaryLinkState({
 collection:()=>({doc:()=>({get:async()=>({exists:true,data:()=>({settings:{primaryHighLevelReferral:{url:'https://www.gohighlevel.com/?fp_ref=verified-id',enabled:true,evidence:'Merchant confirmation reference'}}})})})})
});
assert.equal(verified.highlevel.ready,true);
const rejected=await getPrimaryLinkState({
 collection:()=>({doc:()=>({get:async()=>({exists:true,data:()=>({settings:{primaryHighLevelReferral:{url:'https://affiliate.gohighlevel.com?sref=ykdkpr0',enabled:true,evidence:'Merchant confirmation reference'}}})})})})
});
assert.equal(rejected.highlevel.ready,true,'The owner-confirmed URL can be enabled by an administrator.');
const paused=await getPrimaryLinkState({
 collection:()=>({doc:()=>({get:async()=>({exists:true,data:()=>({settings:{primaryHighLevelReferral:{url:'',enabled:false,evidence:''}}})})})})
});
assert.equal(paused.highlevel.ready,false,'An explicit administrator pause must take priority.');
const hostingerEnv = 'https://www.hostinger.com/my?REFERRALCODE=DEFAULT';
const hostingerAdmin = 'https://www.hostinger.com/my?REFERRALCODE=OWNER';
assert.equal(resolveHostingerLink(undefined, hostingerEnv).url, hostingerEnv);
assert.equal(resolveHostingerLink({ enabled: true, url: hostingerAdmin }, hostingerEnv).url, hostingerAdmin);
assert.equal(resolveHostingerLink({ enabled: true, url: '' }, hostingerEnv).source, 'environment');
assert.equal(resolveHostingerLink({ enabled: false, url: hostingerAdmin }, hostingerEnv).ready, false);
assert.equal(resolveHostingerLink({ enabled: true, url: 'https://example.com/?REFERRALCODE=OWNER' }, hostingerEnv).ready, false);
assert.equal(validatedHostingerUrl('https://www.hostinger.com/my?REFERRALCODE=A&REFERRALCODE=B'), '');
assert.equal(validatedHostingerUrl('https://user:pass@www.hostinger.com/my?REFERRALCODE=A'), '');
const legacyHostinger = await resolveOutboundClick('hostinger', {}, {}, null, null);
assert.equal(legacyHostinger.redirectUrl, '/hostinger');
assert.equal(legacyHostinger.isAffiliate, false);
const rendered=readFileSync('src/views/DecisionHubView.tsx','utf8');
assert.match(rendered,/crm-decision-scorecard/,'Comparison page must offer a relevant worksheet');
assert.ok(!rendered.includes("id:'kit-beehiiv'"),'Paused merchant must not be in primary comparison');
const map=readFileSync('server.ts','utf8');
assert.match(map,/\.\.\.buyingGuides\.filter\(g => g\.slug !== 'kit-vs-beehiiv'\)/,'Sitemap must omit paused content');
assert.match(map,/'crm-decision-scorecard'/);
const trackingService=readFileSync('src/services/trackingService.ts','utf8');
const adminDataService=readFileSync('src/services/adminDataService.ts','utf8');
const affiliateEngine=readFileSync('server/affiliateEngine.ts','utf8');
const assetGenerator=readFileSync('scripts/generate-assets.js','utf8');
assert.match(adminDataService,/bt_utm_campaign/,'First-touch campaign must survive internal navigation.');
assert.match(adminDataService,/bt_utm_content/);
assert.match(trackingService,/adminDataService\.recordClick\(fullEvent\)/);
assert.match(affiliateEngine,/utmMedium/);
assert.match(affiliateEngine,/utmContent/);
assert.match(assetGenerator,/use redirects only when merchant terms allow/i,'Lead magnet must not recommend prohibited cloaking.');
assert.doesNotMatch(assetGenerator,/Route 100% of outbound clicks through cloaked/i);
assert.match(map,/isCloakedAffiliate[\s\S]*authoritative: 'redirect'/,'Cloaked links must not be counted a second time by browser telemetry.');
assert.equal((rendered.match(/trackReferral\(c\)/g)||[]).length,1,'Primary comparison CTAs record one browser click event.');
console.log('PASS launch tests: 37 active decision guides, customer-link safety, UTM persistence, deduplication and merchant defaults');
