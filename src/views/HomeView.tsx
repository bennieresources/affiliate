import React from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Calculator, Check, Download, Package, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { adminDataService } from '../services/adminDataService';
import { allGuides as builtInGuides } from '../data/guidesData';
import { DIGITAL_PRODUCTS } from '../data/digitalProducts';
import { clickBankOfferCards } from '../config/clickbankOffersPublic';

const providers = [
  { slug: 'printify', name: 'Printify', type: 'Fulfillment network', detail: 'Compare product and print-provider quotes.' },
  { slug: 'printful', name: 'Printful', type: 'Fulfillment service', detail: 'Review fulfillment, branding and product options.' },
  { slug: 'shopify', name: 'Shopify', type: 'Independent storefront', detail: 'Consider a direct store when your workflow calls for one.' },
];

const starterSteps = [
  { number: '01', title: 'Price one product', detail: 'Model production, shipping, fees and marketing.', icon: Calculator },
  { number: '02', title: 'Choose a supplier', detail: 'Compare the same product and destination.', icon: Package },
  { number: '03', title: 'Prepare your listing', detail: 'Use a checklist to verify details before launch.', icon: Check },
];

interface HomeViewProps { onNavigate: (path: string) => void; }

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const guides = adminDataService.getGuides()?.length ? adminDataService.getGuides() : builtInGuides;
  const featuredGuide = guides.find((guide) => guide.featured) || guides[0];
  const latestGuides = guides.filter((guide) => guide.id !== featuredGuide?.id).slice(0, 3);
  const pricingPack = DIGITAL_PRODUCTS.find((product) => product.slug === 'etsy-pod-pricing');
  const pricingPackPrice = pricingPack ? `$${Math.round(pricingPack.priceCents / 100)}` : '$29';

  return (
    <div className="resource-home">
      <SeoHead
        title="POD Profit Calculator & Seller Guides | Bennie Tay"
        description="Price a print-on-demand product, compare fulfillment providers, and get practical Etsy seller resources. Start with the free browser calculator."
        canonicalPath="/"
      />

      <section className="resource-hero">
        <div className="resource-hero-copy">
          <h1>Build a <em>profitable</em> POD business on Etsy and beyond.</h1>
          <p>Practical tools and clear guides to help you plan products, price with confidence, and grow your shop.</p>
          <div className="resource-hero-actions">
            <div>
              <a className="resource-button resource-button-primary" href="/pod-profit-calculator"><Calculator size={18} />Use the free POD profit calculator<ArrowRight size={16} /></a>
              <span>Calculate costs, fees and contribution in your browser.</span>
            </div>
            <div>
              <a className="resource-button resource-button-secondary" href="/free-pod-resources"><Download size={18} />Get a free POD starter kit</a>
              <span>Choose an editable pricing, launch or Pinterest kit.</span>
            </div>
          </div>
        </div>
        <figure className="resource-hero-image">
          <img src="/images/editorial/field-guide-hero.jpg" alt="A seller planning products at a worktable with a laptop and notebook" width="760" height="950" fetchPriority="high" />
        </figure>
      </section>

      <section className="resource-discovery" aria-label="Explore seller resources">
        <h2>Explore seller resources</h2>
        <a href="/printify-vs-printful"><Package size={25} /><span><strong>Compare POD suppliers</strong><small>Use the same product and destination.</small></span><ArrowUpRight size={17} /></a>
        <a href="/guides"><BookOpen size={25} /><span><strong>Read practical guides</strong><small>Find the next step for your shop.</small></span><ArrowUpRight size={17} /></a>
      </section>
      <p className="resource-disclosure"><ShieldCheck size={17} /><span><strong>Affiliate disclosure:</strong> Some links may earn a commission if you make a qualifying purchase, at no extra cost to you. Recommendations are based on comparison and available evidence.</span></p>

      <section className="resource-section resource-calculator-explainer">
        <div className="resource-section-heading">
          <span>Free browser tool</span>
          <h2>See what one order contributes.</h2>
          <p>Start with a real supplier quote, then add the costs that apply to your store. The calculator keeps every assumption editable.</p>
          <a className="resource-inline-link" href="/pod-profit-calculator">Open the calculator <ArrowRight size={16} /></a>
        </div>
        <ol className="resource-step-list">
          {starterSteps.map(({ number, title, detail, icon: Icon }) => (
            <li key={number}><span className="resource-step-number">{number}</span><Icon size={21} /><div><h3>{title}</h3><p>{detail}</p></div></li>
          ))}
        </ol>
      </section>

      <section className="resource-section resource-provider-section">
        <div className="resource-section-heading resource-section-heading-row">
          <div><span>Provider research</span><h2>Compare before you connect a store.</h2></div>
          <a className="resource-inline-link" href="/printify-vs-printful">See the full comparison <ArrowRight size={16} /></a>
        </div>
        <div className="resource-provider-list">
          {providers.map((provider, index) => (
            <a key={provider.slug} className="resource-provider-row" href={`/${provider.slug}`}>
              <span className="resource-step-number">0{index + 1}</span><span className="resource-provider-type">{provider.type}</span><strong>{provider.name}</strong><span className="resource-provider-detail">{provider.detail}</span><ArrowUpRight size={17} />
            </a>
          ))}
        </div>
      </section>

      <section className="resource-section" aria-labelledby="seller-tools-heading">
        <div className="resource-section-heading">
          <span>Tools and programs</span>
          <h2 id="seller-tools-heading">Explore seller and creator offers.</h2>
          <p>Compare the details and check whether each offer fits your work. These are independent marketplace listings; some cover business models outside print on demand.</p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {clickBankOfferCards.map((offer) => (
            <article key={offer.slug} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-950">{offer.name}</h3>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{offer.category}</span>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-700">{offer.description}</p>
              <p className="mt-2 text-sm leading-6 text-slate-700"><strong>Consider if:</strong> {offer.bestFor}</p>
              <a href={`/go/${offer.slug}?pos=homepage-offers&src=%2F`} target="_blank" rel="sponsored nofollow noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-500 focus:ring-offset-2">
                Review offer <ArrowUpRight className="ml-2 h-4 w-4" />
              </a>
            </article>
          ))}
        </div>
        <p className="mt-4 text-xs leading-5 text-slate-600">Some links are affiliate links and may earn a commission at no extra cost to you. Verify current pricing, recurring terms, refund policies, and seller claims before purchasing.</p>
      </section>

      <section className="resource-lead-section">
        <div className="resource-lead-copy">
          <span>Free downloads</span>
          <h2>Choose a starter kit for the work in front of you.</h2>
          <p>Get an editable pricing model, a launch checklist, or a simple Pinterest planning kit. The free browser calculator stays available without signup.</p>
          <a className="resource-button resource-button-primary" href="/free-pod-resources"><Download size={18} />Choose a free kit<ArrowRight size={16} /></a>
        </div>
        <ul>
          <li><Check size={17} /><span>Pricing and margin worksheet</span></li>
          <li><Check size={17} /><span>First-listing quality checklist</span></li>
          <li><Check size={17} /><span>Seven-day content plan and tracker</span></li>
        </ul>
      </section>

      {featuredGuide && (
        <section className="resource-featured-guide">
          <img src="/images/editorial/field-guide-worktable.jpg" alt="Notebook, product samples and a laptop on a worktable" loading="lazy" />
          <div><span>Featured guide · {featuredGuide.category.replace('-', ' ')}</span><h2>{featuredGuide.title}</h2><p>{featuredGuide.excerpt}</p><button className="resource-inline-link" onClick={() => onNavigate(`/${featuredGuide.slug}`)}>Read the guide <ArrowRight size={16} /></button></div>
        </section>
      )}

      {latestGuides.length > 0 && (
        <section className="resource-section resource-latest-guides">
          <div className="resource-section-heading resource-section-heading-row"><div><span>Keep learning</span><h2>Recent seller guides</h2></div><a className="resource-inline-link" href="/guides">All guides <ArrowRight size={16} /></a></div>
          <div className="resource-guide-list">
            {latestGuides.map((guide) => <a key={guide.id} href={`/${guide.slug}`}><span>{guide.category.replace('-', ' ')} · {guide.readTimeMinutes} min</span><strong>{guide.title}</strong><ArrowUpRight size={17} /></a>)}
          </div>
        </section>
      )}

      {pricingPack && <section className="resource-paid-next-step"><div><span>Optional planning workbook · one-time purchase</span><h2>Compare several products and price scenarios.</h2><p>The {pricingPackPrice} Etsy pricing pack adds editable discount scenarios and supplier comparisons. Review the contents before deciding.</p></div><a href="/products/etsy-pod-pricing">See the pricing pack <ArrowRight size={16} /></a></section>}

      <aside className="resource-trust-note"><Check size={17} /><p>Free tools and guides stand on their own. A paid resource or affiliate link is optional.</p><button onClick={() => onNavigate('/affiliate-disclosure')}>How recommendations work <ArrowRight size={15} /></button></aside>
    </div>
  );
};
