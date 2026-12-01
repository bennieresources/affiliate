import { ReferralResourcePanel } from '../components/common/ReferralResourcePanel';
import React, {useEffect, useMemo, useState} from 'react';
import { trackingService } from '../services/trackingService';
import { LeadMagnetCTA } from '../components/common/LeadMagnetCTA';
import { ArrowRight, ArrowUpRight, Calculator, Info, RotateCcw } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { primaryComparisonDetails, primaryComparisonSources } from '../data/primaryComparisonGuide.js';
interface Props { onNavigate:(path:string)=>void; mode?: 'compare'|'calculator' }
type Choice={name:string; slug?:string; url:string; best:string; avoid:string; notes:string; costs:string};
const pairs:{id:string; title:string; audience:string; intro:string; choices:Choice[]}[]=[
{id:'highlevel-systeme',title:'HighLevel vs Systeme.io',audience:'CRM, funnels and automation',intro:'Both can manage important parts of customer acquisition, but they target different levels of operational complexity. Consider the workflow you need to maintain before paying for more features.',choices:[
{name:'HighLevel',slug:'highlevel',url:'https://www.gohighlevel.com/',best:'Agencies and teams managing several lead pipelines, workflows and client accounts.',avoid:'An independent seller who only needs a landing page and simple email sequence.',notes:'Review account limits, phone/email usage charges, onboarding effort and the current plan features.',costs:'Check Starter and Unlimited plan pricing directly with the merchant.'},
{name:'Systeme.io',slug:'systeme-io',url:'https://systeme.io/',best:'Solo operators building a first funnel, email list, course or digital-product workflow.',avoid:'Teams requiring advanced agency-level client account operations.',notes:'Check automation rules, contacts, email limits, membership features and plan-specific restrictions.',costs:'Compare the free and paid tiers using current official prices.'}

]}];
const currencies=['USD','MYR','SGD','GBP','EUR'];
const defaults=[{id:'website',name:'Website or landing page',price:20,active:true},{id:'crm',name:'CRM / lead management',price:97,active:false},{id:'email',name:'Email marketing',price:30,active:true},{id:'automation',name:'Additional automation',price:20,active:false},{id:'store',name:'Ecommerce platform',price:39,active:false},{id:'misc',name:'Other subscriptions',price:15,active:false}];
export const DecisionHubView:React.FC<Props>=({mode='compare'})=>{
 // Do not cloak partner campaign URLs. HighLevel must be owner-attested and confirmed.
 const systemeReferralUrl='https://systeme.io/?sa=sa0023338785d3aed46dc97caea2f27ba53731b15e';
 const [primaryLinks,setPrimaryLinks]=useState({
   highlevel:{url:'https://www.gohighlevel.com/',ready:false},
   systeme:{url:systemeReferralUrl,ready:true}
 });
 useEffect(()=>{
   let active=true;
   fetch('/api/public/primary-partners',{headers:{Accept:'application/json'},cache:'no-store'})
    .then(async r=>{if(!r.ok)throw new Error('Partner availability unavailable');return r.json();})
    .then(data=>{if(!active)return;
      const hl=data?.highlevel;
      const highlevel=hl?.ready===true && typeof hl.url==='string' && (hl.url==='https://affiliate.gohighlevel.com?sref=ykdkpr0' || /^https:\/\/(?:(?:www|go)\.)?(?:gohighlevel\.com|highlevel\.com)\//i.test(hl.url))
        ? {url:hl.url,ready:true} : {url:'https://www.gohighlevel.com/',ready:false};
      setPrimaryLinks({highlevel,systeme:{url:systemeReferralUrl,ready:true}});
    }).catch(()=>{});
   return ()=>{active=false};
 },[]);
 const destination=(choice:Choice)=>choice.slug==='systeme-io'?systemeReferralUrl:choice.slug==='highlevel'?primaryLinks.highlevel.url:choice.url;
 const usesReferral=(choice:Choice)=>choice.slug==='systeme-io'||(choice.slug==='highlevel'&&primaryLinks.highlevel.ready);
 const trackReferral=(choice:Choice)=>{
   if(!usesReferral(choice))return;
   const referrer = document.referrer ? new URL(document.referrer) : null;
   const sourceGuide = referrer?.origin === window.location.origin && referrer.pathname.startsWith('/decisions/')
     ? referrer.pathname
     : '';
   trackingService.trackAffiliateClick({
     toolSlug: choice.slug || '',
     toolName: choice.name,
     ctaPosition: sourceGuide === '/decisions/agency-crm-migration-checklist'
       ? 'software-comparison-from-crm-migration-checklist'
       : 'software-comparison',
     targetUrl: destination(choice),
     isAffiliate: true,
     pagePath: '/compare',
     metadata: {
       comparisonId: selected.id,
       comparisonTitle: selected.title,
       comparisonOption: choice.slug || choice.name,
       sourceGuide,
     },
   });
 };
 const downloadPlanner=()=>{
   const escape=(value:string|number)=>'"'+String(value).replace(/"/g,'""')+'"';
   const rows=[['Category','Monthly cost ('+currency+')','Included','Notes'],...items.map(item=>[item.name,String(item.price),item.active?'Yes':'No','Replace example with your provider quote']),['Other monthly costs',String(additional),'Yes','Usage charges, seats or add-ons'],['TOTAL MONTHLY',String(monthly),'','Illustrative estimate'],['TOTAL ANNUAL',String(monthly*12),'','No annual discounts assumed']];
   const csv=rows.map(row=>row.map(escape).join(',')).join('\r\n');
   const blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'});
   const url=URL.createObjectURL(blob);
   const link=document.createElement('a');link.href=url;link.download='business-software-stack-budget.csv';document.body.appendChild(link);link.click();link.remove();
   window.setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 const [currency,setCurrency]=useState('USD');
 const [items,setItems]=useState(defaults);
 const [additional,setAdditional]=useState(0);
 const selected=pairs[0];
 const monthly=useMemo(()=>items.reduce((sum,item)=>sum+(item.active?item.price:0),0)+additional,[items,additional]);
 const changePrice=(id:string,value:number)=>setItems(prev=>prev.map(x=>x.id===id?{...x,price:Math.max(0,value||0)}:x));
 const toggle=(id:string)=>setItems(prev=>prev.map(x=>x.id===id?{...x,active:!x.active}:x));
 if(mode==='calculator')return <main className="affiliate-workspace">
 <SeoHead title="Free Business Software Stack Cost Calculator | Bennie Tay Resources" description="Calculate your monthly and annual software subscription budget with an editable, no-signup planning tool." canonicalPath="/stack-calculator"/>
 <div className="affiliate-intro"><p className="field-eyebrow">Free planning tool</p><h1>What does your software stack really cost?</h1><p>Add your own monthly prices and switch on only the tools you plan to use. This is a budget planner, not a live supplier quote. No data is submitted or saved.</p></div>
 <div className="affiliate-calculator-grid"><section className="affiliate-panel"><div className="affiliate-panel-heading"><h2>Your tools</h2><button onClick={()=>{setItems(defaults);setAdditional(0);setCurrency('USD')}} className="affiliate-small-button"><RotateCcw size={14}/> Reset</button></div><label className="affiliate-label" htmlFor="currency">Currency (no exchange-rate conversion)</label><select id="currency" value={currency} onChange={e=>setCurrency(e.target.value)} className="affiliate-input">{currencies.map(x=><option key={x}>{x}</option>)}</select>
 {items.map(item=><div className="affiliate-cost-row" key={item.id}><label><input type="checkbox" checked={item.active} onChange={()=>toggle(item.id)}/><span>{item.name}</span></label><div><input aria-label={item.name+' monthly price'} type="number" min="0" step=".01" value={item.price} onChange={e=>changePrice(item.id,Number(e.target.value))}/><small>/ mo</small></div></div>)}
 <label className="affiliate-label" htmlFor="extra">Additional monthly costs in {currency}</label><input id="extra" type="number" min="0" step=".01" className="affiliate-input" value={additional} onChange={e=>setAdditional(Math.max(0,Number(e.target.value)||0))}/><p className="affiliate-fineprint">Use identical currency units throughout. Taxes, per-seat costs, usage charges and annual-plan discounts are not automatically included.</p></section>
 <aside className="affiliate-panel affiliate-results"><p className="field-eyebrow">Your estimated commitment</p><h2>{currency} {monthly.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}<small> / month</small></h2><div className="affiliate-summary-line"><span>12-month cost if unchanged</span><strong>{currency} {(monthly*12).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}</strong></div><div className="affiliate-summary-line"><span>Active subscriptions</span><strong>{items.filter(x=>x.active).length}</strong></div><div className="affiliate-summary-line"><span>25% cost-reduction target</span><strong>{currency} {(monthly*.75).toFixed(2)} / mo</strong></div><p>Revisit every subscription after 30–60 days. Consolidation may be useful if tools genuinely overlap; not every all-in-one product is a better fit.</p><button type="button" className="affiliate-small-button" onClick={downloadPlanner}>Download this budget (CSV) <ArrowRight size={15}/></button><a href="/compare" className="field-button">Compare relevant software <ArrowRight size={16}/></a></aside></div>
 <section className="affiliate-learning"><h2>How to use the number</h2><div className="affiliate-feature-grid"><article><h3>Start with necessary functions</h3><p>Prioritise the website, lead response, payment and communication workflows that directly support customers.</p></article><article><h3>Check usage-based costs</h3><p>Email sends, seats, SMS and storage may add charges on top of advertised subscriptions.</p></article><article><h3>Compare before consolidating</h3><p>Write down the features you actually use before switching into an all-in-one platform.</p></article></div></section><section className="affiliate-download-capture"><LeadMagnetCTA resourceId="software-stack-planner" resourceTitle="Software Stack Planning Sheet (Free)" resourceSubtitle="An editable CSV template for reviewing recurring tools, monthly costs and the operational reason for each subscription. You may also export your current calculator inputs above without entering an email." sourceArticle="stack-calculator"/></section></main>;
 return <main className="affiliate-workspace">
 <SeoHead title="HighLevel vs Systeme.io — CRM & Funnels" description="Practical HighLevel versus Systeme.io comparison for business lead capture, CRM, automation and funnels. Compare costs and implementation." canonicalPath="/compare"/>
 <div className="affiliate-intro"><p className="field-eyebrow">Software decision desk</p><h1>Choose for the job, not the sales pitch.</h1><p>Transparent research-led comparisons for small-business owners, independent creators and agencies. We explain who each option may suit and when to look elsewhere.</p></div>
 <p className="affiliate-fineprint">Two primary software programmes: HighLevel for more advanced CRM and agency workflows; Systeme.io for accessible funnels and email operations.</p>
 <div className="affiliate-comparison-heading"><p className="field-eyebrow">{selected.audience}</p><h2>{selected.title}</h2><p>{selected.intro}</p></div>
 <div className="market-table-wrap" role="region" aria-label="Side-by-side comparison" tabIndex={0}><table className="market-comparison"><caption>At a glance — research-led suitability, not product testing</caption><thead><tr><th scope="col">Decision criteria</th>{selected.choices.map(c=><th scope="col" key={c.name}>{c.name}</th>)}</tr></thead><tbody>{(['best','avoid','costs','notes'] as const).map((key,i)=><tr key={key}><th scope="row">{['Likely best for','Consider alternatives if','Pricing approach','Check before buying'][i]}</th>{selected.choices.map(c=><td key={c.name}>{c[key]}</td>)}</tr>)}</tbody></table></div>
 <div className="affiliate-feature-grid affiliate-comparison-grid">{selected.choices.map(c=><article key={c.name} className="affiliate-feature-card"><p className="affiliate-kicker">Evaluate</p><h3>{c.name}</h3><div className="affiliate-review-item"><strong>Likely best for</strong><p>{c.best}</p></div><div className="affiliate-review-item"><strong>Probably not for</strong><p>{c.avoid}</p></div><div className="affiliate-review-item"><strong>Check before subscribing</strong><p>{c.notes}</p></div><div className="affiliate-review-item"><strong>Pricing approach</strong><p>{c.costs}</p></div><a className="affiliate-card-link" href={destination(c)} onClick={() => trackReferral(c)} onAuxClick={event => { if (event.button === 1) trackReferral( c ); }} rel={usesReferral(c)?'sponsored nofollow noopener noreferrer':c.url.startsWith('http')?'noopener noreferrer':undefined} target={usesReferral(c)||c.url.startsWith('http')?'_blank':undefined}>{usesReferral(c)?'Visit via disclosed referral':c.url.startsWith('http')?'Visit official provider':'Read our provider guide'} <ArrowUpRight size={15}/></a></article>)}</div>
 <section className="primary-comparison-research" aria-label="Choosing the right software">
   <div className="field-section-heading"><div><p className="field-eyebrow">Decision research</p><h2>What matters beyond the feature table?</h2></div><p>Apply the same business requirements to both options. These are research-led criteria, not product tests.</p></div>
   <div className="primary-comparison-research-grid">{primaryComparisonDetails.map((item,index)=><article key={item.heading}><span className="field-path-number">{String(index+1).padStart(2,'0')}</span><h3>{item.heading}</h3><p>{item.body}</p></article>)}</div>
   <div className="primary-comparison-sources"><strong>Official references</strong> {primaryComparisonSources.map(source=><a href={source.url} target="_blank" rel="noopener noreferrer" key={source.url}>{source.title} <ArrowUpRight size={14}/></a>)}</div>
 </section>
 <p className="affiliate-fineprint"><Info size={15}/> Research-led comparison; not a claim that these products were personally tested. Features, pricing and eligibility can change. The Systeme.io button uses the publisher-provided affiliate link and may generate a commission. HighLevel uses the owner's confirmed referral URL unless an administrator explicitly pauses or overrides it. Affiliate commissions still require merchant attribution. No hands-on testing or commission income is claimed.</p>
 <div className="referral-comparison-kits">{selected.choices.map(choice=>choice.slug?<ReferralResourcePanel key={choice.slug} slug={choice.slug} referralReady={usesReferral(choice)} capture action={<a className="editorial-button" href={destination(choice)} onClick={()=>trackReferral(choice)} onAuxClick={event=>{if(event.button===1)trackReferral(choice);}} rel={usesReferral(choice)?'sponsored nofollow noopener noreferrer':choice.url.startsWith('http')?'noopener noreferrer':undefined} target={usesReferral(choice)||choice.url.startsWith('http')?'_blank':undefined}>{usesReferral(choice)?'Continue via our referral link':choice.url.startsWith('http')?'Check official plans':'Read provider guide'} <ArrowUpRight size={15}/></a>}/>:null)}</div>
 <section className="affiliate-download-capture"><LeadMagnetCTA resourceId="crm-decision-scorecard" resourceTitle="Free CRM Decision Scorecard" resourceSubtitle="An editable scorecard for comparing HighLevel, Systeme.io and your existing stack on lead ownership, usability, follow-up and total annual cost. Marketing email is optional." sourceArticle="highlevel-vs-systeme-io"/></section>
 <div className="affiliate-next"><div><p className="field-eyebrow">The next step</p><h2>Make sure the numbers work.</h2><p>Model monthly and annual software costs before adding another subscription.</p></div><a className="field-button" href="/stack-calculator">Open the software cost calculator <Calculator size={16}/></a></div>
 </main>;
};
