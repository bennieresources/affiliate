import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Download, FileSpreadsheet, LockKeyhole, ShieldCheck, ShoppingBag, AlertTriangle } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { PODLeadMagnetFunnel } from '../components/common/PODLeadMagnetFunnel';

type Receipt = { paid: boolean; sessionId: string; files: string[] };
type ProductStatus = { checkoutReady: boolean; productId: string; priceUsd: number };

const INCLUDED = [
  { name: 'Profit & pricing control', detail: 'POD margin model, Etsy fee planner, Shopify economics, discounts, ad break-even, cash-flow and weekly KPI sheets.', count: '8 worksheets' },
  { name: 'Product research & supplier proof', detail: 'Buyer-demand scoring, competitor research, supplier comparison and real sample quality checks.', count: '4 worksheets' },
  { name: 'High-trust listing preparation', detail: 'Etsy listing SEO brief, listing-photo QA, fulfilment readiness and evidence-based descriptions.', count: '2 worksheets' },
  { name: 'Pinterest, email & conversion measurement', detail: 'Pin planner plus 30 ready-to-customize Pin captions, 20 evidence-first AI prompts, consent-based email journeys, attribution and controlled tests.', count: '6 worksheets' },
  { name: 'Operations & risk reduction', detail: '30-day launch plan, buyer-issue tracker, automation SOP and compliance risk register.', count: '4 worksheets' },
  { name: 'Four practical guides', detail: 'Start Here, launch operating manual, 30-day marketing sprint and ready-to-adapt customer-service/listing scripts.', count: '4 HTML playbooks' },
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
      <SeoHead
        title="POD Profit Workbook & Launch Kit | Bennie Tay Resources"
        description="Plan Etsy and Shopify POD pricing, supplier checks, listings, and launch tasks with a 24-tab Excel workbook and four playbooks. $79 once."
        canonicalPath="/toolkit"
        schemaJson={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: "POD Launch & Profit Operating Kit",
          description: "A 24-tab Excel workbook, editable POD templates, and four practical playbooks for pricing, research, listings, traffic planning, and operations.",
          brand: { "@type": "Brand", name: "Bennie Tay Resources" },
          category: "Digital product",
          offers: {
            "@type": "Offer",
            price: "79.00",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: "https://resources.bennietay.com/toolkit",
            seller: { "@type": "Organization", name: "Bennie Tay Resources" }
          }
        }}
      />
      <section className="bg-[#101d35] text-white px-5 py-16 sm:py-24">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.4fr_.85fr] gap-12 items-center">
          <div className="space-y-6">
            <p className="text-amber-300 uppercase tracking-[.22em] text-xs font-bold">THE PRACTICAL SELLER WORKSPACE</p>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">Stop guessing your POD margins.<br/><span className="text-sky-300">Get a launch system you can use today.</span></h1>
            <p className="text-slate-300 text-lg max-w-xl">Instead of starting with a blank spreadsheet, get an organised 24-tab business workbook, worked examples and four practical guides plus 50 ready-to-customize Pinterest and AI workflow assets—covering research, pricing, listings, traffic and customer support.</p>
            <div className="flex flex-wrap gap-4 text-sm">
              <span className="inline-flex gap-2 items-center"><CheckCircle2 size={17} className="text-emerald-300"/> 24 editable sheets + 1 Excel workbook</span>
              <span className="inline-flex gap-2 items-center"><CheckCircle2 size={17} className="text-emerald-300"/> 4 practical guides + 30 Pin drafts</span>
              <span className="inline-flex gap-2 items-center"><CheckCircle2 size={17} className="text-emerald-300"/> One-click complete ZIP</span>
              <span className="inline-flex gap-2 items-center"><CheckCircle2 size={17} className="text-emerald-300"/> One-time purchase</span>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-600 bg-white/10 p-7 shadow-2xl">
            <p className="text-xs tracking-widest text-slate-300 font-bold">COMPLETE SELF-SERVICE BUSINESS KIT</p>
            <div className="flex items-baseline gap-2 mt-3"><span className="text-6xl font-black">$79</span><span className="text-slate-300">USD / once</span></div>
            <p className="text-slate-200 mt-3 text-sm">All 24 worksheets, the multi-tab Excel file, four guides, and a single ZIP download. One purchase, no recurring fee. No earnings guarantee.</p>
            {receipt?.paid ? (
              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-2 rounded-lg bg-emerald-900/50 px-3 py-2 text-sm text-emerald-200"><CheckCircle2 size={16}/> Payment verified. Your resources are ready.</div>
                {receipt.files.filter(file => file === 'complete-pod-operating-kit.zip' || file === 'pod-business-workbook.xlsx').map((file) => (
                  <a key={file} href={'/api/revenue/download?session_id=' + encodeURIComponent(receipt.sessionId) + '&file=' + encodeURIComponent(file)}
                    className="flex items-center justify-between gap-3 rounded-xl bg-white text-slate-900 hover:bg-sky-50 px-4 py-3 text-sm font-bold">
                    {file.endsWith('.zip') ? 'Download everything · ZIP' : 'Open the 24-tab Excel workbook'} <Download size={16}/>
                  </a>
                ))}
                <details className="rounded-xl border border-slate-500/40 p-3 text-sm">
                  <summary className="cursor-pointer font-semibold text-slate-100">Need an individual file? View all resources</summary>
                  <div className="mt-3 grid gap-2 max-h-64 overflow-y-auto">
                    {receipt.files.filter(file => file !== 'complete-pod-operating-kit.zip' && file !== 'pod-business-workbook.xlsx').map(file => (
                      <a key={file} href={'/api/revenue/download?session_id=' + encodeURIComponent(receipt.sessionId) + '&file=' + encodeURIComponent(file)}
                        className="flex justify-between items-center gap-2 text-sky-200 hover:text-white text-xs">
                        {file.replace(/[-_]/g, ' ')} <Download size={13}/>
                      </a>
                    ))}
                  </div>
                </details>
                <p className="text-xs text-slate-300">Save your downloaded files for future use. Retain your Stripe receipt for support.</p>
              </div>
            ) : (
              <div className="space-y-3 mt-6">
                <button onClick={buy} disabled={busy || !status?.checkoutReady || checking}
                  className="w-full flex justify-center items-center gap-2 py-4 bg-sky-400 hover:bg-sky-300 text-slate-950 rounded-xl font-black disabled:opacity-50 disabled:cursor-not-allowed">
                  <ShoppingBag size={18}/> {busy ? 'Connecting to checkout…' : checking ? 'Verifying your payment…' : status?.checkoutReady ? 'Get the kit for $79 · one-time' : 'Checkout currently offline'} <ArrowRight size={18}/>
                </button>
                {!status?.checkoutReady && <p className="text-amber-200 text-xs flex gap-2"><AlertTriangle size={15}/> Secure checkout is unavailable right now. Try a free mini-kit or request implementation support.</p>}
                {checkout === 'cancelled' && <p className="text-slate-300 text-xs">Payment was cancelled. No charge was completed.</p>}
                {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
                <a href="/api/revenue/sample" className="block text-center text-sm text-sky-200 underline underline-offset-4 hover:text-white">Preview a real sample pricing sheet before you buy</a>
                <a href="/free-pod-resources?utm_source=paid_toolkit&utm_medium=internal&utm_campaign=free_pod_kits" className="block text-center text-sm text-sky-200 underline underline-offset-4 hover:text-white">Prefer to start free? Choose a complete free mini-kit</a>
                <a href="/pod-profit-calculator" className="block text-center text-sm text-sky-200 underline underline-offset-4 hover:text-white">Use the free live calculator (no signup)</a>
                <div className="flex justify-center gap-2 items-center text-xs text-slate-300"><ShieldCheck size={15}/> Stripe-hosted checkout when enabled</div>
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-5 py-16">
        <div className="max-w-2xl">
          <p className="text-xs uppercase text-indigo-700 tracking-widest font-bold">WHAT YOU RECEIVE</p>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 mt-2">Everything you need to plan, launch and improve one POD product.</h2>
          <p className="text-slate-600 mt-3">One organised Excel workbook with 24 colour-coded worksheets and working formulas, plus individual CSVs and four printable guides. Real workflows, example rows and clear instructions—not just empty templates. Replace every example with your own verified costs.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-5 mt-9">
          {INCLUDED.map((item) => (
            <div key={item.name} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex gap-4 items-start">
              <div className="p-3 rounded-xl bg-indigo-50 text-indigo-700"><FileSpreadsheet size={24}/></div>
              <div><div className="text-[11px] text-indigo-700 font-bold mb-1">{item.count}</div><h3 className="font-black text-lg text-slate-900">{item.name}</h3><p className="text-slate-600 text-sm mt-2 leading-relaxed">{item.detail}</p></div>
            </div>
          ))}
        </div>
        <section className="mt-12 grid lg:grid-cols-2 gap-6" aria-labelledby="pod-workbook-fit">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-700">A practical POD pricing example</p>
            <h3 id="pod-workbook-fit" className="mt-2 text-2xl font-black text-slate-900">See the costs between a sale and your contribution</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">A storefront's selling price is not the same as money kept. Before publishing a product, list the production charge, any shipping you absorb, marketplace and payment fees, discount allowance, advertising cost, and a reserve for refunds or replacements. The workbook keeps those assumptions visible so you can change one input and see how the decision changes.</p>
            <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-800">
              <p className="font-bold">Illustrative numbers only</p>
              <p className="mt-2">$35 sale − $14 production − $5 shipping − $4 channel fees − $4 ad allowance = $8 estimated contribution before tax and fixed overhead.</p>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">This is a made-up example, not a typical result or forecast. Your provider, marketplace, payment, advertising and tax costs vary. Confirm current fees and quotes for your own product and country before setting a price.</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Who this is for</p>
            <h3 className="mt-2 text-2xl font-black text-slate-900">Use it when you want a repeatable launch checklist</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">This kit is designed for a new or early-stage print-on-demand seller who wants to compare an idea, organize supplier evidence, and plan one listing before spending on samples or promotion. It is a self-guided set of spreadsheets and playbooks, not a course, done-for-you store, market-demand database, or promise of sales.</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li>• Enter your own item, shipping, platform and ad costs.</li>
              <li>• Record the source and date for supplier quotes and fee assumptions.</li>
              <li>• Check a listing against a documented photo, description and fulfilment checklist.</li>
              <li>• Use the 30-day plan to assign small tasks and review what actually happened.</li>
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">You will need a spreadsheet app that opens .xlsx files. The kit does not connect to Etsy, Shopify, Printify or Printful and does not update when their fees change.</p>
          </div>
        </section>
        <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <p className="text-xs font-bold uppercase text-indigo-700">Start free, upgrade deliberately</p>
          <h3 className="text-2xl font-black text-slate-900 mt-2">Compare your free starter with the $79 operating kit</h3>
          <div className="overflow-x-auto mt-5"><table className="w-full text-left text-sm">
            <thead><tr className="border-b border-slate-200"><th className="py-3">Feature</th><th>Free kit</th><th>$79 complete kit</th></tr></thead>
            <tbody><tr className="border-b border-slate-100"><td className="py-3">Excel sheets</td><td>3 per mini-kit</td><td>24 in one workbook</td></tr>
            <tr className="border-b border-slate-100"><td className="py-3">Launch plan</td><td>Starter steps</td><td>30-day operating plan</td></tr>
            <tr><td className="py-3">Pinterest preparation</td><td>12 content angles</td><td>30 editable drafts and 20 AI prompts</td></tr></tbody>
          </table></div><p className="text-xs text-slate-500 mt-4">Examples are hypothetical. This kit does not guarantee earnings.</p>
          <a href="/api/revenue/sample" className="font-bold text-indigo-700 underline mt-4 inline-block">Preview a real sample sheet</a>
          <a href="/products" className="font-bold text-indigo-700 underline mt-4 ml-5 inline-block">Compare the smaller $29–$49 packs</a>
        </section>
        <PODLeadMagnetFunnel />
        <div className="mt-12 grid lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-7">
            <p className="text-xs font-bold tracking-widest text-indigo-700 uppercase">Your first 30 minutes</p>
            <h3 className="font-black text-2xl text-slate-900 mt-2">From blank idea to the next action</h3>
            <ol className="list-decimal list-inside mt-4 text-sm text-slate-700 space-y-3">
              <li>Choose a buyer and product using the demand scorecard.</li>
              <li>Research five real competitor offers with evidence URLs.</li>
              <li>Check fees, fulfilment and an actual contribution-margin example.</li>
              <li>Start a sample order and assign the next launch milestone.</li>
            </ol>
            <p className="text-xs text-slate-500 mt-4">No fabricated search volume, guaranteed sales or supplier ratings are included.</p>
          </div>
          <div className="bg-slate-900 text-slate-100 rounded-2xl p-7">
            <p className="text-xs font-bold uppercase tracking-widest text-sky-300">An example: the pricing decision</p>
            <h3 className="text-2xl font-black mt-2">Where does the sale price go?</h3>
            <p className="mt-3 text-sm text-slate-300">Your workbook deducts production, shipping paid, marketplace charges, payment processing, ads and refund allowance before calling a number contribution.</p>
            <div className="mt-5 rounded-xl bg-slate-800 p-4 font-mono text-xs leading-relaxed">Selling price − production − shipping − fees − ads − returns reserve = unit contribution</div>
            <p className="text-xs text-slate-400 mt-4">Sample product costs are hypothetical and marked DEMO. Verify your own platform fees and supplier quotes.</p>
          </div>
        </div>
        <section className="mt-12">
          <h3 className="text-2xl font-black text-slate-900">Frequently asked questions</h3>
          <div className="mt-5 space-y-3">
            {[
              ['Is this a video course?', 'No. This is a working toolkit: one multi-sheet Excel workbook, editable CSV files, a 30-day playbook, an operating guide and scripts you can adapt.'],
              ['Can I use it with Etsy and Shopify?', 'Yes. Separate editable planning sheets cover each model. Platform fees, policies and availability depend on your location and must be checked before use.'],
              ['Are the calculators filled in?', 'They include formula-based examples, explanations and sample rows. The numbers are clearly hypothetical—you enter your own costs, fees and product data.'],
              ['How do I receive my purchase?', 'After a completed payment is verified, you can download one ZIP with everything, download the standalone workbook, or select individual files. Save a local copy.'],
              ['Will this guarantee profitable sales?', 'No. You still need buyer research, licensed designs, valid supplier quotes, original creative and actual sales. The worksheets make decisions easier to check, not automatic.'],
            ].map(([q, a]) => (
              <details key={q} className="bg-white border border-slate-200 rounded-xl px-5 py-4">
                <summary className="cursor-pointer font-bold text-slate-900 text-sm">{q}</summary>
                <p className="text-sm text-slate-600 mt-3">{a}</p>
              </details>
            ))}
          </div>
        </section>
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
