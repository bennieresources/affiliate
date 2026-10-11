import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Download, FileSpreadsheet, LockKeyhole, ShieldCheck, ShoppingBag, AlertTriangle } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';

type Receipt = { paid: boolean; sessionId: string; files: string[] };
type ProductStatus = { checkoutReady: boolean; productId: string; priceUsd: number };

const INCLUDED = [
  { name: 'Contribution margin model', detail: 'An editable profit model with fees, production costs, shipping, refund reserve and ad spend.' },
  { name: 'Supplier verification scorecard', detail: 'Weighted sample quality, delivery reliability, supplier economics and support decisions.' },
  { name: '30-day launch operations tracker', detail: 'A measurable workflow from demand research and sampling to launch and scale/no-scale review.' },
  { name: 'Operating manual', detail: 'An execution guide, risk register, quality gates, evaluation cadence and decisions to make every week.' },
];

export const ToolkitView: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const [status, setStatus] = useState<ProductStatus | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const sessionId = new URLSearchParams(window.location.search).get('session_id') || '';
  const checkout = new URLSearchParams(window.location.search).get('checkout') || '';

  useEffect(() => {
    let cancelled = false;
    fetch('/api/revenue/status', { cache: 'no-store' })
      .then(async (res) => res.ok ? res.json() : null)
      .then((data) => { if (!cancelled) setStatus(data); })
      .catch(() => { if (!cancelled) setStatus(null); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (checkout !== 'success' || !sessionId) return;
    let cancelled = false;
    setChecking(true);
    fetch('/api/revenue/receipt?session_id=' + encodeURIComponent(sessionId), { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Payment could not be verified.');
        return data as Receipt;
      })
      .then((data) => { if (!cancelled) setReceipt(data); })
      .catch((err) => { if (!cancelled) setError(err?.message || 'Payment verification unavailable.'); })
      .finally(() => { if (!cancelled) setChecking(false); });
    return () => { cancelled = true; };
  }, [checkout, sessionId]);

  const buy = async () => {
    setError('');
    setBusy(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const response = await fetch('/api/revenue/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: 'pod-operating-kit',
          source: params.get('utm_source') || 'site',
          campaign: params.get('utm_campaign') || '',
          page: window.location.pathname,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !/^https:\/\/checkout\.stripe\.com\//.test(data.url || '')) {
        throw new Error(data.error || 'Secure checkout is unavailable.');
      }
      window.location.assign(data.url);
    } catch (err: any) {
      setError(err?.message || 'Checkout temporarily unavailable.');
      setBusy(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[70vh] pb-20">
      <SeoHead title="POD Launch & Profit Operating Kit — Editable Templates | Bennie Tay Resources"
        description="Editable POD pricing, supplier scorecards and a 30-day operating plan. See the included resources and buy only when secure checkout is configured."
        canonicalPath="/toolkit" />
      <section className="bg-[#101d35] text-white px-5 py-16 sm:py-24">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.4fr_.85fr] gap-12 items-center">
          <div className="space-y-6">
            <p className="text-amber-300 uppercase tracking-[.22em] text-xs font-bold">THE PRACTICAL SELLER WORKSPACE</p>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">Know your margins.<br/><span className="text-sky-300">Choose better providers.</span><br/>Launch with evidence.</h1>
            <p className="text-slate-300 text-lg max-w-xl">Get the decision worksheets used to plan a print-on-demand launch: prices, realistic contribution margin, supplier sampling and a 30-day workflow.</p>
            <div className="flex flex-wrap gap-4 text-sm">
              <span className="inline-flex gap-2 items-center"><CheckCircle2 size={17} className="text-emerald-300"/> 3 editable CSV worksheets</span>
              <span className="inline-flex gap-2 items-center"><CheckCircle2 size={17} className="text-emerald-300"/> Downloadable operating manual</span>
              <span className="inline-flex gap-2 items-center"><CheckCircle2 size={17} className="text-emerald-300"/> One-time purchase</span>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-600 bg-white/10 p-7 shadow-2xl">
            <p className="text-xs tracking-widest text-slate-300 font-bold">COMPLETE OPERATING KIT</p>
            <div className="flex items-baseline gap-2 mt-3"><span className="text-6xl font-black">$79</span><span className="text-slate-300">USD / once</span></div>
            <p className="text-slate-200 mt-3 text-sm">Editable templates and actionable checklists. No subscription or income guarantee.</p>
            {receipt?.paid ? (
              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-2 rounded-lg bg-emerald-900/50 px-3 py-2 text-sm text-emerald-200"><CheckCircle2 size={16}/> Payment verified. Your resources are ready.</div>
                {receipt.files.map((file) => (
                  <a key={file} href={'/api/revenue/download?session_id=' + encodeURIComponent(receipt.sessionId) + '&file=' + encodeURIComponent(file)}
                    className="flex items-center justify-between gap-3 rounded-xl bg-white text-slate-900 hover:bg-sky-50 px-4 py-3 text-sm font-bold">
                    {file.replace(/[-_]/g, ' ')} <Download size={16}/>
                  </a>
                ))}
                <p className="text-xs text-slate-300">Save your downloaded files for future use. Retain your Stripe receipt for support.</p>
              </div>
            ) : (
              <div className="space-y-3 mt-6">
                <button onClick={buy} disabled={busy || !status?.checkoutReady || checking}
                  className="w-full flex justify-center items-center gap-2 py-4 bg-sky-400 hover:bg-sky-300 text-slate-950 rounded-xl font-black disabled:opacity-50 disabled:cursor-not-allowed">
                  <ShoppingBag size={18}/> {busy ? 'Connecting to checkout…' : checking ? 'Verifying your payment…' : 'Get the Operating Kit'} <ArrowRight size={18}/>
                </button>
                {!status?.checkoutReady && <p className="text-amber-200 text-xs flex gap-2"><AlertTriangle size={15}/> Checkout is not active yet. Secure payment configuration is required.</p>}
                {checkout === 'cancelled' && <p className="text-slate-300 text-xs">Payment was cancelled. No charge was completed.</p>}
                {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
                <div className="flex justify-center gap-2 items-center text-xs text-slate-300"><ShieldCheck size={15}/> Stripe-hosted checkout when enabled</div>
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-5 py-16">
        <div className="max-w-2xl">
          <p className="text-xs uppercase text-indigo-700 tracking-widest font-bold">WHAT YOU RECEIVE</p>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 mt-2">An operating process, not another generic checklist.</h2>
          <p className="text-slate-600 mt-3">The worksheets are editable in Excel or Google Sheets. Sample prices, supplier ratings and formulas are clearly marked for your own verification.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-5 mt-9">
          {INCLUDED.map((item) => (
            <div key={item.name} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex gap-4 items-start">
              <div className="p-3 rounded-xl bg-indigo-50 text-indigo-700"><FileSpreadsheet size={24}/></div>
              <div><h3 className="font-black text-lg text-slate-900">{item.name}</h3><p className="text-slate-600 text-sm mt-2 leading-relaxed">{item.detail}</p></div>
            </div>
          ))}
        </div>
        <div className="mt-12 p-7 bg-indigo-50 border border-indigo-100 rounded-3xl flex flex-col md:flex-row gap-5 justify-between items-start md:items-center">
          <div><h3 className="text-xl font-black text-slate-900">Not ready for the paid kit?</h3><p className="text-sm text-slate-600 mt-1">Start with the free Print-on-Demand guide, or get professional help with your storefront.</p></div>
          <div className="flex flex-wrap gap-3">
            <button className="px-4 py-2.5 bg-white border border-indigo-200 rounded-lg text-indigo-800 font-bold text-sm" onClick={() => onNavigate('/print-on-demand')}>Free POD guide</button>
            <button className="px-4 py-2.5 bg-indigo-700 rounded-lg text-white font-bold text-sm" onClick={() => onNavigate('/services')}>Done-for-you service</button>
          </div>
        </div>
        <p className="text-slate-500 text-xs mt-9 flex gap-2 items-start"><LockKeyhole size={14} className="shrink-0"/> Purchases are delivered after payment verification. Results depend on product selection, costs, execution and demand. You are responsible for applicable sales taxes and marketplace policies.</p>
      </section>
    </div>
  );
};
