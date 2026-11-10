import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { commissionDocumentId, reportableCommission, approvedUsdAmount, summarizeCommissionLedger } from '../server/monetizationIntegrity.ts';
import { normalizeNetworkPayload, processConversion } from '../server/conversionEngine.ts';
import { buildMerchantEconomics } from '../server/affiliateOSIntelligence.ts';

assert.equal(commissionDocumentId('impact', '123'), commissionDocumentId('impact', '123'));
assert.notEqual(commissionDocumentId('impact', '123'), commissionDocumentId('cj', '123'));
assert.ok(!commissionDocumentId('impact', 'customer/order/123').includes('/'));
assert.equal(reportableCommission({ status: 'approved', currency: 'USD', amount: 12 }), true);
assert.equal(reportableCommission({ status: 'approved', currency: 'USD', amount: 12, verificationStatus: 'unverified' }), false, 'Unverified manual entries are not earnings.');
assert.equal(reportableCommission({ status: 'approved', currency: 'USD', amount: 12, verificationStatus: 'manual_projection' }), false, 'Projections are not earnings.');
assert.equal(reportableCommission({ status: 'approved', currency: 'USD', amount: 12, transactionId: 'CSV_TX_1731000' }), false, 'Legacy synthetic CSV rows are not merchant-verified.');
assert.equal(reportableCommission({ status: 'approved', currency: 'USD', amount: 12, source: 'merchant_report_csv', verificationStatus: 'merchant_confirmed' }), true);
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
const primaryEconomics = await buildMerchantEconomics(null);
assert.ok(primaryEconomics.some((row: any) => row.program === 'systeme-io' && row.name === 'Systeme.io'));
assert.ok(primaryEconomics.some((row: any) => row.program === 'highlevel' && row.name === 'HighLevel'));
assert.equal(primaryEconomics.find((row: any) => row.program === 'systeme-io')?.paidReferredCustomers, null, 'Do not infer distinct customers from commission rows.');
assert.equal(primaryEconomics.find((row: any) => row.program === 'systeme-io')?.activeRecurringValue, null, 'Do not invent recurring commission value.');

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
assert.match(server, /approvalStatus === 'approved' && evidence.length < 8/);
assert.match(server, /app\.post\('\/api\/commissions\/import', requireDb, requireAdmin/);
const adminView = readFileSync(new URL('../src/views/AdminView.tsx', import.meta.url), 'utf8');
assert.match(adminView, /status: 'unverified',[\s\S]*source: 'manual_entry'/, 'Manual commission inputs must never default to earned revenue.');
assert.match(adminView, /merchant_report_csv/, 'Imports must retain merchant report provenance.');

const clientExperiment = readFileSync(new URL('../src/hooks/useAffiliateExperiment.ts', import.meta.url), 'utf8');
assert.match(clientExperiment, /'cta_click'/);
assert.doesNotMatch(clientExperiment, /'conversion'/);

const serverAffiliate = readFileSync(new URL('../server/affiliateEngine.ts', import.meta.url), 'utf8');
assert.match(serverAffiliate, /approvalStatus === 'paused'/);
assert.match(serverAffiliate, /approvalStatus === 'rejected'/);

console.log('Monetization ledger, conversion integrity, merchant-approval and experiment regression tests passed.');
