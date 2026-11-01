import assert from 'node:assert/strict';
import fs from 'node:fs';

const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
const required = [
  ['api/revenue/[...path].ts', 'Nested Stripe checkout, status, receipt, download and reconciliation'],
  ['api/revenue/stripe-webhook.ts', 'Signed Stripe webhook'],
  ['api/download/[assetId].ts', 'Protected free resource delivery'],
  ['api/public/[...path].ts', 'Public partner readiness'],
  ['api/admin/[...path].ts', 'Admin authorization'],
  ['api/lead-delivery/[...path].ts', 'Lead delivery operations'],
] as const;

for (const [file, purpose] of required) {
  assert.ok(fs.existsSync(file), purpose + ' requires a serverless function');
  assert.ok(vercel.functions?.[file]?.includeFiles?.includes('server.ts'), purpose + ' needs backend files included');
  const body = fs.readFileSync(file, 'utf8');
  assert.match(body, /startServer\(\)/, purpose + ' must forward to protected Express backend');
}
const webhook = fs.readFileSync('api/revenue/stripe-webhook.ts', 'utf8');
assert.match(webhook, /bodyParser:\s*false/, 'Stripe webhook must preserve raw request body');
assert.match(webhook, /\/api\/revenue\/stripe-webhook/, 'Stripe webhook must retain the signed endpoint');
const revenue = fs.readFileSync('api/revenue/[...path].ts', 'utf8');
assert.match(revenue, /\/api\/revenue\//, 'Revenue routes retain their original Express path');
const download = fs.readFileSync('api/download/[assetId].ts', 'utf8');
assert.match(download, /\/api\/download\//, 'Free-kit delivery route forwards grants to Express');
console.log('Vercel revenue and lead-delivery route regression checks passed.');
