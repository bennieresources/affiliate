import React, {useState} from 'react';
import { ArrowRight, ArrowUpRight, Search, Globe, ShoppingBag, Palette, Layers, GitCompareArrows, Calculator, ShieldCheck, BookOpen, Users, Sparkles, Mail, Workflow } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { MarketplaceProductCard } from '../components/common/MarketplaceProductCard';
import { getAllPrograms } from '../services/programService';
import { HostingerReferralLink } from '../components/common/HostingerReferralLink';
import { useHostingerLink } from '../config/hostingerReferral';

interface Props { onNavigate: (path:string)=>void }
const categories=[
 {title:'CRM & funnels',detail:'Capture and follow up leads',href:'/categories/crm',icon:Users},
 {title:'Website & hosting',detail:'Build your online presence',href:'/tools?category=website-tools',icon:Globe},
 {title:'Ecommerce',detail:'Sell through your own store',href:'/tools?category=ecommerce',icon:ShoppingBag},
 {title:'Print on demand',detail:'Compare fulfilment options',href:'/tools?category=print-on-demand',icon:Layers},
 {title:'Creator tools',detail:'Research and design products',href:'/tools?category=creator-tools',icon:Palette},
 {title:'AI tools',detail:'Explore AI-assisted workflows',href:'/categories/ai',icon:Sparkles},
 {title:'Email marketing',detail:'Build subscriber workflows',href:'/categories/email',icon:Mail},
 {title:'Automation',detail:'Connect business processes',href:'/categories/automation',icon:Workflow},
 {title:'Business calculators',detail:'Understand the real costs',href:'/calculators',icon:Calculator},
];
const resources=[
 {title:'HighLevel vs Systeme.io',detail:'Compare CRM and funnel workflows, costs and limitations.',href:'/compare?pair=highlevel-systeme',icon:GitCompareArrows,label:'Comparison'},
 {title:'Software stack cost calculator',detail:'Estimate monthly and yearly spend before subscribing.',href:'/stack-calculator',icon:Calculator,label:'Free calculator'},
 {title:'Choose a CRM for your service business',detail:'Use a practical scorecard for lead ownership and follow-up.',href:'/decisions/crm-for-service-business',icon:BookOpen,label:'Buying guide'},
 {title:'Automate website enquiries',detail:'Build a consent-aware workflow for enquiry response.',href:'/decisions/automate-website-enquiries',icon:Users,label:'Workflow'},
 {title:'POD profit calculator',detail:'Model supplier costs, margins and advertising break-even.',href:'/pod-profit-calculator',icon:Calculator,label:'Free calculator'},
 {title:'Explore buying guides',detail:'Research software decisions with practical criteria.',href:'/decisions',icon:BookOpen,label:'Guide library'},
];
export const HomeView:React.FC<Props>=()=>{
 const [query,setQuery]=useState('');
 const [goal,setGoal]=useState('/categories/crm');
 const [budget,setBudget]=useState(100);
 const {ready}=useHostingerLink();
 const programs=getAllPrograms();
 const featured=['hostinger','printify','shopify','leadpages'].flatMap(slug=>programs[slug]?[programs[slug]]:[]);
 return <div className="market-page market-home">
  <SeoHead title="Business Software Comparisons & Cost Tools | Bennie Tay Resources" description="Find software for your business. Explore research-led guides, compare products, and calculate the real cost of your software stack." canonicalPath="/"/>
  <section className="market-hero">
    <div className="market-hero-content"><p className="market-kicker">Independent software decision guides</p><h1>Find the right tools to grow your business.</h1><p className="market-hero-intro">Discover software, compare trade-offs and build a practical business stack without wasting money on subscriptions you don't need.</p>
      <form action="/tools" method="get" className="market-search" role="search"><Search size={21} aria-hidden="true"/><input name="q" aria-label="Search software directory" placeholder="Search tools, categories or workflows" value={query} onChange={e=>setQuery(e.target.value)}/><button className="market-primary" type="submit">Search</button></form>
      <div className="market-hero-links"><a href="/tools" className="market-primary">Explore tools <ArrowRight size={17}/></a><a href="/find-tools" className="market-secondary">Find my software <ArrowRight size={17}/></a></div>
      <p className="market-note">Research-led guides · Transparent referral disclosure · Free calculators</p>
    </div>
    <aside className="market-hero-panel" aria-label="Quick software decisions"><p className="market-kicker">Interactive budget preview</p><h2>Build a better stack.</h2><div className="home-budget-preview"><div className="home-budget-total" aria-live="polite">${(budget*12).toLocaleString('en-US')}<small> / year</small></div><label htmlFor="home-budget">Monthly software budget: ${budget}</label><input id="home-budget" type="range" min={0} max={400} step={10} value={budget} onChange={e=>setBudget(Number(e.target.value))}/><div className="decision-track" aria-hidden="true"><span style={{width:(budget/400*100)+'%'}}/></div><p>Example USD budget. Adjust the slider to explore annual spend.</p></div>{resources.slice(0,3).map(({title,detail,href,icon:Icon})=><a className="market-quick-link" key={href} href={href}><span className="market-icon"><Icon size={22}/></span><span><strong>{title}</strong><small>{detail}</small></span><ArrowUpRight size={17}/></a>)}</aside>
  </section>
  <section className="market-section"><div className="market-section-head"><div><p className="market-kicker">Browse by goal</p><h2>What are you looking for?</h2></div><a className="market-text-link" href="/tools">All tools <ArrowRight size={16}/></a></div><div className="market-category-grid">{categories.map(({title,detail,href,icon:Icon})=><a className="market-category" key={href} href={href}><span className="market-icon"><Icon size={23}/></span><strong>{title}</strong><small>{detail}</small><ArrowUpRight size={16} className="market-category-arrow"/></a>)}</div></section>
  <section className="market-section"><div className="market-section-head"><div><p className="market-kicker">Product discovery</p><h2>Explore featured tools</h2><p>Options to investigate, not a paid ranking. Check current plans and terms before buying.</p></div><a className="market-text-link" href="/tools">View directory <ArrowRight size={16}/></a></div><div className="market-product-grid">{featured.map(program=><MarketplaceProductCard key={program.slug} program={program} placement="home-featured"/>)}</div><p className="market-note">We may earn commissions through qualifying referral links. <a href="/affiliate-disclosure">Read our disclosure</a>.</p></section>
  <section className="market-section"><div className="market-section-head"><div><p className="market-kicker">Decision tools</p><h2>Make your shortlist actionable.</h2></div></div><div className="market-resource-grid"><a href="/compare-tools" className="market-resource"><h3>Compare up to four tools</h3><p>Review use cases and your own monthly quotes.</p></a><a href="/stacks" className="market-resource"><h3>Build a business stack</h3><p>Calculate costs without overlapping subscriptions.</p></a><a href="/deals" className="market-resource"><h3>Offers and deals</h3><p>Check verified promotions and official pricing.</p></a></div></section>
  <section id="tool-finder" className="market-finder"><div><p className="market-kicker">Quick tool finder</p><h2>Start with the job you need done.</h2><p>Choose your goal to find relevant software and decision guides. No signup required.</p></div><form onSubmit={e=>{e.preventDefault();window.location.assign(goal);}}><label htmlFor="market-goal">What do you want to achieve?</label><select id="market-goal" value={goal} onChange={e=>setGoal(e.target.value)}>{categories.map(c=><option key={c.href} value={c.href}>{c.title}</option>)}</select><button type="submit" className="market-primary">Explore matching resources <ArrowRight size={16}/></button></form></section>
  <section className="market-section"><div className="market-section-head"><div><p className="market-kicker">Decision library</p><h2>Compare before you subscribe.</h2></div><a className="market-text-link" href="/decisions">All buying guides <ArrowRight size={16}/></a></div><div className="market-resource-grid">{resources.map(({title,detail,href,icon:Icon,label})=><a className="market-resource" key={href} href={href}><span className="market-icon"><Icon size={21}/></span><p className="market-kicker">{label}</p><h3>{title}</h3><p>{detail}</p><span className="market-text-link">Explore resource <ArrowRight size={16}/></span></a>)}</div></section>
  <section className="market-partner"><div><p className="market-kicker">Hosting guide</p><h2>Planning a website?</h2><p>Compare Hostinger's hosting options, resource limits and renewal costs before paying.</p><p className="market-note">{ready?'Referral link: we may earn a commission.':'Official provider link; referral not configured.'}</p></div><div className="market-hero-links"><a className="market-secondary" href="/hostinger">Read hosting guide</a><HostingerReferralLink placement="home-hostinger-feature" className="market-primary">See Hostinger plans</HostingerReferralLink></div></section>
  <section className="market-trust"><ShieldCheck size={29}/><div><h2>Recommendations with context.</h2><p>We distinguish research from hands-on testing, explain limitations and use disclosed referral links when available. We don't guarantee sales, earnings or product suitability.</p><a className="market-text-link" href="/affiliate-disclosure">How this site earns <ArrowRight size={16}/></a></div><a className="market-secondary" href="/about">About this site</a></section>
 </div>;
};
