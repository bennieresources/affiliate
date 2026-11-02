import assert from 'node:assert/strict';
import fs from 'node:fs';

const vercel = JSON.parse(fs.readFileSync('vercel.json','utf8'));
const handler = fs.readFileSync('api/[...path].ts','utf8');
const backend = fs.readFileSync('server.ts','utf8');
const routes = [
  'revenue/status','revenue/sample','revenue/checkout','revenue/stripe-webhook',
  'revenue/receipt','revenue/download','revenue/weekly','public/partner-status',
  'admin/verify','lead-delivery/status','lead-delivery/retry','leads','service-applications','contact'
];
for (const path of routes) {
  assert.ok(vercel.rewrites.some((rule: any) =>
    rule.source === '/api/' + path && rule.destination === '/api/route?forward=' + path
  ), 'Missing revenue rewrite: ' + path);
}
for (const source of ['/api/download/:assetId','/download/:assetId']) {
  assert.ok(vercel.rewrites.some((rule: any) => rule.source === source &&
    rule.destination === '/api/route?forward=download/:assetId'), 'Free ZIP routing must retain expiring grants');
}
assert.ok(handler.includes('bodyParser: false'), 'Webhook forwarding must preserve raw request body');
assert.ok(handler.includes('restoreForwardedRoute(req);'), 'Existing API handler must restore forwarded route');
for(const prefix of ['', '/api']) for(const key of ['go','r']) {
  assert.ok(vercel.rewrites.some((r: any) =>
    r.source === prefix + '/' + key + '/:slug' &&
    r.destination === '/api/route?forward=' + key + '/:slug'
  ), 'Affiliate redirects must reach existing Express function: ' + prefix + '/' + key);
}
assert.ok(handler.includes("! /NOT_MATCHED/") === false, 'Do not add fake route gating');
assert.ok(handler.includes("('/^(?:go|r)'") === false, 'No malformed affiliate forwarding regex');
assert.ok(handler.includes("! /^(?:go|r)") === false, 'Affiliate forwarding must be intentional');
assert.ok(handler.includes("'/api/'") && handler.includes("'/'"), 'Affiliate forwarding uses a non-API Express route');

assert.ok(handler.includes('forwardedApiPaths.has(normalized)'), 'Only allowlisted routes may be forwarded');
assert.ok(backend.includes('verifyStripeSignature(req.body, signature, secret)'), 'Webhooks verify Stripe signatures');
assert.ok(backend.includes("app.post('/api/revenue/checkout'"), 'Checkout validated server-side');
assert.ok(backend.includes("app.get('/api/revenue/receipt'"), 'Receipts verified server-side');
assert.ok(backend.includes("'/api/download/:assetId'"), 'Free downloads grant-controlled');
assert.equal(Object.keys(vercel.functions).length, 11, 'Do not exceed Vercel existing serverless budget');
console.log('Consolidated monetization routes and signature verification checks passed.');
