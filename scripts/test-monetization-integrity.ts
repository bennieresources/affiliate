import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { commissionDocumentId, commissionCurrency, reportableCommission, approvedUsdAmount, summarizeCommissionLedger } from '../server/monetizationIntegrity.ts';
import { normalizeNetworkPayload, processConversion } from '../server/conversionEngine.ts';
import { buildMerchantEconomics } from '../server/affiliateOSIntelligence.ts';

const row=(status:string,amount:number,currency='USD')=>({status,amount,currency,source:'network_webhook',verificationStatus:'merchant_confirmed'});
const csv={
  ...row('paid',4),
  source:'merchant_report_csv',verificationStatus:'merchant_verified',
  verificationMethod:'admin_review_of_merchant_portal',
  verificationEvidence:'Merchant portal transaction 44561 reviewed 2026-11-10',
  verifiedBy:'reviewer@example.net', verifiedAt:'2026-11-10T11:00:00.000Z'
};
assert.equal(commissionDocumentId('impact','123'),commissionDocumentId('impact','123'));
assert.notEqual(commissionDocumentId('impact','123'),commissionDocumentId('cj','123'));
assert.ok(!commissionDocumentId('impact','order/abc').includes('/'));
assert.equal(reportableCommission(row('approved',12)),true);
assert.equal(reportableCommission(csv),true);
assert.equal(reportableCommission({...csv,verificationStatus:'merchant_confirmed'}),false,'CSV self-attestation cannot count as revenue.');
assert.equal(reportableCommission({...csv,verificationStatus:'merchant_reported'}),false);
assert.equal(reportableCommission({...csv,verifiedBy:''}),false);
assert.equal(reportableCommission({...csv,verificationEvidence:'short'}),false);
assert.equal(reportableCommission({...csv,verificationMethod:'manual_entry'}),false);
assert.equal(reportableCommission({...csv,source:'manual_entry'}),false);
assert.equal(reportableCommission({...csv,currency:'EUR'}),false);
assert.equal(reportableCommission({...csv,currency:undefined}),false);
assert.equal(commissionCurrency({}), 'UNKNOWN', 'Legacy records with unknown currency are not USD.');
assert.equal(normalizeNetworkPayload('custom',{transactionId:'abc',amount:'10'},{}).currency,'UNKNOWN','Network payloads without explicit currency must not imply USD.');
assert.equal(reportableCommission({status:'approved',amount:99,currency:'USD'}),false,'Unknown provenance cannot be trusted.');
assert.equal(reportableCommission({status:'approved',amount:99,currency:'USD',source:'merchant_report_csv',verificationStatus:'merchant_confirmed'}),false);
assert.equal(approvedUsdAmount(row('reversed',9)),0);
assert.equal(approvedUsdAmount(row('approved',12,'EUR')),0);
const ledger=summarizeCommissionLedger([row('approved',12),csv,row('approved',20,'EUR'),row('pending',100),row('reversed',2)]);
assert.equal(ledger.approvedUsd,16);
assert.equal(ledger.paidUsd,4);
assert.equal(ledger.excludedForeignCurrencyConversions,1);
assert.deepEqual(ledger.excludedCurrencies,['EUR']);
assert.equal(ledger.pendingConversions,1);
assert.equal(ledger.reversedConversions,1);
const primary=await buildMerchantEconomics(null);
assert.ok(primary.some((item:any)=>item.program==='highlevel'));
assert.ok(primary.some((item:any)=>item.program==='systeme-io'));
assert.equal(primary.find((item:any)=>item.program==='systeme-io')?.paidReferredCustomers,null);
assert.equal(primary.find((item:any)=>item.program==='systeme-io')?.activeRecurringValue,null);
const norm=normalizeNetworkPayload('impact',{Payout:'30',Currency:'USD'},{});
assert.equal(norm.transactionId,'');
await assert.rejects(()=>processConversion(norm,{}),/stable transaction identifier/);
const server=readFileSync(new URL('../server.ts',import.meta.url),'utf8');
assert.ok(server.includes("app.post('/api/commissions/import', requireDb, requireAdmin"));
assert.ok(server.includes("app.post('/api/commissions/verify', requireDb, requireAdmin"));
assert.ok(server.includes("merchantStatus:item.merchantStatus,status:'unverified'"),'Imported status must be unverified.');
assert.ok(server.includes("verificationStatus:'merchant_reported'"));
assert.ok(server.includes("commission_review_audit"),'Reviews must leave an audit trail.');
assert.ok(server.includes("const legacy=db.collection('commissions').doc('tx_'+key)"),'Legacy import IDs must be checked.');
assert.ok(!server.includes('token.includes(secret)'),'Impact authentication must require an exact token.');
const store=readFileSync(new URL('../server/dataStore.ts',import.meta.url),'utf8');
assert.ok(store.includes('const unique=new Map<string,any>()'),'Legacy commission rows must deduplicate.');
const conv=readFileSync(new URL('../server/conversionEngine.ts',import.meta.url),'utf8');
assert.ok(conv.includes('legacyCsvSnap'),'Webhook must reconcile legacy CSV transaction keys.');
const view=readFileSync(new URL('../src/views/AdminView.tsx',import.meta.url),'utf8');
assert.ok(view.includes('isVerifiedCommissionEvidence'));
assert.ok(view.includes("verificationStatus: 'merchant_reported'"));
assert.ok(view.includes("String(c.currency || 'UNKNOWN').toUpperCase() !== 'USD'"));
assert.ok(view.includes('handleReviewMerchantReport'));
const clientExperiment=readFileSync(new URL('../src/hooks/useAffiliateExperiment.ts',import.meta.url),'utf8');
assert.ok(clientExperiment.includes("'cta_click'"));
assert.ok(!clientExperiment.includes("'conversion'"));
const affiliate=readFileSync(new URL('../server/affiliateEngine.ts',import.meta.url),'utf8');
assert.ok(affiliate.includes("approvalStatus === 'paused'"));
assert.ok(affiliate.includes("approvalStatus === 'rejected'"));
console.log('PASS monetization: evidence review, currency safety, CSV/webhook deduplication, security and primary partners.');
