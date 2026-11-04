import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { commissionDocumentId, reportableCommission, approvedUsdAmount, summarizeCommissionLedger } from '../server/monetizationIntegrity.ts';
import { normalizeNetworkPayload, processConversion } from '../server/conversionEngine.ts';
import { affiliateEligibility, merchantApprovalState } from '../server/merchantEligibility.ts';
import { annotateSearchOpportunity, searchObservationConfig, selectSearchReviewOpportunities } from '../server/searchOpportunity.ts';

assert.equal(commissionDocumentId('impact', '123'), commissionDocumentId('impact', '123'));
assert.notEqual(commissionDocumentId('impact', '123'), commissionDocumentId('cj', '123'));
assert.ok(!commissionDocumentId('impact', 'customer/order/123').includes('/'));
assert.equal(reportableCommission({ status: 'approved', currency: 'USD', amount: 12 }), true);
assert.equal(reportableCommission({ status: 'approved', currency: 'EUR', amount: 12 }), false);
assert.equal(approvedUsdAmount({ status: 'reversed', currency: 'USD', amount: 9 }), 0);
assert.equal(approvedUsdAmount({ status: 'approved', currency: 'EUR', amount: 9 }), 0);
const ledger = summarizeCommissionLedger([
  { status: 'approved', currency: 'USD', amount: 12 },
  { status: 'paid', currency: 'USD', amount: 4 },
  { status: 'approved', currency: 'EUR', amount: 20 },
  { status: 'pending', currency: 'USD', amount: 100 },
  { status: 'reversed', currency: 'USD', amount: 2 },
]);
assert.equal(ledger.approvedUsd, 16);
assert.equal(ledger.paidUsd, 4);
assert.equal(ledger.excludedForeignCurrencyConversions, 1);
assert.deepEqual(ledger.excludedCurrencies, ['EUR']);
assert.equal(ledger.pendingConversions, 1);
assert.equal(ledger.reversedConversions, 1);

const futureEvidence = { source: 'network_dashboard', reference: 'approval-ref-2026', verifiedAt: '2026-10-01T00:00:00.000Z', reverifyAt: '2027-04-01T00:00:00.000Z' };
assert.equal(affiliateEligibility({ approvalStatus: 'approved', approvalEvidence: futureEvidence, affiliateUrl: 'https://example.com/?aff=1' }, new Date('2026-10-26T00:00:00.000Z')).eligible, true);
assert.equal(affiliateEligibility({ approvalStatus: 'unknown', affiliateUrl: 'https://example.com/?aff=1' }, new Date('2026-10-26T00:00:00.000Z')).eligible, true);
assert.equal(affiliateEligibility({ approvalStatus: 'approved' }, new Date('2026-10-26T00:00:00.000Z')).eligible, false);
assert.equal(merchantApprovalState({ approvalStatus: 'approved', approvalEvidence: { ...futureEvidence, reverifyAt: '2026-10-20T00:00:00.000Z' } }, new Date('2026-10-26T00:00:00.000Z')).status, 'expired');
assert.equal(merchantApprovalState({ approvalStatus: 'paused' }, new Date('2026-10-26T00:00:00.000Z')).status, 'suspended');
assert.equal(searchObservationConfig({ observationMode: 'early_stage' }).minimumImpressions, 1);
assert.equal(searchObservationConfig({ observationMode: 'growth_stage' }).minimumImpressions, 100);
assert.equal(searchObservationConfig({ observationMode: 'mature_stage' }).minimumImpressions, 300);
assert.equal(searchObservationConfig({ observationMode: 'early_stage', minimumImpressions: 2 }).minimumImpressions, 2);
const smallSample = annotateSearchOpportunity({ query: 'best print shop', impressions: 2, clicks: 0, ctr: 0, position: 11 }, 'early_stage', 1);
assert.equal(smallSample.evidenceConfidence, 'low');
assert.equal(smallSample.reviewOnly, true);
assert.match(smallSample.recommendation, /Low sample/);
assert.ok(smallSample.scoreLimitations.includes('third_party_volume_unavailable'));
assert.equal(selectSearchReviewOpportunities([{ impressions: 5 }, { impressions: 100 }], { observationMode: 'growth_stage' }).eligible.length, 1);

const normalized = normalizeNetworkPayload('impact', { Payout: '30', Currency: 'USD' }, {});
assert.equal(normalized.transactionId, '', 'Missing transaction IDs must never be synthesized from wall time.');
await assert.rejects(
  () => processConversion(normalized, {}),
  /stable transaction identifier/,
);

const server = readFileSync(new URL('../server.ts', import.meta.url), 'utf8');
const experiment = server.slice(server.indexOf('async function evaluateExperiments('), server.indexOf("app.all(['/api/scheduler'"));
assert.doesNotMatch(experiment, /status: 'winner'/, 'CTR events must not auto-elect a revenue winner.');
assert.match(experiment, /optimizationMetric: 'cta_ctr_not_revenue'/);
assert.doesNotMatch(server, /\/api\/affiliate-os\/merchants\/:slug\/approval/);
assert.doesNotMatch(server, /verificationEvidence\.length\s*<\s*8/);

const clientExperiment = readFileSync(new URL('../src/hooks/useAffiliateExperiment.ts', import.meta.url), 'utf8');
assert.match(clientExperiment, /'cta_click'/);
assert.doesNotMatch(clientExperiment, /'conversion'/);

const serverAffiliate = readFileSync(new URL('../server/affiliateEngine.ts', import.meta.url), 'utf8');
assert.doesNotMatch(serverAffiliate, /merchantApprovalState\(storedTool\)\.eligible/);
assert.doesNotMatch(serverAffiliate, /verificationEvidence\.length\s*>=\s*8/);

console.log('Monetization ledger, conversion integrity, direct affiliate-link enablement and experiment regression tests passed.');
