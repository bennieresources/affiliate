import { strict as assert } from 'node:assert';
import { classifyContentType, defaultFeatureModes, dependencyViolations, scoreOpportunity } from '../server/affiliateOSRegistry.ts';
import { resolveOutboundClick } from '../server/affiliateEngine.ts';

assert.equal(classifyContentType('Printify vs Printful'), 'comparison');
assert.equal(classifyContentType('Is Printify worth it'), 'decision');
assert.equal(classifyContentType('Printify pricing'), 'pricing');

const score = scoreOpportunity({
  query: 'test',
  demandScore: 50,
  commercialIntentScore: 100,
  affiliateEconomicsScore: 100,
  feasibilityScore: 50,
  contentGapScore: 50,
  evidenceScore: 50,
  conversionScore: 100,
});
assert.ok(score > 70 && score <= 100);

const modes = { ...defaultFeatureModes, contentQA: 'assist' as const, schemaGeneration: 'active' as const };
const violations = dependencyViolations('autoPublishing', 'active', modes);
assert.ok(violations.some((item) => item.includes('contentQA')));



// Configured referral destinations need no second internal approval step.
const makeUnverifiedSettingsDb = (approvalStatus: string, verificationEvidence: string) => ({
  collection: (_name: string) => ({
    doc: (_id: string) => ({
      get: async () => ({
        exists: true,
        data: () => ({
          tools: {
            leadpages: {
              approvalStatus,
              verificationEvidence,
              affiliateUrl: 'https://click.partner-network.com/redirect?offer=leadpages',
            },
          },
          settings: { affiliateUrls: {} },
        }),
      }),
    }),
  }),
});

for (const [approvalStatus, verificationEvidence] of [
  ['unverified', ''],
  ['approved', 'legacy free-form text should not verify a partner'],
] as const) {
  const result = await resolveOutboundClick(
    'leadpages',
    {},
    {},
    makeUnverifiedSettingsDb(approvalStatus, verificationEvidence),
    null,
  );
  assert.equal(result.isAffiliate, true);
  assert.ok(result.clickId);
  assert.equal(result.redirectUrl, 'https://click.partner-network.com/redirect?offer=leadpages');
  assert.equal(result.network, 'partnerstack');
}

console.log('Affiliate OS registry tests passed');


// Regression: overview reads must not mutate persistent control, opportunities, or refresh jobs.
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../server/affiliateOS.ts', import.meta.url), 'utf8');
const readSection = (from: string, to: string) => {
  const first = source.indexOf(from);
  const last = source.indexOf(to, first + from.length);
  assert.ok(first >= 0 && last > first, 'Section not found: ' + from);
  return source.slice(first, last);
};
for (const [from, to] of [
  ['async function readControl(', 'async function writeAudit('],
  ['async function buildOpportunityBoard(', 'async function buildRefreshQueue('],
  ['async function buildRefreshQueue(', 'function buildRecommendations('],
  ['export async function getAffiliateOSOverview(', 'export async function getAffiliateOSPublicConfig('],
] as const) {
  assert.doesNotMatch(readSection(from, to), /\.doc\([^)]*\)\s*\.\s*(set|create|update|delete)\s*\(|\.collection\([^)]*\)\s*\.\s*add\s*\(/,
    'GET overview must be read-only: ' + from);
}
