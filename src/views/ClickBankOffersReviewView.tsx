import React from 'react';
import { SeoHead } from '../components/common/SeoHead';

type Offer = {
  name: string;
  fit: string;
  facts: string[];
  evidence: string;
  status: string;
  score: number;
  scoreBreakdown: string;
  url: string;
  urlLabel: string;
  watchouts: string[];
};

const offers: Offer[] = [
  {
    name: 'Build Your Business Tonight',
    fit: 'Strong audience fit: creators and small businesses who need help moving from an idea to a launch plan.',
    facts: ['$149 one-time digital toolkit; vendor states 50% affiliate commission.', 'Includes an idea-validation roadmap, AI prompt system, 30-day content planner, marketing/copy resources, visual guides and Canva materials.'],
    evidence: 'The vendor’s affiliate resource center supplies approved copy and campaign guidance. ClickBank marketplace snapshot showed 0.00% CVR, $0 EPC and 0.0 Gravity, so there is no marketplace performance history to rely on yet.',
    status: 'Does not qualify · unproven', score: 66, scoreBreakdown: 'Relevance 21/25 · credibility 12/20 · marketplace evidence 0/15 · commission 14/15 · content opportunity 12/15 · suitability 7/10',
    url: 'https://thevamphouse.com/pages/bybt-affiliates',
    urlLabel: 'Vendor affiliate resource center',
    watchouts: ['Confirm current approval and commission terms in ClickBank before promoting.', 'Do not imply that the toolkit guarantees a business, customers or income.']
  },
  {
    name: 'Launch90',
    fit: 'Strong audience fit: creators building a digital product, simple site or launch funnel.',
    facts: ['$69.97 monthly membership; vendor affiliate page states a 50% ClickBank commission.', 'Vendor describes an AI workspace for digital products, websites, funnels, emails and launch materials. Monthly plan includes 1,000 AI credits; the vendor’s examples price a full ebook at 150 credits and a funnel at 50.'],
    evidence: 'Vendor product and affiliate pages were reviewed. ClickBank listing had 0.00% CVR, $0 EPC and 0.0 Gravity. No hands-on product test was performed.',
    status: 'Does not qualify · unproven', score: 66, scoreBreakdown: 'Relevance 23/25 · credibility 10/20 · marketplace evidence 0/15 · commission 14/15 · content opportunity 13/15 · suitability 6/10',
    url: 'https://www.launch90.nl/en/clickbank',
    urlLabel: 'Vendor affiliate details',
    watchouts: ['Subscription costs recur; describe cancellation and refund terms only after confirming current checkout terms.', 'Vendor pages showed inconsistent launch-date wording; avoid launch-date claims.']
  },
  {
    name: 'Ready Client Sites',
    fit: 'Good adjacent fit: freelancers and small agencies who build websites for local-service clients.',
    facts: ['Vendor states $97 for 5 editable sites or $247 for 15; its affiliate center states 50% commission.', 'Digital downloads include editable site packages, commercial-use rights and self-install guidance. Hosting, domains, installation and customization are not included.'],
    evidence: 'Vendor home, terms and affiliate center reviewed. ClickBank marketplace snapshot showed 0.00% CVR, $0 EPC and 0.0 Gravity.',
    status: 'Does not qualify · unproven', score: 65, scoreBreakdown: 'Relevance 17/25 · credibility 14/20 · marketplace evidence 0/15 · commission 14/15 · content opportunity 11/15 · suitability 9/10',
    url: 'https://readyclientsites.com/affiliate-centre',
    urlLabel: 'Vendor affiliate center',
    watchouts: ['Requires technical ability and compatible hosting; make the self-install requirement prominent.', 'Verify product and current affiliate approval in ClickBank.']
  },
  {
    name: 'Stealth Streams',
    fit: 'Audience overlap, but promotional risk is higher than the first three.',
    facts: ['ClickBank marketplace snapshot showed $199.33 average commission, 33.04% CVR, $65.86 EPC and 0.9 Gravity.', 'Vendor sales material emphasizes high monthly affiliate earnings and outcomes; those are not representative guarantees.'],
    evidence: 'Marketplace performance metrics are a historical platform snapshot, not a forecast. Vendor sales materials and earnings disclaimer reviewed.',
    status: 'Disqualified pending claim review', score: 60, scoreBreakdown: 'Relevance 16/25 · credibility 5/20 · marketplace evidence 11/15 · commission 15/15 · content opportunity 12/15 · suitability 1/10',
    url: 'https://stealthstreams.com/terms-of-service/',
    urlLabel: 'Vendor terms',
    watchouts: ['Prominent earnings claims create elevated compliance and trust risk.', 'Do not publish until product contents, sales funnel, affiliate terms, and substantiation for claims are reviewed.']
  },
  {
    name: 'Online Seller Profit Series',
    fit: 'Very close topic fit: the existing site already helps POD sellers calculate costs and pricing.',
    facts: ['Marketplace describes a 10-book PDF/EPUB collection on selling costs, pricing, returns and marketplace economics.', 'Third-party price/refund reports were not confirmed at the seller checkout; no verified commission terms are recorded.'],
    evidence: 'ClickBank Marketplace snapshot showed 0.00% CVR, $0 EPC and 0.0 Gravity. Product contents and seller identity need direct verification.',
    status: 'Does not qualify · unproven', score: 66, scoreBreakdown: 'Relevance 24/25 · credibility 12/20 · marketplace evidence 0/15 · commission 9/15 · content opportunity 14/15 · suitability 7/10',
    url: 'https://stuff4everybody.com/online-seller-profit-series-clickbank-affiliate-tools/',
    urlLabel: 'Seller affiliate information',
    watchouts: ['Review a sample and confirm seller identity, current price and refund terms.', 'Verify all fee examples against current marketplace documentation; avoid promising seller profits.']
  },
  {
    name: 'Listimo AI',
    fit: 'Strong adjacent fit for Amazon sellers who need help drafting product listings from product photos.',
    facts: ['Marketplace described an AI listing workflow and a $229 credit pack with up to 30% commission; the listing had no performance history.', 'Official public pricing lists one-time credit packs from €89 to €790 (VAT excluded), creating a price mismatch to resolve.'],
    evidence: 'ClickBank Marketplace snapshot showed 0.00% CVR, $0 EPC and 0.0 Gravity. Official site says it does not promise revenue or rankings.',
    status: 'Does not qualify · terms mismatch', score: 68, scoreBreakdown: 'Relevance 23/25 · credibility 15/20 · marketplace evidence 0/15 · commission 8/15 · content opportunity 14/15 · suitability 8/10',
    url: 'https://listimo.ai/en/',
    urlLabel: 'Official product and pricing',
    watchouts: ['Resolve Marketplace versus public price and commission terms with the vendor.', 'Do not imply that generated listings will rank or increase sales.']
  },
  {
    name: 'BrandBox Shopify Storefront',
    fit: 'Relevant to readers considering Shopify, but the current site’s strongest audience is print-on-demand sellers.',
    facts: ['Marketplace snapshot showed 0.81% CVR, $0.28 EPC and 0.6 Gravity.', 'Vendor page showed a $67 price and a first-sale guarantee claim; exact qualifying terms need review.'],
    evidence: 'Some marketplace activity is visible, but the EPC and Gravity were low. Product quality and guarantee conditions have not been independently tested.',
    status: 'Does not qualify · limited evidence', score: 57, scoreBreakdown: 'Relevance 18/25 · credibility 11/20 · marketplace evidence 2/15 · commission 8/15 · content opportunity 12/15 · suitability 6/10',
    url: 'https://go.brandbox.co/indexvs2.php',
    urlLabel: 'Vendor sales information',
    watchouts: ['Verify checkout terms and guarantee conditions before describing the offer.', 'Do not frame the first-sale claim as a typical outcome.']
  }
];

export function ClickBankOffersReviewView() {
  return (
    <>
      <SeoHead
        title="ClickBank Offer Portfolio Review"
        description="A dated, evidence-led review of digital business offers for creators, ecommerce builders and small service businesses."
        canonicalPath="/clickbank-offers-review"
        noindex
      />
      <div data-page-content className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <header className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[.18em] text-violet-600">Offer research · reviewed October 28, 2026</p>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">Useful tools for the next step in your online business</h1>
          <p className="mt-5 text-lg leading-8 text-slate-600">A research snapshot for people building a digital product, online presence or client service. I compared vendor materials with the figures shown in ClickBank Marketplace. No candidate currently clears the site’s 80/100 recommendation threshold; the cards below are research records, not endorsements.</p>
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>Research review:</strong> no affiliate links are active on this page. None of the seven candidates currently qualifies for promotion under the 80/100 score gate. Product facts and marketplace figures need a final recheck in ClickBank. Some links below go to the seller’s own information pages.</p>
        </header>

        <section className="mt-10 grid gap-5 lg:grid-cols-2" aria-label="Offer shortlist">
          {offers.map((offer, index) => (
            <article key={offer.name} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Candidate {index + 1}</span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">{offer.status} · {offer.score}/100</span>
              </div>
              <h2 className="mt-3 text-2xl font-extrabold text-slate-950">{offer.name}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-700">{offer.fit}</p>\n              <p className="mt-2 text-xs leading-5 text-slate-500">{offer.scoreBreakdown}</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">{offer.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
              <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-600"><strong>Evidence:</strong> {offer.evidence}</p>
              <div className="mt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Before promoting</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-600">{offer.watchouts.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
              <a className="mt-5 inline-flex font-semibold text-violet-700 underline underline-offset-4" href={offer.url} target="_blank" rel="noreferrer">{offer.urlLabel}<span className="sr-only"> (opens seller site)</span></a>
            </article>
          ))}
        </section>

        <section className="mt-12 rounded-2xl bg-slate-950 p-7 text-white">
          <h2 className="text-2xl font-extrabold">Qualification decision</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-slate-300">
            <li>Start with Build Your Business Tonight and Launch90 because their intended buyers match the creator/small-business audience.</li>
            <li>Use Ready Client Sites in a separate web-freelancer article; its self-install requirements make it a narrower recommendation.</li>
            <li>Keep Stealth Streams on hold until the earnings-focused claims and full funnel have been checked carefully.</li>
            <li>Generate a ClickBank HopLink only after an offer qualifies; test the redirect, add a clear disclosure and complete a final product-fact review before publishing.</li>
            <li>Keep Online Seller Profit Series and Listimo as research-only candidates until product and terms checks pass; keep BrandBox low priority until its guarantee is verified.</li>
            <li>Compare qualified outbound clicks and ClickBank-reported conversions after a fixed test period. Do not treat commission percentages or vendor claims as expected revenue.</li>
          </ol>
          <p className="mt-5 text-xs leading-5 text-slate-400">Affiliate disclosure for a published version: “This page contains affiliate links. I may earn a commission if you purchase through my link, at no additional cost to you.” Place the disclosure near each recommendation and link.</p>
        </section>
      </div>
    </>
  );
}
