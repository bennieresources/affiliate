import React, { useState } from 'react';
import { trackingService } from '../services/trackingService';
import { SeoHead } from '../components/common/SeoHead';
import { ArrowRight, CheckCircle2, Download, FileSpreadsheet, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';

type KitId = 'pod-profit-starter-kit' | 'pod-7-day-launch-plan' | 'pod-pinterest-traffic-kit';
const KITS: Array<{ id: KitId; number: string; badge: string; title: string; subtitle: string; includes: string[]; audience: string }> = [
  {
    id: 'pod-profit-starter-kit', number: '01', badge: 'Most popular starting point', title: 'POD Profit Calculator Starter Kit',
    subtitle: 'Know what is actually left after product, shipping, marketplace, payment and marketing costs.',
    includes: ['3-sheet editable Excel workbook with formulas + individual CSVs', 'Worked examples for a desk mat, mug and pouch', 'Fee verification and cost-increase sensitivity checklist', 'Guided pricing lesson with practical launch decisions'],
    audience: 'For anyone asking: Will this product make money?',
  },
  {
    id: 'pod-7-day-launch-plan', number: '02', badge: 'Beginner roadmap', title: '7-Day POD Launch Action Plan',
    subtitle: 'Make the first week manageable without rushing into an unverified product or unreliable supplier.',
    includes: ['Seven daily actions with time budgets and decision gates', 'Editable supplier and product decision matrix', '35-point product, supplier and listing quality checklist', 'Detailed day-by-day guide for realistic launch preparation'],
    audience: 'For beginners asking: What should I do first?',
  },
  {
    id: 'pod-pinterest-traffic-kit', number: '03', badge: 'Organic traffic starter', title: 'Pinterest POD Traffic Starter Pack',
    subtitle: 'Turn buyer questions into twelve accurate Pin concepts and a practical one-week posting test.',
    includes: ['12 adaptable Pin angles with photo briefs and ready-to-customize copy', 'Editable seven-day Pinterest publishing calendar', 'Pin quality, content rights and attribution checklist', 'Guide to keywords, landing-page fit and tracking paid outcomes'],
    audience: 'For sellers asking: How do I attract relevant visitors?',
  },
];
type LeadForm = { name: string; email: string; marketingConsent: boolean };
const BASE: LeadForm = { name: '', email: '', marketingConsent: false };

export const FreePODKitsView: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const [selected, setSelected] = useState<KitId>(() => {
    const requested = new URLSearchParams(window.location.search).get('kit');
    return KITS.some((kit) => kit.id === requested) ? requested as KitId : 'pod-profit-starter-kit';
  });
  const [form, setForm] = useState<LeadForm>(BASE);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [message, setMessage] = useState('');
  const [emailStatus, setEmailStatus] = useState('');
  const kit = KITS.find(k => k.id === selected)!;
  const nextStep = {
    'pod-profit-starter-kit': {url:'/products/etsy-pod-pricing',label:'See the $29 pricing pack',why:'If you need more price and supplier scenarios'},
    'pod-7-day-launch-plan': {url:'/products/pod-launch-qa',label:'See the $49 launch QA pack',why:'If you need deeper readiness and quality checks'},
    'pod-pinterest-traffic-kit': {url:'/products/pod-pinterest-system',label:'See the $39 Pinterest pack',why:'If you need a 30-day content and conversion system'},
  }[selected];
  const activate = (id: KitId) => {
    setSelected(id);
    setDownloadUrl('');
    setError('');
    setMessage('');
    setEmailStatus('');
    document.getElementById('free-kit-signup')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const query = new URLSearchParams(window.location.search);
      const result = await fetch('/api/leads', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form, leadMagnetId: selected,
          source: query.get('utm_source') || 'free_pod_kits',
          sourceCampaign: query.get('utm_campaign') || 'free_pod_kits',
          sourcePage: '/free-pod-resources', program: 'printify',
        }),
      });
      const data = await result.json().catch(() => ({}));
      if (!result.ok || !data?.downloadUrl || typeof data.downloadUrl !== 'string') {
        throw new Error(data?.error || 'Resource delivery could not be confirmed.');
      }
      if (!data.downloadUrl.startsWith('/download/') && !data.downloadUrl.startsWith('https://resources.bennietay.com/download/')) {
        throw new Error('Unexpected download destination.');
      }
      setDownloadUrl(data.downloadUrl);
      setMessage(data.message || 'Your resource is ready.');
      setEmailStatus(data.deliveryEmailStatus || 'queued');
      trackingService.trackMeasurementEvent('generate_lead', {lead_type:'free_pod_kit', resource_id:selected});
    } catch (err: any) {
      setError(err?.message || 'Unable to deliver the resource. Please retry.');
    } finally { setBusy(false); }
  };
  return (
    <div className="free-pod-kits-page min-h-[75vh] bg-[#f7f9fc]">
      <SeoHead
        title="Free POD Profit, Launch & Pinterest Starter Kits"
        description="Download free, practical POD starter packs: an Excel profit calculator, seven-day launch checklist and Pinterest content planner, with worked examples and templates."
        canonicalPath="/free-pod-resources"
      />
      <section className="bg-[#10213b] text-white px-5 py-14 sm:py-20">
        <div className="max-w-6xl mx-auto grid md:grid-cols-[1.5fr_.7fr] gap-10 items-center">
          <div>
            <h1 className="font-black text-4xl sm:text-5xl leading-tight tracking-tight">Free POD starter kits</h1>
            <p className="text-slate-300 mt-5 text-base sm:text-lg leading-relaxed">Choose a pricing worksheet, first-listing checklist or Pinterest planner. Each download includes editable files and a concise guide. Promotional email is optional.</p>
          </div>
          <div className="bg-white/10 border border-slate-600 rounded-3xl p-7">
            <p className="text-xs font-bold tracking-widest text-slate-300 uppercase">Choose a kit</p>
            <div className="space-y-3 mt-5">
              {KITS.map(k => <button key={k.id} onClick={() => activate(k.id)} className={'w-full flex gap-4 p-3 rounded-xl text-left border transition-colors ' + (selected === k.id ? 'bg-sky-300/20 border-sky-300' : 'bg-slate-900/30 border-slate-600 hover:border-slate-400')}>
                <span className="text-sky-300 font-black">{k.number}</span>
                <span className="text-sm font-semibold">{k.title}</span>
              </button>)}
            </div>
          </div>
        </div>
      </section>
      <div className="max-w-6xl mx-auto px-5 pt-8"><div className="rounded-xl p-5 bg-indigo-50 border border-indigo-200 flex flex-wrap gap-4 items-center justify-between"><div><p className="font-black text-slate-900">Need a calculator without signing up?</p><p className="text-sm text-slate-700">Our browser calculator and CSV export need no Neon Postgres, email or payment.</p></div><a href="/pod-profit-calculator" className="rounded-lg bg-indigo-700 text-white font-bold text-sm px-5 py-3">Use free live calculator →</a></div></div>
      <section className="max-w-6xl mx-auto px-5 py-14">
        <h2 className="text-3xl font-black text-slate-900">Choose what you need now</h2>
        <p className="mt-2 text-slate-600 text-sm">Review the contents before entering your email for the private download link.</p>
        <div className="grid md:grid-cols-3 gap-5 mt-7">
          {KITS.map(k => <button key={k.id} onClick={() => activate(k.id)} className={'text-left bg-white border rounded-2xl p-6 transition-all hover:shadow-md ' + (selected === k.id ? 'border-indigo-600 ring-2 ring-indigo-200' : 'border-slate-200 hover:border-indigo-300')}>
            <span className="text-indigo-700 text-[11px] uppercase tracking-widest font-bold">{k.badge}</span>
            <h3 className="text-xl font-black text-slate-900 mt-3">{k.title}</h3>
            <p className="text-sm text-slate-600 leading-relaxed mt-3">{k.subtitle}</p>
            <p className="text-xs font-semibold text-slate-700 mt-4">{k.audience}</p>
            <div className="flex gap-2 text-indigo-700 font-bold text-xs mt-5">See free contents <ArrowRight size={15}/></div>
          </button>)}
        </div>
        <div id="free-kit-signup" className="grid lg:grid-cols-[1.1fr_.85fr] gap-8 mt-10 scroll-mt-28">
          <div className="rounded-3xl bg-white border border-slate-200 p-7 sm:p-9">
            <div className="uppercase tracking-widest text-xs font-bold text-indigo-700">{kit.badge}</div>
            <h2 className="text-2xl sm:text-3xl text-slate-900 font-black mt-3">{kit.title}</h2>
            <p className="text-slate-600 mt-3">{kit.subtitle}</p>
            <div className="rounded-xl bg-indigo-50 text-indigo-900 p-4 text-xs font-bold mt-6 flex items-center gap-3"><FileSpreadsheet size={18}/> Includes an Excel workbook + three editable CSVs + a useful HTML guide, all in one ZIP.</div>
            <h3 className="font-bold text-slate-900 mt-7">What's inside your download</h3>
            <ul className="space-y-4 mt-4">
              {kit.includes.map((item) => <li key={item} className="flex items-start gap-3 text-sm text-slate-700"><CheckCircle2 size={18} className="text-emerald-600 shrink-0"/>{item}</li>)}
            </ul>
            <p className="text-xs text-slate-500 mt-7">Examples are illustrative; validate your own supplier quotes and fees. Free packs do not include the full 24-sheet paid workbook.</p>
          </div>
          <div className="rounded-3xl bg-white border border-slate-200 p-7 sm:p-9 shadow-sm flex flex-col justify-center">
            {downloadUrl ? <div className="text-center space-y-5">
              <CheckCircle2 className="mx-auto text-emerald-600" size={45}/>
              <h2 className="text-2xl font-black text-slate-900">Your mini-kit is ready</h2>
              <p className="text-sm text-slate-600">{message}</p>
              <p className="text-xs text-indigo-700">{emailStatus === 'sent' ? 'A copy of your link was emailed automatically.' : emailStatus === 'waiting_for_smtp' ? 'Email delivery is not yet configured; use your download link now.' : 'Your download is available now; email delivery is queued for automatic retry.'}</p>
              <a href={downloadUrl} onClick={() => trackingService.trackMeasurementEvent('file_download', {file_type:'zip', resource_id:selected})} className="inline-flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-600 rounded-xl px-5 py-4 text-white font-bold w-full">
                <Download size={19}/> Download complete free ZIP
              </a>
              <p className="text-xs text-slate-500">The link is private and expires after 30 days. Save a local copy. You can request a fresh free link anytime.</p>
              <div className="border-t border-slate-200 pt-5 text-left">
                <p className="text-sm font-black text-slate-900">Want the next level?</p>
                <p className="text-xs text-slate-600 mt-2">The optional $79 POD operating system includes 24 spreadsheet tabs, detailed comparisons, additional copy briefs and operating playbooks.</p>
                <button onClick={() => onNavigate('/toolkit')} className="mt-4 text-sm text-indigo-700 font-bold flex items-center gap-2">Explore complete toolkit <ArrowRight size={16}/></button>
              </div>
            </div> : <form onSubmit={submit} className="space-y-4">
              <p className="font-black text-xl text-slate-900">Get your free mini-kit</p>
              <p className="text-xs text-slate-500">We use your email to deliver the resource. Promotional tips are optional.</p>
              <label className="block text-sm font-semibold text-slate-700">First name <span className="text-slate-400 font-normal">(optional)</span>
                <input value={form.name} onChange={e => setForm({...form,name:e.target.value})} maxLength={120} placeholder="Your name" className="block mt-2 w-full border border-slate-200 bg-slate-50 rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-400"/>
              </label>
              <label className="block text-sm font-semibold text-slate-700">Email address
                <input type="email" required value={form.email} onChange={e => setForm({...form,email:e.target.value})} maxLength={254} autoComplete="email" placeholder="you@example.com" className="block mt-2 w-full border border-slate-200 bg-slate-50 rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-400"/>
              </label>
              <label className="flex gap-3 text-xs leading-relaxed text-slate-600">
                <input type="checkbox" checked={form.marketingConsent} onChange={e => setForm({...form,marketingConsent:e.target.checked})} className="mt-1"/>
                <span>Optional: send me a short, relevant educational email series, with practical seller tips and occasional offers. I can unsubscribe anytime.</span>
              </label>
              {error && <p role="alert" className="text-rose-700 text-xs">{error}</p>}
              <button type="submit" disabled={busy} className="w-full flex items-center justify-center gap-2 rounded-xl px-6 py-4 bg-indigo-700 hover:bg-indigo-600 disabled:opacity-50 text-white font-black">
                {busy ? 'Preparing your resource…' : 'Download free mini-kit'} <Download size={18}/>
              </button>
              <p className="text-[11px] text-slate-500 flex gap-2"><LockKeyhole size={13} className="shrink-0"/> No payment and no compulsory promotional subscription.</p>
            </form>}
          </div>
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-5 pb-14" aria-labelledby="free-kits-questions">
        <h2 id="free-kits-questions" className="text-2xl font-black text-slate-900">Before you download</h2>
        <div className="grid md:grid-cols-3 gap-4 mt-5">
          <article className="rounded-2xl bg-white border border-slate-200 p-6"><h3 className="font-bold text-slate-900">Is payment required?</h3><p className="text-sm text-slate-600 mt-3">No. The mini-kits are free and editable. The standalone browser calculator also works without signup.</p></article>
          <article className="rounded-2xl bg-white border border-slate-200 p-6"><h3 className="font-bold text-slate-900">How does delivery work?</h3><p className="text-sm text-slate-600 mt-3">After the server confirms your access, your ZIP link appears on this page. Delivery email is attempted if mail service is available; save the ZIP directly if you prefer.</p></article>
          <article className="rounded-2xl bg-white border border-slate-200 p-6"><h3 className="font-bold text-slate-900">Will I receive promotions?</h3><p className="text-sm text-slate-600 mt-3">Only if you select the separate optional consent checkbox. Your free download is not conditioned on marketing permission.</p></article>
        </div>
      </section>
      <section className="bg-slate-900 text-white px-5 py-12">
        <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-5">
          <div><h2 className="text-xl sm:text-2xl font-black">Ready for a complete POD operating system?</h2><p className="text-slate-300 text-sm mt-2">24-tab Excel workbook, real formulas, original marketing workflows and action guides.</p></div>
          <button className="bg-indigo-700 text-white font-bold rounded-xl px-5 py-3 flex items-center gap-2" onClick={() => onNavigate('/toolkit')}>Explore the $79 kit <ArrowRight size={16}/></button>
        </div>
      </section>
    </div>
  );
};
