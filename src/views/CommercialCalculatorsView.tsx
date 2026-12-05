import {RevenueNextStep} from '../components/common/RevenueTurnaround';
import React,{useEffect,useState} from 'react';
import { Calculator, ArrowRight, RotateCcw, Download, Search, BarChart3, Wallet, BookOpen, GitCompareArrows, Target } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { premiumBreakEven, providerCost, bookRoyalty, digitalPrice, marketplaceCost, adBreakEven } from '../lib/commercialCalculatorMath';

import { calculatorDefinitions, type Definition } from '../data/calculatorDefinitions';
export { calculatorDefinitions } from '../data/calculatorDefinitions';
const money=(n:number,c:string)=>new Intl.NumberFormat('en-US',{style:'currency',currency:c}).format(n);
function results(slug:string,v:number[],c:string):[string,string][] {
 const m=(n:number)=>money(n,c);
 if(slug==='printify-premium-calculator'){
  const r=premiumBreakEven(v[0],v[1],v[2],v[3]);
  return [['Saving per order',m(r.saving)],['Orders to break even',r.breakEven===null?'Not attainable':String(r.breakEven)],['Monthly net savings',m(r.net)]];
 }
 if(slug==='pod-provider-cost-calculator'){
  const a=providerCost(v[0],v[1],v[2],v[3],v[8]),b=providerCost(v[4],v[5],v[6],v[7],v[8]);
  return [['A monthly total',m(a.total)],['B monthly total',m(b.total)],['A cost per order',a.perOrder===null?'N/A':m(a.perOrder)],['B cost per order',b.perOrder===null?'N/A':m(b.perOrder)],['Lower modeled total',a.total===b.total?'Equal':(a.total<b.total?'A':'B')+' by '+m(Math.abs(a.total-b.total))]];
 }
 if(slug==='kdp-royalty-calculator'){
  const r=bookRoyalty(v[0],v[1],v[2],v[3],v[4]);
  return [['Gross royalty before printing',m(r.gross)],['Royalty after printing',m(r.royalty)],['Contribution per copy',m(r.contribution)],['Monthly contribution',m(r.total)]];
 }
 if(slug==='etsy-vs-shopify-cost-calculator'){
 const a=marketplaceCost(v[0],v[1],v[2],v[3],v[4]),b=marketplaceCost(v[0],v[1],v[5],v[6],v[7]);
 return [['Modeled Etsy monthly fees',m(a)],['Modeled Shopify monthly fees',m(b)],['Lower modeled fees',a===b?'Equal':(a<b?'Etsy':'Shopify')+' by '+m(Math.abs(a-b))]];
 }
 if(slug==='advertising-break-even-calculator'){
 const r=adBreakEven(v[0],v[1],v[2],v[3]);
 return [['Pre-ad contribution',m(r.contribution)],['Maximum CPA',m(r.maxCpa)],['Maximum CPC',m(r.maxCpc)],['Break-even ROAS',r.breakEvenRoas===null?'Not attainable':r.breakEvenRoas.toFixed(2)+'x'],['Estimated CPA',r.estimatedCpa===null?'N/A':m(r.estimatedCpa)],['Contribution after ads',r.afterAds===null?'N/A':m(r.afterAds)]];
 }
 const p=digitalPrice(v[0],v[1],v[2],v[3],v[4]);
 return [['Minimum modeled selling price',p===null?'Not attainable':m(Math.ceil(p*100)/100)]];
}
function CostComparison({slug,values,currency}:{slug:string;values:number[];currency:string}){
 let items:{label:string;value:number}[]=[];
 if(slug==='pod-provider-cost-calculator')items=[{label:'Provider A',value:providerCost(values[0],values[1],values[2],values[3],values[8]).total},{label:'Provider B',value:providerCost(values[4],values[5],values[6],values[7],values[8]).total}];
 else if(slug==='etsy-vs-shopify-cost-calculator')items=[{label:'Etsy',value:marketplaceCost(values[0],values[1],values[2],values[3],values[4])},{label:'Shopify',value:marketplaceCost(values[0],values[1],values[5],values[6],values[7])}];
 if(!items.length)return null;
 const max=Math.max(1,...items.map(x=>x.value));
 return <figure className="mt-6 pt-4 border-t border-slate-200"><figcaption className="text-sm font-semibold text-slate-900">Modeled monthly cost comparison</figcaption>{items.map(x=><div key={x.label} className="mt-3"><div className="flex justify-between gap-2 text-sm"><span>{x.label}</span><strong>{money(x.value,currency)}</strong></div><div className="decision-track" aria-hidden="true"><span style={{width:Math.max(0,x.value/max*100)+'%'}}/></div></div>)}</figure>;
}
function CalculatorDetail({d}:{d:Definition}){
 const [values,setValues]=useState<number[]>(()=>d.fields.map(f=>f[1]));
 const [currency,setCurrency]=useState('USD');
 const rows=results(d.slug,values,currency);
 const [assignment,setAssignment]=useState<{runId:string;variantId:string;visitorId:string;copy:string}|null>(null);
 useEffect(()=>{
  if(!['kdp-royalty-calculator','digital-product-pricing-calculator'].includes(d.slug))return;
  let active=true;
  const run=async()=>{try{
   if(localStorage.getItem('cookie-consent')!=='accepted')return;
   let visitorId=localStorage.getItem('bt_visitor_id');if(!visitorId){visitorId=crypto.randomUUID();localStorage.setItem('bt_visitor_id',visitorId);}
   const page='/'+d.slug;const response=await fetch('/api/funnel-experiments/active?page='+encodeURIComponent(page),{cache:'no-store'});if(!response.ok)return;
   const {experiment}=await response.json();if(!active||!experiment?.runId||!experiment.id)return;
   const variantId=Math.abs([...visitorId+':'+experiment.id].reduce((n,c)=>((n<<5)-n+c.charCodeAt(0))|0,0))%2===0?'control':'decision';
   const variant=experiment.variants?.find((v:any)=>v.id===variantId);if(!variant?.content?.buttonText||localStorage.getItem('cookie-consent')!=='accepted')return;
   const event={page,runId:experiment.runId,variantId,visitorId,consent:true};
   const recorded=await fetch('/api/funnel-experiments/event',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...event,event:'exposure'})});
   if(active&&recorded.ok&&localStorage.getItem('cookie-consent')==='accepted')setAssignment({...event,copy:variant.content.buttonText});
  }catch{/* keep control copy */}};
  void run();return()=>{active=false;};
 },[d.slug]);
 const destination=assignment&&d.related.startsWith('/products/')?d.related.replace(/([?&]utm_campaign=)[^&]+/,'$1'+encodeURIComponent('funnel_'+assignment.runId+'_'+assignment.variantId)):d.related;
 const trackFunnelClick=()=>{try{if(!assignment||localStorage.getItem('cookie-consent')!=='accepted')return;void fetch('/api/funnel-experiments/event',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({page:'/'+d.slug,runId:assignment.runId,variantId:assignment.variantId,visitorId:assignment.visitorId,consent:true,event:'cta_click'})}).catch(()=>{});}catch{}};

 const download=()=>{
  const data=[['Metric','Value'],['Currency',currency],...d.fields.map(([label],i)=>[label,String(values[i])]),...rows,['Note','Illustrative model. Use actual costs and check official terms.']];
  const csv=data.map(row=>row.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=d.slug+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 return <div className="min-h-screen bg-slate-50 pb-16">
  <SeoHead title={d.name+' | Bennie Tay Resources'} description={d.desc} canonicalPath={'/'+d.slug}/>
  <section className="rd-light-intro px-5 py-12"><div className="max-w-6xl mx-auto"><a href="/calculators" className="text-sky-300 text-sm underline">All free calculators</a><h1 className="mt-5 text-4xl md:text-5xl font-black">{d.name}</h1><p className="mt-4 text-slate-300 max-w-2xl">{d.desc}</p></div></section>
  <section className="max-w-6xl mx-auto px-5 mt-8 grid lg:grid-cols-[1.2fr_.8fr] gap-6">
   <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
    <div className="flex flex-wrap justify-between gap-3 items-center"><h2 className="font-black text-2xl text-slate-900">Your assumptions</h2><select aria-label="Currency" value={currency} onChange={e=>setCurrency(e.target.value)} className="border border-slate-300 rounded-lg p-2 text-slate-900">{['USD','MYR','GBP','EUR','CAD','AUD'].map(c=><option key={c}>{c}</option>)}</select></div>
    <p className="text-sm bg-amber-50 text-amber-950 p-4 rounded-xl mt-4">All defaults are hypothetical examples, not current provider prices or royalty terms. Enter actual quotes and use one currency throughout. Currency selection changes the label, not exchange rates.</p>
    <div className="grid sm:grid-cols-2 gap-5 mt-6">{d.fields.map(([label],i)=><label key={label} className="text-sm font-semibold text-slate-900">{label}<input type="number" min="0" max={label.includes('(%)')?100:1000000} step={/orders|copies|sales/i.test(label)?1:0.01} value={values[i]} onChange={e=>{const max=label.includes('(%)')?100:1000000;const n=Math.min(max,Math.max(0,Number(e.target.value)||0));setValues(v=>v.map((x,j)=>i===j?n:x));}} className="block w-full border border-slate-300 rounded-lg p-3 mt-2 text-slate-900 focus:ring-2 focus:ring-indigo-400"/></label>)}</div>
    <button type="button" onClick={()=>{setValues(d.fields.map(f=>f[1]));setCurrency('USD');}} className="mt-6 flex items-center gap-2 border border-slate-300 rounded-lg px-4 py-3 text-slate-900 font-bold"><RotateCcw size={16}/> Reset examples</button><button type="button" onClick={download} className="mt-3 flex items-center gap-2 rounded-lg bg-indigo-700 px-4 py-3 text-white font-bold"><Download size={16}/> Export CSV</button>
   </div>
   <aside className="space-y-5 decision-results"><div aria-live="polite" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8"><h2 className="text-xl font-black text-slate-900">Modeled results</h2><dl className="mt-5 space-y-4">{rows.map(([label,value])=><div key={label} className="border-b border-slate-100 pb-3 flex justify-between gap-4"><dt className="text-sm text-slate-600">{label}</dt><dd className="font-black text-slate-900 text-right tabular-nums">{value}</dd></div>)}</dl><CostComparison slug={d.slug} values={values} currency={currency}/><p className="mt-4 text-xs text-slate-600">Estimates exclude taxes, exchange costs and expenses not entered. Platform fees, plan eligibility, ad costs and royalty tiers vary. For KDP, check minimum list price and distribution rules; for marketplace comparisons, this models fees only, not sales or traffic. This is a decision model, not a guarantee of income.</p></div>
   <div className="bg-slate-900 text-white rounded-2xl p-6"><h2 className="font-black text-xl">Take the next step</h2><a className="mt-4 flex items-center gap-2 text-sky-300 font-semibold" href={destination} onClick={trackFunnelClick}>{assignment?.copy||d.relatedText}<ArrowRight size={16}/></a><a className="mt-3 block text-sm text-slate-300 underline" href={d.source} target="_blank" rel="noopener noreferrer">Verify official provider terms</a></div></aside>
  </section>
  {['kdp-royalty-calculator','digital-product-pricing-calculator'].includes(d.slug)&&<div className="max-w-6xl mx-auto px-5"><RevenueNextStep funnel="creator" href={d.slug==='kdp-royalty-calculator'?'/products/kdp-book-budget-starter':'/products/digital-offer-starter'} title={d.slug==='kdp-royalty-calculator'?'Budget your book release.':'Validate one digital offer.'} description="Start with an editable $9.99 workbook and use your own costs and evidence. No recurring charge."/></div>}
  {['printify-premium-calculator','pod-provider-cost-calculator','etsy-vs-shopify-cost-calculator'].includes(d.slug)&&<section className="max-w-6xl mx-auto px-5 mt-7"><div className="rounded-2xl bg-white border border-slate-200 p-6"><h2 className="font-black text-xl">Turn a one-off calculation into a pricing plan</h2><p className="mt-2 text-sm text-slate-600">The $29 Etsy &amp; POD Pricing Decision Pack includes editable sheets for fees, contribution, discount scenarios and supplier shipping. Use the free calculation first, then decide whether you need the full workbook.</p><a className="inline-block mt-4 text-indigo-700 underline font-bold" href={'/products/etsy-pod-pricing?utm_source=calculator&utm_medium=internal&utm_campaign='+d.slug}>See what is inside →</a></div></section>}
  <div className="max-w-6xl mx-auto px-5 mt-7 text-sm text-slate-600">Free to use, no login required. Calculations run in your browser. See our <a className="underline" href="/affiliate-disclosure">affiliate disclosure</a>.</div>
 </div>;
}
function CalculatorDirectory(){
 const [query,setQuery]=useState('');
 const [monthly,setMonthly]=useState(75);
 const all=[...calculatorDefinitions,{slug:'pod-profit-calculator',name:'POD & Etsy profit calculator',desc:'Calculate order contribution after fulfillment, marketplace fees and ads.'},{slug:'stack-calculator',name:'Software stack cost calculator',desc:'Add subscription costs and estimate your annual budget.'}];
 const icons=[Wallet,GitCompareArrows,BookOpen,Calculator,GitCompareArrows,Target,BarChart3,Wallet];
 const shown=all.filter(x=>(x.name+' '+x.desc).toLowerCase().includes(query.trim().toLowerCase()));
 return <div className="min-h-screen bg-slate-50 pb-16"><SeoHead title="Free business calculators | Bennie Tay Resources" description="Compare supplier costs, calculate product pricing, print royalties and subscription break-even." canonicalPath="/calculators"/>
 <section className="rd-calculator-intro decision-hero"><div className="decision-hero-grid"><div><p className="decision-kicker">Free decision tools</p><h1>Make the numbers work first.</h1><p>Calculate margins, compare costs and check assumptions before spending on your online business.</p><a href="#decision-tools" className="market-primary mt-6">Explore calculators <ArrowRight size={16}/></a></div>
 <div className="decision-preview"><p className="text-sm font-semibold">Try it: subscription budget</p><p className="decision-value" aria-live="polite">{money(monthly*12,'USD')}<span className="text-sm font-normal text-slate-600"> / year</span></p><label htmlFor="monthly-preview">Example monthly spend: {money(monthly,'USD')}<input id="monthly-preview" type="range" min={0} max={300} step={5} value={monthly} onChange={e=>setMonthly(Number(e.target.value))}/></label><div className="decision-track" aria-hidden="true"><span style={{width:(monthly/300*100)+'%'}}/></div><p className="text-xs">Illustrative budget, not provider pricing.</p><a href="/stack-calculator" className="market-text-link mt-4">Build your actual stack <ArrowRight size={16}/></a></div></div></section>
 <section id="decision-tools" className="decision-filters"><Search size={20} aria-hidden="true"/><input type="search" aria-label="Find a calculator" placeholder="Search pricing, royalties, advertising..." value={query} onChange={e=>setQuery(e.target.value)}/><span role="status" className="text-sm">{shown.length} tools</span>{query&&<button className="market-secondary" onClick={()=>setQuery('')}>Clear search</button>}</section>
 <section className="max-w-6xl mx-auto px-5 mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{shown.map(x=>{const Icon=icons[all.indexOf(x)%icons.length];return <a key={x.slug} href={'/'+x.slug} className="decision-card"><div className="decision-card-art" aria-hidden="true"><Icon size={36}/><ArrowRight size={20}/></div><h2 className="mt-4 font-black text-xl text-slate-900">{x.name}</h2><p className="mt-2 text-sm text-slate-600">{x.desc}</p><span className="decision-open flex items-center gap-2 font-bold text-sm text-indigo-700">Open calculator <ArrowRight size={16}/></span></a>;})}{!shown.length&&<p className="col-span-full py-8">No matching calculators. Try a different search.</p>}</section></div>;
}
export function CommercialCalculatorsView({slug}:{slug?:string}){
 const d=calculatorDefinitions.find(x=>x.slug===slug);
 return d?<CalculatorDetail key={d.slug} d={d}/>:<CalculatorDirectory/>;
}
