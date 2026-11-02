import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { commissionDocumentId, reportableCommission, approvedUsdAmount, summarizeCommissionLedger } from '../server/monetizationIntegrity.ts';
import { normalizeNetworkPayload, processConversion } from '../server/conversionEngine.ts';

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
assert.doesNotMatch(server, /approvalStatus === 'approved' && evidence.length < 8/, 'Merchant approval evidence is not required to save partner URLs');

const clientExperiment = readFileSync(new URL('../src/hooks/useAffiliateExperiment.ts', import.meta.url), 'utf8');
assert.match(clientExperiment, /'cta_click'/);
assert.doesNotMatch(clientExperiment, /'conversion'/);

const serverAffiliate = readFileSync(new URL('../server/affiliateEngine.ts', import.meta.url), 'utf8');
assert.match(serverAffiliate, /approvalStatus === 'paused'/);
assert.doesNotMatch(serverAffiliate, /approvalStatus === 'rejected'/, 'Historical rejected state must not deactivate an already approved and configured referral URL');

// Owner-approved memberships do not require an additional app approval workflow.
const admin = readFileSync(new URL('../src/views/AdminView.tsx', import.meta.url), 'utf8');
const adminData = readFileSync(new URL('../src/services/adminDataService.ts', import.meta.url), 'utf8');
const affiliateOverview = readFileSync(new URL('../server/affiliateOS.ts', import.meta.url), 'utf8');
assert.doesNotMatch(server, /app\\.patch\\(['"]\\/api\\/affiliate-os\\/merchants\\/:slug\\/approval/);
assert.match(admin, /Partner approved/);
assert.match(admin, /Add your tracking URL/);
assert.match(admin, /Configure \\/ edit real affiliate URL/);
assert.doesNotMatch(admin, /Unverified[^\\n]*official destination only/i);
assert.doesNotMatch(admin, /approvalStatus:\s*['"]unverified['"]/);
assert.match(adminData, /internalPlaceholder/);
assert.match(adminData, /affiliateUrl: undefined/);
assert.match(adminData, /saveTools\\(tools:/);
assert.doesNotMatch(affiliateOverview, /verificationEvidence:\s*program\\.verificationEvidence/);
assert.doesNotMatch(affiliateOverview, /approvalStatus:\s*program\\.approvalStatus/);
assert.match(affiliateOverview, /referralStatus:/);

console.log('Monetization ledger, conversion integrity, configured partner URL and experiment regression tests passed.');
