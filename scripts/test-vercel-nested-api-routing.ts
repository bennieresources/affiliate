import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { normalizeVercelAffiliateRedirect, normalizeVercelGenericApiPath } from '../server/vercelGenericApiPath.ts';

const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
assert.ok(config.rewrites.some((entry: any) =>
  entry.source === '/api/:resource/:rest*' &&
  entry.destination === '/api/__dispatch?__api_route=:resource/:rest*'
), 'Nested routes must reach the existing generic Vercel Function');

const samples: Array<{
  url: string;
  query?: { path?: unknown; __api_route?: unknown };
  expected: string | null;
}> = [
  { url: '/api/health', expected: '/api/health' },
  { url: '/api/__dispatch?__api_route=public%2Fmarketplace-offers', expected: '/api/public/marketplace-offers' },
  { url: '/api/__dispatch?__api_route=admin%2Fmarketplace-offers', expected: '/api/admin/marketplace-offers' },
  { url: '/api/public/marketplace-offers?path=admin', expected: '/api/public/marketplace-offers?path=admin' },
  { url: '/api/revenue/weekly', expected: '/api/revenue/weekly' },
  { url: '/api/__dispatch?__api_route=commercial-opportunities%2Foverview', expected: '/api/commercial-opportunities/overview' },
  { url: '/api/commercial-opportunities/evidence', expected: '/api/commercial-opportunities/evidence' },
  { url: '/api/__dispatch?__api_route=commercial-growth%2Fprofit&period=2026-10', expected: '/api/commercial-growth/profit?period=2026-10' },
  { url: '/api/commercial-growth/launch-run', expected: '/api/commercial-growth/launch-run' },
  { url: '/api/revenue/weekly?path=other', query: { path: 'other' }, expected: '/api/revenue/weekly?path=other' },
  { url: '/api/__dispatch?__api_route=revenue%2Fweekly', expected: '/api/revenue/weekly' },
  { url: '/api/__dispatch?__api_route=revenue%2Fstatus&productId=kit', expected: '/api/revenue/status?productId=kit' },
  { url: '/api/__dispatch?__api_route=lead-delivery%2Fstatus', expected: '/api/lead-delivery/status' },
  { url: '/api/__dispatch?__api_route=lead-delivery%2Fretry', expected: '/api/lead-delivery/retry' },
  { url: '/api/__dispatch?__api_route=admin%2Fprimary-partners%2Fhighlevel', expected: '/api/admin/primary-partners/highlevel' },
  { url: '/api/__dispatch?__api_route=affiliate-os%2Fmerchants%2Fprintify%2Fapproval', expected: '/api/affiliate-os/merchants/printify/approval' },
  { url: '/api/__dispatch?__api_route=revenue%2Fstripe-webhook', expected: '/api/revenue/stripe-webhook' },
  { url: '/api/__dispatch?utm=abc', query: { __api_route: 'revenue/weekly' }, expected: '/api/revenue/weekly?utm=abc' },
  { url: '/api/__dispatch?__api_route=lead-delivery%2Fstatus&origin=admin', expected: '/api/lead-delivery/status?origin=admin' },
  { url: '/api/[...path]', query: { path: ['revenue', 'weekly'] }, expected: '/api/revenue/weekly' },
  // Public SEO discovery routes must be restored even when req.url retains
  // the original external pathname rather than Vercel's rewritten API target.
  { url: '/sitemap.xml', expected: '/api/organic-sitemap' },
  { url: '/sitemap.xml?utm_source=seo', expected: '/api/organic-sitemap?utm_source=seo' },
  { url: '/learn', expected: '/api/organic-hub' },
  { url: '/learn/how-to-evaluate-crm', expected: '/api/organic-page?slug=how-to-evaluate-crm' },
  { url: '/learn/how-to-evaluate-crm?utm_campaign=guide', expected: '/api/organic-page?utm_campaign=guide&slug=how-to-evaluate-crm' },
  { url: '/learn/verified?slug=attacker', expected: '/api/organic-page?slug=verified' },
  { url: '/feed.xml', expected: '/api/organic-feed' },
  { url: '/pinterest-feed.xml', expected: '/api/pinterest-feed' },
  { url: '/indexnow-key.txt', expected: '/api/indexnow-key' },
  { url: '/download/pod-checklist?grant=abc', expected: '/api/download/pod-checklist?grant=abc' },
  { url: '/go/hostinger', expected: '/go/hostinger' },
  { url: '/go/printify?pos=hero&utm_source=email&slug=wrong', expected: '/go/printify?pos=hero&utm_source=email' },
  { url: '/r/shopify?pos=card', expected: '/r/shopify?pos=card' },
  { url: '/api/go/printify?pos=card', expected: '/go/printify?pos=card' },
  { url: '/api/__dispatch?__api_route=r%2Fshopify&pos=card', expected: '/r/shopify?pos=card' },
  { url: '/unsubscribe?token=example', expected: '/api/unsubscribe?token=example' },
  { url: '/go/printify/extra', expected: null },
  {url:'/pins/launch-website-1-0123456789abcdef01234567.png',expected:'/api/launch-creative/launch-website-1-0123456789abcdef01234567.png'},
  {url:'/pins/unreviewed.png',expected:null},
  {url:'/api/__dispatch?__api_route=launch-creative%2Flaunch-website-1-0123456789abcdef01234567.png',expected:'/api/launch-creative/launch-website-1-0123456789abcdef01234567.png'},
  { url: '/random-public-route', expected: null },
  { url: '/api/__dispatch', expected: null },
  { url: '/api/__dispatch?__api_route=..%2Fadmin', expected: null },
  { url: '/api/__dispatch?__api_route=revenue%2F%252Fsecret', expected: null },
  { url: '/api/__dispatch?__api_route=__dispatch%2Frevenue', expected: null },
];
for (const { url, query, expected } of samples) {
  assert.equal(normalizeVercelGenericApiPath({ url, query },), expected, url);
}
assert.equal(normalizeVercelAffiliateRedirect({ url: '/go/printify?pos=card' }, 'go'), '/go/printify?pos=card');
assert.equal(normalizeVercelAffiliateRedirect({ url: '/api/r/[slug]?pos=footer', query: { slug: 'shopify' } }, 'r'), '/r/shopify?pos=footer');
assert.equal(normalizeVercelAffiliateRedirect({ url: '/go/printify', query: { slug: 'wrong' } }, 'go'), '/go/printify');
assert.equal(normalizeVercelAffiliateRedirect({ url: '/api/r/[slug]', query: { slug: '../admin' } }, 'r'), null);
console.log(`Vercel nested API fallback tests passed (${samples.length} cases)`);

assert.deepEqual(Object.keys(config.functions),['api/[...path].ts'],'Only one serverless application bundle should be compiled');
for (const [source,destination] of [['/go/:slug','/api/__dispatch?__api_route=go/:slug'],['/r/:slug','/api/__dispatch?__api_route=r/:slug'],['/download/:assetId','/api/__dispatch?__api_route=download/:assetId']]) {
  assert.ok(config.rewrites.some((r:any)=>r.source===source&&r.destination===destination),source);
}
for(const [url,expected] of [
 ['/api/__dispatch?__api_route=admin%2Fverify','/api/admin/verify'],
 ['/api/__dispatch?__api_route=affiliate-os%2Foverview','/api/affiliate-os/overview'],
 ['/api/__dispatch?__api_route=affiliate-os%2Fpublic-config','/api/affiliate-os/public-config'],
 ['/api/__dispatch?__api_route=affiliate-os%2Fmerchants%2Fprintify%2Fapproval','/api/affiliate-os/merchants/printify/approval'],
 ['/api/__dispatch?__api_route=traffic-autopilot%2Foverview','/api/traffic-autopilot/overview'],
 ['/api/__dispatch?__api_route=traffic-autopilot%2Frun','/api/traffic-autopilot/run'],
 ['/api/__dispatch?__api_route=traffic-autopilot%2Fsettings','/api/traffic-autopilot/settings'],
 ['/api/__dispatch?__api_route=go%2Fprintify&pos=hero','/go/printify?pos=hero'],
 ['/api/__dispatch?__api_route=r%2Fshopify','/r/shopify'],
 ['/api/__dispatch?__api_route=download%2Fpod-checklist&grant=abc','/api/download/pod-checklist?grant=abc'],
 ['/api/unsubscribe?token=example','/api/unsubscribe?token=example'],
 ['/api/organic-cron','/api/organic-cron'],
 ['/api/scheduler','/api/scheduler'],
 ['/api/__dispatch?__api_route=funnel-experiments%2Fevent','/api/funnel-experiments/event'],
 ['/api/__dispatch?__api_route=revenue%2Fstripe-webhook','/api/revenue/stripe-webhook']
])assert.equal(normalizeVercelGenericApiPath({url}),expected,url);
console.log('Consolidated API dispatch tests passed (15 additional cases).');
