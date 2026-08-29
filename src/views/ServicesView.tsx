import React from 'react';
import { ArrowRight, CheckCircle2, ClipboardCheck, LayoutTemplate, Search, Sparkles } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { adminDataService } from '../services/adminDataService';
import { trackingService } from '../services/trackingService';

interface ServicesViewProps {
  onNavigate: (path: string) => void;
}

const offers = [
  {
    icon: LayoutTemplate,
    name: 'Store Launch Sprint',
    price: 'From $2,000',
    description: 'A fixed-scope launch for creators and small brands that need a clean storefront, product workflow, and conversion-ready foundation.',
    includes: ['Responsive storefront setup', 'Print-on-demand or product workflow', 'Analytics and launch checklist'],
    service: 'ecommerce-setup',
    tone: 'indigo'
  },
  {
    icon: Sparkles,
    name: 'Landing Page Conversion Sprint',
    price: 'From $1,500',
    description: 'A focused page and offer system for turning existing traffic into subscribers, qualified enquiries, or partner-tool conversions.',
    includes: ['Offer and page structure', 'Mobile-first implementation', 'CTA and tracking review'],
    service: 'landing-pages',
    tone: 'violet'
  },
  {
    icon: Search,
    name: 'SEO & Funnel Audit',
    price: 'From $750',
    description: 'A practical review of search intent, content architecture, conversion leaks, and the next 30 days of highest-leverage fixes.',
    includes: ['Technical and content audit', 'Commercial keyword opportunities', 'Prioritised action plan'],
    service: 'seo-audit',
    tone: 'emerald'
  }
];

export const ServicesView: React.FC<ServicesViewProps> = () => {
  const baseUrl = adminDataService.getSettings()?.serviceCtaUrl || 'https://bennietay.com';

  const openOffer = (service: string) => {
    const targetUrl = `${baseUrl}?ref=bennietay-resources&service=${service}`;
    trackingService.trackServiceClick({ servicePrompt: service, targetUrl, ctaPosition: 'services-offer-card' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-16 pb-24">
      <SeoHead
        title="Done-for-You Website, Funnel & SEO Services | Bennie Tay Resources"
        description="Fixed-scope website, ecommerce, landing page, and SEO implementation services for creators and small businesses."
        canonicalPath="/services"
      />

      <section className="max-w-4xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100"><ClipboardCheck className="w-3.5 h-3.5" /> Fixed-scope implementation</div>
        <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight leading-[1.05]">Turn the right idea into a working growth system.</h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">If you know what you want to build but do not want to lose weeks in setup, get a focused implementation sprint with a clear scope, useful handover, and measurable next steps.</p>
        <div className="flex flex-wrap justify-center gap-3 text-xs text-slate-600"><span className="px-3 py-2 bg-white border border-slate-200 rounded-full">Clear deliverables</span><span className="px-3 py-2 bg-white border border-slate-200 rounded-full">No vague retainers</span><span className="px-3 py-2 bg-white border border-slate-200 rounded-full">Built for action</span></div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {offers.map((offer) => {
          const Icon = offer.icon;
          return (
            <article key={offer.name} className="bg-white border border-slate-200 rounded-3xl p-7 shadow-sm flex flex-col hover:shadow-lg hover:-translate-y-1 transition-all">
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-6 ${offer.tone === 'indigo' ? 'bg-indigo-50 text-indigo-600' : offer.tone === 'violet' ? 'bg-violet-50 text-violet-600' : 'bg-emerald-50 text-emerald-600'}`}><Icon className="w-5 h-5" /></div>
              <h2 className="text-xl font-black text-slate-900">{offer.name}</h2>
              <p className="text-sm font-bold text-indigo-600 mt-2">{offer.price}</p>
              <p className="text-sm text-slate-600 leading-relaxed mt-4">{offer.description}</p>
              <ul className="space-y-3 mt-6 mb-8 flex-1">{offer.includes.map(item => <li key={item} className="flex gap-2 text-xs text-slate-700"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />{item}</li>)}</ul>
              <a href={`${baseUrl}?ref=bennietay-resources&service=${offer.service}`} target="_blank" rel="noopener noreferrer" onClick={() => openOffer(offer.service)} className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold transition-colors">Discuss this sprint <ArrowRight className="w-4 h-4" /></a>
            </article>
          );
        })}
      </section>

      <section className="bg-slate-900 rounded-3xl p-8 sm:p-12 text-white grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4"><p className="text-xs uppercase tracking-[0.2em] text-indigo-300 font-bold">Not sure which offer fits?</p><h2 className="text-2xl sm:text-3xl font-black">Start with the bottleneck, not the tool.</h2><p className="text-sm text-slate-300 leading-relaxed">Tell us what you are trying to launch, where people currently drop off, and what a successful next 30 days looks like. The right sprint will be recommended from there.</p></div>
        <div className="lg:col-span-4 lg:text-right"><a href={`${baseUrl}?ref=bennietay-resources&service=discovery`} target="_blank" rel="noopener noreferrer" onClick={() => openOffer('discovery')} className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-slate-900 rounded-2xl text-xs font-bold hover:bg-indigo-50 transition-colors">Start a conversation <ArrowRight className="w-4 h-4 text-indigo-600" /></a></div>
      </section>
    </div>
  );
};
