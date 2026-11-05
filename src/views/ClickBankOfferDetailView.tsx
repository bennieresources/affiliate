import React from 'react';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { AffiliateDisclosureNotice } from '../components/common/AffiliateDisclosureNotice';
import { clickBankOfferCardsBySlug } from '../config/clickbankOffersPublic';

const checks = [
  'Confirm the current price, renewal or rebill terms, refund window and what is included on the vendor checkout page.',
  'Check that the workflow, supported countries and integrations match your business before entering payment details.',
  'Treat marketplace conversion metrics as historical listing signals, not a prediction of your results or a quality guarantee.',
];

export const ClickBankOfferDetailView: React.FC<{ slug: string; onNavigate: (path: string) => void }> = ({ slug, onNavigate }) => {
  const offer = clickBankOfferCardsBySlug[slug];
  if (!offer) return <main className="mx-auto max-w-3xl px-5 py-16"><h1 className="text-3xl font-bold text-slate-900">Offer brief not found</h1><a className="mt-5 inline-flex text-indigo-700 underline" href="/tools">Return to tools directory</a></main>;

  return <main className="min-h-screen bg-slate-50 pb-16">
    <SeoHead title={`${offer.name}: Offer Details & Fit Check | Bennie Tay`} description={`${offer.description} Review who it may fit and what to verify before purchase.`} canonicalPath={`/offers/${offer.slug}`} />
    <AffiliateDisclosureNotice />
    <div className="mx-auto max-w-4xl px-5 py-10 sm:py-16">
      <a href="/tools" onClick={(event) => { event.preventDefault(); onNavigate('/tools'); }} className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-700"><ArrowLeft size={16}/> All tools</a>
      <article className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[.14em] text-indigo-700">Independent marketplace offer · {offer.category}</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">{offer.name}</h1>
        <p className="mt-5 text-lg leading-8 text-slate-700">{offer.description}</p>
        <section className="mt-8 rounded-2xl bg-slate-50 p-5 sm:p-6"><h2 className="text-lg font-bold text-slate-900">Who may find it relevant</h2><p className="mt-2 leading-7 text-slate-700">{offer.bestFor}</p></section>
        {offer.marketplaceStats && <section className="mt-6"><h2 className="font-bold text-slate-900">Marketplace snapshot (Nov 4, 2026)</h2><p className="mt-2 text-sm leading-6 text-slate-700">Avg. per conversion: {offer.marketplaceStats.avgPerConversion || 'not shown'} · Conversion rate: {offer.marketplaceStats.conversionRate || 'not shown'} · EPC: {offer.marketplaceStats.epc || 'not shown'} · Gravity: {offer.marketplaceStats.gravity || 'not shown'}.</p><p className="mt-2 text-xs leading-5 text-slate-600">These are marketplace listing metrics, not independent product testing, a revenue forecast or a guarantee of buyer outcomes.</p></section>}
        {offer.listingNote && <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">Listing note: {offer.listingNote}</p>}
        <section className="mt-8"><h2 className="text-lg font-bold text-slate-900">Check these details before buying</h2><ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-slate-700">{checks.map((check) => <li key={check}>{check}</li>)}</ul></section>
        <p className="mt-7 text-sm leading-6 text-slate-700">This is a third-party ClickBank marketplace listing. Some links may earn us a commission if you purchase, at no added cost to you. Review the seller’s current claims and terms; we have not independently tested this offer.</p>
        <a href={`/go/${offer.slug}?pos=offer-brief&src=${encodeURIComponent(`/offers/${offer.slug}`)}`} target="_blank" rel="sponsored nofollow noopener noreferrer" className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-slate-950 px-5 py-3 font-bold text-white hover:bg-slate-800">Visit seller page to verify current details <ExternalLink className="ml-2 h-4 w-4"/></a>
        <p className="mt-3 text-xs text-slate-600">The seller page opens in a new tab. Please confirm the final offer details there.</p>
      </article>
      <div className="mt-6 flex flex-wrap gap-3"><a href="/pod-profit-calculator" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-800">Free POD calculator <ArrowRight size={16}/></a><a href="/free-pod-resources?kit=pod-profit-starter-kit" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-800">Free seller starter kit <ArrowRight size={16}/></a></div>
    </div>
  </main>;
};
