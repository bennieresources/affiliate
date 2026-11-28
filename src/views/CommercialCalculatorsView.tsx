import React,{useEffect,useState} from 'react';
import { Calculator, ArrowRight, RotateCcw, Download } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { premiumBreakEven, providerCost, bookRoyalty, digitalPrice, marketplaceCost, adBreakEven } from '../lib/commercialCalculatorMath';

type Definition={slug:string;name:string;desc:string;fields:ReadonlyArray<readonly [string,number]>;related:string;relatedText:string;source:string};
export const calculatorDefinitions:readonly Definition[] = [
 {slug:'printify-premium-calculator',name:'Printify Premium break-even calculator',desc:'Find the monthly order volume needed to recover a paid plan subscription.',fields:[['Monthly plan cost',29],['Standard product cost',10],['Premium product cost',8],['Monthly orders',30]],related:'/printify',relatedText:'Read the Printify guide',source:'https://printify.com/pricing/'},
 {slug:'pod-provider-cost-calculator',name:'POD provider cost comparison',desc:'Compare two supplier quotes including delivery, extras and recurring fees.',fields:[['Provider A production',10],['A shipping',4],['A extras per order',0],['A monthly subscription',0],['Provider B production',9],['B shipping',5],['B extras per order',0],['B monthly subscription',29],['Monthly orders',50]],related:'/print-on-demand',relatedText:'Explore POD resources',source:'https://printify.com/'},
 {slug:'kdp-royalty-calculator',name:'KDP print royalty calculator',desc:'Estimate print royalties and monthly contribution using your marketplace-specific rates and costs.',fields:[['List price',14.99],['Royalty rate (%)',60],['Printing cost',4.5],['Other variable cost per copy',0],['Monthly copies',50]],related:'/products/kdp-publishing-planner?utm_source=calculator&utm_medium=internal&utm_campaign=kdp_royalty',relatedText:'Explore the $19 KDP publishing planner',source:'https://kdp.amazon.com/en_US/help/topic/G201834330'},
 {slug:'digital-product-pricing-calculator',name:'Digital product pricing calculator',desc:'Work backwards from a target contribution, expected sales and selling fees.',fields:[['Monthly fixed costs',50],['Variable cost per sale',0.5],['Percentage fees (%)',10],['Target monthly contribution',500],['Expected monthly sales',50]],related:'/products/digital-product-launch-planner?utm_source=calculator&utm_medium=internal&utm_campaign=digital_pricing',relatedText:'Explore the $19 digital product launch planner',source:'https://www.etsy.com/legal/fees/'}
,{slug:'etsy-vs-shopify-cost-calculator',name:'Etsy vs Shopify cost calculator',desc:'Compare monthly selling fees and subscription costs at your expected sales volume.',fields:[['Monthly sales revenue',2000],['Monthly orders',50],['Etsy percentage fees (%)',10],['Etsy fixed per order',0.5],['Etsy monthly cost',0],['Shopify percentage fees (%)',3],['Shopify fixed per order',0.3],['Shopify monthly cost',39]],related:'/shopify',relatedText:'Explore the Shopify guide',source:'https://www.etsy.com/legal/fees/'},
 {slug:'advertising-break-even-calculator',name:'Advertising break-even calculator',desc:'Calculate maximum acquisition cost, break-even ROAS and maximum CPC from contribution margin.',fields:[['Revenue per order',30],['Non-ad variable cost per order',18],['Click conversion rate (%)',2],['Actual cost per click',0.3]],related:'/pod-profit-calculator',relatedText:'Calculate full order contribution',source:'https://support.google.com/google-ads/'}
];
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
  <section className="bg-slate-900 text-white px-5 py-14"><div className="max-w-6xl mx-auto"><a href="/calculators" className="text-sky-300 text-sm underline">All free calculators</a><h1 className="mt-5 text-4xl md:text-5xl font-black">{d.name}</h1><p className="mt-4 text-slate-300 max-w-2xl">{d.desc}</p></div></section>
  <section className="max-w-6xl mx-auto px-5 mt-8 grid lg:grid-cols-[1.2fr_.8fr] gap-6">
   <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
    <div className="flex flex-wrap justify-between gap-3 items-center"><h2 className="font-black text-2xl text-slate-900">Your assumptions</h2><select aria-label="Currency" value={currency} onChange={e=>setCurrency(e.target.value)} className="border border-slate-300 rounded-lg p-2 text-slate-900">{['USD','MYR','GBP','EUR','CAD','AUD'].map(c=><option key={c}>{c}</option>)}</select></div>
    <p className="text-sm bg-amber-50 text-amber-950 p-4 rounded-xl mt-4">All defaults are hypothetical examples, not current provider prices or royalty terms. Enter actual quotes and use one currency throughout. Currency selection changes the label, not exchange rates.</p>
    <div className="grid sm:grid-cols-2 gap-5 mt-6">{d.fields.map(([label],i)=><label key={label} className="text-sm font-semibold text-slate-900">{label}<input type="number" min="0" max={label.includes('(%)')?100:1000000} step={/orders|copies|sales/i.test(label)?1:0.01} value={values[i]} onChange={e=>{const max=label.includes('(%)')?100:1000000;const n=Math.min(max,Math.max(0,Number(e.target.value)||0));setValues(v=>v.map((x,j)=>i===j?n:x));}} className="block w-full border border-slate-300 rounded-lg p-3 mt-2 text-slate-900 focus:ring-2 focus:ring-indigo-400"/></label>)}</div>
    <button type="button" onClick={()=>{setValues(d.fields.map(f=>f[1]));setCurrency('USD');}} className="mt-6 flex items-center gap-2 border border-slate-300 rounded-lg px-4 py-3 text-slate-900 font-bold"><RotateCcw size={16}/> Reset examples</button><button type="button" onClick={download} className="mt-3 flex items-center gap-2 rounded-lg bg-indigo-700 px-4 py-3 text-white font-bold"><Download size={16}/> Export CSV</button>
   </div>
   <aside className="space-y-5"><div aria-live="polite" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8"><h2 className="text-xl font-black text-slate-900">Modeled results</h2><dl className="mt-5 space-y-4">{rows.map(([label,value])=><div key={label} className="border-b border-slate-100 pb-3 flex justify-between gap-4"><dt className="text-sm text-slate-600">{label}</dt><dd className="font-black text-slate-900 text-right tabular-nums">{value}</dd></div>)}</dl><p className="mt-4 text-xs text-slate-600">Estimates exclude taxes, exchange costs and expenses not entered. Platform fees, plan eligibility, ad costs and royalty tiers vary. For KDP, check minimum list price and distribution rules; for marketplace comparisons, this models fees only, not sales or traffic. This is a decision model, not a guarantee of income.</p></div>
   <div className="bg-slate-900 text-white rounded-2xl p-6"><h2 className="font-black text-xl">Take the next step</h2><a className="mt-4 flex items-center gap-2 text-sky-300 font-semibold" href={destination} onClick={trackFunnelClick}>{assignment?.copy||d.relatedText}<ArrowRight size={16}/></a><a className="mt-3 block text-sm text-slate-300 underline" href={d.source} target="_blank" rel="noopener noreferrer">Verify official provider terms</a></div></aside>
  </section>
  {['printify-premium-calculator','pod-provider-cost-calculator','etsy-vs-shopify-cost-calculator'].includes(d.slug)&&<section className="max-w-6xl mx-auto px-5 mt-7"><div className="rounded-2xl bg-white border border-slate-200 p-6"><h2 className="font-black text-xl">Turn a one-off calculation into a pricing plan</h2><p className="mt-2 text-sm text-slate-600">The $29 Etsy &amp; POD Pricing Decision Pack includes editable sheets for fees, contribution, discount scenarios and supplier shipping. Use the free calculation first, then decide whether you need the full workbook.</p><a className="inline-block mt-4 text-indigo-700 underline font-bold" href={'/products/etsy-pod-pricing?utm_source=calculator&utm_medium=internal&utm_campaign='+d.slug}>See what is inside →</a></div></section>}
  <div className="max-w-6xl mx-auto px-5 mt-7 text-sm text-slate-600">Free to use, no login required. Calculations run in your browser. See our <a className="underline" href="/affiliate-disclosure">affiliate disclosure</a>.</div>
 </div>;
}
export function CommercialCalculatorsView({slug}:{slug?:string}){
 const d=calculatorDefinitions.find(x=>x.slug===slug);
 if(d)return <React.Fragment key={d.slug}><CalculatorDetail d={d}/></React.Fragment>;
 return <div className="min-h-screen bg-slate-50 pb-16"><SeoHead title="Free business calculators | Bennie Tay Resources" description="Compare supplier costs, calculate product pricing, print royalties and subscription break-even." canonicalPath="/calculators"/>
 <section className="bg-slate-900 text-white px-5 py-14"><div className="max-w-6xl mx-auto"><p className="text-sky-300 uppercase tracking-widest text-xs font-bold">Free decision tools</p><h1 className="mt-4 text-4xl md:text-6xl font-black">Make the numbers work first.</h1><p className="mt-4 text-slate-300 max-w-2xl">Calculate margins, compare costs and check assumptions before spending on your online business.</p></div></section>
 <section className="max-w-6xl mx-auto px-5 mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{[...calculatorDefinitions,{slug:'pod-profit-calculator',name:'POD & Etsy profit calculator',desc:'Calculate order contribution after fulfillment, marketplace fees and ads.'},{slug:'stack-calculator',name:'Software stack cost calculator',desc:'Add subscription costs and estimate your annual budget.'}].map(x=><a key={x.slug} href={'/'+x.slug} className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-600"><Calculator className="text-indigo-700" size={24}/><h2 className="mt-4 font-black text-xl text-slate-900">{x.name}</h2><p className="mt-2 text-sm text-slate-600">{x.desc}</p><span className="mt-5 flex items-center gap-2 font-bold text-sm text-indigo-700">Open calculator <ArrowRight size={16}/></span></a>)}</section></div>;
}
