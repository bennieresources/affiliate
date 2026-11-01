import assert from 'node:assert/strict';
import fs from 'node:fs';

const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
const routeHandler = fs.readFileSync('api/[...path].ts', 'utf8');
const backend = fs.readFileSync('server.ts', 'utf8');
const routes = [
  'revenue/status','revenue/sample','revenue/checkout','revenue/stripe-webhook',
  'revenue/receipt','revenue/download','revenue/weekly',
  'public/partner-status','admin/verify','lead-delivery/status','lead-delivery/retry'
];
for (const path of routes) {
  assert.ok(vercel.rewrites.some((rule: any) =>
    rule.source === '/api/' + path && rule.destination === '/api/route?forward=' + path
  ), 'Missing revenue-safe rewrite: ' + path);
}
for (const source of ['/api/download/:assetId','/download/:assetId']) {
  assert.ok(vercel.rewrites.some((rule: any) => rule.source === source &&
    rule.destination === '/api/route?forward=download/:assetId'), 'Free ZIP rewrite must preserve grants');
}
assert.match(routeHandler, /bodyParser:\s*false/, 'Stripe signature verifier must receive raw request bytes');
assert.match(routeHandler, /restoreForwardedRoute\(req\)/, 'Existing API function restores original route');
assert.match(routeHandler, /forwardedApiPaths\.has\(normalized\)/, 'Only known APIs may be forwarded');
assert.match(backend, /verifyStripeSignature\(req\.body, signature, secret\)/, 'Stripe webhooks must verify signature');
assert.match(backend, /\/api\/revenue\/checkout/, 'Stripe Checkout remains server-validated');
assert.match(backend, /\/api\/revenue\/receipt/, 'Stripe receipt remains server-validated');
assert.match(backend, /\/api\/download\/:assetId/, 'Free downloads remain grant-controlled');
assert.equal(Object.keys(vercel.functions).length, 11, 'Do not exceed existing Vercel function budget');
console.log('Consolidated revenue API routing and webhook regression tests passed.');
