import React, { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Info } from 'lucide-react';

export const recommendedTools = [
 {slug:'everbee',name:'EverBee',job:'Etsy product research and demand exploration',website:'https://www.everbee.io/',review:'Compare research estimates with real live listings.'},
 {slug:'erank',name:'eRank',job:'Etsy keywords, SEO and listing research',website:'https://erank.com/',review:'Verify keywords by buyer intent rather than search volume alone.'},
 {slug:'kittl',name:'Kittl',job:'Creative typography and POD design workflows',website:'https://www.kittl.com/',review:'Review plans and commercial usage rights before designing products.'},
 {slug:'creative-fabrica',name:'Creative Fabrica',job:'Design fonts, illustrations and licensed craft assets',website:'https://www.creativefabrica.com/',review:'Check each asset license for POD resale, digital redistribution and modifications.'},
 {slug:'gelato',name:'Gelato',job:'Production and delivery alternatives for global POD',website:'https://www.gelato.com/',review:'Test real samples, regional shipping cost and replacement terms.'},
] as const;

export const PartnerOpportunities: React.FC = () => {
 const [live,setLive]=useState<Record<string,boolean>>({});
 useEffect(()=>{
  let active=true;
  fetch('/api/public/partner-status',{headers:{Accept:'application/json'}})
   .then(async r=>{if(!r.ok)throw Error('Status unavailable');return r.json();})
   .then(data=>{if(!active)return;const next:Record<string,boolean>={};for(const item of Array.isArray(data.programs)?data.programs:[])if(item?.slug&&item.active===true&&item.approvalVerified===true)next[item.slug]=true;setLive(next);})
   .catch(()=>{if(active)setLive({});});
  return ()=>{active=false};
 },[]);
 return <section aria-labelledby="specialist-tools" className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
  <div className="flex flex-wrap items-end justify-between gap-3">
   <div><p className="text-xs text-indigo-700 font-bold uppercase tracking-widest">Relevant additions</p><h2 id="specialist-tools" className="text-3xl font-black text-slate-900 mt-2">Specialist seller tools worth comparing</h2></div>
   <p className="max-w-xl text-sm text-slate-600">These are options, not required purchases. Where a verified affiliate destination is unavailable, links go directly to the official website without referral tracking.</p>
  </div>
  <div className="mt-7 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
   {recommendedTools.map(tool=><article key={tool.slug} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-3">
    <div className="flex justify-between items-center"><h3 className="text-xl font-black text-slate-900">{tool.name}</h3><CheckCircle2 size={18} className="text-indigo-600"/></div>
    <p className="text-sm font-semibold text-slate-700">{tool.job}</p>
    <p className="text-xs text-slate-500 flex-1">{tool.review}</p>
    <a href={live[tool.slug] ? '/go/'+tool.slug+'?pos=specialist-tools' : tool.website} target="_blank" rel={live[tool.slug]?'sponsored nofollow noopener noreferrer':'noopener noreferrer'} className="inline-flex items-center justify-between rounded-xl bg-indigo-50 text-indigo-800 px-4 py-3 font-bold text-sm">
     {live[tool.slug]?'Visit via referral':'Official site · direct link'} <ArrowUpRight size={16}/>
    </a>
   </article>)}
  </div>
  <p className="text-xs text-slate-500 flex gap-2 mt-4"><Info size={15}/> Active affiliate relationships may result in commissions at no extra cost to the buyer. Merchant terms and license rights must be confirmed independently. Direct links do not pay commissions.</p>
 </section>;
};
