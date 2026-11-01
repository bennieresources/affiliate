import React from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { DIGITAL_PRODUCTS } from '../data/digitalProducts';

const featuredTools = [
  { slug: 'printify', name: 'Printify', job: 'Make and fulfil products', description: 'Review supplier options, print costs and Etsy integration.' },
  { slug: 'printful', name: 'Printful', job: 'Compare production alternatives', description: 'Evaluate branding, samples, fulfilment and shipping.' },
  { slug: 'shopify', name: 'Shopify', job: 'Build your own storefront', description: 'Compare an independent store against marketplace selling.' },
] as const;

export const HomeView: React.FC<{onNavigate:(path:string)=>void}> = ({onNavigate}) => (
  <div className="min-h-screen bg-[#f7f4ed] text-slate-900">
    <SeoHead title="POD Seller Workbooks & Software Reviews | Bennie Tay Resources"
      description="Choose one path: buy a practical print-on-demand workbook or compare fulfilment and ecommerce software. Free profit calculator available."
      canonicalPath="/" />
    <section className="bg-[#101d35] text-white px-5 py-14 sm:py-20">
      <div className="max-w-6xl mx-auto">
        <p className="text-xs font-bold tracking-[.2em] uppercase text-sky-300">Print-on-demand decisions, made practical</p>
        <h1 className="text-4xl sm:text-6xl font-black max-w-4xl leading-tight mt-5">One problem. <span className="text-sky-300">One useful next step.</span></h1>
        <p className="text-lg max-w-2xl text-slate-300 mt-5">Want to improve your POD margins? Choose an editable workbook. Choosing a supplier or store platform? Read the comparison before visiting the provider. No confusing bundles or required subscriptions.</p>
        <div className="grid md:grid-cols-2 gap-5 mt-10">
          <a href="/products" className="group bg-white text-slate-900 p-7 sm:p-8 rounded-3xl border-2 border-white hover:border-sky-300 transition-colors">
            <span className="flex items-center gap-2 text-xs uppercase tracking-widest text-indigo-700 font-bold"><FileSpreadsheet size={17}/> Buy a digital workbook</span>
            <h2 className="text-3xl font-black mt-4">Solve a specific seller problem.</h2>
            <p className="text-slate-600 mt-3 text-sm leading-relaxed">Pricing, Pinterest conversion or first-product launch QA. One-time $29–$79 purchases with editable files after verified payment.</p>
            <span className="flex items-center gap-2 mt-7 font-bold text-indigo-700">Compare paid workbooks <ArrowRight size={19}/></span>
          </a>
          <a href="/tools" className="group bg-slate-800 text-white p-7 sm:p-8 rounded-3xl border border-slate-600 hover:border-sky-300 transition-colors">
            <span className="flex items-center gap-2 text-xs uppercase tracking-widest text-sky-300 font-bold"><ShieldCheck size={17}/> Compare software & suppliers</span>
            <h2 className="text-3xl font-black mt-4">Choose the right platform.</h2>
            <p className="text-slate-300 mt-3 text-sm leading-relaxed">Understand which POD provider, store or creator tool fits your job. Merchant links are tracked only when an approved affiliate relationship exists.</p>
            <span className="flex items-center gap-2 mt-7 font-bold text-sky-300">Compare recommended tools <ArrowRight size={19}/></span>
          </a>
        </div>
        <p className="text-xs text-slate-400 mt-6">Some approved merchant links can earn us a commission at no additional cost to you. Our paid workbooks are separate products.</p>
      </div>
    </section>

    <section className="max-w-6xl mx-auto px-5 py-14" aria-labelledby="workbook-heading">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">The workbook path</p>
          <h2 id="workbook-heading" className="text-3xl sm:text-4xl font-black mt-2">Pick the work you need to finish.</h2></div>
        <a href="/products" className="font-bold text-indigo-800 inline-flex gap-2 items-center">View all workbooks <ArrowRight size={17}/></a>
      </div>
      <div className="grid md:grid-cols-3 gap-5 mt-8">
        {DIGITAL_PRODUCTS.map(product => (
          <a href={'/products/'+product.slug} key={product.id}
             className="block rounded-2xl border border-slate-200 bg-white p-6 hover:border-indigo-500 hover:shadow-md transition-all">
            <p className="text-xs font-bold text-indigo-700 uppercase tracking-wide">{product.audience}</p>
            <h3 className="text-xl font-black mt-4">{product.name}</h3>
            <p className="text-sm text-slate-600 mt-3 min-h-12">{product.tagline}</p>
            <div className="mt-6 border-t border-slate-200 pt-4 flex items-center justify-between">
              <span className="font-black text-2xl">${(product.priceCents/100).toFixed(0)} <small className="text-xs font-normal">USD once</small></span>
              <span className="text-indigo-700 text-sm font-bold flex gap-1 items-center">See the pack <ArrowRight size={17}/></span>
            </div>
          </a>
        ))}
      </div>
      <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-6 mt-6 flex flex-wrap gap-5 justify-between items-center">
        <div><p className="font-black text-xl">Need the full operating system?</p>
          <p className="text-slate-700 text-sm mt-2">The $79 flagship combines 24 spreadsheet tabs and four operating guides. No subscription or sales guarantee.</p></div>
        <a href="/toolkit" className="px-5 py-3 rounded-xl bg-indigo-700 text-white font-bold text-sm inline-flex gap-2 items-center">See the $79 operating kit <ArrowRight size={17}/></a>
      </div>
    </section>

    <section className="bg-white border-y border-slate-200 px-5 py-14" aria-labelledby="compare-heading">
      <div className="max-w-6xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-700">The software path</p>
        <h2 id="compare-heading" className="text-3xl sm:text-4xl font-black mt-2">Find a provider that fits your next task.</h2>
        <p className="text-slate-600 text-sm mt-3 max-w-2xl">Start with the review. Check live terms and prices on the merchant site before signing up.</p>
        <div className="grid md:grid-cols-3 gap-5 mt-8">
          {featuredTools.map(tool => <a href={'/'+tool.slug} key={tool.slug} className="rounded-2xl bg-[#f7f4ed] border border-slate-200 p-6 hover:border-indigo-500 transition-all">
            <span className="text-xs font-bold uppercase text-indigo-700">{tool.job}</span>
            <h3 className="text-2xl font-black mt-4">{tool.name}</h3>
            <p className="text-sm text-slate-600 mt-3">{tool.description}</p>
            <span className="flex gap-2 items-center text-indigo-800 font-bold text-sm mt-6">Read provider review <ArrowUpRight size={17}/></span>
          </a>)}
        </div>
        <a href="/tools" className="inline-flex items-center gap-2 text-indigo-800 font-bold mt-8">See all provider comparisons <ArrowRight size={17}/></a>
      </div>
    </section>

    <section className="max-w-6xl mx-auto px-5 py-12">
      <div className="rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-wrap justify-between gap-5 items-center bg-white">
        <div><p className="text-xs uppercase font-bold tracking-widest text-indigo-700">Free starting point for the workbook path</p>
          <h2 className="text-2xl font-black mt-2">Check one product's margin before you buy a workbook.</h2>
          <p className="text-slate-600 text-sm mt-2">A live browser calculator, with CSV export. No email, payment, or signup.</p></div>
        <a href="/pod-profit-calculator" className="inline-flex items-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-xl font-bold text-sm">Use free calculator <ArrowRight size={17}/></a>
      </div>
      <p className="text-slate-500 text-xs mt-7 flex gap-2 items-center"><BookOpen size={15}/> Educational material and illustrative examples are not earnings guarantees.</p>
    </section>
  </div>
);
