import React, { useLayoutEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Check, Search, ShoppingBag, Sparkles } from 'lucide-react';
import { gsap } from 'gsap';
import { SeoHead } from '../components/common/SeoHead';
import { adminDataService } from '../services/adminDataService';
import { allGuides as builtInGuides } from '../data/guidesData';
import { siteConfig } from '../config/siteConfig';
import { LeadMagnetsSection } from '../components/common/LeadMagnetsSection';
import { ServiceCTA } from '../components/common/ServiceCTA';

const tools = [
  { slug: 'printify', name: 'Printify', lane: 'Make products', detail: 'Compare print-on-demand products and fulfilment.' },
  { slug: 'printful', name: 'Printful', lane: 'Make products', detail: 'Compare fulfilment, branding and product options.' },
  { slug: 'shopify', name: 'Shopify', lane: 'Sell direct', detail: 'Build an independent online storefront.' },
  { slug: 'leadpages', name: 'Leadpages', lane: 'Capture interest', detail: 'Create landing pages for a product or free resource.' },
  { slug: 'namecheap', name: 'Namecheap', lane: 'Register a domain', detail: 'Compare domains and DNS management options.' },
  { slug: 'bluehost', name: 'Bluehost', lane: 'Build a website', detail: 'Explore hosting options for a content-led business.' },
];

const paths = [
  { number: '01', title: 'Research a product', description: 'Start with the audience, demand and costs. Use the research guides to narrow your options before you invest.', href: '/creator-tools', link: 'Explore research guides' },
  { number: '02', title: 'Set up a shop', description: 'Work through product setup, pricing and the practical details of selling on Etsy or your own storefront.', href: '/ecommerce', link: 'Explore shop guides' },
  { number: '03', title: 'Build your audience', description: 'Create helpful content, capture interest and grow an owned audience with a publishing rhythm you can maintain.', href: '/guides', link: 'Explore audience-building guides' },
];

interface HomeViewProps { onNavigate: (path: string) => void; }

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const pageRef = useRef<HTMLDivElement>(null);
  let guides = adminDataService.getGuides();
  if (!guides?.length) guides = builtInGuides;
  const featuredGuide = guides.find((guide) => guide.featured) || guides[0];
  const latestGuides = guides.filter((guide) => guide.id !== featuredGuide?.id).slice(0, 3);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = gsap.context(() => {
      gsap.fromTo('[data-editorial-reveal]', { autoAlpha: 0, y: 14 }, {
        autoAlpha: 1, y: 0, duration: .65, stagger: .08, ease: 'power2.out', clearProps: 'transform',
      });
    }, pageRef);
    return () => context.revert();
  }, []);

  return (
    <div ref={pageRef} className="field-guide-page">
      <SeoHead
        title="POD Pricing Tools & Free Templates | Bennie Tay"
        description="Clear, practical guides for researching products, setting up an online shop and choosing tools to build your business. Independent recommendations with transparent affiliate disclosure."
        canonicalPath="/"
      />

      <section className="field-hero" data-editorial-reveal>
        <div className="field-hero-copy">
          <p className="field-eyebrow"><span className="field-eyebrow-mark" /> A practical guide to building online</p>
          <h1>Price your POD products{' '}<br />{' '}with <em>confidence.</em></h1>
          <p className="field-hero-intro">Understand what remains after production, shipping, marketplace fees and marketing. Start with a free Excel calculator and an evidence-based launch guide.</p>
          <div className="field-hero-actions">
            <a className="field-button" href="/free-pod-resources">Download free POD calculator <ArrowRight size={15} /></a>
            <button className="field-text-button" onClick={() => onNavigate("/toolkit")}>Explore the $79 kit <ArrowRight size={15} /></button>
          </div>
          <p className="field-disclosure">{siteConfig.disclaimer.short}</p>
        </div>
        <figure className="field-hero-image">
          <img src="/images/editorial/field-guide-hero.jpg" alt="A creator planning a small online product business at a worktable" fetchPriority="high" />
          <figcaption><span>THE WORKTABLE</span> Research first. Build what you can sustain.</figcaption>
        </figure>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-6 pt-8" data-editorial-reveal>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 sm:p-8 flex flex-wrap justify-between gap-5 items-center">
          <div>
            <p className="uppercase tracking-widest text-emerald-700 text-xs font-bold">Start without spending</p>
            <h2 className="text-slate-900 font-black text-xl sm:text-2xl mt-2">Free POD mini-kits with working Excel templates</h2>
            <p className="text-slate-700 text-sm mt-2">Choose a pricing calculator, a 35-check launch roadmap, or 12 useful Pinterest content angles. Each includes three editable worksheets and a detailed guide.</p>
          </div>
          <button onClick={() => onNavigate('/free-pod-resources')} className="bg-emerald-800 text-white font-bold text-sm px-5 py-3 rounded-xl">Choose your free kit →</button>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-5 sm:px-6 pt-8" data-editorial-reveal>
        <div className="grid md:grid-cols-[1fr_auto] items-center gap-5 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-6 sm:p-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-700">New · task-specific seller workbooks</p>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">Pricing, Pinterest and launch QA packs · $29–$49</h2>
            <p className="text-sm text-slate-600 mt-2">Three separate editable workbooks with formula-based planning, execution guides and protected downloads. Try free starter kits first or choose only the pack solving your next problem.</p>
          </div>
          <button onClick={() => onNavigate('/products')} className="bg-indigo-700 text-white font-bold text-sm px-6 py-3 rounded-lg flex items-center gap-2">Explore all digital products <ArrowRight size={16}/></button>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-8" data-editorial-reveal>
        <div className="grid md:grid-cols-[1fr_auto] items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-700">For sellers ready to launch</p>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">The editable POD Launch & Profit Operating Kit</h2>
            <p className="text-sm text-slate-600 mt-2">A 24-sheet Excel workbook, 30 editable Pinterest copy starters, 20 evidence-first AI workflows and four practical playbooks. $79 USD once, when secure checkout is enabled.</p>
          </div>
          <button onClick={() => onNavigate('/toolkit')} className="bg-slate-900 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-bold text-sm flex items-center gap-2">
            View the operating kit <ArrowRight size={16}/>
          </button>
        </div>
      </section>

      <section className="field-pathways" id="start-here" data-editorial-reveal>
        <div className="field-section-heading">
          <div><p className="field-eyebrow">Start where you are</p><h2>Three useful ways in.</h2></div>
          <p>You do not need a perfect plan or a dozen subscriptions. Choose the job you are working on and follow the relevant steps.</p>
        </div>
        <div className="field-path-list">
          {paths.map((path) => (
            <a className="field-path-row" href={path.href} key={path.number}>
              <span className="field-path-number">{path.number}</span>
              <div><h3>{path.title}</h3><p>{path.description}</p></div>
              <span className="field-path-link">{path.link}<ArrowUpRight size={15} /></span>
            </a>
          ))}
        </div>
      </section>

      <section className="field-tools" data-editorial-reveal>
        <div className="field-section-heading">
          <div><p className="field-eyebrow">A considered toolkit</p><h2>Tools for the work ahead.</h2></div>
          <p>These are options to compare, not a required stack. Check each provider’s current features, terms and pricing before signing up.</p>
        </div>
        <div className="field-tool-list">
          {tools.map((tool, index) => (
            <a key={tool.slug} className="field-tool-row" href={'/' + tool.slug}>
              <span className="field-tool-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="field-tool-lane">{tool.lane}</span>
              <strong>{tool.name}</strong>
              <span className="field-tool-detail">{tool.detail}</span>
              <span className="field-tool-arrow" aria-label={`Explore ${tool.name}`}><ArrowUpRight size={17} /></span>
            </a>
          ))}
        </div>
        <p className="field-list-note">Some links are affiliate links. If you buy through them, I may earn a commission at no extra cost to you. This does not change the price you pay.</p>
        <button className="field-text-button field-all-tools" onClick={() => onNavigate('/tools')}>See tool comparisons and guides <ArrowRight size={15} /></button>
      </section>

      {featuredGuide && (
        <section className="field-feature" data-editorial-reveal>
          <div className="field-feature-photo"><img src="/images/editorial/field-guide-worktable.jpg" alt="Notebook, product samples and a laptop arranged on a creator's worktable" loading="lazy" /></div>
          <div className="field-feature-copy">
            <p className="field-eyebrow"><BookOpen size={14} /> Read the field notes</p>
            <p className="field-feature-category">{featuredGuide.category.replace('-', ' ')}</p>
            <h2>{featuredGuide.title}</h2>
            <p>{featuredGuide.excerpt}</p>
            <button className="field-button" onClick={() => onNavigate(`/${featuredGuide.slug}`)}>Read the guide <ArrowRight size={15} /></button>
          </div>
        </section>
      )}

      {latestGuides.length > 0 && (
        <section className="field-latest" data-editorial-reveal>
          <div className="field-section-heading"><div><p className="field-eyebrow">Keep learning</p><h2>More from the guidebook.</h2></div><button className="field-text-button" onClick={() => onNavigate('/guides')}>All guides <ArrowRight size={15} /></button></div>
          <div className="field-latest-list">
            {latestGuides.map((guide) => <button className="field-latest-row" key={guide.id} onClick={() => onNavigate(`/${guide.slug}`)}><span>{guide.category.replace('-', ' ')}</span><strong>{guide.title}</strong><span className="field-latest-read">{guide.readTimeMinutes} min <ArrowUpRight size={14} /></span></button>)}
          </div>
        </section>
      )}

      <section className="field-resources" data-editorial-reveal>
        <div className="field-resources-heading"><p className="field-eyebrow"><Sparkles size={14} /> Free, practical downloads</p><h2>Make the next decision easier.</h2><p>Use the checklists and worksheets to turn a broad idea into a small, manageable next step.</p></div>
        <LeadMagnetsSection />
      </section>

      <section className="field-service" data-editorial-reveal><ServiceCTA context="pod" placement="homepage-service-cross-sell" /></section>
      <aside className="field-trust-note"><Check size={15} /><p>Recommendations are independent. Affiliate relationships are disclosed, and tools are never a prerequisite to use the free guides.</p><button onClick={() => onNavigate('/affiliate-disclosure')}>How recommendations work <ArrowRight size={14} /></button></aside>
    </div>
  );
};
