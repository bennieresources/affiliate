import React,{useEffect,useMemo,useState} from 'react';
import{ArrowRight,Download,RotateCcw,Info,Calculator}from'lucide-react';
import{SeoHead}from'../components/common/SeoHead';
import{calculate,example,type PodInputs}from'../lib/podProfitMath';
const fields:{key:keyof PodInputs;label:string;hint:string}[]=[
{key:'price',label:'Product selling price',hint:'Customer payment excluding shipping'},
{key:'buyerShipping',label:'Shipping paid by customer',hint:'Counts as revenue, not as your cost'},
{key:'production',label:'Production cost',hint:'Current supplier quote per item'},
{key:'sellerShipping',label:'Seller-paid delivery cost',hint:'What your supplier or carrier charges'},
{key:'transactionPct',label:'Marketplace transaction %',hint:'Verify current fee base and seller region'},
{key:'processingPct',label:'Payment processing %',hint:'Provider and seller country vary'},
{key:'processingFixed',label:'Payment processing fixed fee',hint:'Flat charge per transaction'},
{key:'listingFee',label:'Listing and renewal fee',hint:'Allocate to the units actually sold'},
{key:'offsitePct',label:'Offsite advertising %',hint:'Zero if the fee does not apply'},
{key:'ads',label:'Other marketing spend per order',hint:'Observed or explicitly assumed customer acquisition cost'},
{key:'returns',label:'Damage and refund reserve',hint:'Expected direct loss per order'},
{key:'other',label:'Other variable cost',hint:'Packaging or additional per-order items'}
];
const currencyAmount=(n:number)=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const csvCell=(v:string)=>'"'+String(v).replace(/"/g,'""')+'"';
export const PODProfitCalculatorView:React.FC<{onNavigate:(path:string)=>void}>=({onNavigate})=>{
 const [values,setValues]=useState<PodInputs>({...example});
 const [currency,setCurrency]=useState<'USD'|'MYR'|'GBP'|'EUR'>('USD');
 const [paidCheckoutReady,setPaidCheckoutReady]=useState(false);
 useEffect(()=>{let mounted=true;fetch('/api/revenue/status',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{if(mounted)setPaidCheckoutReady(data?.checkoutReady===true)}).catch(()=>{});return()=>{mounted=false};},[]);
 const result=useMemo(()=>calculate(values),[values]);
 const update=(key:keyof PodInputs,v:string)=>setValues(s=>({...s,[key]:Math.max(0,Math.min(1e6,Number(v)||0))}));
 const download=()=>{
  const data=[['Input or result','Value','Unit'],['Currency',currency,''],...fields.map(f=>[f.label,String(values[f.key]),f.key.endsWith('Pct')||f.key==='offsitePct'?'%':currency]),
    ['Order revenue',String(result.revenue),currency],['Percentage fees',String(result.percentageFees),currency],['Total modeled costs',String(result.costs),currency],
    ['Estimated contribution',String(result.contribution),currency],['Contribution margin',String(result.margin),'%'],
    ['Break-even marketing budget',String(result.breakEvenAds),currency],['Break-even product price',result.breakEvenPrice===null?'unavailable':String(result.breakEvenPrice),currency],
    ['Assumptions','Illustrative. Verify fee bases, shipping, taxes and selling region before decisions.','']];
  const blob=new Blob(['\uFEFF'+data.map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='pod-order-contribution.csv';document.body.append(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 return <div className="min-h-screen bg-slate-50 pb-16">
 <SeoHead title="Free POD & Etsy Profit Calculator | Bennie Tay Resources" description="Calculate print-on-demand order contribution, Etsy fees, break-even prices and advertising costs. Free in-browser calculator and CSV export without signup or payment." canonicalPath="/pod-profit-calculator"/>
 <section className="bg-slate-900 text-white px-5 py-14"><div className="max-w-6xl mx-auto"><p className="text-sky-300 font-bold uppercase tracking-widest text-xs flex gap-2 items-center"><Calculator size={17}/> Free · No login · No payment</p><h1 className="text-4xl md:text-6xl font-black mt-4">POD & Etsy Profit Calculator</h1><p className="text-lg mt-5 max-w-3xl text-slate-300">Estimate what one order contributes after print costs, delivery, seller fees and marketing. Edit every assumption and export your results without email or a database.</p></div></section>
 <section className="max-w-6xl mx-auto px-5 mt-9 grid lg:grid-cols-[1.2fr_.8fr] gap-7 items-start">
 <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
  <div className="flex justify-between items-center gap-3 flex-wrap"><div><h2 className="text-2xl font-black text-slate-900">Your order economics</h2><p className="text-sm text-slate-500 mt-1">All amounts must be in one currency.</p></div><select aria-label="Calculation currency" className="border border-slate-300 rounded-lg p-2 font-bold text-slate-900" value={currency} onChange={e=>setCurrency(e.target.value as typeof currency)}><option>USD</option><option>MYR</option><option>GBP</option><option>EUR</option></select></div>
  <p className="text-sm text-amber-900 bg-amber-50 rounded-lg p-4 mt-6">All default fees and costs are hypothetical editable examples. Etsy processing, offsite advertising, fees on shipping and taxes vary. Use verified current quotes and your local rules.</p>
  <div className="grid sm:grid-cols-2 gap-5 mt-7">{fields.map(f=><label className="block" key={f.key}><span className="font-semibold text-sm text-slate-900">{f.label}</span><span className="block text-xs text-slate-500 my-1">{f.hint}</span><input className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 font-semibold focus:ring-2 focus:ring-indigo-400" aria-label={f.label} type="number" inputMode="decimal" min="0" max={f.key.endsWith('Pct')||f.key==='offsitePct'?'100':'1000000'} step="0.01" value={values[f.key]} onChange={e=>update(f.key,e.target.value)}/></label>)}</div>
  <div className="flex flex-wrap gap-3 mt-7"><button type="button" onClick={download} className="flex gap-2 items-center rounded-xl bg-indigo-700 text-white font-bold px-5 py-3"><Download size={17}/>Export CSV</button><button type="button" onClick={()=>{setValues({...example});setCurrency('USD');}} className="flex gap-2 items-center border border-slate-300 text-slate-800 rounded-xl px-5 py-3 font-semibold"><RotateCcw size={16}/>Reset examples</button></div>
 </div>
 <aside className="space-y-5 lg:sticky lg:top-24">
  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8" aria-live="polite">
   <p className="text-xs uppercase tracking-wider font-bold text-slate-500">Contribution per order (not net profit)</p>
   <p className={'text-4xl font-black mt-3 tabular-nums '+(result.contribution>=0?'text-emerald-700':'text-rose-700')}>{currency} {currencyAmount(result.contribution)}</p>
   <p className="text-sm text-slate-500 mt-2">{result.margin.toFixed(1)}% of modeled customer payment</p>
   <dl className="border-t mt-5 pt-5 space-y-3 text-sm">{[['Customer payment',result.revenue],['Variable percentage fees',result.percentageFees],['Other order costs',result.fixedCosts],['All modeled costs',result.costs],['Maximum ads before break-even',result.breakEvenAds]].map(([label,value])=><div className="flex justify-between gap-2" key={String(label)}><dt className="text-slate-600">{label}</dt><dd className="font-bold">{currency} {currencyAmount(Number(value))}</dd></div>)}<div className="flex justify-between gap-2"><dt className="text-slate-600">Break-even product price</dt><dd className="font-bold">{result.breakEvenPrice===null?'Not attainable':currency+' '+currencyAmount(result.breakEvenPrice)}</dd></div></dl>
   <p className="mt-5 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl flex gap-2"><Info size={16} className="shrink-0"/>Not financial, tax or accounting advice. Overheads, sales taxes, VAT, duties, exchange rates and your time are excluded.</p>
  </div>
  <div className="bg-slate-900 text-white rounded-2xl p-6"><p className="text-xs font-bold text-sky-300 uppercase">Need more?</p><h2 className="text-2xl font-black mt-3">Compare several products and prices.</h2><p className="text-sm text-slate-300 mt-3">{paidCheckoutReady ? 'The $29 pricing workbook adds discount scenarios, supplier comparisons and a seven-sheet evidence-based system. This live tool remains free.' : 'The live calculator is free. Download the optional pricing mini-kit for editable worksheets while the paid checkout is unavailable.'}</p><button className="mt-5 flex gap-2 items-center bg-sky-300 text-slate-950 font-bold text-sm px-5 py-3 rounded-lg" onClick={()=>onNavigate(paidCheckoutReady?'/products/etsy-pod-pricing':'/free-pod-resources')}>{paidCheckoutReady?'Explore $29 pricing pack':'Get free pricing mini-kit'} <ArrowRight size={16}/></button><button onClick={()=>onNavigate('/free-pod-resources')} className="block text-sky-200 text-sm underline mt-5">See the free downloadable mini-kits</button></div>
   <div className="bg-white border border-slate-200 rounded-2xl p-6"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">After you check your margin</p><h2 className="text-xl font-black mt-2 text-slate-900">Verify real fulfilment quotes</h2><p className="text-sm text-slate-600 mt-3">Compare the same product, variant and delivery country before selecting a print provider. These are educational guides with disclosed referral options, not guaranteed savings.</p><div className="flex gap-4 flex-wrap mt-4"><a href="/printify" className="font-semibold underline text-indigo-700 text-sm">Compare Printify</a><a href="/printful" className="font-semibold underline text-indigo-700 text-sm">Compare Printful</a></div></div>
</aside>
 </section>
 <section className="max-w-6xl mx-auto px-5 mt-10 grid md:grid-cols-2 gap-5">
 <div className="bg-white border border-slate-200 rounded-2xl p-6"><h2 className="font-black text-xl text-slate-900">What does it calculate?</h2><p className="mt-3 text-sm text-slate-600">Revenue is product price plus buyer-paid shipping. The model subtracts percentage fees on that revenue, supplier cost, seller-paid delivery, fixed charges, ads, returns and other variable expenses. Actual fee bases can vary; compare your marketplace conditions.</p></div>
 <div className="bg-white border border-slate-200 rounded-2xl p-6"><h2 className="font-black text-xl text-slate-900">Verify your own inputs.</h2><p className="mt-3 text-sm text-slate-600">Official fees, taxes, processing charges and Offsite Ads eligibility may change. <a href="https://www.etsy.com/legal/fees/" target="_blank" rel="noopener noreferrer" className="text-indigo-700 underline">Check Etsy's current fee policy</a>. This free tool runs entirely in your browser and transmits no entered values to our server.</p></div>
 </section>
 </div>;
};
