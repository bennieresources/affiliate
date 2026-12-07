import {RevenuePaths,RevenueLink} from '../components/common/RevenueTurnaround';
import { LaunchPathFinder } from '../components/common/LaunchPathFinder';
import { ReferralResourceLibrary } from '../components/common/ReferralResourcePanel';
import React, {useState} from 'react';
import { ArrowRight, Search, Calculator, ArrowUpRight } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
interface Props { onNavigate: (path:string)=>void }
const topics=[
 {title:'Sell online',detail:'Etsy, Shopify and print on demand',href:'/ecommerce'},
 {title:'Publish & create',detail:'Book economics and digital products',href:'/products'},
 {title:'Build a website',detail:'Hosting, renewals and setup costs',href:'/website-tools'},
 {title:'Run your business',detail:'CRM, funnels and email',href:'/decisions'},
];
const stories=[
 {kicker:'SELLING ONLINE',title:'Etsy views but no sales? Find the actual bottleneck',href:'/decisions/etsy-listing-conversion-audit',detail:'A practical diagnosis before you change your prices or buy ads.'},
 {kicker:'PRINT ON DEMAND',title:'Printify or Printful? Compare one real order',href:'/decisions/pod-provider-order-cost',detail:'The cheapest blank is not necessarily the cheapest delivered product.'},
 {kicker:'PUBLISHING',title:'How much can a book afford to spend on advertising?',href:'/decisions/kdp-advertising-budget',detail:'Work backwards from the royalty on a paperback, not its cover price.'},
 {kicker:'WEBSITES',title:'What will your hosting cost in year two?',href:'/decisions/hosting-renewal-budget',detail:'Look beyond the introductory price and budget the full term.'},
 {kicker:'BUSINESS SOFTWARE',title:'Shared inbox or CRM? Compare the real cost of follow-up',href:'/decisions/crm-follow-up-economics',detail:'Use staff time, recurring costs and real work to decide when to upgrade.'},
];
const tools=[
 {title:'POD profit calculator',href:'/pod-profit-calculator',detail:'Calculate what stays in your pocket after fulfilment and fees.'},
 {title:'KDP royalty calculator',href:'/kdp-royalty-calculator',detail:'Model per-copy contribution using your own printing costs.'},
 {title:'Software stack calculator',href:'/stack-calculator',detail:'Add your subscriptions and see the annual commitment.'},
 {title:'Etsy vs Shopify cost calculator',href:'/etsy-vs-shopify-cost-calculator',detail:'Compare the cost of selling through a marketplace or a store.'},
];
export const HomeView:React.FC<Props>=()=>{
 const [query,setQuery]=useState('');
 const [budget,setBudget]=useState(100);
 return <div className="editorial-home">
  <SeoHead title="POD & Etsy Guides, Tools and Workbooks | Bennie Tay Resources" description="Use free POD profit calculators, Etsy pricing and listing guides, supplier comparisons, and launch kits. Explore the $79 operating kit or request practical setup and SEO help." canonicalPath="/"/>
  <div className="editorial-edition"><span>THE RESOURCE DESK</span><span>Independent guides for small businesses & creators</span></div>
  <section className="editorial-cover">
    <div className="editorial-cover-copy"><p className="editorial-label">Start here</p><h1>Make better Etsy and print-on-demand decisions.</h1><p className="editorial-lede">Check product costs, suppliers, listings and traffic with free calculators, evidence-led guides and editable workbooks. Choose the next step that fits your store.</p>
      <div className="editorial-cover-actions"><a className="editorial-button" href="/free-pod-resources">Choose a free POD starter kit <ArrowRight size={18}/></a><a className="editorial-inline" href="/pod-profit-calculator">Use the POD profit calculator <ArrowRight size={16}/></a><RevenueLink className="editorial-inline" href="/services?service=focused-audit#apply" funnel="service" step="entry_offer">Request a $99 focused audit <ArrowRight size={16}/></RevenueLink></div>
      <p className="editorial-credit">Edited by Bennie Tay · <a href="/about">About this publication</a></p>
    </div>
    <figure className="editorial-cover-media"><img src="/images/editorial/field-guide-hero.jpg" alt="Illustrative workspace with a laptop and planning materials" width="760" height="460" fetchPriority="high"/><figcaption>Planning the work before buying the tools.</figcaption></figure>
  </section>
  <RevenuePaths/>
  <nav className="editorial-topic-nav" aria-label="Explore by topic">{topics.map(t=><a href={t.href} key={t.href}><strong>{t.title}</strong><span>{t.detail}</span><ArrowUpRight size={17} aria-hidden="true"/></a>)}</nav>
  <section className="editorial-next-steps" aria-labelledby="seller-next-step-heading"><p className="editorial-label">FOR POD & ETSY SELLERS</p><h2 id="seller-next-step-heading">Choose the next step for your store.</h2><p>Start free, compare tools, or get hands-on help. The paid kit and services are optional.</p><div><a href="/compare?pair=pod-platforms"><span><strong>Compare Printify and Printful</strong><br/>Check provider costs and trade-offs before choosing.</span></a><a href="/toolkit"><span><strong>Get the $79 POD Operating Kit</strong><br/>See the workbook contents, real sample and one-time price.</span></a><a href="/services?service=seo-audit"><span><strong>Request an SEO & Funnel Audit</strong><br/>Review the current scope and starting price, then ask for a fit review.</span></a></div></section>
  <LaunchPathFinder/>
  <section className="editorial-newsroom" aria-label="Featured articles">
    <div className="editorial-section-title"><h2>From the resource desk</h2><a href="/decisions" className="editorial-inline">All buying guides <ArrowRight size={16}/></a></div>
    <div className="editorial-news-grid"><article className="editorial-lead-story"><a href="/ecommerce/etsy-pricing-strategy"><img src="/images/editorial/field-guide-worktable.jpg" alt="Illustrative worktable for planning product prices" width="760" height="460" loading="lazy"/></a><p className="editorial-label">THE NUMBERS / ETSY & POD</p><h3><a href="/ecommerce/etsy-pricing-strategy">Your price is not your profit.</a></h3><p>What remains after production, shipping, marketplace fees and advertising? Start with a worked order, then use your own numbers.</p><a className="editorial-inline" href="/ecommerce/etsy-pricing-strategy">Read the pricing guide <ArrowRight size={16}/></a></article>
    <div className="editorial-story-list">{stories.map(s=><article key={s.href}><p className="editorial-label">{s.kicker}</p><h3><a href={s.href}>{s.title}</a></h3><p>{s.detail}</p></article>)}</div></div>
  </section>
  <section className="editorial-workbench"><div><p className="editorial-label">THE WORKBENCH</p><h2>Free tools for the numbers that matter</h2><p>Free tools for the decisions that affect your margin. Bring your own quotes; no signup is needed for the calculators.</p><div className="editorial-tool-list">{tools.map(t=><a href={t.href} key={t.href}><Calculator size={19}/><span><strong>{t.title}</strong><small>{t.detail}</small></span><ArrowRight size={17}/></a>)}</div><a className="editorial-inline" href="/calculators">See all calculators <ArrowRight size={16}/></a></div><aside className="editorial-budget"><p className="editorial-label">A QUICK EXERCISE</p><h3>Subscriptions add up.</h3><p>What would your monthly software budget cost over a year?</p><div className="home-budget-total" aria-live="polite">${(budget*12).toLocaleString('en-US')}<small> / year</small></div><label htmlFor="home-budget">Monthly software budget: ${budget}</label><input id="home-budget" type="range" min={0} max={400} step={10} value={budget} onChange={e=>setBudget(Number(e.target.value))}/><div className="decision-track" aria-hidden="true"><span style={{width:(budget/400*100)+'%'}}/></div><p className="editorial-fine">Illustrative USD budget. No currency conversion.</p><a className="editorial-inline" href="/stack-calculator">Build your full budget <ArrowRight size={16}/></a></aside></section>
  <ReferralResourceLibrary/>
  <section className="editorial-search-strip"><div><h2>Looking for a particular tool?</h2><p>Find the reviews, pricing notes and alternatives in the software directory.</p></div><form action="/tools" method="get" role="search"><Search size={20}/><input name="q" aria-label="Search software directory" placeholder="Search software" value={query} onChange={e=>setQuery(e.target.value)}/><button className="editorial-button" type="submit">Search</button></form></section>
  <section className="editorial-signoff"><p className="editorial-label">A NOTE FROM THE PUBLICATION</p><h2>What to expect from this site</h2><p>These guides distinguish research, hypothetical examples and documented firsthand experience. Some qualifying links may earn a commission. The important question is whether a resource helps you make a better decision.</p><div><a href="/affiliate-disclosure" className="editorial-inline">How we earn <ArrowRight size={16}/></a><a href="/learn" className="editorial-inline">Read the playbook library <ArrowRight size={16}/></a><a href="/contact" className="editorial-inline">Send feedback <ArrowRight size={16}/></a></div></section>
 </div>;
};
