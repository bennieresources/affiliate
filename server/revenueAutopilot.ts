import {editionSheets,cleanEdition,editionCsv} from './productEditionModels.ts';
import {commercialManualPdf} from './productEditionManual.ts';
import {parseCsv} from './toolkitWorkbook.ts';
import {buyerKey,lifecycleJob} from './salesLifecycle.ts';
import crypto from 'node:crypto';
import { TOOLKIT_BONUS_DOWNLOADS, TOOLKIT_GUIDES } from './toolkitExpansion.ts';
import { TOOLKIT_COPY_VAULT_DOWNLOADS } from './toolkitCopyVault.ts';
import { createZipArchive } from './toolkitZip.ts';
import { buildToolkitWorkbook } from './toolkitWorkbook.ts';
import { allGuides } from '../src/data/guidesData.ts';
import { reportableCommission, summarizeCommissionLedger, approvedUsdAmount, isLiveCheckoutOrder, validGrossCents } from './monetizationIntegrity.ts';
import { fetchRecentCommissionSnapshot } from './dataStore.ts';
import { getDigitalProduct } from '../src/data/digitalProducts.ts';
import {getMiniProductFiles,MINI_PRODUCT_IDS} from './miniProductAssets.ts';

export const REVENUE_PRODUCT = {
  id: 'pod-operating-kit',
  name: 'POD Launch & Profit Operating Kit',
  description: 'Complete 32-sheet POD business workbook, connected contribution dashboard, clean-input edition, PDF guide and original marketing scripts.',
  currency: 'usd',
  priceCents: 7900,
} as const;
export const REVENUE_ORIGIN = 'https://resources.bennietay.com';
/** A deliberately limited free example. The full 24-tab business workbook is premium. */
export const TOOLKIT_PUBLIC_PREVIEW_CSV = '\uFEFF'
  + '"Product","Sale price","Production cost","Shipping paid","Marketplace + processing fees","Ads per sale","Refund reserve","Estimated contribution","Input quality"\r\n'
  + '"DEMO desk mat","34.99","12.50","5.25","3.10","2.50","1.00","=B2-C2-D2-E2-F2-G2","HYPOTHETICAL ONLY - verify every fee and cost"\r\n';


export function checkoutReady(db: any): boolean {
  return Boolean(db && process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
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
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    throw new Error('Checkout is not configured; Stripe secret and signed webhook are required.');
  }
  const product = data?.productId === REVENUE_PRODUCT.id ? REVENUE_PRODUCT : getDigitalProduct(String(data?.productId || ''));
  if (!product) throw new Error('Unsupported digital product.');
  const acquisition = safeAcquisitionFields(data);
  const body = new URLSearchParams();
  body.set('mode', 'payment');
  // Let Stripe present the eligible payment methods configured for this account.
  if(process.env.STRIPE_CHECKOUT_RECOVERY_ENABLED==='true'&&data.recoveryRequested===true){body.set('consent_collection[promotions]','auto');body.set('metadata[recoveryRequested]','yes');}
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

export async function retrieveSalesSession(sessionId:string){if(!/^cs_(test_|live_)[a-zA-Z0-9_]{12,200}$/.test(sessionId))throw Error('Invalid checkout session');return stripeCall('checkout/sessions/'+encodeURIComponent(sessionId)+'?expand[]=payment_intent.latest_charge');}
export async function retrieveToolkitPayment(sessionId: string) {
  if (!/^cs_(test_|live_)[a-zA-Z0-9_]{12,200}$/.test(sessionId)) throw new Error('Invalid checkout session.');
  const session = await retrieveSalesSession(sessionId);
  if (!getPurchasedProduct(session)) throw new Error('Payment is not confirmed or the order is no longer eligible for delivery.');
  return session;
}

export async function recordToolkitOrder(db: any, session: any) {
  if (!db) throw new Error('Database is unavailable; order cannot be delivered.');
  const id = String(session.id || '');
  const product = getPurchasedProduct(session);
  if (!/^cs_(test_|live_)[a-zA-Z0-9_]{12,200}$/.test(id) || !product) throw new Error('Unverified order');
  const ref = db.collection('revenue_orders').doc(id);
  const paymentIntent = session.payment_intent;
  const pi=typeof paymentIntent==='string'?paymentIntent:String(paymentIntent?.id||'');
  await db.runTransaction(async (tx: any) => {
    const existing = await tx.get(ref);
    if(pi&& (await tx.get(db.collection('revenue_payment_reversals').doc(pi))).exists)throw Error('Payment reversal recorded.');
    if (existing.exists && ['refunded', 'disputed', 'cancelled'].includes(String(existing.data()?.status))) {
      throw new Error('Order not eligible for delivery');
    }
    tx.set(ref, {
      productId: product.id,
      status: 'paid',
      currency: 'USD',
      grossAmountCents: Number(session.amount_total),
      subtotalAmountCents: typeof session.amount_subtotal==='number'?session.amount_subtotal:null,
      livemode: session.livemode===true && id.startsWith('cs_live_'),
      paymentIntent: typeof paymentIntent === 'string' ? paymentIntent : String(paymentIntent?.id || ''),
      buyerKey: buyerKey(session),
      source: String(session.metadata?.source || 'direct'),
      campaign: String(session.metadata?.campaign || ''),
      sourcePage: String(session.metadata?.page || '/toolkit'),
      createdAt: new Date(Number(session.created || Date.now() / 1000) * 1000).toISOString(),
      lastVerifiedAt: new Date().toISOString(),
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
  const relevant = ['checkout.session.completed', 'checkout.session.async_payment_succeeded', 'checkout.session.expired', 'charge.refunded', 'charge.dispute.created'].includes(type);
  if (!relevant) return { accepted: true, skipped: true };
  return db.runTransaction(async (tx: any) => {
    const done = await tx.get(marker);
    if (done.exists) return { accepted: true, duplicate: true };
    if ((type === 'checkout.session.completed' || type === 'checkout.session.async_payment_succeeded') && getPurchasedProduct(obj)) {
      const ref = db.collection('revenue_orders').doc(obj.id);
      const old = await tx.get(ref);
      const pi=typeof obj.payment_intent==='string'?obj.payment_intent:String(obj.payment_intent?.id||'');
      const reversal=pi?(await tx.get(db.collection('revenue_payment_reversals').doc(pi))).data():null;
      if (!old.exists || !['refunded', 'disputed','cancelled'].includes(String(old.data()?.status))) {
        const job=!reversal?lifecycleJob('delivery',obj):null;
        const jobRef=job?db.collection('sales_lifecycle_jobs').doc('delivery-'+obj.id):null;
        const existingJob=jobRef?await tx.get(jobRef):null;
        if(job&&jobRef&&!existingJob?.exists)tx.set(jobRef,job);
        tx.set(ref, {
          buyerKey: buyerKey(obj),
          productId: String(obj.metadata.productId), status: reversal?.status||'paid', currency: 'USD',
          grossAmountCents: Number(obj.amount_total),
          subtotalAmountCents: typeof obj.amount_subtotal==='number'?obj.amount_subtotal:null,
          livemode: obj.livemode===true && String(obj.id).startsWith('cs_live_'),
          paymentIntent: typeof obj.payment_intent === 'string' ? obj.payment_intent : String(obj.payment_intent?.id || ''),
          source: String(obj.metadata?.source || 'direct'),
          campaign: String(obj.metadata?.campaign || ''),
          sourcePage: String(obj.metadata?.page || '/toolkit'),
          createdAt: new Date(Number(obj.created || Date.now() / 1000) * 1000).toISOString(),
          lastVerifiedAt: new Date().toISOString(),
        }, { merge: true });
      }
    } else if(type==='checkout.session.expired'){
      const job=lifecycleJob('recovery',obj);if(job){const ref=db.collection('sales_lifecycle_jobs').doc('recovery-'+obj.id);const previous=await tx.get(ref);if(!previous.exists)tx.set(ref,job);}
    } else if (type === 'charge.refunded' || type === 'charge.dispute.created') {
      // Stripe charge events identify the payment intent. Find existing order
      // outside this transaction in the route if necessary; do not guess a buyer.
      const paymentIntent = String(obj.payment_intent || '');
      if (paymentIntent) {
        const orders = await tx.get(db.collection('revenue_orders').where('paymentIntent', '==', paymentIntent).limit(10));
        const status=type==='charge.refunded'?'refunded':'disputed';
        tx.set(db.collection('revenue_payment_reversals').doc(paymentIntent),{status,eventId:event.id,recordedAt:new Date().toISOString()},{merge:true});
        for (const order of orders.docs) tx.update(order.ref, {status, updatedAt: new Date().toISOString()});
      }
    }
    tx.set(marker, { type, recordedAt: new Date().toISOString() });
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
const commercialToolkitSheets=Object.fromEntries(Object.entries(editionSheets('pod-operating-kit')).map(([k,rows])=>[k,editionCsv(rows)]));
export const TOOLKIT_COMPLETE_FILES: Readonly<Record<string, string>> = Object.freeze({
  'operating-manual.html': toolkitManualHtml(),
  ...commercialToolkitSheets,
  ...TOOLKIT_DOWNLOADS,
  ...TOOLKIT_BONUS_DOWNLOADS,
  ...TOOLKIT_COPY_VAULT_DOWNLOADS,
  ...TOOLKIT_GUIDES,
});
export const TOOLKIT_WORKBOOK_NAME = 'pod-business-workbook.xlsx';
export const TOOLKIT_ARCHIVE_NAME = 'complete-pod-operating-kit.zip';
export const TOOLKIT_CLEAN_NAME='pod-business-workbook-clean.xlsx';
export const TOOLKIT_PDF_NAME='pod-operating-guide.pdf';
export const TOOLKIT_DOWNLOAD_FILE_NAMES = [TOOLKIT_ARCHIVE_NAME, TOOLKIT_WORKBOOK_NAME, TOOLKIT_CLEAN_NAME, TOOLKIT_PDF_NAME,...Object.keys(TOOLKIT_COMPLETE_FILES)];

export function createToolkitWorkbook(): Buffer {
  return buildToolkitWorkbook({...commercialToolkitSheets, ...TOOLKIT_DOWNLOADS, ...TOOLKIT_BONUS_DOWNLOADS, ...TOOLKIT_COPY_VAULT_DOWNLOADS },{editorial:true,commercial:true});
}
export function createToolkitCleanWorkbook(){const rows=Object.fromEntries(Object.entries({...commercialToolkitSheets,...TOOLKIT_DOWNLOADS,...TOOLKIT_BONUS_DOWNLOADS,...TOOLKIT_COPY_VAULT_DOWNLOADS}).map(([k,v])=>[k,parseCsv(v)]));return buildToolkitWorkbook(Object.fromEntries(Object.entries(cleanEdition(rows)).map(([k,r])=>[k,editionCsv(r)])),{editorial:true,commercial:true});}
export function createToolkitManualPdf(){return commercialManualPdf('pod-operating-kit',REVENUE_PRODUCT.name);}
let cachedCompleteBundle: Buffer | undefined;
export function createCompleteToolkitArchive(): Buffer {
  cachedCompleteBundle ??= createZipArchive({
    [TOOLKIT_WORKBOOK_NAME]: createToolkitWorkbook(),
    [TOOLKIT_CLEAN_NAME]:createToolkitCleanWorkbook(),
    [TOOLKIT_PDF_NAME]:createToolkitManualPdf(),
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
  const paid = orders.filter((order) => isLiveCheckoutOrder(order) && (order.productId === REVENUE_PRODUCT.id || !!getDigitalProduct(order.productId)) && order.status === 'paid' &&
    order.currency === 'USD' && validGrossCents(order.grossAmountCents) && parseDate(order) >= startMs && parseDate(order) < endMs);
  const reversed = orders.filter((order) => isLiveCheckoutOrder(order) && ['refunded', 'disputed'].includes(order.status) &&
    parseDate(order) >= startMs && parseDate(order) < endMs);
  const includedCommissions = commissions.filter((item) => reportableCommission(item) &&
    parseDate(item) >= startMs && parseDate(item) < endMs);
  const currencyExclusions = commissions.filter((item) => parseDate(item) >= startMs && parseDate(item) < endMs);
  const ledger = summarizeCommissionLedger(currencyExclusions);
  const productSales = paid.length;
  const productGrossUsd = Number((paid.reduce((sum, row) => sum + Number(row.grossAmountCents || 0), 0) / 100).toFixed(2));
  const affiliateApprovedUsd = Number(includedCommissions.reduce((sum, row) => sum + approvedUsdAmount(row), 0).toFixed(2));
  const affiliatePaidUsd = Number(includedCommissions.filter((r) => r.status === 'paid').reduce((sum, r) => sum + approvedUsdAmount(r), 0).toFixed(2));
  const trafficBySource = new Map<string, { orders: number; revenueUsd: number }>();
  for (const row of paid) {
    const key = String(row.source || 'direct').toLowerCase();
    const v = trafficBySource.get(key) || { orders: 0, revenueUsd: 0 };
    v.orders++;
    v.revenueUsd += Number(row.grossAmountCents || 0) / 100;
    trafficBySource.set(key, v);
  }
  const groupPaid=(field:'productId'|'campaign')=>{const grouped=new Map<string,{orders:number;cents:number}>();for(const row of paid){const key=String(row[field]||'unattributed');const g=grouped.get(key)||{orders:0,cents:0};g.orders++;g.cents+=Number(row.grossAmountCents);grouped.set(key,g);}return [...grouped].map(([key,g])=>({key,orders:g.orders,grossUsd:g.cents/100})).sort((a,b)=>b.grossUsd-a.grossUsd);};
  const periodClicks = clicks.filter(c=>parseDate(c)>=startMs&&parseDate(c)<endMs);
  const clickCount = periodClicks.filter(c=>c.isAffiliate===true).length;
  const byFunnel = ['pod','creator','service','crm'].map(funnel=>{
    const prefix='revenue_v1_'+funnel;
    const matchCampaign=(value:any)=>typeof value==='string'&&(value===prefix||value.startsWith(prefix+'__'));
    const events=periodClicks.filter(c=>c.eventType==='revenue_v1_intent'&&c.toolSlug==='revenue-v1-'+funnel&&c.isAffiliate===false);
    const rows=paid.filter(o=>matchCampaign(o.campaign));
    return {funnel,freeToolClicks:events.filter(c=>c.ctaPosition==='free_tool').length,entryOfferClicks:events.filter(c=>c.ctaPosition==='entry_offer').length,expandedOfferClicks:events.filter(c=>c.ctaPosition==='expanded_offer').length,checkoutAttempts:events.filter(c=>c.ctaPosition==='checkout_attempt').length,paidOrders:rows.length,grossUsd:rows.reduce((sum,r)=>sum+Number(r.grossAmountCents),0)/100};
  });
  return {
    start: new Date(startMs).toISOString(), end: new Date(endMs).toISOString(),
    currency: 'USD', targetGrossUsd: 1250, productSales, productGrossUsd, refundedOrDisputedOrders: reversed.length,
    affiliateApprovedUsd, affiliatePaidUsd,
    grossRecognizedUsd: Number((productGrossUsd + affiliateApprovedUsd).toFixed(2)),
    cashAndPaidPayoutUsd: Number((productGrossUsd + affiliatePaidUsd).toFixed(2)),
    excludedForeignCurrencyCommissions: ledger.excludedForeignCurrencyConversions,
    excludedCurrencies: ledger.excludedCurrencies,
    affiliateOutboundClicks: clickCount,
    byProduct: groupPaid('productId'), byCampaign: groupPaid('campaign'), byFunnel,
    bySource: [...trafficBySource.entries()].map(([source, v]) => ({ source, orders: v.orders, grossUsd: Number(v.revenueUsd.toFixed(2)) }))
      .sort((a, b) => b.grossUsd - a.grossUsd),
    note: 'Gross figures are not net profit. Stripe fees, taxes, software costs, acquisition costs and unreported refunds are excluded. Paid affiliate commissions are distinct from approved commissions.',
  };
}
export async function generateWeeklyRevenueReport(db: any, now = new Date()) {
  if (!db) throw new Error('Database unavailable');
  const endMs = now.getTime(), startMs = endMs - 7 * 86400000;
  const [snap, commissions, clicks] = await Promise.all([
    db.collection('revenue_orders').orderBy('createdAt','desc').limit(1000).get(),
    fetchRecentCommissionSnapshot(db,1000),
    db.collection('tracking_clicks').orderBy('serverTimestamp','desc').limit(2000).get(),
  ]);
  const metrics = {...calculateWeeklyRevenueMetrics(snap.docs.map((doc: any) => ({ ...doc.data(), id: doc.id })),
    commissions.docs.map((d:any)=>d.data()), clicks.docs.map((d:any)=>d.data()), startMs, endMs),
    sampleCapped: snap.size>=1000||commissions.capped||clicks.size>=2000};
  const periodKey = now.toISOString().slice(0, 10);
  await db.collection('revenue_autopilot_reports').doc(periodKey).set({ ...metrics, updatedAt: now.toISOString() });
  return metrics;
}

/** Read-only live provider connectivity and local fulfilment asset checks.
 * Never creates Checkout Sessions, payment intents, orders or customer messages. */
export async function runPaymentDiagnostic(db:any){
 const control=(await db.collection('affiliate_os').doc('control').get()).data();
 const configured=checkoutReady(db);const paused=control?.killSwitches?.maintenanceMode===true||control?.killSwitches?.externalRequests===true;
 let providerStatus='not_configured',livemode:boolean|null=null;
 if(configured&&paused)providerStatus='paused';
 else if(configured){try{const balance=await stripeCall('balance');livemode=typeof balance.livemode==='boolean'?balance.livemode:null;providerStatus=balance.object==='balance'&&livemode!==null?'authenticated':'unexpected_response';}catch{providerStatus='unavailable';}}
 const products=[REVENUE_PRODUCT.id,...MINI_PRODUCT_IDS].map(id=>{
  try{const p=id===REVENUE_PRODUCT.id?{workbook:createToolkitWorkbook(),bundle:createCompleteToolkitArchive(),fileNames:TOOLKIT_DOWNLOAD_FILE_NAMES}:getMiniProductFiles(id);
   const zip=(b:Buffer)=>Buffer.isBuffer(b)&&b.length>30&&b.readUInt32LE(0)===0x04034b50&&b.readUInt32LE(b.length-22)===0x06054b50;
   return {id,assetCheck:zip(p.workbook)&&zip(p.bundle),fileCount:p.fileNames.length};
  }catch{return {id,assetCheck:false,fileCount:0};}
 });
 const result={checkedAt:new Date().toISOString(),configured,providerStatus,livemode,products,webhookSecretConfigured:!!process.env.STRIPE_WEBHOOK_SECRET,note:'Read-only Stripe balance authentication and local archive structure only. No payment, webhook delivery, customer download or actual sale is proven. Use Stripe sandbox for the full purchase/refund journey.'};
 await db.collection('commercial_growth').doc('payment-check').set(result);return result;
}
