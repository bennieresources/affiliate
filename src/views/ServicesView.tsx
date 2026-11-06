import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, ClipboardCheck, LayoutTemplate, Search, Sparkles, Settings2 } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { trackingService } from '../services/trackingService';
import { adminDataService } from '../services/adminDataService';
import type { ServiceOffer } from '../types';

interface ServicesViewProps {
  onNavigate: (path: string) => void;
}

const fallbackOffers: ServiceOffer[] = [
  {
    name: 'Store Launch Sprint',
    price: 'From $2,000',
    description: 'A fixed-scope launch for creators and small brands that need a clean storefront, product workflow, and conversion-ready foundation.',
    includes: ['Responsive storefront setup', 'Print-on-demand or product workflow', 'Analytics and launch checklist'],
    id: 'ecommerce-setup',
    tone: 'indigo', icon: 'store', active: true, sortOrder: 1
  },
  {
    name: 'Landing Page Conversion Sprint',
    price: 'From $1,500',
    description: 'A focused page and offer system for turning existing traffic into subscribers, qualified enquiries, or partner-tool conversions.',
    includes: ['Offer and page structure', 'Mobile-first implementation', 'CTA and tracking review'],
    id: 'landing-pages',
    tone: 'violet', icon: 'sparkles', active: true, sortOrder: 2
  },
  {
    name: 'SEO & Funnel Audit',
    price: 'From $750',
    description: 'A practical review of search intent, content architecture, conversion leaks, and the next 30 days of highest-leverage fixes.',
    includes: ['Technical and content audit', 'Commercial keyword opportunities', 'Prioritised action plan'],
    id: 'seo-audit',
    tone: 'emerald', icon: 'search', active: true, sortOrder: 3
  }
];

const iconForOffer = (icon?: ServiceOffer['icon']) => icon === 'sparkles' ? Sparkles : icon === 'search' ? Search : icon === 'settings' ? Settings2 : LayoutTemplate;

export const ServicesView: React.FC<ServicesViewProps> = () => {
  const configuredOffers = adminDataService.getSettings().serviceOffers;
  const offers = (configuredOffers?.length ? configuredOffers : fallbackOffers).filter((offer) => offer.active).sort((a, b) => a.sortOrder - b.sortOrder);
  const [selectedService, setSelectedService] = useState('discovery');
  const [form, setForm] = useState({ name: '', email: '', business: '', website: '', budget: '', timeline: '', goal: '' });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [heroHeadline, setHeroHeadline] = useState('Turn the right idea into a working growth system.');
  const [experimentAssignment, setExperimentAssignment] = useState<{ experimentId: string; variantId: string; visitorId: string } | null>(null);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('service');
    if (requested && [...offers.map((offer) => offer.id), 'discovery'].includes(requested)) setSelectedService(requested);
  }, []);

  useEffect(() => {
    const assign = async () => {
      try {
        let visitorId = localStorage.getItem('bt_visitor_id');
        if (!visitorId) { visitorId = crypto.randomUUID(); localStorage.setItem('bt_visitor_id', visitorId); }
        const response = await fetch('/api/experiments-active?page=/services');
        const data = await response.json();
        const experiment = data.experiments?.find((item: any) => item.slot === 'services-hero');
        if (!experiment?.variants?.length) return;
        const variant = experiment.status === 'winner' ? experiment.variants.find((item: any) => item.id === experiment.winner) : experiment.variants[Math.abs([...`${visitorId}:${experiment.id}`].reduce((hash, char) => ((hash << 5) - hash) + char.charCodeAt(0), 0)) % experiment.variants.length];
        if (!variant) return;
        const headline = typeof variant.content === 'string' ? variant.content : variant.content?.headline || variant.headline;
        if (headline) setHeroHeadline(headline);
        setExperimentAssignment({ experimentId: experiment.id, variantId: variant.id, visitorId });
        fetch('/api/experiment-event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ experimentId: experiment.id, variantId: variant.id, visitorId, event: 'exposure', page: '/services' }) }).catch(() => undefined);
      } catch { /* experiments fail open to the control experience */ }
    };
    assign();
  }, []);

  const openOffer = (service: string) => {
    setSelectedService(service);
    const targetUrl = `/services?service=${service}#apply`;
    trackingService.trackServiceClick({ servicePrompt: service, targetUrl, ctaPosition: 'services-offer-card' });
    if (experimentAssignment) fetch('/api/experiment-event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...experimentAssignment, event: 'cta_click', page: '/services' }) }).catch(() => undefined);
    window.setTimeout(() => document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  };

  const submitApplication = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus('submitting');
    setMessage('');
    try {
      const response = await fetch('/api/service-applications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, service: selectedService }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not submit your application.');
      trackingService.trackMeasurementEvent('generate_lead', {lead_type:'service_application', service:selectedService});
      setStatus('success');
      setMessage(data.message || 'Application received.');
    } catch (error: any) {
      setStatus('error');
      setMessage(error?.message || 'Could not submit your application.');
    }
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
        <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight leading-[1.05]">{heroHeadline}</h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">If you know what you want to build but do not want to lose weeks in setup, get a focused implementation sprint with a clear scope, useful handover, and measurable next steps.</p>
        <div className="flex flex-wrap justify-center gap-3 text-xs text-slate-600"><span className="px-3 py-2 bg-white border border-slate-200 rounded-full">Clear deliverables</span><span className="px-3 py-2 bg-white border border-slate-200 rounded-full">No vague retainers</span><span className="px-3 py-2 bg-white border border-slate-200 rounded-full">Built for action</span></div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {offers.map((offer) => {
          const Icon = iconForOffer(offer.icon);
          return (
            <article key={offer.id} className="bg-white border border-slate-200 rounded-3xl p-7 shadow-sm flex flex-col hover:shadow-lg hover:-translate-y-1 transition-all">
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-6 ${offer.tone === 'indigo' ? 'bg-indigo-50 text-indigo-600' : offer.tone === 'violet' ? 'bg-violet-50 text-violet-600' : 'bg-emerald-50 text-emerald-600'}`}><Icon className="w-5 h-5" /></div>
              <h2 className="text-xl font-black text-slate-900">{offer.name}</h2>
              <p className="text-sm font-bold text-indigo-600 mt-2">{offer.price}</p>
              <p className="text-sm text-slate-600 leading-relaxed mt-4">{offer.description}</p>
              <ul className="space-y-3 mt-6 mb-8 flex-1">{offer.includes.map(item => <li key={item} className="flex gap-2 text-xs text-slate-700"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />{item}</li>)}</ul>
              <button type="button" onClick={() => openOffer(offer.id)} className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold transition-colors">Apply for this sprint <ArrowRight className="w-4 h-4" /></button>
            </article>
          );
        })}
      </section>

      <section className="bg-slate-900 rounded-3xl p-8 sm:p-12 text-white grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4"><p className="text-xs uppercase tracking-[0.2em] text-indigo-300 font-bold">Not sure which offer fits?</p><h2 className="text-2xl sm:text-3xl font-black">Start with the bottleneck, not the tool.</h2><p className="text-sm text-slate-300 leading-relaxed">Tell us what you are trying to launch, where people currently drop off, and what a successful next 30 days looks like. The right sprint will be recommended from there.</p></div>
        <div className="lg:col-span-4 lg:text-right"><button type="button" onClick={() => openOffer('discovery')} className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-slate-900 rounded-2xl text-xs font-bold hover:bg-indigo-50 transition-colors">Request a fit review <ArrowRight className="w-4 h-4 text-indigo-600" /></button></div>
      </section>

      <section id="apply" className="scroll-mt-24 max-w-4xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm">
        <div className="max-w-2xl mb-8"><p className="text-xs uppercase tracking-[0.18em] font-bold text-indigo-600">Two-minute application</p><h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">Tell me what needs to work in the next 30 days.</h2><p className="text-sm text-slate-600 mt-3">Your answers are reviewed for fit before any call. No obligation and no vague sales pitch.</p></div>
        {status === 'success' ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-emerald-900"><CheckCircle2 className="w-7 h-7 mb-3" /><p className="font-bold">Application received</p><p className="text-sm mt-1">{message}</p><a href={adminDataService.getSettings().serviceBookingUrl || 'mailto:support@bennietay.com?subject=Service fit review'} target={adminDataService.getSettings().serviceBookingUrl ? '_blank' : undefined} rel="noopener noreferrer" className="inline-flex mt-5 items-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-800">Book the fit review <ArrowRight className="w-4 h-4" /></a></div>
        ) : (
          <form onSubmit={submitApplication} className="grid sm:grid-cols-2 gap-4">
            <label className="text-xs font-bold text-slate-700">Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal" /></label>
            <label className="text-xs font-bold text-slate-700">Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal" /></label>
            <label className="text-xs font-bold text-slate-700">Business / brand<input value={form.business} onChange={(e) => setForm({ ...form, business: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal" /></label>
            <label className="text-xs font-bold text-slate-700">Website (optional)<input type="url" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal" /></label>
            <label className="text-xs font-bold text-slate-700">Best-fit service<select value={selectedService} onChange={(e) => setSelectedService(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal bg-white"><option value="discovery">Recommend the right sprint</option>{offers.map((offer) => <option key={offer.id} value={offer.id}>{offer.name}</option>)}</select></label>
            <label className="text-xs font-bold text-slate-700">Budget range<select value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal bg-white"><option value="">Select a range</option><option>$750–$1,500</option><option>$1,500–$3,000</option><option>$3,000+</option></select></label>
            <label className="text-xs font-bold text-slate-700 sm:col-span-2">Preferred timeline<select value={form.timeline} onChange={(e) => setForm({ ...form, timeline: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal bg-white"><option value="">Select timing</option><option>Within 2 weeks</option><option>Within 30 days</option><option>Within 60 days</option><option>Exploring options</option></select></label>
            <label className="text-xs font-bold text-slate-700 sm:col-span-2">What outcome do you need, and what is blocking it?<textarea required minLength={20} rows={5} value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal" /></label>
            {message && <p className="sm:col-span-2 text-sm text-rose-600">{message}</p>}
            <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center gap-3"><button disabled={status === 'submitting'} className="inline-flex justify-center items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold disabled:opacity-60">{status === 'submitting' ? 'Submitting…' : 'Submit for fit review'} <ArrowRight className="w-4 h-4" /></button><p className="text-[11px] text-slate-500">Your details are used only to assess and respond to this project enquiry.</p></div>
          </form>
        )}
      </section>
      <section className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-3xl p-7 sm:p-10 space-y-4" aria-labelledby="service-questions">
        <h2 id="service-questions" className="text-2xl font-black text-slate-900">What happens after your enquiry?</h2>
        <p className="text-sm text-slate-700 leading-relaxed">An application begins a project-fit review, not a contract or automatic booking. We clarify goals, scope, deliverables, access and milestones before any work starts.</p>
        <h3 className="font-bold text-slate-900">Is the listed price final?</h3>
        <p className="text-sm text-slate-700 leading-relaxed">No. Published prices are starting estimates. Integrations, catalogue size, migrations, third-party subscriptions and project requirements can affect a written quote.</p>
        <h3 className="font-bold text-slate-900">Are traffic and sales guaranteed?</h3>
        <p className="text-sm text-slate-700 leading-relaxed">No. Delivery of a working, measurable website or funnel does not guarantee demand, search positions or sales.</p>
      </section>
    </div>
  );
};
