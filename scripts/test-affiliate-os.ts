import { strict as assert } from 'node:assert';
import { classifyContentType, defaultFeatureModes, dependencyViolations, scoreOpportunity } from '../server/affiliateOSRegistry.ts';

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

console.log('Affiliate OS registry tests passed');
