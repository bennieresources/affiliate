import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import {
  REVENUE_ORIGIN, REVENUE_PRODUCT, TOOLKIT_DOWNLOADS, safeAcquisitionFields,
  isToolkitPayment, verifyStripeSignature, calculateWeeklyRevenueMetrics,
  toolkitManualHtml, pinterestFeed, processStripeRevenueEvent
} from '../server/revenueAutopilot.ts';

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
