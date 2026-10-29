import { serverDataStore } from './dataStore.ts';
import { listClickBankOffers, canUseClickBankOfferForPromotion } from './clickbankOffers.ts';

/** Offer records must be explicitly published by an administrator. */
export interface PublicOffer {
  slug: string; name: string; description: string; bestFor: string;
  category: string; standardUrl: string; hasAffiliateLink: boolean;
  keyFeatures: string[]; pricingSummary: string;
}
const safeSlug = (value: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 80;
const safeUrl = (value: string) => {
  try { const u = new URL(value); return u.protocol === 'https:' && !!u.hostname && !u.username && !u.password; }
  catch { return false; }
};
const escape = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (char) => (
  { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' } as Record<string,string>
)[char]);
export function publicOfferFromTool(tool: any): PublicOffer | null {
  if (!tool || tool.showPublicPage !== true || tool.isAffiliate !== true) return null;
  const slug = String(tool.slug || '').toLowerCase();
  const standardUrl = String(tool.standardUrl || '');
  if (!safeSlug(slug) || !safeUrl(standardUrl)) return null;
  const name = String(tool.name || '').trim().slice(0, 120);
  const description = String(tool.description || '').trim().slice(0, 1500);
  if (!name || description.length < 30) return null;
  return {
    slug, name, description, bestFor: String(tool.bestFor || '').slice(0, 500),
    category: String(tool.category || 'creator-tools').slice(0, 100),
    standardUrl, hasAffiliateLink: !!String(tool.affiliateUrl || '').trim(),
    keyFeatures: Array.isArray(tool.keyFeatures) ? tool.keyFeatures.filter((x: any) => typeof x === 'string').slice(0, 8).map((x: string) => x.slice(0, 200)) : [],
    pricingSummary: String(tool.pricingSummary || '').slice(0, 300)
  };
}
export async function listPublicOffers(db: any): Promise<PublicOffer[]> {
  const settings = await serverDataStore.getAdminSettings(db);
  const tools = Object.values(settings.tools || {}).map(publicOfferFromTool).filter((x): x is PublicOffer => x !== null);
  const clickbank = (await listClickBankOffers(db)).filter(o => o.showPublicPage && canUseClickBankOfferForPromotion(o).eligible && o.publicSummary.length >= 30)
    .map(o => ({
      slug: o.slug, name: o.name, description: o.publicSummary, bestFor: o.publicBestFor,
      category: o.category, standardUrl: o.officialLandingPage, hasAffiliateLink: true,
      keyFeatures: o.publicKeyFeatures, pricingSummary: o.publicPricingSummary || 'Check current pricing and billing terms on the seller website.'
    } satisfies PublicOffer));
  return [...tools, ...clickbank].sort((a,b) => a.name.localeCompare(b.name));
}
export function renderOfferHTML(offer: PublicOffer | null, all: PublicOffer[] = [], related: {slug:string;title:string}[] = []) {
  const title = offer ? offer.name + ' — Product overview & resources' : 'Recommended Tools';
  const description = offer?.description || 'Practical online-business tools selected for editorial review.';
  const origin = 'https://resources.bennietay.com';
  const path = offer ? '/offers/' + offer.slug : '/offers';
  const url = origin + path;
  const schema: any = offer ? {'@context':'https://schema.org','@type':'WebPage',name:title,description,url,about:{'@type':'SoftwareApplication',name:offer.name}} :
    {'@context':'https://schema.org','@type':'CollectionPage',name:title,description,url};
  const jsonld = JSON.stringify(schema).replace(/</g, '\\u003c');
  const cards = all.map(o => '<li><a href="/offers/' + escape(o.slug) + '">' + escape(o.name) + '</a><p>' + escape(o.description) + '</p></li>').join('');
  const relatedHtml = related.filter(a => /^[a-z0-9-]+$/.test(a.slug)).slice(0, 6).map(a => '<li><a href="/learn/' + escape(a.slug) + '">' + escape(a.title) + '</a></li>').join('');
  const action = offer ? (
    '<section class="cta"><h2>Is it right for you?</h2><p>Check the latest terms, availability, and costs on the merchant website before making a decision.</p>' +
    (offer.hasAffiliateLink ? '<p class="affiliate-disclosure">This is an affiliate link. I may earn a commission if you buy through it, at no additional cost to you.</p><a rel="sponsored nofollow" href="/go/' + escape(offer.slug) + '?pos=offer_page">Visit ' + escape(offer.name) + ' via referral</a>' :
      '<a rel="noopener noreferrer" href="' + escape(offer.standardUrl) + '">Visit the official website</a>') + '</section>'
  ) : '';
  const content = offer ? (
    '<p class="eyebrow">TOOLS & RESOURCES</p><h1>' + escape(offer.name) + '</h1><p class="intro">' + escape(offer.description) + '</p>' +
    '<aside>Some links may be affiliate links. We may earn a commission if you buy through them, at no additional cost to you. This page is an editorial overview, not a claim of firsthand testing. <a href="/affiliate-disclosure">Disclosure</a>.</aside>' +
    (offer.bestFor ? '<h2>Who may benefit</h2><p>' + escape(offer.bestFor) + '</p>' : '') +
    (offer.keyFeatures.length ? '<h2>Features to evaluate</h2><ul>' + offer.keyFeatures.map(f => '<li>' + escape(f) + '</li>').join('') + '</ul>' : '') +
    '<h2>Pricing and terms</h2><p>' + escape(offer.pricingSummary || 'Check current prices and terms on the merchant website.') + '</p>' +
    '<p>Confirm current functionality, renewal terms, support and refund policies directly with the provider. This is not a performance guarantee.</p>' +
    action + (relatedHtml ? '<h2>Related playbooks</h2><ul>' + relatedHtml + '</ul>' : '')
  ) : '<p class="eyebrow">CURATED SOFTWARE</p><h1>Recommended Tools</h1><p class="intro">Explore practical tools for your online business. Offers are selected and managed manually.</p><ul class="cards">' + cards + '</ul>';
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + escape(title) + ' | Bennie Tay Resources</title><meta name="description" content="' + escape(description.slice(0, 160)) + '">' +
    '<link rel="canonical" href="' + escape(url) + '"><meta property="og:title" content="' + escape(title) + '">' +
    '<meta property="og:description" content="' + escape(description.slice(0, 160)) + '"><meta property="og:url" content="' + escape(url) + '">' +
    '<meta property="og:type" content="website"><meta property="og:image" content="' + origin + '/og-image.png">' +
    '<script type="application/ld+json">' + jsonld + '</script><link rel="stylesheet" href="/organic.css"></head><body>' +
    '<header><a class="brand" href="/">Bennie Tay<span>RESOURCES</span></a><nav aria-label="Main navigation"><a href="/offers">Tools</a><a href="/learn">Playbooks</a><a href="/tools">Launch stack</a><a href="/about">About</a></nav></header>' +
    '<main>' + content + '</main><footer><a href="/affiliate-disclosure">Affiliate disclosure</a> · <a href="/privacy">Privacy</a> · <a href="/contact">Contact</a><p>No guaranteed earnings or results.</p></footer></body></html>';
}
