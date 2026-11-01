import React, { useEffect, useState } from 'react';
import { ArrowRight, BadgeCheck, CheckCircle2, Download, FileSpreadsheet, ShieldCheck, ShoppingBag, AlertTriangle } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { trackingService } from '../services/trackingService';
import { DIGITAL_PRODUCTS, getDigitalProductBySlug } from '../data/digitalProducts';
type Navigation = { onNavigate: (path:string) => void };
type CheckoutState = {checkoutReady:boolean; productId:string; productName:string; priceUsd:number};
type Receipt = {paid:boolean; productId:string; sessionId:string; files:string[]};
const displayPrice = (cents:number) => '$' + (cents/100).toFixed(0);

export const DigitalProductsView: React.FC<Navigation> = ({onNavigate}) => (
 <div className="commerce-refresh bg-[#f7f4ed] min-h-screen pb-16">
  <SeoHead title="POD Seller Workbooks — Compare $29–$79 Digital Products | Bennie Tay" description="Choose one editable print-on-demand workbook for pricing, Pinterest conversions, launch QA, or complete operations. One-time USD prices; secure delivery after verified payment." canonicalPath="/products"/>
  <section className="bg-[#101d35] text-white px-5 py-14 sm:py-20"><div className="max-w-6xl mx-auto commerce-hero-split">
    <div>
   <p className="text-xs uppercase font-bold tracking-widest text-sky-300">Digital workbooks • One-time purchase • No subscription</p>
   <h1 className="text-4xl sm:text-6xl font-black mt-5 max-w-4xl leading-tight">Pick one workbook. <span className="text-sky-300">Finish one job.</span></h1>
   <p className="text-lg text-slate-300 max-w-2xl mt-5">Editable sheets with example data and working formulas. Choose the focused pack for the problem you have now—no need to buy the full suite.</p>
   <a href="#compare-workbooks" className="inline-flex mt-7 rounded-xl px-6 py-3 bg-sky-300 text-slate-950 font-bold items-center gap-2">Choose your workbook <ArrowRight size={17}/></a>
    </div>
    <figure className="commerce-hero-art">
      <img src="/visuals/pod-operating-kit.svg" width="1120" height="800" fetchPriority="high"
        alt="Preview illustration of the 24-tab POD operating workbook, with pricing, supplier and launch worksheets" />
      <figcaption className="text-xs mt-3 text-slate-300">A look inside the complete editable workbook. Example values are illustrative.</figcaption>
    </figure>
  </div></section>
  <section id="compare-workbooks" className="max-w-6xl mx-auto px-5 py-14 scroll-mt-24">
   <h2 className="text-3xl font-black text-slate-900">What are you trying to solve?</h2>
   <div className="grid md:grid-cols-2 gap-5 mt-7">
   {DIGITAL_PRODUCTS.map(product=><article key={product.id} className="commerce-card bg-white border border-slate-200 p-6 flex flex-col hover:border-indigo-400 transition-colors">
     <img src={'/visuals/' + product.slug + '.svg'} loading="lazy" width="1120" height="800"
       alt={'Illustrated preview of '+ product.name +' editable workbook structure'} className="commerce-visual commerce-visual--wide mb-5"/>
     <div className="flex flex-wrap gap-3 justify-between items-center"><span className="font-black text-3xl text-slate-900">{displayPrice(product.priceCents)} <span className="text-sm font-normal text-slate-500">USD once</span></span><span className="text-xs uppercase tracking-wide text-indigo-700 font-bold">{product.sheets} editable worksheets</span></div>
     <h3 className="text-2xl font-black text-slate-900 mt-5">{product.name}</h3>
     <p className="text-sm text-slate-600 mt-3">{product.tagline}</p>
     <p className="text-xs text-indigo-700 font-semibold mt-4">Best for: {product.audience}</p>
     <ul className="mt-6 space-y-3 flex-1">{product.bullets.slice(0,3).map(item=><li key={item} className="flex items-start gap-2 text-sm text-slate-700"><CheckCircle2 size={17} className="text-emerald-700 shrink-0"/>{item}</li>)}</ul>
     <a href={'/products/'+product.slug} className="mt-7 bg-indigo-700 hover:bg-indigo-600 text-white rounded-xl px-5 py-3.5 font-bold inline-flex justify-center items-center gap-2">View this workbook & price <ArrowRight size={17}/></a>
   </article>)}
   <article className="commerce-dark border border-slate-800 p-6 flex flex-col">
     <img src="/visuals/pod-operating-kit.svg" loading="lazy" width="1120" height="800"
       alt="Illustrated complete POD operating workbook with sample worksheets" className="commerce-visual commerce-visual--wide mb-5"/>
     <div className="flex justify-between items-center"><span className="font-black text-3xl">$79 <span className="text-sm font-normal text-slate-300">USD once</span></span><span className="text-xs uppercase text-sky-300 font-bold tracking-wide">Full operating system</span></div>
     <h3 className="text-2xl font-black mt-5">POD Launch & Profit Operating Kit</h3>
     <p className="text-sm text-slate-300 mt-3">A broader 24-sheet workbook, four guides, and coordinated pricing, supplier, creative and launch workflows.</p>
     <p className="text-xs text-sky-200 font-semibold mt-4">Best for: sellers managing several parts of the POD business</p>
     <ul className="mt-6 space-y-3 flex-1">{['24-tab Excel workbook with editable formulas','Individual CSV sheets and operating playbooks','One protected ZIP after verified payment'].map(item=><li className="flex items-start gap-2 text-sm text-slate-200" key={item}><CheckCircle2 size={17} className="text-emerald-300 shrink-0"/>{item}</li>)}</ul>
     <a href="/toolkit" className="mt-7 bg-sky-300 text-slate-950 rounded-xl px-5 py-3.5 font-bold inline-flex items-center justify-center gap-2">View complete kit & price <ArrowRight size={17}/></a>
   </article>
   </div>
   <p className="text-sm text-slate-600 mt-6">No income promises, recurring subscriptions or automatic product upgrades. Check the contents of the pack before paying.</p>
  </section>
  <section className="max-w-6xl mx-auto px-5"><div className="border-t border-slate-200 pt-8 flex gap-5 flex-wrap justify-between items-center">
   <div><h2 className="text-xl font-bold text-slate-900">Still comparing the numbers?</h2><p className="text-sm text-slate-600 mt-1">Test a single product's costs with our free in-browser calculator first.</p></div>
   <a href="/pod-profit-calculator" className="text-indigo-800 text-sm font-bold underline">Open free profit calculator</a>
  </div></section>
 </div>
);

export const MiniProductDetailView: React.FC<Navigation & {slug:string}> = ({slug,onNavigate}) => {
 const product = getDigitalProductBySlug(slug);
 const [status,setStatus] = useState<CheckoutState|null>(null);
 const [statusLoading,setStatusLoading] = useState(true);
 const [receipt,setReceipt] = useState<Receipt|null>(null);
 const [checking,setChecking] = useState(false);
 const [busy,setBusy] = useState(false);
 const [error,setError] = useState('');
 const sessionId = new URLSearchParams(window.location.search).get('session_id') || '';
 const checkout = new URLSearchParams(window.location.search).get('checkout') || '';
 useEffect(()=>{
  if(!product) return;
  let active=true;
  setStatus(null);setStatusLoading(true);setError('');
  fetch('/api/revenue/status?productId='+encodeURIComponent(product.id),{cache:'no-store'})
   .then(async res=>res.ok?res.json():null).then(data=>{if(active)setStatus(data);})
   .catch(()=>{if(active)setStatus(null);})
   .finally(()=>{if(active)setStatusLoading(false);});
  return ()=>{active=false};
 },[product?.id]);
 useEffect(()=>{
  if(!product||!sessionId||checkout!=='success')return;
  let active=true;setChecking(true);
  fetch('/api/revenue/receipt?session_id='+encodeURIComponent(sessionId),{cache:'no-store'})
   .then(async res=>{const data=await res.json().catch(()=>({}));if(!res.ok)throw Error(data.error||'Payment not verified');return data as Receipt;})
   .then(data=>{if(active){if(data.productId!==product.id)throw Error('This receipt belongs to another product.');setReceipt(data);if(data.paid)trackingService.trackConversion('purchase',{item_id:product.id,currency:'USD',value:product.priceCents/100},sessionId);}})
   .catch(err=>{if(active)setError(err?.message||'Could not verify receipt')})
   .finally(()=>{if(active)setChecking(false)});
  return ()=>{active=false};
 },[product?.id,sessionId,checkout]);
 const buy=async()=>{
  if(!product)return;
  setBusy(true);setError('');
  try {
   const qs=new URLSearchParams(window.location.search);
   const response=await fetch('/api/revenue/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
     productId:product.id,source:qs.get('utm_source')||'site',campaign:qs.get('utm_campaign')||'digital_products',page:window.location.pathname
   })});
   const data=await response.json().catch(()=>({}));
   if(!response.ok||!/^https:\/\/checkout\.stripe\.com\//.test(data.url||''))throw Error(data.error||'Checkout unavailable');
   trackingService.trackConversion('begin_checkout',{item_id:product.id,currency:'USD',value:product.priceCents/100});
   window.location.assign(data.url);
  } catch(e:any){setError(e?.message||'Secure checkout unavailable');setBusy(false);}
 };
 if(!product)return <div className="max-w-3xl mx-auto py-24 px-6"><h1 className="font-black text-3xl">Product not found</h1><a href="/products" className="text-indigo-700 underline">Browse products</a></div>;
 const ready=receipt?.paid===true && receipt.productId===product.id;
 const zip=product.id+'.zip',workbook=product.id+'.xlsx';
 const href=(name:string)=>'/api/revenue/download?session_id='+encodeURIComponent(receipt?.sessionId||'')+'&file='+encodeURIComponent(name);
 return (
 <div className="commerce-refresh bg-slate-50 min-h-screen pb-20">
  <SeoHead title={product.name+' | Editable POD Seller Workbook | Bennie Tay'} description={product.description} canonicalPath={'/products/'+product.slug}/>
  <section className="bg-[#101d35] text-white px-5 py-16">
   <div className="max-w-6xl mx-auto">
    <button onClick={()=>onNavigate('/products')} className="text-sky-200 text-sm hover:text-white">← All digital products</button>
    <div className="grid lg:grid-cols-[1.35fr_.8fr] gap-10 lg:gap-16 mt-7 items-start">
     <div><p className="text-xs tracking-widest uppercase text-sky-300 font-bold">One-time digital product · No subscription</p>
      <h1 className="text-4xl lg:text-5xl font-black mt-4 leading-tight">{product.name}</h1>
      <p className="text-sky-200 mt-5 text-xl font-semibold">{product.tagline}</p>
      <p className="text-slate-300 mt-5 leading-relaxed">{product.description}</p>
      <figure className="mt-7 commerce-hero-art">
        <img src={'/visuals/' + product.slug + '.svg'} width="1120" height="800" fetchPriority="high"
          alt={'Illustrative preview of the '+product.sheets+'-sheet '+product.name+' workbook'} />
        <figcaption className="text-slate-300 text-xs mt-3">Editable Excel workbook, individual CSV sheets and guide. Demo values are examples.</figcaption>
      </figure>
      <ul className="grid sm:grid-cols-2 gap-4 mt-8">{product.bullets.map(item=><li key={item} className="flex gap-2 text-sm text-slate-200"><CheckCircle2 className="text-emerald-300 shrink-0" size={17}/>{item}</li>)}</ul>
     </div>
     <div id="product-checkout" className="commerce-card bg-white text-slate-900 rounded-3xl p-7 shadow-2xl scroll-mt-28 lg:sticky lg:top-24">
      <p className="text-xs uppercase tracking-widest font-bold text-slate-600">Complete editable ZIP + workbook</p>
      <p className="text-5xl font-black mt-3">{displayPrice(product.priceCents)} <span className="text-sm text-slate-500 font-normal">USD one-time</span></p>
      <p className="text-sm text-slate-600 mt-3">Includes {product.sheets} workbook sheets, individual CSVs and a detailed HTML operating manual. Illustrative numbers are clearly marked.</p>
      {ready?(
       <div className="space-y-3 mt-6" role="status">
        <p className="rounded-lg bg-emerald-50 text-emerald-800 p-3 text-sm font-semibold flex gap-2"><BadgeCheck size={18}/> Payment verified. Your files are ready.</p>
        <a href={href(zip)} className="bg-slate-900 text-white rounded-xl flex justify-between px-4 py-3 font-bold">Download complete ZIP <Download size={18}/></a>
        <a href={href(workbook)} className="bg-indigo-50 text-indigo-800 rounded-xl flex justify-between px-4 py-3 font-bold">Download Excel workbook <FileSpreadsheet size={18}/></a>
        <details className="border border-slate-200 p-3 rounded-lg text-sm"><summary className="font-bold cursor-pointer">Individual files</summary><div className="mt-3 space-y-2">
         {receipt!.files.filter(name=>name!==zip&&name!==workbook).map(name=><a key={name} className="block text-indigo-700 underline" href={href(name)}>{name}</a>)}
        </div></details>
        <p className="text-xs text-slate-500">Save your files and retain the Stripe receipt for support.</p>
       </div>
      ):(
       <div className="mt-6 space-y-3">
        <button disabled={busy||checking||statusLoading||!status?.checkoutReady} onClick={buy} className="bg-indigo-700 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white w-full rounded-xl px-5 py-4 font-bold flex justify-center gap-2 items-center"><ShoppingBag size={17}/>{busy?'Connecting…':checking?'Verifying payment…':statusLoading?'Checking checkout…':status?.checkoutReady?'Get this product':'Checkout currently offline'} <ArrowRight size={17}/></button>
        {!statusLoading&&!status?.checkoutReady&&<p className="flex gap-2 text-xs text-amber-800 bg-amber-50 p-3 rounded-lg"><AlertTriangle size={17} className="shrink-0"/> Secure checkout is not active. Digital products can be reviewed, but payment requires verified Stripe and database setup.</p>}
        {checkout==='cancelled'&&<p className="text-xs text-slate-500">Payment was cancelled.</p>}
        {error&&<p role="alert" className="text-rose-700 text-sm">{error}</p>}
        <div className="flex gap-2 text-xs text-slate-500"><ShieldCheck size={17}/> Secure Stripe-hosted checkout when enabled. Downloads are gated to the purchased product.</div>
        {product.slug === 'etsy-pod-pricing' && <a href="/api/revenue/sample" className="block text-sm font-bold text-indigo-700 underline">Preview a free pricing example</a>}
       </div>
      )}
     </div>
    </div>
   </div>
  </section>
  <section className="max-w-6xl mx-auto px-5 pt-10">
    <div className="grid md:grid-cols-3 gap-3">
      {[
        ['01', 'Inspect the contents', 'Review the previews and included sheets before paying.'],
        ['02', 'Pay once with Stripe', 'Secure checkout is only offered when the payment backend reports ready.'],
        ['03', 'Download verified files', 'A completed paid session unlocks the ZIP and Excel workbook.'],
      ].map(step=><div key={step[0]} className="commerce-stage">
        <span className="commerce-stage-number">{step[0]}</span><div><strong>{step[1]}</strong><p>{step[2]}</p></div>
      </div>)}
    </div>
  </section>
  <section className="max-w-6xl mx-auto px-5 py-14">
   <div className="grid lg:grid-cols-[1.3fr_.7fr] gap-8">
    <div className="bg-white border border-slate-200 rounded-3xl p-7">
     <p className="uppercase tracking-widest text-indigo-700 font-bold text-xs">How to use the pack</p>
     <h2 className="text-3xl font-black mt-3">Start with your own evidence.</h2>
     <ol className="list-decimal pl-5 space-y-3 mt-5 text-sm text-slate-700">
      <li>Open the full workbook and select the relevant worksheet for your immediate task.</li>
      <li>Replace every DEMO value with current supplier, marketplace or campaign data, and record official evidence URLs.</li>
      <li>Follow the included operating manual, reviewing formula outputs, quality checks and applicable policies.</li>
      <li>Decide on a specific next step; review results after real orders or qualified traffic.</li>
     </ol>
     <p className="text-sm text-slate-500 mt-7">Your example rows are hypothetical. Results depend on real costs, qualified traffic and execution; no sales or income are guaranteed.</p>
     <div className="mt-7 border-t border-slate-200 pt-6 flex flex-col gap-3">
       <p className="text-lg font-bold text-slate-900">Ready to use the ${product.sheets}-sheet workbook?</p>
       <p className="text-sm text-slate-600">One-time ${displayPrice(product.priceCents)} USD. Secure Stripe checkout when enabled, followed by protected files.</p>
       <button type="button" disabled={busy||checking||statusLoading||!status?.checkoutReady}
          onClick={buy} className="disabled:opacity-50 disabled:cursor-not-allowed inline-flex justify-center gap-2 items-center rounded-xl bg-indigo-700 text-white px-5 py-3.5 font-bold">
          <ShoppingBag size={17}/>{busy?'Connecting…':statusLoading?'Checking payment availability…':status?.checkoutReady?'Get this workbook':'Checkout unavailable'} <ArrowRight size={17}/>
       </button>
       {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
       <a href="/products" className="text-indigo-800 text-sm underline">Browse workbook options</a>
     </div>
    </div>
    </div>
   </section>
  </div>
 );
};