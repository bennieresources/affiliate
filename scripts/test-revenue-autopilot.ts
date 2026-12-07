import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import {
  REVENUE_ORIGIN, REVENUE_PRODUCT, TOOLKIT_DOWNLOADS, safeAcquisitionFields,
  isToolkitPayment, verifyStripeSignature, calculateWeeklyRevenueMetrics,
  toolkitManualHtml, pinterestFeed, processStripeRevenueEvent,
  TOOLKIT_COMPLETE_FILES, TOOLKIT_ARCHIVE_NAME, TOOLKIT_WORKBOOK_NAME,
  TOOLKIT_DOWNLOAD_FILE_NAMES, createToolkitWorkbook, createCompleteToolkitArchive, TOOLKIT_PUBLIC_PREVIEW_CSV
} from '../server/revenueAutopilot.ts';
import { TOOLKIT_BONUS_DOWNLOADS, TOOLKIT_GUIDES } from '../server/toolkitExpansion.ts';
import { TOOLKIT_COPY_VAULT_DOWNLOADS } from '../server/toolkitCopyVault.ts';
import { createZipArchive } from '../server/toolkitZip.ts';

assert.equal(REVENUE_PRODUCT.priceCents, 7900);
assert.equal(REVENUE_PRODUCT.currency, 'usd');
const paid = {
  id: 'cs_test_' + 'a'.repeat(24), mode: 'payment', status: 'complete', payment_status: 'paid',
  metadata: { productId: REVENUE_PRODUCT.id }, amount_total: 7900, currency: 'usd',
  payment_intent: { id: 'pi_test', latest_charge: { refunded: false, disputed: false, amount_refunded: 0 } },
};
assert.ok(isToolkitPayment(paid));
assert.ok(!isToolkitPayment({ ...paid, payment_status: 'unpaid' }));
assert.ok(!isToolkitPayment({ ...paid, amount_total: 1 }));
assert.ok(!isToolkitPayment({ ...paid, metadata: { productId: 'wrong' } }));
assert.ok(!isToolkitPayment({ ...paid, payment_intent: { latest_charge: { refunded: true } } }));
assert.ok(!isToolkitPayment({ ...paid, payment_intent: { latest_charge: { disputed: true } } }));
assert.deepEqual(safeAcquisitionFields({ page: '//evil.com', source: '<script>', campaign: 'hi?test' }),
  { page: '/toolkit', source: 'script', campaign: 'hitest' });

const payload = Buffer.from('{"id":"evt_test","type":"test"}');
const secret = 'whsec_test';
const timestamp = 1780000000;
const signature = crypto.createHmac('sha256', secret).update(String(timestamp) + '.' + payload.toString('utf8')).digest('hex');
assert.ok(verifyStripeSignature(payload, 't=' + timestamp + ',v1=' + signature, secret, timestamp));
assert.ok(!verifyStripeSignature(Buffer.from('changed'), 't=' + timestamp + ',v1=' + signature, secret, timestamp));
assert.ok(!verifyStripeSignature(payload, 't=' + timestamp + ',v1=' + signature, secret, timestamp + 301));
assert.ok(!verifyStripeSignature(payload, 't=' + timestamp + ',v1=' + signature, 'incorrect', timestamp));

const docs: Record<string, Record<string, any>> = {};
const fakeDb = {
  collection(name: string) {
    docs[name] ||= {};
    return {
      doc(id: string) {
        return { id, get: async () => ({ exists: !!docs[name][id], data: () => docs[name][id] }),
          set: async (v: any) => { docs[name][id] = v; },
          update: async (v: any) => { docs[name][id] = { ...(docs[name][id] || {}), ...v }; } };
      },
      where: (_key: string, _op: string, _value: string) => ({
        limit: (_n: number) => ({ get: async () => ({ docs: [] }) }),
      }),
    };
  },
  async runTransaction(fn: (tx: any) => Promise<any>) {
    const tx = { get: async (ref: any) => ref.get(), set: (ref: any, data: any) => ref.set(data),
      update: (ref: any, data: any) => ref.update(data) };
    return fn(tx);
  }
};
const evt = { id: 'evt_checkout_test123', type: 'checkout.session.completed', data: { object: paid } };
const first = await processStripeRevenueEvent(fakeDb, evt);
const second = await processStripeRevenueEvent(fakeDb, evt);
assert.equal(first.duplicate, false);
assert.equal(second.duplicate, true);
assert.equal(Object.keys(docs.revenue_orders).length, 1);
assert.equal(docs.revenue_orders[paid.id].grossAmountCents, 7900);
const reversePi='pi_test_reverse_first';
await processStripeRevenueEvent(fakeDb,{id:'evt_refund_first',type:'charge.refunded',data:{object:{payment_intent:reversePi}}});
const late={...paid,id:'cs_test_'+'z'.repeat(24),payment_intent:reversePi};
await processStripeRevenueEvent(fakeDb,{id:'evt_late_checkout',type:'checkout.session.completed',data:{object:late}});
assert.equal(docs.revenue_orders[late.id].status,'refunded','Refund preceding checkout must not restore paid entitlement');

const start = Date.UTC(2026, 9, 4), end = start + 7 * 86400000;
const now = new Date(start + 86400000).toISOString();
const report = calculateWeeklyRevenueMetrics([
  { id:'cs_live_'+'b'.repeat(24),livemode:true, productId: REVENUE_PRODUCT.id, status: 'paid', currency: 'USD', grossAmountCents: 7900, source: 'pinterest', createdAt: now },
  {id:paid.id,livemode:false,productId:REVENUE_PRODUCT.id,status:'paid',currency:'USD',grossAmountCents:7900,createdAt:now},
  {productId:REVENUE_PRODUCT.id,status:'paid',currency:'USD',grossAmountCents:999999,createdAt:now},
  { id:'cs_live_'+'c'.repeat(24),livemode:true, productId: REVENUE_PRODUCT.id, status: 'refunded', currency: 'USD', grossAmountCents: 7900, source: 'direct', createdAt: now },
  { productId: REVENUE_PRODUCT.id, status: 'paid', currency: 'USD', grossAmountCents: 7900, createdAt: new Date(start - 100).toISOString() },
], [
  { status: 'approved', currency: 'USD', amount: 150, createdAt: now, source:'network_webhook',verificationStatus:'merchant_confirmed' },
  { status: 'paid', currency: 'USD', amount: 100, createdAt: now, source:'network_webhook',verificationStatus:'merchant_confirmed' },
  { status: 'approved', currency: 'MYR', amount: 999, createdAt: now, source:'network_webhook',verificationStatus:'merchant_confirmed' },
  { status:'approved',currency:'USD',amount:999,createdAt:now,source:'manual' },
], [
  { isAffiliate: true, createdAt: now },
  { isAffiliate: true, createdAt: new Date(end + 100).toISOString() },
], start, end);
assert.equal(report.productGrossUsd, 79);
assert.equal(report.productSales, 1);
assert.equal(report.refundedOrDisputedOrders, 1);
assert.equal(report.affiliateApprovedUsd, 250);
assert.equal(report.affiliatePaidUsd, 100);
assert.equal(report.cashAndPaidPayoutUsd, 179);
assert.equal(report.grossRecognizedUsd, 329);
assert.equal(report.excludedForeignCurrencyCommissions, 1);
assert.equal(report.affiliateOutboundClicks, 1);
assert.equal(report.bySource[0].source, 'pinterest');assert.deepEqual(report.byProduct,[{key:REVENUE_PRODUCT.id,orders:1,grossUsd:79}]);assert.deepEqual(report.byCampaign,[{key:'unattributed',orders:1,grossUsd:79}]);

for (const name of ['margin-model.csv', 'provider-scorecard.csv', 'launch-operations.csv'] as const) {
  assert.ok(TOOLKIT_DOWNLOADS[name].length > 300);
  assert.ok(TOOLKIT_DOWNLOADS[name].includes('\r\n'));
}
assert.match(toolkitManualHtml(), /contribution margin/i);
assert.match(toolkitManualHtml(), /refund/i);

const feed = pinterestFeed([{slug:'new-test-article', title:'New manual publication', description:'Useful educational content', coverImage:'/og-printify.png', publishedAt:new Date().toISOString(), status:'draft'}]);
assert.ok(feed.startsWith('<?xml'));
assert.match(feed, /<rss version="2.0"/);
assert.match(feed, /<media:content/);
assert.match(feed, /<enclosure /);
assert.ok(feed.includes(REVENUE_ORIGIN + '/toolkit'));
assert.ok(!feed.includes('new-test-article'), 'Draft articles must not be auto-published to Pinterest.');

const server = readFileSync(new URL('../server.ts', import.meta.url), 'utf8');
const rawPosition = server.indexOf("app.post('/api/revenue/stripe-webhook'");
const jsonPosition = server.indexOf("app.use(express.json(");
assert.ok(rawPosition >= 0 && jsonPosition > rawPosition, 'Signed webhook must read raw bytes before JSON parsing.');
assert.match(server, /app.get\('\/api\/revenue\/download', requireDb/);
assert.match(server, /retrieveToolkitPayment/);
console.log('Revenue Autopilot security, checkout, entitlement, RSS and report regression tests passed.');



// Premium upgrade: useful actual customer files rather than marketing copy alone.
assert.equal(Object.keys(TOOLKIT_BONUS_DOWNLOADS).length, 19);
assert.equal(Object.keys(TOOLKIT_COPY_VAULT_DOWNLOADS).length, 2);
assert.equal(Object.keys(TOOLKIT_GUIDES).length, 3);
assert.equal(Object.keys(TOOLKIT_COMPLETE_FILES).length, 36); // 32 CSVs, 4 original guides
assert.equal(TOOLKIT_DOWNLOAD_FILE_NAMES.length, 40); // all files plus example, clean, PDF and archive
assert.ok(TOOLKIT_DOWNLOAD_FILE_NAMES.includes(TOOLKIT_ARCHIVE_NAME));
assert.ok(TOOLKIT_DOWNLOAD_FILE_NAMES.includes(TOOLKIT_WORKBOOK_NAME));
assert.match(TOOLKIT_COMPLETE_FILES['START-HERE.html'], /first 30 minutes/i);
assert.match(TOOLKIT_COMPLETE_FILES['20-marketing-sprint-playbook.html'], /Week 4/i);
assert.match(TOOLKIT_COMPLETE_FILES['21-customer-service-and-listing-scripts.html'], /Production delay/i);

const pinDrafts = TOOLKIT_COMPLETE_FILES['20-pinterest-copy-vault-30-angles.csv'];
const aiDrafts = TOOLKIT_COMPLETE_FILES['21-evidence-first-ai-prompts.csv'];
assert.equal(pinDrafts.split('\r\n').filter(Boolean).length, 31, '30 actual Pinterest briefs plus CSV header');
assert.equal(aiDrafts.split('\r\n').filter(Boolean).length, 21, '20 actual evidence-first workflows plus CSV header');
assert.match(pinDrafts, /product page/);
assert.match(aiDrafts, /MANUAL REVIEW REQUIRED/);
assert.ok(Object.keys(TOOLKIT_COMPLETE_FILES).every(name => /^[-_.a-zA-Z0-9]+$/.test(name)));

function readZipEntries(buffer: Buffer): Map<string, Buffer> {
  let offset = 0;
  const files = new Map<string, Buffer>();
  while (offset + 30 <= buffer.length && buffer.readUInt32LE(offset) === 0x04034b50) {
    assert.equal(buffer.readUInt16LE(offset + 8), 0, 'ZIP must use stored (uncompressed) files');
    const length = buffer.readUInt32LE(offset + 18);
    const fileNameSize = buffer.readUInt16LE(offset + 26);
    const extraSize = buffer.readUInt16LE(offset + 28);
    const name = buffer.subarray(offset + 30, offset + 30 + fileNameSize).toString('utf8');
    const start = offset + 30 + fileNameSize + extraSize;
    assert.ok(start + length <= buffer.length, 'ZIP entry must fit within archive');
    assert.ok(!files.has(name), 'ZIP filenames must be unique');
    files.set(name, buffer.subarray(start, start + length));
    offset = start + length;
  }
  assert.equal(buffer.readUInt32LE(offset), 0x02014b50, 'ZIP must contain central directory');
  const endOffset = buffer.length - 22;
  assert.equal(buffer.readUInt32LE(endOffset), 0x06054b50, 'ZIP must have central-directory end');
  assert.equal(buffer.readUInt16LE(endOffset + 10), files.size);
  return files;
}

const xlsx = createToolkitWorkbook();
const xlsxParts = readZipEntries(xlsx);
assert.equal([...xlsxParts.keys()].filter(name => /^xl\/worksheets\/sheet\d+\.xml$/.test(name)).length, 32);
assert.match(xlsxParts.get('xl/workbook.xml')!.toString('utf8'), /Margin Model/);
assert.match(xlsxParts.get('xl/workbook.xml')!.toString('utf8'), /pinterest copy vault/);
assert.match(xlsxParts.get('xl/styles.xml')!.toString('utf8'), /fgColor rgb="FF285C45"/);
assert.match(xlsxParts.get('xl/worksheets/sheet1.xml')!.toString('utf8'), /<f>/, 'Workbook must contain real spreadsheet formula cells');
const all = readZipEntries(createCompleteToolkitArchive());
assert.equal(all.size, 39, 'Bundle contains example workbook, clean workbook, PDF and 36 original/supporting buyer files');
assert.deepEqual(all.get(TOOLKIT_WORKBOOK_NAME), xlsx);
for (const [name, content] of Object.entries(TOOLKIT_COMPLETE_FILES)) {
  assert.equal(all.get(name)?.toString('utf8'), content, 'Delivered ZIP file must match promised asset ' + name);
}
assert.throws(() => createZipArchive({ '../danger.txt': 'unsafe' }), /Unsafe/);
assert.throws(() => createZipArchive({}), /Invalid bundle/);
const srcServer = readFileSync(new URL('../server.ts', import.meta.url), 'utf8');
assert.match(srcServer, /filename === TOOLKIT_ARCHIVE_NAME/);
assert.match(srcServer, /filename === TOOLKIT_WORKBOOK_NAME/);
assert.match(srcServer, /await verifyDelivery\(req.query.session_id\)/);
console.log('Premium bundle validated: 32 worksheets, original copy vault, clean-input workbook and PDF guide.');

assert.match(TOOLKIT_PUBLIC_PREVIEW_CSV, /HYPOTHETICAL ONLY/);
assert.match(srcServer, /app.get\('\/api\/revenue\/sample'/);

import {eligiblePaidDelivery,eligibleRecovery,lifecycleJob,lifecycleMessage,summarizeLifecycle} from '../server/salesLifecycle.ts';
const lifecycleLive={...paid,id:'cs_live_'+'a'.repeat(24),livemode:true,customer_details:{email:'buyer@example.com'}};
assert.equal(eligiblePaidDelivery(lifecycleLive),true);assert.equal(eligiblePaidDelivery(paid),false);
const expired={...lifecycleLive,status:'expired',payment_status:'unpaid',metadata:{...lifecycleLive.metadata,recoveryRequested:'yes'},consent:{promotions:'opt_in'}};
assert.equal(eligibleRecovery(expired),true);assert.equal(eligibleRecovery({...expired,consent:{promotions:'opt_out'}}),false);assert.equal(eligibleRecovery({...expired,metadata:{productId:REVENUE_PRODUCT.id}}),false);assert.equal(lifecycleJob('delivery',expired),null);
assert.ok(lifecycleMessage('delivery',lifecycleLive).html.includes('checkout=success&amp;session_id='));assert.doesNotMatch(lifecycleMessage('delivery',lifecycleLive).html,/utm_campaign/);assert.match(lifecycleMessage('recovery',expired,'a'.repeat(32)).html,/Unsubscribe/);
assert.equal(summarizeLifecycle([{kind:'delivery',status:'pending'},{kind:'recovery',status:'smtp_accepted'}]).delivery.pending,1);
await processStripeRevenueEvent(fakeDb,{id:'evt_live_delivery_fixture',type:'checkout.session.completed',data:{object:lifecycleLive}});
assert.equal(docs.sales_lifecycle_jobs['delivery-'+lifecycleLive.id].status,'pending');
await processStripeRevenueEvent(fakeDb,{id:'evt_live_expired_fixture',type:'checkout.session.expired',data:{object:expired}});
assert.equal(docs.sales_lifecycle_jobs['recovery-'+lifecycleLive.id].status,'pending');
console.log('PASS sales lifecycle eligibility, test/live isolation, webhook queue and private entitlement message');

import {buildCommercialReview} from '../server/commercialReview.ts';
const day=new Date('2026-12-01T00:00:00Z');const missing=buildCommercialReview({},day);assert.ok(missing.issues.some(i=>i.area==='Payments'&&i.priority==='P0'));assert.equal(missing.weekly,null);assert.equal(missing.campaigns,null);
const reviewed=buildCommercialReview({checkoutConfigured:true,smtpConfigured:true,payment:{checkedAt:day.toISOString(),providerStatus:'authenticated'},heartbeat:{state:'complete',completedAt:day.toISOString()},search:{isLiveGsc:true,checkedAt:day.toISOString()},traffic:{generatedAt:day.toISOString()},refresh:{pending:2},distribution:{pending:1},lifecycle:{needsReview:0,delivery:{pending:0},capped:false},revenue:{productSales:1,productGrossUsd:9.99,affiliateApprovedUsd:0,affiliatePaidUsd:0,byCampaign:[{key:'starter',orders:1,grossUsd:9.99}]}},day);assert.ok(reviewed.issues.every(i=>i.priority!=='P0'));assert.equal(reviewed.campaigns?.[0].grossUsd,9.99);assert.ok(reviewed.issues.some(i=>i.area==='SEO'));console.log('PASS commercial exception report with missing-data and actual campaign checks');

const funnelReport=calculateWeeklyRevenueMetrics([{id:'cs_live_'+'m'.repeat(24),livemode:true,productId:REVENUE_PRODUCT.id,status:'paid',currency:'USD',grossAmountCents:7900,createdAt:now,campaign:'revenue_v1_pod__december'}],[],[{eventType:'revenue_v1_intent',toolSlug:'revenue-v1-pod',ctaPosition:'checkout_attempt',isAffiliate:false,createdAt:now},{eventType:'revenue_v1_intent',toolSlug:'revenue-v1-pod',ctaPosition:'free_tool',isAffiliate:false,createdAt:now},{createdAt:now},{isAffiliate:true,createdAt:now}],start,end);
assert.equal(funnelReport.affiliateOutboundClicks,1);
assert.deepEqual(funnelReport.byFunnel[0],{funnel:'pod',freeToolClicks:1,entryOfferClicks:0,expandedOfferClicks:0,checkoutAttempts:1,paidOrders:1,grossUsd:79});
assert.equal(funnelReport.byFunnel[1].paidOrders,0);
