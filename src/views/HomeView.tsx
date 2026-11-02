import React from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, FileSpreadsheet, ShieldCheck, Calculator, Layers3, PackageCheck } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { DIGITAL_PRODUCTS } from '../data/digitalProducts';

const featuredProviders = [
  { slug: 'salehoo', name: 'SaleHoo', job: 'Research product suppliers', detail: 'Compare supplier discovery tools and sourcing requirements before choosing a business model.' },
  { slug: 'printify', name: 'Printify', job: 'Make and fulfil products', detail: 'Provider choice, production costs, samples and Etsy workflows.' },
  { slug: 'printful', name: 'Printful', job: 'Compare fulfilment options', detail: 'Branding, product quality, shipping and sample decisions.' },
  { slug: 'shopify', name: 'Shopify', job: 'Build an independent store', detail: 'Plans, storefront requirements, payment and fulfilment fit.' },
] as const;
const usd = (cents: number) => '$' + (cents / 100).toFixed(0);

export const HomeView: React.FC<{onNavigate:(path:string)=>void}> = () => (
  <div className="commerce-refresh min-h-screen text-slate-900">
    <SeoHead
      title="POD Seller Workbooks & Independent Software Comparisons | Bennie Tay Resources"
      description="Explore editable print-on-demand workbooks, a free profit calculator and independent software guides to make clearer selling decisions."
      canonicalPath="/"
    />

    <section className="bg-[#101d35] text-white px-5 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto commerce-hero-split">
        <div>
          <p className="commerce-eyebrow text-sky-300">TOOLS FOR BETTER PRINT-ON-DEMAND DECISIONS</p>
          <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.08] max-w-2xl">
            Make the next seller decision <span className="text-sky-300">with more confidence.</span>
          </h1>
          <p className="text-lg text-slate-300 max-w-xl mt-6 leading-relaxed">
            Researching suppliers or platforms? Compare SaleHoo, Printify and ecommerce providers first.
            Looking for editable pricing sheets? Browse the workbooks as a separate option.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <a href="/tools" className="commerce-primary px-6 py-3.5">
              Compare suppliers & software <ArrowRight size={18}/>
            </a>
            <a href="/products" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-slate-500 text-white font-bold hover:bg-white/10">
              Explore workbooks <ArrowUpRight size={18}/>
            </a>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-9 max-w-lg border-t border-slate-600 pt-6">
            <div className="flex items-start gap-2"><FileSpreadsheet size={19} className="text-sky-300 shrink-0"/>
              <span className="text-slate-200 text-sm font-semibold">Editable products from $29 USD, one-time</span></div>
            <div className="flex items-start gap-2"><ShieldCheck size={19} className="text-sky-300 shrink-0"/>
              <span className="text-slate-200 text-sm font-semibold">Configured partner links use first-party tracking</span></div>
          </div>
        </div>
        <figure className="commerce-hero-art">
          <img src="/visuals/pod-operating-kit.svg" width="1120" height="800" fetchPriority="high"
            alt="Illustrated 24-tab POD business workbook with pricing, supplier and launch worksheets"/>
          <figcaption className="text-xs text-slate-300 mt-3">An illustrative look at the editable POD operating kit. Demo numbers are examples.</figcaption>
        </figure>
      </div>
    </section>

    <section className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-14 sm:py-20" aria-labelledby="choose-lane">
      <div className="max-w-3xl">
        <p className="commerce-eyebrow text-indigo-800">START WITH YOUR CURRENT TASK</p>
        <h2 id="choose-lane" className="text-3xl sm:text-4xl mt-2">Two distinct paths. One clear next step.</h2>
        <p className="text-slate-600 text-base mt-3">The products are ours. The providers are independent services. Choose the one that solves today's problem.</p>
      </div>
      <div className="grid lg:grid-cols-2 gap-6 mt-8">
        <a href="/products" className="commerce-card group p-5 sm:p-7 block">
          <img src="/visuals/etsy-pod-pricing.svg" alt="Preview illustration of the editable Etsy and POD pricing pack"
            width="1120" height="800" className="commerce-visual commerce-visual--wide"/>
          <div className="flex justify-between gap-4 mt-6 items-start">
            <div><p className="commerce-eyebrow text-indigo-800">01 / OUR DIGITAL PRODUCTS</p>
              <h3 className="text-2xl sm:text-3xl mt-2">Workbooks ready to edit.</h3></div>
            <FileSpreadsheet className="text-indigo-700 shrink-0" size={30}/>
          </div>
          <p className="text-slate-600 mt-3 text-sm">Price a product, prepare a launch or plan measurable marketing. Choose one focused pack or the full operating kit.</p>
          <span className="inline-flex items-center gap-2 mt-6 font-black text-indigo-800">See workbooks & prices <ArrowRight size={17}/></span>
        </a>
        <a href="/tools" className="commerce-card group p-5 sm:p-7 block">
          <img src="/visuals/provider-printify.svg" alt="Illustrative Printify supplier decision workflow"
            width="840" height="520" className="commerce-visual commerce-visual--wide"/>
          <div className="flex justify-between gap-4 mt-6 items-start">
            <div><p className="commerce-eyebrow text-indigo-800">02 / INDEPENDENT TOOL GUIDES</p>
              <h3 className="text-2xl sm:text-3xl mt-2">Choose your next platform.</h3></div>
            <Layers3 className="text-indigo-700 shrink-0" size={30}/>
          </div>
          <p className="text-slate-600 mt-3 text-sm">Compare supplier, ecommerce and creator tools by what they actually help you accomplish, then visit the provider.</p>
          <span className="inline-flex items-center gap-2 mt-6 font-black text-indigo-800">Compare the software <ArrowRight size={17}/></span>
        </a>
      </div>
    </section>

    <section className="bg-white border-y border-slate-200 px-5 py-16 sm:py-20" aria-labelledby="workbook-heading">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="commerce-eyebrow text-indigo-800">PRACTICAL WORKBOOKS</p>
            <h2 id="workbook-heading" className="text-3xl sm:text-4xl mt-2">Solve one expensive problem.</h2>
            <p className="text-slate-600 mt-3 max-w-xl">Real downloadable worksheets with illustrative examples you can replace with your own numbers.</p>
          </div>
          <a href="/products" className="inline-flex items-center font-bold text-indigo-800 gap-2">Compare all workbooks <ArrowRight size={17}/></a>
        </div>
        <div className="grid md:grid-cols-3 gap-5 mt-8">
          {DIGITAL_PRODUCTS.map(product => (
            <a href={'/products/'+product.slug} key={product.id} className="commerce-card group p-4 sm:p-5 flex flex-col">
              <img src={'/visuals/'+product.slug+'.svg'} width="1120" height="800" loading="lazy"
                alt={'Visual example of '+product.name} className="commerce-visual commerce-visual--wide"/>
              <div className="flex justify-between items-center mt-5">
                <span className="text-xs text-indigo-800 font-bold">{product.sheets} editable sheets</span>
                <span className="text-lg font-black text-slate-900">{usd(product.priceCents)}</span>
              </div>
              <h3 className="text-xl sm:text-2xl mt-3">{product.name}</h3>
              <p className="text-slate-600 text-sm mt-2 flex-1">{product.tagline}</p>
              <span className="inline-flex gap-2 items-center text-indigo-800 font-extrabold mt-5 text-sm">View pack details <ArrowRight size={16}/></span>
            </a>
          ))}
        </div>
        <div className="commerce-soft mt-7 p-6 sm:p-8 flex flex-col lg:flex-row justify-between gap-6 items-start lg:items-center">
          <div className="flex gap-4 items-start">
            <PackageCheck className="text-indigo-800 shrink-0 mt-1" size={28}/>
            <div><h3 className="text-xl sm:text-2xl">Prefer everything in one workspace?</h3>
              <p className="text-slate-700 mt-1 text-sm">The complete $79 kit combines 24 Excel sheets, individual CSVs and four practical guides.</p></div>
          </div>
          <a href="/toolkit" className="commerce-primary px-6 py-3.5 shrink-0">Explore the $79 kit <ArrowRight size={17}/></a>
        </div>
      </div>
    </section>

    <section className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-16 sm:py-20" aria-labelledby="software-heading">
      <div className="flex flex-wrap justify-between gap-5 items-end">
        <div><p className="commerce-eyebrow text-indigo-800">SOFTWARE & SUPPLIER GUIDES</p>
          <h2 id="software-heading" className="text-3xl sm:text-4xl mt-2">Choose the provider. Not the hype.</h2>
          <p className="text-slate-600 mt-3 max-w-2xl">A decision guide first; an official merchant destination when you are ready.</p></div>
        <a href="/tools" className="inline-flex items-center gap-2 font-bold text-indigo-800">All software comparisons <ArrowRight size={17}/></a>
      </div>
      <div className="grid md:grid-cols-3 gap-5 mt-8">
        {featuredProviders.map(provider => (
          <a key={provider.slug} href={'/'+provider.slug} className="commerce-card group p-4 sm:p-5">
            <img src={'/visuals/provider-'+provider.slug+'.svg'} width="840" height="520" loading="lazy"
              alt={provider.name+' task-based comparison illustration'} className="commerce-visual commerce-visual--wide"/>
            <p className="commerce-eyebrow text-indigo-800 mt-5">{provider.job}</p>
            <h3 className="text-2xl mt-2">{provider.name}</h3>
            <p className="text-slate-600 text-sm mt-3">{provider.detail}</p>
            <span className="inline-flex text-indigo-800 font-bold text-sm gap-2 items-center mt-5">Read the fit guide <ArrowUpRight size={17}/></span>
          </a>
        ))}
      </div>
      <p className="text-slate-600 text-xs mt-6">Some links are affiliate links and may earn us a commission. Merchants determine when a referral qualifies; clicks alone are not sales.</p>
    </section>

    <section className="bg-[#101d35] text-white px-5 py-12 sm:py-16">
      <div className="max-w-7xl mx-auto commerce-hero-split">
        <div>
          <p className="commerce-eyebrow text-sky-300">FREE BEFORE YOU PURCHASE</p>
          <h2 className="text-3xl sm:text-4xl mt-3">Test a single product's margin.</h2>
          <p className="text-slate-300 mt-4 max-w-lg">Use our browser-based POD profit calculator. Edit the costs, review estimated contribution and export a CSV. No email or payment needed.</p>
          <a href="/pod-profit-calculator" className="commerce-primary mt-6 px-6 py-3.5">Use free calculator <Calculator size={18}/></a>
          <p className="text-slate-300 text-xs mt-4">Illustrative examples, not earnings projections or financial advice.</p>
        </div>
        <figure className="commerce-hero-art">
          <img src="/visuals/calculator.svg" width="1120" height="800" loading="lazy"
            alt="Illustration of the free POD profit calculator's editable costs and contribution output"/>
          <figcaption className="text-slate-300 text-xs mt-3">Sample values shown; replace them with your real costs.</figcaption>
        </figure>
      </div>
    </section>
    <div className="max-w-7xl mx-auto px-5 py-6 text-slate-600 text-xs flex gap-2 items-center">
      <BookOpen size={16}/> Educational materials do not guarantee sales or earnings.
    </div>
  </div>
);
