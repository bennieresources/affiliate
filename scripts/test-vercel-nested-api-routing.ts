import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { normalizeVercelGenericApiPath } from '../server/vercelGenericApiPath.ts';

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
  { url: '/api/revenue/weekly', expected: '/api/revenue/weekly' },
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
  { url: '/api/__dispatch', expected: null },
  { url: '/api/__dispatch?__api_route=..%2Fadmin', expected: null },
  { url: '/api/__dispatch?__api_route=revenue%2F%252Fsecret', expected: null },
  { url: '/api/__dispatch?__api_route=__dispatch%2Frevenue', expected: null },
];
for (const { url, query, expected } of samples) {
  assert.equal(normalizeVercelGenericApiPath({ url, query },), expected, url);
}
console.log(`Vercel nested API fallback tests passed (${samples.length} cases)`);
