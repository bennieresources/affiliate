import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import {
  REVENUE_ORIGIN, REVENUE_PRODUCT, TOOLKIT_DOWNLOADS, safeAcquisitionFields,
  isToolkitPayment, verifyStripeSignature, calculateWeeklyRevenueMetrics, checkoutReady, recordToolkitOrder,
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
    const ref = (id: string) => ({
      id,
      get: async () => ({ exists: !!docs[name][id], data: () => docs[name][id] }),
      set: async (v: any, options?: any) => { docs[name][id] = options?.merge ? { ...(docs[name][id] || {}), ...v } : v; },
      update: async (v: any) => { docs[name][id] = { ...(docs[name][id] || {}), ...v }; },
    });
    return {
      doc: ref,
      where: (key: string, _op: string, value: string) => ({
        limit(_n: number) { return this; },
        get: async () => ({
          docs: Object.entries(docs[name]).filter(([, data]) => data?.[key] === value)
            .map(([id, data]) => ({ id, ref: ref(id), data: () => data })),
        }),
      }),
    };
  },
  async runTransaction(fn: (tx: any) => Promise<any>) {
    const tx = { get: async (target: any) => target.get(), set: (ref: any, data: any, options?: any) => ref.set(data, options),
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

const originalStripeKey = process.env.STRIPE_SECRET_KEY;
const originalWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
const originalLiveApproval = process.env.STRIPE_LIVE_PAYMENTS_ENABLED;
const originalVerifiedWebhook = process.env.STRIPE_WEBHOOK_VERIFIED;
process.env.STRIPE_SECRET_KEY = 'sk_test_' + 'a'.repeat(24);
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_' + 'c'.repeat(24);
delete process.env.STRIPE_LIVE_PAYMENTS_ENABLED;
assert.ok(checkoutReady(fakeDb), 'valid Stripe test configuration should enable test checkout');
process.env.STRIPE_SECRET_KEY = 'sk_live_' + 'b'.repeat(24);
assert.ok(!checkoutReady(fakeDb), 'live checkout must remain disabled without explicit approval');
process.env.STRIPE_LIVE_PAYMENTS_ENABLED = 'true';
assert.ok(!checkoutReady(fakeDb), 'live checkout must stay disabled without independently verified webhook');
process.env.STRIPE_WEBHOOK_VERIFIED = 'true';
assert.ok(checkoutReady(fakeDb), 'live checkout requires both explicit approval and verified webhook');
if (originalStripeKey === undefined) delete process.env.STRIPE_SECRET_KEY; else process.env.STRIPE_SECRET_KEY = originalStripeKey;
if (originalWebhookSecret === undefined) delete process.env.STRIPE_WEBHOOK_SECRET; else process.env.STRIPE_WEBHOOK_SECRET = originalWebhookSecret;
if (originalLiveApproval === undefined) delete process.env.STRIPE_LIVE_PAYMENTS_ENABLED; else process.env.STRIPE_LIVE_PAYMENTS_ENABLED = originalLiveApproval;
if (originalVerifiedWebhook === undefined) delete process.env.STRIPE_WEBHOOK_VERIFIED; else process.env.STRIPE_WEBHOOK_VERIFIED = originalVerifiedWebhook;

// A refund may arrive before checkout success. Its PaymentIntent marker must
// prevent the later success event from restoring access.
const refundedFirst = { ...paid, id: 'cs_test_' + 'b'.repeat(24), payment_intent: 'pi_refunded_first' };
await processStripeRevenueEvent(fakeDb, {
  id: 'evt_refund_before_checkout', type: 'charge.refunded',
  data: { object: { id: 'ch_refund', payment_intent: 'pi_refunded_first', amount: 2900, amount_refunded: 2900 } },
});
await processStripeRevenueEvent(fakeDb, { id: 'evt_checkout_after_refund', type: 'checkout.session.completed', data: { object: refundedFirst } });
assert.equal(docs.revenue_orders[refundedFirst.id].status, 'refunded');
assert.equal(docs.revenue_payment_states.pi_refunded_first.revocationStatus, 'refunded');
await assert.rejects(() => recordToolkitOrder(fakeDb, refundedFirst), /not eligible for delivery/);

// Partial refunds are recorded distinctly; refunded purchases cannot regain access.
const partiallyRefunded = { ...paid, id: 'cs_test_' + 'c'.repeat(24), payment_intent: 'pi_partial_refund' };
await processStripeRevenueEvent(fakeDb, { id: 'evt_partial_checkout', type: 'checkout.session.completed', data: { object: partiallyRefunded } });
await processStripeRevenueEvent(fakeDb, {
  id: 'evt_partial_refund', type: 'charge.refunded',
  data: { object: { id: 'ch_partial', payment_intent: 'pi_partial_refund', amount: 3900, amount_refunded: 500 } },
});
assert.equal(docs.revenue_orders[partiallyRefunded.id].status, 'partially_refunded');
assert.equal(docs.revenue_payment_states.pi_partial_refund.refundAmountCents, 500);
await assert.rejects(() => recordToolkitOrder(fakeDb, partiallyRefunded), /not eligible for delivery/);

const start = Date.UTC(2026, 9, 4), end = start + 7 * 86400000;
const now = new Date(start + 86400000).toISOString();
const report = calculateWeeklyRevenueMetrics([
  { productId: REVENUE_PRODUCT.id, status: 'paid', currency: 'USD', grossAmountCents: 7900, source: 'pinterest', createdAt: now },
  { productId: REVENUE_PRODUCT.id, status: 'refunded', currency: 'USD', grossAmountCents: 7900, source: 'direct', createdAt: now },
  { productId: REVENUE_PRODUCT.id, status: 'paid', currency: 'USD', grossAmountCents: 7900, createdAt: new Date(start - 100).toISOString() },
], [
  { status: 'approved', currency: 'USD', amount: 150, createdAt: now },
  { status: 'paid', currency: 'USD', amount: 100, createdAt: now },
  { status: 'approved', currency: 'MYR', amount: 999, createdAt: now },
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
assert.equal(report.bySource[0].source, 'pinterest');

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
assert.equal(Object.keys(TOOLKIT_COMPLETE_FILES).length, 28); // 24 CSVs, 4 guides
assert.equal(TOOLKIT_DOWNLOAD_FILE_NAMES.length, 30); // all files plus workbook and archive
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
assert.equal([...xlsxParts.keys()].filter(name => /^xl\/worksheets\/sheet\d+\.xml$/.test(name)).length, 24);
assert.match(xlsxParts.get('xl/workbook.xml')!.toString('utf8'), /Margin Model/);
assert.match(xlsxParts.get('xl/workbook.xml')!.toString('utf8'), /pinterest copy vault/);
assert.match(xlsxParts.get('xl/styles.xml')!.toString('utf8'), /fgColor rgb="FF223F70"/);
assert.match(xlsxParts.get('xl/worksheets/sheet1.xml')!.toString('utf8'), /<f>/, 'Workbook must contain real spreadsheet formula cells');
const all = readZipEntries(createCompleteToolkitArchive());
assert.equal(all.size, 29, 'Bundle contains Excel workbook plus 28 buyer files');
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
console.log('Premium bundle validated: 24 Excel worksheets with formulas, 30 copy briefs, 20 prompts, 4 guides, 29 ZIP contents.');

assert.match(TOOLKIT_PUBLIC_PREVIEW_CSV, /HYPOTHETICAL ONLY/);
assert.match(srcServer, /app.get\('\/api\/revenue\/sample'/);
