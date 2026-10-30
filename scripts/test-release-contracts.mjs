import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = path => readFileSync(path,'utf8');
const vercel=JSON.parse(read('vercel.json')), paths=vercel.rewrites.map(x=>x.source);
for(const path of ['/go/:slug','/r/:slug','/download/:assetId','/unsubscribe','/api/:path*','/learn','/learn/:slug','/sitemap.xml','/feed.xml']) assert.ok(paths.includes(path),'Missing rewrite '+path);
for(const path of ['/api/scheduler','/api/organic-cron']) assert.ok(vercel.crons.some(x=>x.path===path),'Missing cron '+path);
assert.equal(vercel.crons.find(x=>x.path==='/api/organic-cron')?.schedule,'0 5 * * *','Organic cron must run after 04:53 UTC seeded publication time');
const server=read('server.ts');
for(const route of ['/api/health','/api/revenue/status','/api/revenue/checkout','/api/revenue/stripe-webhook','/api/revenue/receipt','/api/revenue/download','/api/leads','/api/admin/verify','/api/admin/integration-readiness','/api/lead-delivery/status','/api/service-applications']) assert.ok(server.includes(route),'Missing endpoint '+route);
assert.match(server,/express\.raw\(\{ type: 'application\/json'/,'Stripe signature must see raw body');
assert.match(server,/verifyStripeSignature\(/,'Stripe webhook needs signature verification');
assert.match(server,/marketingConsent === true/,'Nurture must use explicit consent');
const revenue=read('server/revenueAutopilot.ts');
assert.match(revenue,/STRIPE_LIVE_PAYMENTS_ENABLED === 'true'/,'Live payment gate missing');
assert.match(revenue,/partially_refunded/,'Partial refund guard missing');
assert.match(revenue,/charge\.dispute\.created/,'Charge dispute guard missing');
assert.match(read('server/trafficAutopilot.ts'),/item\.isEligible/,'Configured affiliate eligibility guard missing');
assert.doesNotMatch(read('server/trafficAutopilot.ts'),/const query = program\.name \+ ' review'/,'Do not fabricate affiliate review briefs without observed search demand');
assert.match(read('server/organicEngine.ts'),/og:image/,'Organic social image missing');
assert.doesNotMatch(read('server/organicEngine.ts'),/\/learn\/\$\{escape\(a\.slug\)\}\?utm_source=internal/,'Related internal links must stay canonical, without campaign parameters');
assert.match(read('src/components/common/SeoHead.tsx'),/og-image\.png/,'OG image fallback missing');
assert.match(read('src/views/FreePODKitsView.tsx'),/marketingConsent: false/,'Consent should default off');
// Prevent a future refactor from leaking affiliate visits to a raw merchant URL.
for (const path of ['src/components/program/ProgramHero.tsx', 'src/components/program/StickyProgramCTA.tsx', 'src/views/ProgramLandingPageView.tsx', 'src/views/ToolsDirectoryView.tsx']) {
  const source = read(path);
  assert.match(source,/isTrackedPartner\s*\?\s*getEffectiveToolUrl/, 'Affiliate routing not gated by affiliate program: '+path);
  assert.doesNotMatch(source,/hasAffiliate\s*\?\s*getEffectiveToolUrl/, 'Race can bypass tracked referral: '+path);
}
assert.match(read('src/config/affiliateConfig.ts'),/sessionStorage\.getItem\('traffic_source'\)/,'Affiliate source should be preserved across outbound navigation');

console.log('Release source contracts passed.');
