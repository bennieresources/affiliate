import crypto from 'node:crypto';
import { TOOLKIT_BONUS_DOWNLOADS, TOOLKIT_GUIDES } from './toolkitExpansion.ts';
import { TOOLKIT_COPY_VAULT_DOWNLOADS } from './toolkitCopyVault.ts';
import { createZipArchive } from './toolkitZip.ts';
import { buildToolkitWorkbook } from './toolkitWorkbook.ts';
import { allGuides } from '../src/data/guidesData.ts';
import { reportableCommission, summarizeCommissionLedger } from './monetizationIntegrity.ts';
import { serverDataStore } from './dataStore.ts';
import { getDigitalProduct } from '../src/data/digitalProducts.ts';

export const REVENUE_PRODUCT = {
  id: 'pod-operating-kit',
  name: 'POD Launch & Profit Operating Kit',
  description: 'Complete 24-sheet POD business workbook, 4 practical guides and ready-to-edit marketing scripts for launch, pricing and marketing.',
  currency: 'usd',
  priceCents: 7900,
} as const;
export const REVENUE_ORIGIN = 'https://resources.bennietay.com';
/** A deliberately limited free example. The full 24-tab business workbook is premium. */
export const TOOLKIT_PUBLIC_PREVIEW_CSV = '\uFEFF'
  + '"Product","Sale price","Production cost","Shipping paid","Marketplace + processing fees","Ads per sale","Refund reserve","Estimated contribution","Input quality"\r\n'
  + '"DEMO desk mat","34.99","12.50","5.25","3.10","2.50","1.00","=B2-C2-D2-E2-F2-G2","HYPOTHETICAL ONLY - verify every fee and cost"\r\n';


export type StripeMode = 'test' | 'live' | 'unconfigured' | 'invalid';

export function getStripeMode(): StripeMode {
  const key = String(process.env.STRIPE_SECRET_KEY || '').trim();
  if (!key) return 'unconfigured';
  if (/^(?:sk|rk)_test_[A-Za-z0-9]{8,}$/.test(key)) return 'test';
  if (/^(?:sk|rk)_live_[A-Za-z0-9]{8,}$/.test(key)) return 'live';
  return 'invalid';
}

function stripeConfigurationReady(): boolean {
  const mode = getStripeMode();
  const webhookSecret = String(process.env.STRIPE_WEBHOOK_SECRET || '').trim();
  const webhookConfigured = /^whsec_[A-Za-z0-9_-]{8,}$/.test(webhookSecret);
  const modeAllowed = mode === 'test' ||
    (mode === 'live' && process.env.STRIPE_LIVE_PAYMENTS_ENABLED === 'true' && process.env.STRIPE_WEBHOOK_VERIFIED === 'true');
  return webhookConfigured && modeAllowed;
}

export function checkoutReady(db: any): boolean {
  return Boolean(db && stripeConfigurationReady());
}

export function safeAcquisitionFields(data: Record<string, any>) {
  const clean = (value: unknown) => String(value || '').trim().replace(/[^a-zA-Z0-9_./ -]/g, '').slice(0, 100);
  const page = clean(data.page).startsWith('/') && !clean(data.page).startsWith('//') ? clean(data.page) : '/toolkit';
  return {
    source: clean(data.source) || 'direct',
    campaign: clean(data.campaign),
    page,
  };
}

async function stripeCall(endpoint: string, init: { method?: string; body?: URLSearchParams } = {}) {
  const key = process.env.STRIPE_SECRET_KEY || '';
  if (!key) throw new Error('Stripe checkout is not configured.');
  const response = await fetch('https://api.stripe.com/v1/' + endpoint, {
    method: init.method || 'GET',
    headers: { Authorization: 'Bearer ' + key, ...(init.body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
    ...(init.body ? { body: init.body.toString() } : {}),
    signal: AbortSignal.timeout(10000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.warn('[Revenue Autopilot] Stripe API error', response.status, data?.error?.code || 'unknown');
    throw new Error('Payment service request failed. Please retry.');
  }
  return data;
}

export async function createToolkitCheckout(data: Record<string, any>) {
  if (!stripeConfigurationReady()) {
    throw new Error('Checkout is not configured for an approved Stripe mode and signed webhook.');
  }
  const product = data?.productId === REVENUE_PRODUCT.id ? REVENUE_PRODUCT : getDigitalProduct(String(data?.productId || ''));
  if (!product) throw new Error('Unsupported digital product.');
  const acquisition = safeAcquisitionFields(data);
  const body = new URLSearchParams();
  body.set('mode', 'payment');
  body.set('payment_method_types[0]', 'card');
  body.set('line_items[0][price_data][currency]', 'usd');
  body.set('line_items[0][price_data][unit_amount]', String(product.priceCents));
  body.set('line_items[0][price_data][product_data][name]', product.name);
  body.set('line_items[0][price_data][product_data][description]', product.description);
  body.set('line_items[0][quantity]', '1');
  body.set('customer_creation', 'always');
  body.set('billing_address_collection', 'auto');
  if (process.env.STRIPE_AUTOMATIC_TAX === 'true') body.set('automatic_tax[enabled]', 'true');
  const returnPath = 'slug' in product ? '/products/' + product.slug : '/toolkit';
  body.set('success_url', REVENUE_ORIGIN + returnPath + '?checkout=success&session_id={CHECKOUT_SESSION_ID}');
  body.set('cancel_url', REVENUE_ORIGIN + returnPath + '?checkout=cancelled');
  body.set('metadata[productId]', product.id);
  body.set('metadata[source]', acquisition.source);
  body.set('metadata[campaign]', acquisition.campaign);
  body.set('metadata[page]', acquisition.page);
  const session = await stripeCall('checkout/sessions', { method: 'POST', body });
  if (typeof session?.url !== 'string' || !/^https:\/\/checkout\.stripe\.com\//.test(session.url)) {
    throw new Error('Payment provider returned an unexpected checkout destination.');
  }
  return { url: session.url };
}

export function isToolkitPayment(session: any): boolean {
  const paymentIntent = session?.payment_intent;
  const charge = typeof paymentIntent === 'object' ? paymentIntent?.latest_charge : null;
  const paymentDisputedOrRefunded = typeof charge === 'object' &&
    (charge?.disputed === true || charge?.refunded === true || Number(charge?.amount_refunded || 0) > 0);
  return session?.mode === 'payment' &&
    session?.status === 'complete' &&
    session?.payment_status === 'paid' &&
    session?.metadata?.productId === REVENUE_PRODUCT.id &&
    String(session?.currency || '').toLowerCase() === REVENUE_PRODUCT.currency &&
    Number(session?.amount_total) >= REVENUE_PRODUCT.priceCents &&
    !paymentDisputedOrRefunded;
}

/** Entitlement is determined only from a verified Stripe session, never from a download query parameter. */
export function getPurchasedProduct(session: any) {
  if (isToolkitPayment(session)) return REVENUE_PRODUCT;
  const product = getDigitalProduct(String(session?.metadata?.productId || ''));
  if (!product) return null;
  const charge = typeof session?.payment_intent === 'object' ? session.payment_intent?.latest_charge : null;
  if (charge && (charge.disputed === true || charge.refunded === true || Number(charge.amount_refunded || 0) > 0)) return null;
  if (session?.mode !== 'payment' || session?.status !== 'complete' || session?.payment_status !== 'paid') return null;
  if (String(session?.currency || '').toLowerCase() !== 'usd' || Number(session?.amount_total) < product.priceCents) return null;
  return product;
}

export async function retrieveToolkitPayment(sessionId: string) {
  if (!/^cs_(test_|live_)[a-zA-Z0-9_]{12,200}$/.test(sessionId)) throw new Error('Invalid checkout session.');
  const session = await stripeCall('checkout/sessions/' + encodeURIComponent(sessionId) + '?expand[]=payment_intent.latest_charge');
  if (!getPurchasedProduct(session)) throw new Error('Payment is not confirmed or the order is no longer eligible for delivery.');
  return session;
}

function paymentIntentId(value: any): string {
  return typeof value === 'string' ? value : String(value?.id || '');
}

function paymentRevocationStatus(eventDocs: any[]): 'refunded' | 'partially_refunded' | 'disputed' | null {
  const events = eventDocs.map((doc) => typeof doc.data === 'function' ? doc.data() : doc);
  if (events.some((item) => item?.type === 'charge.dispute.created')) return 'disputed';
  const refunds = events.filter((item) => item?.type === 'charge.refunded');
  if (!refunds.length) return null;
  const amount = Math.max(0, ...refunds.map((item) => Number(item?.amountCents || 0)));
  const amountRefunded = Math.max(0, ...refunds.map((item) => Number(item?.amountRefundedCents || 0)));
  return amount > 0 && amountRefunded > 0 && amountRefunded < amount ? 'partially_refunded' : 'refunded';
}

export async function recordToolkitOrder(db: any, session: any) {
  if (!db) throw new Error('Database is unavailable; order cannot be delivered.');
  const id = String(session.id || '');
  const product = getPurchasedProduct(session);
  if (!/^cs_(test_|live_)[a-zA-Z0-9_]{12,200}$/.test(id) || !product) throw new Error('Unverified order');
  const ref = db.collection('revenue_orders').doc(id);
  const paymentIntent = paymentIntentId(session.payment_intent);
  await db.runTransaction(async (tx: any) => {
    const existing = await tx.get(ref);
    const stateRef = paymentIntent ? db.collection('revenue_payment_states').doc(paymentIntent) : null;
    const paymentState = stateRef ? await tx.get(stateRef) : null;
    const history = paymentIntent
      ? await tx.get(db.collection('revenue_payment_events').where('paymentIntent', '==', paymentIntent))
      : { docs: [] };
    const revokedStatus = paymentState?.data()?.revocationStatus || paymentRevocationStatus(history.docs || []);
    if (revokedStatus || (existing.exists && ['refunded', 'partially_refunded', 'disputed', 'cancelled'].includes(String(existing.data()?.status)))) {
      throw new Error('Order not eligible for delivery');
    }
    tx.set(ref, {
      productId: product.id,
      status: 'paid',
      currency: 'USD',
      grossAmountCents: Number(session.amount_total),
      paymentIntent,
      source: String(session.metadata?.source || 'direct'),
      campaign: String(session.metadata?.campaign || ''),
      sourcePage: String(session.metadata?.page || '/toolkit'),
      createdAt: new Date(Number(session.created || Date.now() / 1000) * 1000).toISOString(),
      lastVerifiedAt: new Date().toISOString(),
    }, { merge: true });
    if (stateRef) tx.set(stateRef, {
      paymentIntent,
      checkoutSessionId: id,
      lastOrderVerifiedAt: new Date().toISOString(),
    }, { merge: true });
  });
}

export function verifyStripeSignature(body: Buffer, header: string, secret: string, nowSec = Math.floor(Date.now() / 1000)): boolean {
  if (!Buffer.isBuffer(body) || !secret || body.length > 1024 * 1024) return false;
  const parts = header.split(',');
  const timestamp = Number(parts.find((item) => item.startsWith('t='))?.slice(2));
  const signatures = parts.filter((item) => item.startsWith('v1=')).map((item) => item.slice(3));
  if (!Number.isSafeInteger(timestamp) || Math.abs(nowSec - timestamp) > 300 || !signatures.length) return false;
  const expected = crypto.createHmac('sha256', secret).update(String(timestamp) + '.' + body.toString('utf8')).digest('hex');
  return signatures.some((sig) => /^[0-9a-f]{64}$/.test(sig) &&
    crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex')));
}

export async function processStripeRevenueEvent(db: any, event: any) {
  if (!db || !/^evt_[a-zA-Z0-9_]+$/.test(String(event?.id || ''))) throw new Error('Invalid Stripe event.');
  const type = String(event.type || '');
  const obj = event.data?.object || {};
  const marker = db.collection('revenue_payment_events').doc(event.id);
  const relevant = ['checkout.session.completed', 'checkout.session.async_payment_succeeded', 'charge.refunded', 'charge.dispute.created'].includes(type);
  if (!relevant) return { accepted: true, skipped: true };
  return db.runTransaction(async (tx: any) => {
    const done = await tx.get(marker);
    if (done.exists) return { accepted: true, duplicate: true };

    if ((type === 'checkout.session.completed' || type === 'checkout.session.async_payment_succeeded') && getPurchasedProduct(obj)) {
      const ref = db.collection('revenue_orders').doc(obj.id);
      const old = await tx.get(ref);
      const paymentIntent = paymentIntentId(obj.payment_intent);
      const stateRef = paymentIntent ? db.collection('revenue_payment_states').doc(paymentIntent) : null;
      const paymentState = stateRef ? await tx.get(stateRef) : null;
      const history = paymentIntent
        ? await tx.get(db.collection('revenue_payment_events').where('paymentIntent', '==', paymentIntent))
        : { docs: [] };
      const revokedStatus = paymentState?.data()?.revocationStatus || paymentRevocationStatus(history.docs || []);
      const existingStatus = String(old.data()?.status || '');
      const status = ['refunded', 'partially_refunded', 'disputed', 'cancelled'].includes(existingStatus)
        ? existingStatus : revokedStatus || 'paid';
      tx.set(ref, {
        productId: String(obj.metadata.productId), status, currency: 'USD',
        grossAmountCents: Number(obj.amount_total),
        paymentIntent,
        source: String(obj.metadata?.source || 'direct'),
        campaign: String(obj.metadata?.campaign || ''),
        sourcePage: String(obj.metadata?.page || '/toolkit'),
        createdAt: new Date(Number(obj.created || Date.now() / 1000) * 1000).toISOString(),
        lastVerifiedAt: new Date().toISOString(),
      }, { merge: true });
      if (stateRef) tx.set(stateRef, {
        paymentIntent,
        checkoutSessionId: obj.id,
        lastPaymentEventId: event.id,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
    } else if (type === 'charge.refunded' || type === 'charge.dispute.created') {
      const paymentIntent = paymentIntentId(obj.payment_intent);
      if (paymentIntent) {
        // Payment and revocation transactions update one shared state document.
        // This serializes concurrent events and preserves revocation when an
        // event arrives before the checkout success event.
        const stateRef = db.collection('revenue_payment_states').doc(paymentIntent);
        const paymentStateSnap = await tx.get(stateRef);
        const paymentState = paymentStateSnap.data() || {};
        const orders = await tx.get(db.collection('revenue_orders').where('paymentIntent', '==', paymentIntent).limit(10));
        const chargeAmountCents = Math.max(Number(paymentState.chargeAmountCents || 0), Number(obj.amount || 0));
        const refundAmountCents = Math.max(Number(paymentState.refundAmountCents || 0), Number(obj.amount_refunded || 0));
        const status = type === 'charge.dispute.created' || paymentState.revocationStatus === 'disputed'
          ? 'disputed'
          : chargeAmountCents > 0 && refundAmountCents > 0 && refundAmountCents < chargeAmountCents
            ? 'partially_refunded' : 'refunded';
        tx.set(stateRef, {
          paymentIntent,
          revocationStatus: status,
          chargeAmountCents,
          refundAmountCents,
          lastRevocationEventId: event.id,
          updatedAt: new Date().toISOString(),
        }, { merge: true });
        for (const order of orders.docs) {
          const oldStatus = String(order.data()?.status || '');
          const update: Record<string, unknown> = {
            status: oldStatus === 'disputed' ? oldStatus : status,
            updatedAt: new Date().toISOString(),
          };
          if (type === 'charge.refunded') update.refundAmountCents = refundAmountCents;
          tx.update(order.ref, update);
        }
      }
      tx.set(marker, {
        type,
        paymentIntent: paymentIntentId(obj.payment_intent),
        amountCents: type === 'charge.refunded' ? Number(obj.amount || 0) : 0,
        amountRefundedCents: type === 'charge.refunded' ? Number(obj.amount_refunded || 0) : 0,
        recordedAt: new Date().toISOString(),
      });
      return { accepted: true, duplicate: false };
    }
    tx.set(marker, {
      type,
      paymentIntent: paymentIntentId(obj.payment_intent),
      recordedAt: new Date().toISOString(),
    });
    return { accepted: true, duplicate: false };
  });
}

const csv = (rows: string[][]): string => rows.map((cells) => cells.map((value) => {
  const safe = String(value).replace(/"/g, '""');
  return '"' + safe + '"';
}).join(',')).join('\r\n') + '\r\n';

export const TOOLKIT_DOWNLOADS = {
  'margin-model.csv': csv([
    ['Product','Sale price','Production cost','Shipping paid','Processing %','Processing flat','Marketplace fees','Ads per sale','Refund reserve','Contribution margin','Margin %'],
    ['Desk mat','34.99','12.50','5.25','0.029','0.30','3.10','2.50','1.00','=B2-C2-D2-(B2*E2)-F2-G2-H2-I2','=IFERROR(J2/B2,0)'],
    ['Ceramic mug','24.99','8.00','5.25','0.029','0.30','2.20','1.80','0.80','=B3-C3-D3-(B3*E3)-F3-G3-H3-I3','=IFERROR(J3/B3,0)'],
    ['Canvas pouch','19.99','6.90','4.30','0.029','0.30','1.85','1.00','0.60','=B4-C4-D4-(B4*E4)-F4-G4-H4-I4','=IFERROR(J4/B4,0)'],
  ]),
  'provider-scorecard.csv': csv([
    ['Provider','Product','Sample ordered','Sample quality 1-5','Delivered on time 1-5','Shipping reliability 1-5','Cost competitiveness 1-5','Support 1-5','Weighted score','Decision','Evidence'],
    ['Provider A','Desk mat','NO','0','0','0','0','0','=D2*0.3+E2*0.2+F2*0.2+G2*0.2+H2*0.1','HOLD','Order and inspect a sample before approval'],
    ['Provider B','Ceramic mug','NO','0','0','0','0','0','=D3*0.3+E3*0.2+F3*0.2+G3*0.2+H3*0.1','HOLD','Compare shipping zones and breakage policy'],
  ]),
  'launch-operations.csv': csv([
    ['Day','Milestone','Owner','Proof to collect','Expected result','Actual result','Status','Next action'],
    ['1','Pick one narrow audience','','Search queries and competing product listings','','','NOT STARTED','Record buyer criteria'],
    ['3','Order samples','','Sample order receipts','','','NOT STARTED','Inspect before marketing'],
    ['7','Complete margin model','','Supplier costs and fee references','','','NOT STARTED','Price for contribution margin'],
    ['10','Publish listing','','Live listing URL and screenshots','','','NOT STARTED','Review mobile presentation'],
    ['14','Review traffic','','Sessions, qualified clicks, sales','','','NOT STARTED','Fix strongest conversion leak'],
    ['21','Run a controlled test','','Defined hypothesis and baseline','','','NOT STARTED','Do not claim a winner from small samples'],
    ['30','Decide scale or stop','','Contribution margin and refunded orders','','','NOT STARTED','Document lessons'],
  ]),
} as const;

export function toolkitManualHtml(): string {
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>POD Launch & Profit Operating Manual</title><style>body{font-family:system-ui,sans-serif;line-height:1.7;color:#172339;max-width:850px;margin:42px auto;padding:24px}h1,h2{line-height:1.25}h1{font-size:2.5rem}h2{margin-top:2.2rem}aside{border-left:4px solid #4262cb;padding:16px;background:#f4f6ff}table{border-collapse:collapse;width:100%}td,th{padding:10px;border:1px solid #ccd4e1;text-align:left}small{color:#516079}@media print{body{margin:0;max-width:none}}</style></head><body>'
    + '<small>BENNIE TAY RESOURCES — CUSTOMER EDITION · VERSION 1</small><h1>POD Launch & Profit Operating Kit</h1>'
    + '<p>Build one viable print-on-demand listing before trying to scale an entire catalogue. This is an editable operating system, not a sales guarantee. Open the companion CSV templates in Google Sheets or Excel and replace every demonstration value with current provider and marketplace data.</p>'
    + '<aside><b>What is included:</b> a contribution-margin calculator, provider decision scorecard, 30-day launch tracker, and this execution manual. All examples are hypothetical and must be independently verified.</aside>'
    + '<h2>1. Define a buyer before choosing a product</h2><p>Write down: the buyer role, occasion, preferred aesthetic, expected selling price, shipping destination, and key objection. Use search results and marketplace listings as evidence; do not infer demand from AI-generated keywords alone. Identify at least three differentiated value propositions.</p>'
    + '<h2>2. Determine true contribution margin</h2><p>In the margin model, replace sample sale price, production cost, delivered shipping, marketplace fee, payment processing, ad cost and refund reserve. Formula: sale price − production − shipping subsidy − transaction charges − marketplace fees − marketing cost − reserve. Treat taxes and fixed monthly operating overhead separately. Never label gross revenue as profit. Stress-test a 10% price reduction and a 20% fulfilment-cost increase.</p>'
    + '<h2>3. Select providers with measured evidence</h2><p>In the scorecard, order actual samples. Grade quality (30%), timeliness (20%), shipping reliability (20%), landed cost (20%) and support (10%). A score without a sample is only a provisional estimate. Record actual package photos, provider order IDs and return-policy evidence.</p>'
    + '<h2>4. Prepare the first listing</h2><p>Create an original design, export at supplier-required dimensions, prepare accurate mockups, verify licensing, document production partner details, and give realistic shipping and refund disclosures. Use real or clearly representative visuals. Confirm mobile image crops and avoid misleading promotions or fake testimonials.</p>'
    + '<h2>5. Measure the acquisition funnel</h2><table><tr><th>Stage</th><th>Metric</th><th>Next action</th></tr><tr><td>Visibility</td><td>Qualified impressions</td><td>Improve keyword-to-offer relevance</td></tr><tr><td>Interest</td><td>Listing clicks</td><td>Improve imagery and promise</td></tr><tr><td>Conversion</td><td>Paid orders</td><td>Improve evidence, shipping clarity and price fit</td></tr><tr><td>Contribution</td><td>Net margin after fees and refunds</td><td>Scale only when repeatably positive</td></tr></table>'
    + '<h2>6. Use the 30-day decision cadence</h2><p>Days 1–7: select audience, samples and economics. Days 8–14: create original assets and publish a measured listing. Days 15–21: refine the highest-friction stage, changing one significant variable at a time. Days 22–30: compare actual results with assumptions and decide whether to expand, pause or retire the offer.</p>'
    + '<h2>7. The weekly owner review (20 minutes)</h2><p>Review confirmed orders, reversed/refunded orders, contribution margin, fulfilment issues, buyer questions and source quality. Document the next test and stop any offer whose quality or economics cannot be supported by evidence. Never treat platform affiliate clicks as confirmed commissions.</p>'
    + '<h2>8. Risk register</h2><p>Track design/IP licences, fake or unrepresentative mockups, inconsistent shipping windows, supplier quality drift, marketplace account policy changes, excessive paid acquisition costs and refunds. Record owners and mitigations for each risk.</p>'
    + '<p><small>This material is educational and not financial, legal or tax advice. Platform costs, partner rules and shipping terms change. Copyright © Bennie Tay Resources.</small></p></body></html>';
}

/** The premium library is never served from public/. Stripe verification gates every response. */
export const TOOLKIT_COMPLETE_FILES: Readonly<Record<string, string>> = Object.freeze({
  'operating-manual.html': toolkitManualHtml(),
  ...TOOLKIT_DOWNLOADS,
  ...TOOLKIT_BONUS_DOWNLOADS,
  ...TOOLKIT_COPY_VAULT_DOWNLOADS,
  ...TOOLKIT_GUIDES,
});
export const TOOLKIT_WORKBOOK_NAME = 'pod-business-workbook.xlsx';
export const TOOLKIT_ARCHIVE_NAME = 'complete-pod-operating-kit.zip';
export const TOOLKIT_DOWNLOAD_FILE_NAMES = [TOOLKIT_ARCHIVE_NAME, TOOLKIT_WORKBOOK_NAME, ...Object.keys(TOOLKIT_COMPLETE_FILES)];

export function createToolkitWorkbook(): Buffer {
  return buildToolkitWorkbook({ ...TOOLKIT_DOWNLOADS, ...TOOLKIT_BONUS_DOWNLOADS, ...TOOLKIT_COPY_VAULT_DOWNLOADS });
}
let cachedCompleteBundle: Buffer | undefined;
export function createCompleteToolkitArchive(): Buffer {
  cachedCompleteBundle ??= createZipArchive({
    [TOOLKIT_WORKBOOK_NAME]: createToolkitWorkbook(),
    ...TOOLKIT_COMPLETE_FILES,
  });
  return cachedCompleteBundle;
}

const xml = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[ch] || ch));
function imageUrl(image: unknown): string | null {
  const path = String(image || '').trim();
  if (!/^\/[a-zA-Z0-9/_-]+\.(?:png|jpg|jpeg|webp)$/.test(path)) return null;
  return REVENUE_ORIGIN + path;
}
export function pinterestFeed(organicArticles: any[] = []): string {
  const items: Array<{ title: string; description: string; link: string; image: string; date?: string }> = [];
  const seen = new Set<string>();
  for (const guide of allGuides) {
    const image = imageUrl(guide.coverImage);
    const slug = String(guide.slug || '');
    if (!image || !slug || seen.has(slug)) continue;
    seen.add(slug);
    items.push({ title: String(guide.title), description: String(guide.metaDescription || guide.excerpt || '').slice(0, 450),
      link: REVENUE_ORIGIN + '/' + slug, image });
  }
  items.push({ title: REVENUE_PRODUCT.name + ' — margin templates and provider scorecards',
    description: 'Build your launch plan with editable profit, supplier and operations templates. See everything included before purchasing.',
    link: REVENUE_ORIGIN + '/toolkit', image: REVENUE_ORIGIN + '/og-printify.png' });
  for (const article of organicArticles) {
    const image = imageUrl(article.coverImage);
    const slug = String(article.slug || '');
    if (!image || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || seen.has('learn/' + slug) || article.status !== 'published') continue;
    seen.add('learn/' + slug);
    items.push({ title: String(article.title), description: String(article.description || '').slice(0, 450),
      link: REVENUE_ORIGIN + '/learn/' + slug, image, date: article.publishedAt });
  }
  return '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/"><channel>'
    + '<title>Bennie Tay Resources — approved decision guides</title><link>' + REVENUE_ORIGIN + '</link>'
    + '<description>Useful business launch guides, calculators and tools.</description>'
    + items.slice(0, 50).map((item) => '<item><title>' + xml(item.title) + '</title><link>' + xml(item.link) +
      '</link><guid isPermaLink="true">' + xml(item.link) + '</guid><description>' + xml(item.description) +
      '</description><media:content url="' + xml(item.image) + '" medium="image"/>'
      + '<enclosure url="' + xml(item.image) + '" type="' + (item.image.endsWith('.png') ? 'image/png' : item.image.endsWith('.webp') ? 'image/webp' : 'image/jpeg') + '" length="0"/>'
      + (item.date && !Number.isNaN(Date.parse(item.date)) ? '<pubDate>' + new Date(item.date).toUTCString() + '</pubDate>' : '')
      + '</item>').join('') + '</channel></rss>';
}

function parseDate(row: any): number {
  const v = row?.createdAt || row?.serverTimestamp || row?.timestamp || row?.date || row?.updatedAt;
  const d = v && typeof v.toDate === 'function' ? v.toDate() : new Date(v || 0);
  return Number.isNaN(d.getTime()) ? 0 : d.getTime();
}
export function calculateWeeklyRevenueMetrics(orders: any[], commissions: any[], clicks: any[], startMs: number, endMs: number) {
  const paid = orders.filter((order) => (order.productId === REVENUE_PRODUCT.id || !!getDigitalProduct(order.productId)) && order.status === 'paid' &&
    order.currency === 'USD' && parseDate(order) >= startMs && parseDate(order) < endMs);
  const reversed = orders.filter((order) => ['refunded', 'disputed'].includes(order.status) &&
    parseDate(order) >= startMs && parseDate(order) < endMs);
  const includedCommissions = commissions.filter((item) => reportableCommission(item) &&
    parseDate(item) >= startMs && parseDate(item) < endMs);
  const currencyExclusions = commissions.filter((item) => parseDate(item) >= startMs && parseDate(item) < endMs);
  const ledger = summarizeCommissionLedger(currencyExclusions);
  const productSales = paid.length;
  const productGrossUsd = Number((paid.reduce((sum, row) => sum + Number(row.grossAmountCents || 0), 0) / 100).toFixed(2));
  const affiliateApprovedUsd = Number(includedCommissions.reduce((sum, row) => sum + Number(row.amount || row.commission || 0), 0).toFixed(2));
  const affiliatePaidUsd = Number(includedCommissions.filter((r) => r.status === 'paid').reduce((sum, r) => sum + Number(r.amount || r.commission || 0), 0).toFixed(2));
  const trafficBySource = new Map<string, { orders: number; revenueUsd: number }>();
  for (const row of paid) {
    const key = String(row.source || 'direct').toLowerCase();
    const v = trafficBySource.get(key) || { orders: 0, revenueUsd: 0 };
    v.orders++;
    v.revenueUsd += Number(row.grossAmountCents || 0) / 100;
    trafficBySource.set(key, v);
  }
  const clickCount = clicks.filter((c) => c.isAffiliate !== false && parseDate(c) >= startMs && parseDate(c) < endMs).length;
  return {
    start: new Date(startMs).toISOString(), end: new Date(endMs).toISOString(),
    currency: 'USD', targetGrossUsd: 1250, productSales, productGrossUsd, refundedOrDisputedOrders: reversed.length,
    affiliateApprovedUsd, affiliatePaidUsd,
    grossRecognizedUsd: Number((productGrossUsd + affiliateApprovedUsd).toFixed(2)),
    cashAndPaidPayoutUsd: Number((productGrossUsd + affiliatePaidUsd).toFixed(2)),
    excludedForeignCurrencyCommissions: ledger.excludedForeignCurrencyConversions,
    excludedCurrencies: ledger.excludedCurrencies,
    affiliateOutboundClicks: clickCount,
    bySource: [...trafficBySource.entries()].map(([source, v]) => ({ source, orders: v.orders, grossUsd: Number(v.revenueUsd.toFixed(2)) }))
      .sort((a, b) => b.grossUsd - a.grossUsd),
    note: 'Gross figures are not net profit. Stripe fees, taxes, software costs, acquisition costs and unreported refunds are excluded. Paid affiliate commissions are distinct from approved commissions.',
  };
}
export async function generateWeeklyRevenueReport(db: any, now = new Date()) {
  if (!db) throw new Error('Database unavailable');
  const endMs = now.getTime(), startMs = endMs - 7 * 86400000;
  const [snap, dataset] = await Promise.all([
    db.collection('revenue_orders').limit(1000).get(),
    serverDataStore.getDecisionEngineData(db),
  ]);
  const metrics = calculateWeeklyRevenueMetrics(snap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() })),
    dataset.commissions || [], dataset.clicks || [], startMs, endMs);
  const periodKey = now.toISOString().slice(0, 10);
  await db.collection('revenue_autopilot_reports').doc(periodKey).set({ ...metrics, updatedAt: now.toISOString() });
  return metrics;
}
