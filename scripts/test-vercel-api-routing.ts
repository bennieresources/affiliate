import { strict as assert } from 'node:assert';
import { normalizeVercelScopedApiPath } from '../server/vercelScopedApiPath.ts';

const cases: Array<{
  url: string;
  query?: { path?: unknown };
  scope: 'affiliate-os' | 'traffic-autopilot';
  expected: string;
}> = [
  // Vercel's catch-all function may omit req.query.path entirely.
  { url: '/api/affiliate-os/ping', scope: 'affiliate-os', expected: '/api/affiliate-os/ping' },
  { url: '/api/affiliate-os/evaluate', scope: 'affiliate-os', expected: '/api/affiliate-os/evaluate' },
  { url: '/api/affiliate-os/cycle?dryRun=true', scope: 'affiliate-os', expected: '/api/affiliate-os/cycle?dryRun=true' },
  { url: '/api/traffic-autopilot/run', scope: 'traffic-autopilot', expected: '/api/traffic-autopilot/run' },
  // A URL is authoritative even if the request also contains ?path=...
  { url: '/api/affiliate-os/overview?path=evaluate', query: { path: 'evaluate' }, scope: 'affiliate-os', expected: '/api/affiliate-os/overview?path=evaluate' },
  // Alternative runtime representation: a placeholder URL + captured segments.
  { url: '/api/affiliate-os/[...path]', query: { path: 'ping' }, scope: 'affiliate-os', expected: '/api/affiliate-os/ping' },
  { url: '/api/affiliate-os/[...path]', query: { path: ['cycle'] }, scope: 'affiliate-os', expected: '/api/affiliate-os/cycle' },
  { url: '/api/affiliate-os/[...path]?foo=bar', query: { path: 'api/affiliate-os/merchants/highlevel/approval' }, scope: 'affiliate-os', expected: '/api/affiliate-os/merchants/highlevel/approval?foo=bar' },
  { url: '/api/traffic-autopilot/[...path]?limit=5', query: { path: ['traffic-autopilot', 'run'] }, scope: 'traffic-autopilot', expected: '/api/traffic-autopilot/run?limit=5' },
  { url: '/api/traffic-autopilot/[...path]', query: { path: ['settings'] }, scope: 'traffic-autopilot', expected: '/api/traffic-autopilot/settings' },
];

for (const { url, query, scope, expected } of cases) {
  assert.equal(normalizeVercelScopedApiPath({ url, query }, scope), expected);
}
console.log(`Vercel scoped API routing tests passed (${cases.length} cases)`);
