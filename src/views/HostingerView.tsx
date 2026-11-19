import React from 'react';
import { CheckCircle2, Globe2, Server, Layers3, ArrowRight, ShieldCheck, Cloud } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { HostingerReferralLink } from '../components/common/HostingerReferralLink';
import { HOSTINGER_REFERRAL_ACTIVE } from '../config/hostingerReferral';

const options = [
  { title: 'Web hosting', audience: 'Personal sites, blogs and small-business websites', detail: 'Start here for a conventional website or WordPress project when shared hosting fits the workload.', Icon: Globe2 },
  { title: 'Cloud hosting', audience: 'Growing websites and online stores', detail: 'Consider a cloud tier when you need more resources and headroom. Compare capacity, backup limits and renewal prices.', Icon: Cloud },
  { title: 'VPS hosting', audience: 'Developers with server-management experience', detail: 'More server-level control, but you are responsible for more technical maintenance and security.', Icon: Server },
  { title: 'AI website builder', audience: 'Simple websites without a custom development workflow', detail: 'Useful for quickly assembling a brochure site. Review design flexibility, export options and long-term fit.', Icon: Layers3 },
];
const checks = [
  'Check renewal pricing, not only the introductory term',
  'Confirm domain, email, migration and backup inclusions for the selected plan',
  'Verify WordPress, application and database requirements before purchasing',
  'Compare support, resource limits and cancellation terms',
];

export const HostingerView: React.FC<{onNavigate:(path:string)=>void}> = ({onNavigate}) => (
  <div className="min-h-screen bg-[#f8f8fa] text-slate-900">
    <SeoHead canonicalPath="/hostinger" title="Hostinger Hosting & Website Builder: Which Plan Fits? | Bennie Tay Resources"
      description="Compare Hostinger web, cloud and VPS hosting plus its website builder. Understand who each option suits, renewal considerations and referral disclosure."/>
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-20">
      <button className="text-sm text-indigo-700 font-semibold hover:underline" onClick={() => onNavigate('/tools')}>← Browse all tools</button>
      <section className="mt-9 grid lg:grid-cols-[1.2fr_0.8fr] gap-10 lg:gap-16 items-center">
        <div>
          <p className="text-xs uppercase tracking-[.2em] font-bold text-indigo-700 mb-5">Website infrastructure · Partner resource</p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1]">Find hosting that fits <span className="text-indigo-700">your next website.</span></h1>
          <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">Hostinger offers multiple ways to launch and run a website. Compare the right level of control and complexity before choosing a plan—not simply the biggest advertised discount.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <HostingerReferralLink placement="hostinger-hero" className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-700 px-6 py-4 text-white text-sm font-bold hover:bg-indigo-800">See Hostinger plans</HostingerReferralLink>
            <a href="#plan-guide" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-4 text-sm font-bold text-slate-800 hover:border-indigo-300">Compare options <ArrowRight size={16}/></a>
          </div>
          <p className="mt-5 text-xs text-slate-500 leading-relaxed max-w-xl">{HOSTINGER_REFERRAL_ACTIVE ? 'Affiliate disclosure: If you purchase through our Hostinger link, we may earn a commission at no additional cost to you.' : 'This links to Hostinger’s official website; no referral offer is configured.'} Prices, eligibility and promotions can change. <a href="/affiliate-disclosure" className="underline">Disclosure policy</a>.</p>
        </div>
        <div className="rounded-[2rem] bg-gradient-to-br from-[#28185b] via-[#4931a0] to-[#7755ec] text-white p-7 sm:p-9 shadow-xl">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-wide">CHOOSING YOUR HOSTING</span>
          <h2 className="mt-6 text-2xl font-black">Start with the workload.</h2>
          <div className="mt-7 space-y-5">
            {[['01', 'A straightforward site?', 'Look at web hosting or the website builder.'], ['02', 'A busy growing storefront?', 'Compare cloud hosting resources.'], ['03', 'Need root-level server control?', 'Evaluate VPS hosting and maintenance needs.']].map(([no, title, sub]) => (
              <div key={no} className="flex gap-4 border-t border-white/20 pt-5"><span className="text-indigo-200 font-bold">{no}</span><div><h3 className="font-bold">{title}</h3><p className="text-sm text-indigo-100 mt-1">{sub}</p></div></div>
            ))}
          </div>
        </div>
      </section>
      <section id="plan-guide" className="mt-20 scroll-mt-24">
        <div className="max-w-2xl"><p className="text-xs uppercase tracking-[.2em] font-bold text-indigo-700">Plan selection</p><h2 className="mt-3 text-3xl sm:text-4xl font-black">Four ways to get started.</h2><p className="text-slate-600 mt-3">These are use-case recommendations, not claims that every feature is available on every plan.</p></div>
        <div className="mt-8 grid sm:grid-cols-2 gap-5">{options.map(({title,audience,detail,Icon})=><article key={title} className="bg-white rounded-2xl border border-slate-200 p-7 shadow-sm"><div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center"><Icon size={21}/></div><h3 className="mt-5 text-xl font-extrabold">{title}</h3><p className="mt-2 text-sm font-semibold text-indigo-700">{audience}</p><p className="mt-3 text-sm text-slate-600 leading-relaxed">{detail}</p><HostingerReferralLink placement={'hostinger-'+title.toLowerCase().replaceAll(' ','-')} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-indigo-700 hover:text-indigo-900">Explore plans</HostingerReferralLink></article>)}</div>
      </section>
      <section className="mt-16 rounded-3xl bg-white border border-slate-200 p-7 sm:p-10 grid md:grid-cols-2 gap-8">
        <div><p className="text-xs uppercase tracking-widest font-bold text-indigo-700">Before you subscribe</p><h2 className="mt-3 text-2xl sm:text-3xl font-black">Know the ongoing cost.</h2><p className="mt-3 text-sm text-slate-600 leading-relaxed">Introductory pricing may require a longer prepaid term. Your renewal rate, resource limits and add-ons matter more than the headline price alone.</p></div>
        <ul className="space-y-4">{checks.map(c=><li key={c} className="flex gap-3 text-sm text-slate-700"><CheckCircle2 className="text-indigo-600 shrink-0 mt-0.5" size={18}/>{c}</li>)}</ul>
      </section>
      <section className="mt-16 rounded-3xl bg-slate-950 text-white px-7 sm:px-10 py-10 sm:py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-7">
        <div><h2 className="text-2xl sm:text-3xl font-black">Ready to evaluate Hostinger?</h2><p className="text-sm text-slate-300 mt-3 max-w-2xl">Review the current packages and their full terms directly with Hostinger before subscribing.</p></div>
        <HostingerReferralLink placement="hostinger-bottom" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-6 py-4 bg-white text-indigo-900 font-bold text-sm hover:bg-indigo-50">View current offers</HostingerReferralLink>
      </section>
      <p className="mt-8 flex items-start gap-2 text-xs text-slate-500"><ShieldCheck size={16} className="shrink-0"/> Research-led guidance; no guaranteed performance, savings or suitability. Consult the provider’s current terms.</p>
    </div>
  </div>
);
