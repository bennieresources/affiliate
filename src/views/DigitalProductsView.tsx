import {commercialV2Products,starterSheets} from '../data/commercialV2Products.js';
import React, { useEffect, useState } from 'react';
import { ArrowRight, BadgeCheck, CheckCircle2, Download, ExternalLink, FileSpreadsheet, LockKeyhole, ShieldCheck, ShoppingBag, AlertTriangle } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { DIGITAL_PRODUCTS, getDigitalProductBySlug, getDigitalProduct } from '../data/digitalProducts';

type Navigation = { onNavigate: (path:string) => void };
type CheckoutState = {checkoutReady:boolean; recoveryEnabled?:boolean; productId:string; productName:string; priceUsd:number};
type Receipt = {paid:boolean; productId:string; sessionId:string; files:string[]};
const displayPrice = (cents:number) => '

// A limited excerpt of the real included worksheets; every number is from the
// illustrative DEMO row in server/miniProductAssets.ts, never a live outcome.
const workbookSamples: Record<string,{sheet:string;headers:string[];row:string[]}>={
 'etsy-pod-pricing-pack':{sheet:'Order contribution',headers:['Product / demo','Item price','Production','Shipping cost'],row:['DEMO desk mat','34.99','12.50','5.25']},
 'pod-pinterest-conversion-pack':{sheet:'Performance tracker',headers:['Pin ID','Impressions','Saves','Outbound clicks'],row:['DEMO-01','1000','25','30']},
 'pod-first-launch-qa-pack':{sheet:'SKU and listing readiness',headers:['SKU','Variation','Current unit cost','Current shipping'],row:['DEMO-MAT-BLK','Black desk mat','12.50','5.25']},
 'kdp-publishing-planner':{sheet:'Royalty scenarios',headers:['Scenario','List price','Royalty rate decimal','Print cost'],row:['DEMO only','14.99','0.6','4.5']},
 'digital-product-launch-planner':{sheet:'Price model',headers:['Scenario','Expected units','Fixed costs','Variable per sale'],row:['DEMO only','50','50','0.5']}
};
function WorkbookSample({id}:{id:string}){
 const entry=Object.entries(starterSheets[id as keyof typeof starterSheets]||{})[0];const sample=workbookSamples[id]||(entry?{sheet:entry[0].replace(/\.csv$/,'').replace(/^\d\d-/,'').replace(/-/g,' '),headers:entry[1][0].slice(0,4),row:entry[1][1].slice(0,4)}:id==='creator-launch-bundle'?workbookSamples['kdp-publishing-planner']:null);if(!sample)return null;
 return <figure className="workbook-sample mt-5 min-w-0 max-w-full rounded-xl border border-slate-200 bg-white overflow-hidden"><figcaption className="p-4 border-b border-slate-200"><strong className="block text-sm text-slate-900">{sample.sheet}</strong><span className="text-xs text-slate-600">Excerpt from the included worksheet · illustrative data only</span></figcaption><div className="workbook-sample-scroll min-w-0 max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label={sample.sheet+' sample table'}><table className="w-full text-left text-xs"><thead className="bg-indigo-50"><tr>{sample.headers.map(h=><th key={h} scope="col" className="p-3 border-b border-slate-200 text-slate-900">{h}</th>)}</tr></thead><tbody><tr>{sample.row.map((cell,i)=><td key={i} className="p-3 border-b border-slate-100 text-slate-700">{cell}</td>)}</tr></tbody></table></div><p className="p-3 text-xs text-slate-600">The full workbook includes additional columns, worksheets and formulas.</p></figure>;
}


const common = [
 {title:'Free Live POD Profit Calculator', price:'FREE', subtitle:'Estimate per-order contribution and export a CSV, with no login or email.', link:'/pod-profit-calculator', tag:'Instant browser calculator'},
 {title:'Free POD Starter Kits', price:'FREE', subtitle:'Editable pricing, launch and Pinterest worksheets; optional email delivery.', link:'/free-pod-resources', tag:'Downloadable templates'},
 ...DIGITAL_PRODUCTS.map(product=>({
   title:product.name,price:displayPrice(product.priceCents),subtitle:product.tagline,link:'/products/'+product.slug,tag:product.sheets+' editable sheets'
 })),
 {title:'Complete POD Launch & Profit Operating Kit',price:'$79',subtitle:'24-sheet integrated operating workbook, four guides and marketing workflow assets.',link:'/toolkit',tag:'Full operating system'}
];

export const DigitalProductsView: React.FC<Navigation> = ({onNavigate}) => {
 const [checkoutReady,setCheckoutReady] = useState<boolean|null>(null);
 const [tier,setTier]=useState('all');
 useEffect(()=>{let active=true;fetch('/api/revenue/status',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{if(active)setCheckoutReady(data?.checkoutReady===true)}).catch(()=>{if(active)setCheckoutReady(false)});return()=>{active=false};},[]);
 return (
 <div className="min-h-screen bg-slate-50 pb-20">
  <SeoHead title="Business, POD & Publishing Workbooks and Pricing Tools | Bennie Tay" description="Compare editable business, POD, digital-product and KDP workbooks from $9.99, with free tools and clear one-time prices." canonicalPath="/products"/>
  <section className="rd-product-index-intro rd-light-intro px-5 py-12 sm:py-16">
   <div className="max-w-6xl mx-auto">
    <p className="text-sky-300 text-xs uppercase tracking-[.2em] font-bold">THE RESOURCE DESK / EDITABLE WORKBOOKS</p>
    <h1 className="text-4xl sm:text-6xl font-black leading-tight mt-4 max-w-4xl">Workbooks for the business you are building.</h1>
    <p className="text-slate-300 mt-5 text-lg max-w-3xl">Choose the specific task you're working on: calculate contribution, create measurable Pinterest content, quality-check your first launch, or run everything from the complete workbook.</p>
    <div className="mt-7 flex gap-3 flex-wrap">
     <a href="#digital-products" className="editorial-button">Compare the packs ↓</a>
     <button onClick={()=>onNavigate('/free-pod-resources')} className="rd-outline-button">Try free templates first</button>
    </div>
   </div>
  </section>
  {checkoutReady!==true&&<div className="max-w-6xl mx-auto px-5 pt-7"><div className="bg-amber-50 border border-amber-200 text-amber-950 rounded-xl p-5"><p className="font-bold">{checkoutReady===null?"Checking payment availability…":"Secure checkout is currently offline."}</p><p className="text-sm mt-1">Browse the product details now. Until payment setup is confirmed, the free browser calculator still works without a database or email.</p><a href="/pod-profit-calculator" className="inline-block text-sm font-bold underline mt-2">Open free calculator →</a></div></div>}
  <section id="digital-products" className="max-w-6xl mx-auto px-5 py-12">
   <div className="flex flex-wrap justify-between items-end gap-4"><div><p className="text-xs uppercase tracking-widest text-indigo-700 font-bold">Product catalog</p><h2 className="text-3xl font-black mt-2 text-slate-900">Choose a focused starter, complete planner or bundle.</h2></div><p className="text-slate-600 text-sm max-w-sm">All paid products are one-time USD purchases. Start at $9.99, or compare the larger packs if you need additional worksheets.</p></div>
   <div className="product-tier-tabs" role="group" aria-label="Product type">{[["all","All products"],["starter","$9.99 starters"],["complete","Complete workbooks"],["bundle","Bundles"],["free","Free resources"]].map(([id,label])=><button key={id} type="button" aria-pressed={tier===id} onClick={()=>setTier(id)}>{label}</button>)}</div><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
    {common.filter(item=>{const p=DIGITAL_PRODUCTS.find(p=>item.link==="/products/"+p.slug);return tier==="all"||tier==="starter"&&p?.priceCents===999||tier==="bundle"&&(item.link==="/toolkit"||p?.id==="creator-launch-bundle")||tier==="complete"&&!!p&&p.priceCents!==999&&p.id!=="creator-launch-bundle"||tier==="free"&&item.price==="FREE";}).map((item)=><article key={item.title} className={'flex flex-col rounded-3xl bg-white border p-6 shadow-sm '+(item.link==='/toolkit'?'border-indigo-400 ring-1 ring-indigo-100':'border-slate-200')}>
      {item.link.startsWith('/products/')?<img className="product-real-cover" src={'/product-previews/'+item.link.slice('/products/'.length)+'.svg'} width={900} height={620} alt={item.title+' cover and illustrative worksheet excerpt'} loading="lazy"/>:<div className="product-text-cover"><FileSpreadsheet size={30}/><span>{item.tag}</span></div>}<div className="flex justify-between gap-3 items-start"><span className="text-xs font-bold uppercase text-indigo-700">{item.tag}</span><FileSpreadsheet size={20} className="text-indigo-500"/></div>
      <h3 className="text-xl font-black text-slate-900 mt-5">{item.title}</h3>
      <p className="text-sm text-slate-600 mt-3 flex-1">{item.subtitle}</p>
      <div className="border-t border-slate-100 mt-6 pt-4 flex items-center justify-between gap-3"><span className="text-3xl font-black text-slate-900">{item.price}</span><a href={item.link} className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 bg-slate-900 text-white text-sm font-bold hover:bg-indigo-700">See what’s inside <ArrowRight size={15}/></a></div>
    </article>)}
   </div>
   <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
    <strong>Choose carefully:</strong> the free kits are fully usable on their own. The $19–$49 packs are narrower task systems with independently editable sheets; the $79 pack covers a wider operating workflow. There is no guaranteed income, no recurring subscription and no requirement to buy multiple packs.
   </div>
  </section>
  <section className="max-w-6xl mx-auto px-5 pb-8">
   <h2 className="text-2xl font-black text-slate-900">Which pack fits my task?</h2><p className="text-sm mt-3">For a smaller task, start with the $9.99 workbook. The $32 author and digital creator bundle includes both $19 complete planners.</p>
   <div className="overflow-x-auto bg-white border border-slate-200 rounded-2xl mt-5">
    <table className="w-full text-left text-sm text-slate-700">
     <thead><tr className="bg-slate-100 text-slate-900"><th className="p-4">Your immediate problem</th><th className="p-4">Recommended first step</th><th className="p-4">Why</th></tr></thead>
     <tbody>
      <tr className="border-t"><td className="p-4">What does one order really earn?</td><td className="p-4">Free profit starter → $29 pricing pack</td><td className="p-4">Model fees, discounts and ad break-even.</td></tr>
      <tr className="border-t"><td className="p-4">My Pins get impressions but few orders.</td><td className="p-4">$39 Pinterest system</td><td className="p-4">Link creative decisions with destination and purchase data.</td></tr>
      <tr className="border-t"><td className="p-4">I am about to launch my first product.</td><td className="p-4">$49 launch QA system</td><td className="p-4">Verify suppliers, rights, listing, order and support.</td></tr>
      <tr className="border-t"><td className="p-4">I am publishing a book.</td><td className="p-4">Free KDP calculator → $19 publishing planner</td><td className="p-4">Model print royalties, budget and release checks.</td></tr>
      <tr className="border-t"><td className="p-4">I am launching a digital download.</td><td className="p-4">Free pricing calculator → $19 launch planner</td><td className="p-4">Test pricing, buyer evidence and conversion.</td></tr>
      <tr className="border-t"><td className="p-4">I need to manage the full business.</td><td className="p-4">$79 complete toolkit</td><td className="p-4">Coordinate pricing, research, creative and operations.</td></tr>
     </tbody>
    </table>
   </div>
  </section>
  <section className="max-w-6xl mx-auto px-5">
   <div className="rounded-2xl bg-white border border-slate-200 p-7 flex gap-5 flex-wrap items-center justify-between">
    <div><h2 className="text-xl font-black text-slate-900">Need someone to build or audit your setup?</h2><p className="text-slate-600 text-sm mt-2">Fixed-scope website, funnel and ecommerce implementation is available separately.</p></div>
    <button onClick={()=>onNavigate('/services')} className="px-5 py-3 rounded-lg bg-indigo-700 text-white font-bold text-sm">Explore services <ArrowRight className="inline" size={16}/></button>
   </div>
  </section>
 </div>
 );
};

export const MiniProductDetailView: React.FC<Navigation & {slug:string}> = ({slug,onNavigate}) => {
 const product = getDigitalProductBySlug(slug);
 const [status,setStatus] = useState<CheckoutState|null>(null);
 const [receipt,setReceipt] = useState<Receipt|null>(null);
 const [checking,setChecking] = useState(false);
 const [busy,setBusy] = useState(false);
 const [recoveryRequested,setRecoveryRequested] = useState(false);
 const [error,setError] = useState('');
 const sessionId = new URLSearchParams(window.location.search).get('session_id') || '';
 const checkout = new URLSearchParams(window.location.search).get('checkout') || '';
 useEffect(()=>{
  if(!product) return;
  let active=true;
  setStatus(null);setError('');
  fetch('/api/revenue/status?productId='+encodeURIComponent(product.id),{cache:'no-store'})
   .then(async res=>res.ok?res.json():null).then(data=>{if(active)setStatus(data);})
   .catch(()=>{if(active)setStatus(null);});
  return ()=>{active=false};
 },[product?.id]);
 useEffect(()=>{
  if(!product||!sessionId||checkout!=='success')return;
  let active=true;setChecking(true);
  fetch('/api/revenue/receipt?session_id='+encodeURIComponent(sessionId),{cache:'no-store'})
   .then(async res=>{const data=await res.json().catch(()=>({}));if(!res.ok)throw Error(data.error||'Payment not verified');return data as Receipt;})
   .then(data=>{if(active){if(data.productId!==product.id)throw Error('This receipt belongs to another product.');setReceipt(data);}})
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
     productId:product.id,recoveryRequested,source:qs.get('utm_source')||'site',campaign:qs.get('utm_campaign')||'digital_products',page:window.location.pathname
   })});
   const data=await response.json().catch(()=>({}));
   if(!response.ok||!/^https:\/\/checkout\.stripe\.com\//.test(data.url||''))throw Error(data.error||'Checkout unavailable');
   window.location.assign(data.url);
  } catch(e:any){setError(e?.message||'Secure checkout unavailable');setBusy(false);}
 };
 if(!product)return <div className="max-w-3xl mx-auto py-24 px-6"><h1 className="font-black text-3xl">Product not found</h1><a href="/products" className="text-indigo-700 underline">Browse products</a></div>;
 const ready=receipt?.paid===true && receipt.productId===product.id;
 const extension=commercialV2Products.find(p=>p.id===product.id);
 const isPod=product.id.startsWith('pod-')||product.id.startsWith('etsy-');
 const complementaryId=product.id==='etsy-pod-pricing-pack'||product.id==='pod-first-launch-qa-pack'?'pod-pinterest-conversion-pack':product.id==='pod-pinterest-conversion-pack'?'etsy-pod-pricing-pack':null;
 const complementary=ready&&(complementaryId||extension?.next)?(complementaryId?getDigitalProduct(complementaryId):getDigitalProductBySlug(extension?.next||'')):undefined;
 const freePath=extension?.freePath||(product.id==='kdp-publishing-planner'?'/launch-kits/kdp':product.id==='digital-product-launch-planner'?'/launch-kits/ecommerce':'/launch-kits/print-on-demand');
 const zip=product.id+'.zip',workbook=product.id+'.xlsx';
 const href=(name:string)=>'/api/revenue/download?session_id='+encodeURIComponent(receipt?.sessionId||'')+'&file='+encodeURIComponent(name);
 return (
 <div className="bg-slate-50 min-h-screen pb-20">
  {!ready&&status?.checkoutReady&&<div className="mobile-purchase-bar"><span><strong>{displayPrice(product.priceCents)}</strong> <small>USD one-time</small></span><a href="#purchase-workbook">View purchase options <ArrowRight size={16}/></a></div>}<SeoHead title={product.name+' | Editable Business Workbook | Bennie Tay'} description={product.description} canonicalPath={'/products/'+product.slug}/>
  <section className="commercial-product-hero product-detail-hero px-5 py-12">
   <div className="max-w-6xl mx-auto">
    <button onClick={()=>onNavigate('/products')} className="commercial-back text-sm">← All digital products</button>
    <div className="product-detail-grid grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,.8fr)] gap-10 lg:gap-16 mt-7 items-start">
     <div><p className="editorial-label">One-time digital product · No subscription</p>
      <h1 className="text-4xl lg:text-5xl font-black mt-4 leading-tight">{product.name}</h1>
      <p className="commercial-product-tagline mt-5 text-xl font-semibold">{product.tagline}</p>
      <p className="commercial-product-description mt-5 leading-relaxed">{product.description}</p>
      <img className="product-detail-cover" src={"/product-previews/"+product.slug+".svg"} alt={product.name+" cover and illustrative worksheet excerpt"} width={900} height={620}/><ul className="commercial-product-list space-y-3 mt-7">{product.bullets.map(item=><li key={item} className="flex gap-2 text-sm"><CheckCircle2 className="text-emerald-800 shrink-0" size={17}/>{item}</li>)}</ul>
     </div>
     <div className="product-checkout-card commercial-checkout min-w-0 max-w-full bg-white text-slate-900 p-4 sm:p-7">
      <p className="editorial-label">LOOK INSIDE THE WORKBOOK</p><WorkbookSample id={product.id}/><a className="product-sample-download" href={"/product-previews/"+product.slug+".csv"} download><Download size={16}/> Download a free CSV sample (limited excerpt)</a><p className="text-xs uppercase tracking-widest font-bold text-slate-600 mt-4">Complete editable ZIP + workbook</p>
      <p className="text-5xl font-black mt-3">{displayPrice(product.priceCents)} <span className="text-sm text-slate-500 font-normal">USD one-time</span></p>
      {product.id==='creator-launch-bundle'&&<p className="text-sm text-emerald-800 mt-3">USD 32 one-time versus USD 38 if purchased separately at current catalogue prices. Includes both complete planners; existing owners should avoid duplicate purchases.</p>}<p className="text-sm text-slate-600 mt-3">Includes {product.sheets} workbook sheets, individual CSVs and a detailed HTML operating manual. Illustrative numbers are clearly marked.</p>
      {ready?(
       <div className="space-y-3 mt-6" role="status">
        <p className="rounded-lg bg-emerald-50 text-emerald-800 p-3 text-sm font-semibold flex gap-2"><BadgeCheck size={18}/> Payment verified. Your files are ready.</p>
        <a href={href(zip)} className="bg-slate-900 text-white rounded-xl flex justify-between px-4 py-3 font-bold">Download complete ZIP <Download size={18}/></a>
        <a href={href(workbook)} className="bg-indigo-50 text-indigo-800 rounded-xl flex justify-between px-4 py-3 font-bold">Download Excel workbook <FileSpreadsheet size={18}/></a>
        <details className="border border-slate-200 p-3 rounded-lg text-sm"><summary className="font-bold cursor-pointer">Individual files</summary><div className="mt-3 space-y-2">
         {receipt!.files.filter(name=>name!==zip&&name!==workbook).map(name=><a key={name} className="block text-indigo-700 underline" href={href(name)}>{name}</a>)}
        </div></details>
        <p className="text-xs text-slate-500">Save your files and retain the Stripe receipt for support. Start with the included operating manual and work through one real decision.</p><a href={freePath} rel="noreferrer" className="text-sm underline">Use the matching free calculators and launch checklist</a>{complementary&&<aside className="commercial-next-step"><p className="editorial-label">OPTIONAL NEXT STEP</p><h3 className="font-semibold">{complementary.name}</h3><p className="text-sm">{complementary.tagline} Only consider this separate pack if your next task needs it.</p><a rel="noreferrer" href={'/products/'+complementary.slug+'?utm_source=post_purchase&utm_medium=internal&utm_campaign=related_workbook'} className="text-sm underline">Preview · USD {(complementary.priceCents/100).toFixed(2)} <ArrowRight size={15} className="inline"/></a></aside>}
       </div>
      ):(
       <div className="mt-6 space-y-3" id="purchase-workbook">
        <button disabled={busy||checking||!status?.checkoutReady} onClick={buy} className="commercial-buy-button disabled:opacity-50 disabled:cursor-not-allowed w-full px-5 py-4 font-bold flex justify-center gap-2 items-center"><ShoppingBag size={17}/>{busy?'Connecting…':checking?'Verifying payment…':status?.checkoutReady?'Buy workbook · '+displayPrice(product.priceCents):'Checkout currently offline'} <ArrowRight size={17}/></button>
        {!status?.checkoutReady&&<p className="flex gap-2 text-xs text-amber-800 bg-amber-50 p-3 rounded-lg"><AlertTriangle size={17} className="shrink-0"/> Secure checkout is not active. Digital products can be reviewed, but payment requires verified Stripe and database setup.</p>}
        {checkout==='cancelled'&&<p className="text-xs text-slate-500">Payment was cancelled.</p>}
        {error&&<p role="alert" className="text-rose-700 text-sm">{error}</p>}
        {status?.checkoutReady&&status.recoveryEnabled&&<label className="flex items-start gap-2 text-xs text-slate-600"><input type="checkbox" checked={recoveryRequested} onChange={e=>setRecoveryRequested(e.target.checked)}/> If I leave checkout, I may receive one reminder if I also opt in at checkout and have an active email subscription.</label>}<div className="flex gap-2 text-xs text-slate-500"><ShieldCheck size={17}/> Secure Stripe-hosted checkout when enabled. Downloads are gated to the purchased product.</div>
        <button onClick={()=>onNavigate(product.id==='kdp-publishing-planner'?'/kdp-royalty-calculator':product.id==='digital-product-launch-planner'?'/digital-product-pricing-calculator':'/pod-profit-calculator')} className="block text-sm font-bold text-indigo-700 underline">Use the relevant free calculator without signing up</button>
        <button onClick={()=>onNavigate(freePath)} className="block text-sm font-bold text-indigo-700 underline">Explore the matching free launch kit</button>
       </div>
      )}
     </div>
    </div>
   </div>
  </section>
  <section className="max-w-6xl mx-auto px-5 py-14">
   <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,.7fr)] gap-8">
    <div className="bg-white border border-slate-200 rounded-3xl p-7">
     <p className="uppercase tracking-widest text-indigo-700 font-bold text-xs">How to use the pack</p>
     <h2 className="text-3xl font-black mt-3">Start with your own evidence.</h2>
     <ol className="list-decimal pl-5 space-y-3 mt-5 text-sm text-slate-700">
      <li>Open the full workbook and select the relevant worksheet for your immediate task.</li>
      <li>Replace every DEMO value with current supplier, marketplace or campaign data, and record official evidence URLs.</li>
      <li>Follow the included operating manual, reviewing formula outputs, quality checks and applicable policies.</li>
      <li>Decide on a specific next step; review results after real orders or qualified traffic.</li>
     </ol>
     <p className="text-sm text-slate-500 mt-7">Every product is designed for planning and execution, not the promise of a sale or passive income. Choose the pack that matches the task. The free launch kits cover initial planning without requiring a purchase.</p>
    </div>
    <div className="commercial-related border p-7 flex flex-col">
     <p className="text-xs uppercase text-indigo-700 font-bold">Compare before buying</p>
     <h3 className="text-2xl font-black text-slate-900 mt-3">{isPod?'Need the complete POD 24-sheet system?':'Start with the free launch kit'}</h3>
     <p className="text-sm text-slate-600 mt-3 flex-1">{isPod?'The $79 flagship combines pricing, supplier, listing, Pinterest and operations sheets. Choose one solution before buying overlapping packs.':'Try the free workbook and calculator first. Buy the detailed planner only if you need its additional worksheets and evidence register.'}</p>
     <button onClick={()=>onNavigate(isPod?'/toolkit':freePath)} className="mt-5 px-5 py-3 rounded-xl bg-slate-900 text-white font-bold text-sm">{isPod?'Compare the flagship':'Open the free launch kit'} <ArrowRight size={16} className="inline"/></button>
    </div>
   </div>
  </section>
 </div>
 );
};
 + (cents/100).toFixed(cents%100===0?0:2);

// A limited excerpt of the real included worksheets; every number is from the
// illustrative DEMO row in server/miniProductAssets.ts, never a live outcome.
const workbookSamples: Record<string,{sheet:string;headers:string[];row:string[]}>={
 'etsy-pod-pricing-pack':{sheet:'Order contribution',headers:['Product / demo','Item price','Production','Shipping cost'],row:['DEMO desk mat','34.99','12.50','5.25']},
 'pod-pinterest-conversion-pack':{sheet:'Performance tracker',headers:['Pin ID','Impressions','Saves','Outbound clicks'],row:['DEMO-01','1000','25','30']},
 'pod-first-launch-qa-pack':{sheet:'SKU and listing readiness',headers:['SKU','Variation','Current unit cost','Current shipping'],row:['DEMO-MAT-BLK','Black desk mat','12.50','5.25']},
 'kdp-publishing-planner':{sheet:'Royalty scenarios',headers:['Scenario','List price','Royalty rate decimal','Print cost'],row:['DEMO only','14.99','0.6','4.5']},
 'digital-product-launch-planner':{sheet:'Price model',headers:['Scenario','Expected units','Fixed costs','Variable per sale'],row:['DEMO only','50','50','0.5']}
};
function WorkbookSample({id}:{id:string}){
 const sample=workbookSamples[id];if(!sample)return null;
 return <figure className="workbook-sample mt-5 min-w-0 max-w-full rounded-xl border border-slate-200 bg-white overflow-hidden"><figcaption className="p-4 border-b border-slate-200"><strong className="block text-sm text-slate-900">{sample.sheet}</strong><span className="text-xs text-slate-600">Excerpt from the included worksheet · illustrative data only</span></figcaption><div className="workbook-sample-scroll min-w-0 max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label={sample.sheet+' sample table'}><table className="w-full text-left text-xs"><thead className="bg-indigo-50"><tr>{sample.headers.map(h=><th key={h} scope="col" className="p-3 border-b border-slate-200 text-slate-900">{h}</th>)}</tr></thead><tbody><tr>{sample.row.map((cell,i)=><td key={i} className="p-3 border-b border-slate-100 text-slate-700">{cell}</td>)}</tr></tbody></table></div><p className="p-3 text-xs text-slate-600">The full workbook includes additional columns, worksheets and formulas.</p></figure>;
}


const common = [
 {title:'Free Live POD Profit Calculator', price:'FREE', subtitle:'Estimate per-order contribution and export a CSV, with no login or email.', link:'/pod-profit-calculator', tag:'Instant browser calculator'},
 {title:'Free POD Starter Kits', price:'FREE', subtitle:'Editable pricing, launch and Pinterest worksheets; optional email delivery.', link:'/free-pod-resources', tag:'Downloadable templates'},
 ...DIGITAL_PRODUCTS.map(product=>({
   title:product.name,price:displayPrice(product.priceCents),subtitle:product.tagline,link:'/products/'+product.slug,tag:product.sheets+' editable sheets'
 })),
 {title:'Complete POD Launch & Profit Operating Kit',price:'$79',subtitle:'24-sheet integrated operating workbook, four guides and marketing workflow assets.',link:'/toolkit',tag:'Full operating system'}
];

export const DigitalProductsView: React.FC<Navigation> = ({onNavigate}) => {
 const [checkoutReady,setCheckoutReady] = useState<boolean|null>(null);
 useEffect(()=>{let active=true;fetch('/api/revenue/status',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{if(active)setCheckoutReady(data?.checkoutReady===true)}).catch(()=>{if(active)setCheckoutReady(false)});return()=>{active=false};},[]);
 return (
 <div className="min-h-screen bg-slate-50 pb-20">
  <SeoHead title="Business, POD & Publishing Workbooks and Pricing Tools | Bennie Tay" description="Compare editable business, POD, digital-product and KDP workbooks from $19, with free tools and clear one-time prices." canonicalPath="/products"/>
  <section className="rd-product-index-intro rd-light-intro px-5 py-12 sm:py-16">
   <div className="max-w-6xl mx-auto">
    <p className="text-sky-300 text-xs uppercase tracking-[.2em] font-bold">THE RESOURCE DESK / EDITABLE WORKBOOKS</p>
    <h1 className="text-4xl sm:text-6xl font-black leading-tight mt-4 max-w-4xl">Workbooks for the business you are building.</h1>
    <p className="text-slate-300 mt-5 text-lg max-w-3xl">Choose the specific task you're working on: calculate contribution, create measurable Pinterest content, quality-check your first launch, or run everything from the complete workbook.</p>
    <div className="mt-7 flex gap-3 flex-wrap">
     <a href="#digital-products" className="editorial-button">Compare the packs ↓</a>
     <button onClick={()=>onNavigate('/free-pod-resources')} className="rd-outline-button">Try free templates first</button>
    </div>
   </div>
  </section>
  {checkoutReady!==true&&<div className="max-w-6xl mx-auto px-5 pt-7"><div className="bg-amber-50 border border-amber-200 text-amber-950 rounded-xl p-5"><p className="font-bold">{checkoutReady===null?"Checking payment availability…":"Secure checkout is currently offline."}</p><p className="text-sm mt-1">Browse the product details now. Until payment setup is confirmed, the free browser calculator still works without a database or email.</p><a href="/pod-profit-calculator" className="inline-block text-sm font-bold underline mt-2">Open free calculator →</a></div></div>}
  <section id="digital-products" className="max-w-6xl mx-auto px-5 py-12">
   <div className="flex flex-wrap justify-between items-end gap-4"><div><p className="text-xs uppercase tracking-widest text-indigo-700 font-bold">Product catalog</p><h2 className="text-3xl font-black mt-2 text-slate-900">Free tools and six paid products, without overlapping subscriptions.</h2></div><p className="text-slate-600 text-sm max-w-sm">All paid products are one-time USD purchases. Smaller workbooks are task-specific; the flagship is the broader operating system.</p></div>
   <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
    {common.map((item)=><article key={item.title} className={'flex flex-col rounded-3xl bg-white border p-6 shadow-sm '+(item.link==='/toolkit'?'border-indigo-400 ring-1 ring-indigo-100':'border-slate-200')}>
      <div className="workbook-preview" aria-hidden="true"><div className="workbook-preview-sheet"><div className="workbook-preview-head"><FileSpreadsheet size={18}/><span>WORKBOOK</span></div><div className="workbook-preview-grid">{Array.from({length:20},(_,i)=><span key={i}/>)}</div><div className="workbook-preview-bars"><i/><i/><i/><i/></div></div></div><div className="flex justify-between gap-3 items-start"><span className="text-xs font-bold uppercase text-indigo-700">{item.tag}</span><FileSpreadsheet size={20} className="text-indigo-500"/></div>
      <h3 className="text-xl font-black text-slate-900 mt-5">{item.title}</h3>
      <p className="text-sm text-slate-600 mt-3 flex-1">{item.subtitle}</p>
      <div className="border-t border-slate-100 mt-6 pt-4 flex items-center justify-between gap-3"><span className="text-3xl font-black text-slate-900">{item.price}</span><a href={item.link} className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 bg-slate-900 text-white text-sm font-bold hover:bg-indigo-700">See what’s inside <ArrowRight size={15}/></a></div>
    </article>)}
   </div>
   <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
    <strong>Choose carefully:</strong> the free kits are fully usable on their own. The $19–$49 packs are narrower task systems with independently editable sheets; the $79 pack covers a wider operating workflow. There is no guaranteed income, no recurring subscription and no requirement to buy multiple packs.
   </div>
  </section>
  <section className="max-w-6xl mx-auto px-5 pb-8">
   <h2 className="text-2xl font-black text-slate-900">Which pack fits my task?</h2>
   <div className="overflow-x-auto bg-white border border-slate-200 rounded-2xl mt-5">
    <table className="w-full text-left text-sm text-slate-700">
     <thead><tr className="bg-slate-100 text-slate-900"><th className="p-4">Your immediate problem</th><th className="p-4">Recommended first step</th><th className="p-4">Why</th></tr></thead>
     <tbody>
      <tr className="border-t"><td className="p-4">What does one order really earn?</td><td className="p-4">Free profit starter → $29 pricing pack</td><td className="p-4">Model fees, discounts and ad break-even.</td></tr>
      <tr className="border-t"><td className="p-4">My Pins get impressions but few orders.</td><td className="p-4">$39 Pinterest system</td><td className="p-4">Link creative decisions with destination and purchase data.</td></tr>
      <tr className="border-t"><td className="p-4">I am about to launch my first product.</td><td className="p-4">$49 launch QA system</td><td className="p-4">Verify suppliers, rights, listing, order and support.</td></tr>
      <tr className="border-t"><td className="p-4">I am publishing a book.</td><td className="p-4">Free KDP calculator → $19 publishing planner</td><td className="p-4">Model print royalties, budget and release checks.</td></tr>
      <tr className="border-t"><td className="p-4">I am launching a digital download.</td><td className="p-4">Free pricing calculator → $19 launch planner</td><td className="p-4">Test pricing, buyer evidence and conversion.</td></tr>
      <tr className="border-t"><td className="p-4">I need to manage the full business.</td><td className="p-4">$79 complete toolkit</td><td className="p-4">Coordinate pricing, research, creative and operations.</td></tr>
     </tbody>
    </table>
   </div>
  </section>
  <section className="max-w-6xl mx-auto px-5">
   <div className="rounded-2xl bg-white border border-slate-200 p-7 flex gap-5 flex-wrap items-center justify-between">
    <div><h2 className="text-xl font-black text-slate-900">Need someone to build or audit your setup?</h2><p className="text-slate-600 text-sm mt-2">Fixed-scope website, funnel and ecommerce implementation is available separately.</p></div>
    <button onClick={()=>onNavigate('/services')} className="px-5 py-3 rounded-lg bg-indigo-700 text-white font-bold text-sm">Explore services <ArrowRight className="inline" size={16}/></button>
   </div>
  </section>
 </div>
 );
};

export const MiniProductDetailView: React.FC<Navigation & {slug:string}> = ({slug,onNavigate}) => {
 const product = getDigitalProductBySlug(slug);
 const [status,setStatus] = useState<CheckoutState|null>(null);
 const [receipt,setReceipt] = useState<Receipt|null>(null);
 const [checking,setChecking] = useState(false);
 const [busy,setBusy] = useState(false);
 const [recoveryRequested,setRecoveryRequested] = useState(false);
 const [error,setError] = useState('');
 const sessionId = new URLSearchParams(window.location.search).get('session_id') || '';
 const checkout = new URLSearchParams(window.location.search).get('checkout') || '';
 useEffect(()=>{
  if(!product) return;
  let active=true;
  setStatus(null);setError('');
  fetch('/api/revenue/status?productId='+encodeURIComponent(product.id),{cache:'no-store'})
   .then(async res=>res.ok?res.json():null).then(data=>{if(active)setStatus(data);})
   .catch(()=>{if(active)setStatus(null);});
  return ()=>{active=false};
 },[product?.id]);
 useEffect(()=>{
  if(!product||!sessionId||checkout!=='success')return;
  let active=true;setChecking(true);
  fetch('/api/revenue/receipt?session_id='+encodeURIComponent(sessionId),{cache:'no-store'})
   .then(async res=>{const data=await res.json().catch(()=>({}));if(!res.ok)throw Error(data.error||'Payment not verified');return data as Receipt;})
   .then(data=>{if(active){if(data.productId!==product.id)throw Error('This receipt belongs to another product.');setReceipt(data);}})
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
     productId:product.id,recoveryRequested,source:qs.get('utm_source')||'site',campaign:qs.get('utm_campaign')||'digital_products',page:window.location.pathname
   })});
   const data=await response.json().catch(()=>({}));
   if(!response.ok||!/^https:\/\/checkout\.stripe\.com\//.test(data.url||''))throw Error(data.error||'Checkout unavailable');
   window.location.assign(data.url);
  } catch(e:any){setError(e?.message||'Secure checkout unavailable');setBusy(false);}
 };
 if(!product)return <div className="max-w-3xl mx-auto py-24 px-6"><h1 className="font-black text-3xl">Product not found</h1><a href="/products" className="text-indigo-700 underline">Browse products</a></div>;
 const ready=receipt?.paid===true && receipt.productId===product.id;
 const isPod=product.id.startsWith('pod-')||product.id.startsWith('etsy-');
 const complementaryId=product.id==='etsy-pod-pricing-pack'||product.id==='pod-first-launch-qa-pack'?'pod-pinterest-conversion-pack':product.id==='pod-pinterest-conversion-pack'?'etsy-pod-pricing-pack':null;
 const complementary=ready&&complementaryId?getDigitalProduct(complementaryId):undefined;
 const freePath=product.id==='kdp-publishing-planner'?'/launch-kits/kdp':product.id==='digital-product-launch-planner'?'/launch-kits/ecommerce':'/launch-kits/print-on-demand';
 const zip=product.id+'.zip',workbook=product.id+'.xlsx';
 const href=(name:string)=>'/api/revenue/download?session_id='+encodeURIComponent(receipt?.sessionId||'')+'&file='+encodeURIComponent(name);
 return (
 <div className="bg-slate-50 min-h-screen pb-20">
  <SeoHead title={product.name+' | Editable Business Workbook | Bennie Tay'} description={product.description} canonicalPath={'/products/'+product.slug}/>
  <section className="commercial-product-hero product-detail-hero px-5 py-12">
   <div className="max-w-6xl mx-auto">
    <button onClick={()=>onNavigate('/products')} className="commercial-back text-sm">← All digital products</button>
    <div className="product-detail-grid grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,.8fr)] gap-10 lg:gap-16 mt-7 items-start">
     <div><p className="editorial-label">One-time digital product · No subscription</p>
      <h1 className="text-4xl lg:text-5xl font-black mt-4 leading-tight">{product.name}</h1>
      <p className="commercial-product-tagline mt-5 text-xl font-semibold">{product.tagline}</p>
      <p className="commercial-product-description mt-5 leading-relaxed">{product.description}</p>
      <ul className="commercial-product-list space-y-3 mt-7">{product.bullets.map(item=><li key={item} className="flex gap-2 text-sm"><CheckCircle2 className="text-emerald-800 shrink-0" size={17}/>{item}</li>)}</ul>
     </div>
     <div className="product-checkout-card commercial-checkout min-w-0 max-w-full bg-white text-slate-900 p-4 sm:p-7">
      <p className="editorial-label">LOOK INSIDE THE WORKBOOK</p><WorkbookSample id={product.id}/><p className="text-xs uppercase tracking-widest font-bold text-slate-600 mt-4">Complete editable ZIP + workbook</p>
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
        <p className="text-xs text-slate-500">Save your files and retain the Stripe receipt for support. Start with the included operating manual and work through one real decision.</p><a href={freePath} rel="noreferrer" className="text-sm underline">Use the matching free calculators and launch checklist</a>{complementary&&<aside className="commercial-next-step"><p className="editorial-label">OPTIONAL NEXT STEP</p><h3 className="font-semibold">{complementary.name}</h3><p className="text-sm">{complementary.tagline} Only consider this separate pack if your next task needs it.</p><a rel="noreferrer" href={'/products/'+complementary.slug+'?utm_source=post_purchase&utm_medium=internal&utm_campaign=related_workbook'} className="text-sm underline">Preview · USD {(complementary.priceCents/100).toFixed(2)} <ArrowRight size={15} className="inline"/></a></aside>}
       </div>
      ):(
       <div className="mt-6 space-y-3">
        <button disabled={busy||checking||!status?.checkoutReady} onClick={buy} className="commercial-buy-button disabled:opacity-50 disabled:cursor-not-allowed w-full px-5 py-4 font-bold flex justify-center gap-2 items-center"><ShoppingBag size={17}/>{busy?'Connecting…':checking?'Verifying payment…':status?.checkoutReady?'Buy workbook · '+displayPrice(product.priceCents):'Checkout currently offline'} <ArrowRight size={17}/></button>
        {!status?.checkoutReady&&<p className="flex gap-2 text-xs text-amber-800 bg-amber-50 p-3 rounded-lg"><AlertTriangle size={17} className="shrink-0"/> Secure checkout is not active. Digital products can be reviewed, but payment requires verified Stripe and database setup.</p>}
        {checkout==='cancelled'&&<p className="text-xs text-slate-500">Payment was cancelled.</p>}
        {error&&<p role="alert" className="text-rose-700 text-sm">{error}</p>}
        {status?.checkoutReady&&status.recoveryEnabled&&<label className="flex items-start gap-2 text-xs text-slate-600"><input type="checkbox" checked={recoveryRequested} onChange={e=>setRecoveryRequested(e.target.checked)}/> If I leave checkout, I may receive one reminder if I also opt in at checkout and have an active email subscription.</label>}<div className="flex gap-2 text-xs text-slate-500"><ShieldCheck size={17}/> Secure Stripe-hosted checkout when enabled. Downloads are gated to the purchased product.</div>
        <button onClick={()=>onNavigate(product.id==='kdp-publishing-planner'?'/kdp-royalty-calculator':product.id==='digital-product-launch-planner'?'/digital-product-pricing-calculator':'/pod-profit-calculator')} className="block text-sm font-bold text-indigo-700 underline">Use the relevant free calculator without signing up</button>
        <button onClick={()=>onNavigate(freePath)} className="block text-sm font-bold text-indigo-700 underline">Explore the matching free launch kit</button>
       </div>
      )}
     </div>
    </div>
   </div>
  </section>
  <section className="max-w-6xl mx-auto px-5 py-14">
   <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,.7fr)] gap-8">
    <div className="bg-white border border-slate-200 rounded-3xl p-7">
     <p className="uppercase tracking-widest text-indigo-700 font-bold text-xs">How to use the pack</p>
     <h2 className="text-3xl font-black mt-3">Start with your own evidence.</h2>
     <ol className="list-decimal pl-5 space-y-3 mt-5 text-sm text-slate-700">
      <li>Open the full workbook and select the relevant worksheet for your immediate task.</li>
      <li>Replace every DEMO value with current supplier, marketplace or campaign data, and record official evidence URLs.</li>
      <li>Follow the included operating manual, reviewing formula outputs, quality checks and applicable policies.</li>
      <li>Decide on a specific next step; review results after real orders or qualified traffic.</li>
     </ol>
     <p className="text-sm text-slate-500 mt-7">Every product is designed for planning and execution, not the promise of a sale or passive income. Choose the pack that matches the task. The free launch kits cover initial planning without requiring a purchase.</p>
    </div>
    <div className="commercial-related border p-7 flex flex-col">
     <p className="text-xs uppercase text-indigo-700 font-bold">Compare before buying</p>
     <h3 className="text-2xl font-black text-slate-900 mt-3">{isPod?'Need the complete POD 24-sheet system?':'Start with the free launch kit'}</h3>
     <p className="text-sm text-slate-600 mt-3 flex-1">{isPod?'The $79 flagship combines pricing, supplier, listing, Pinterest and operations sheets. Choose one solution before buying overlapping packs.':'Try the free workbook and calculator first. Buy the detailed planner only if you need its additional worksheets and evidence register.'}</p>
     <button onClick={()=>onNavigate(isPod?'/toolkit':freePath)} className="mt-5 px-5 py-3 rounded-xl bg-slate-900 text-white font-bold text-sm">{isPod?'Compare the flagship':'Open the free launch kit'} <ArrowRight size={16} className="inline"/></button>
    </div>
   </div>
  </section>
 </div>
 );
};
