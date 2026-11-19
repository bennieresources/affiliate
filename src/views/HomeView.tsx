import React from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, Calculator, GitCompareArrows, MousePointerClick, Search, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { siteConfig } from '../config/siteConfig';
import { HostingerReferralLink } from '../components/common/HostingerReferralLink';
import { useHostingerLink } from '../config/hostingerReferral';

interface Props { onNavigate: (path: string) => void }
const paths = [
  {n:'01', title:'Get more enquiries', description:'Choose a practical system for website leads, follow-up and appointment booking.', to:'/compare?goal=leads', label:'Compare lead-generation tools'},
  {n:'02', title:'Automate repetitive work', description:'Find the CRM and automation capabilities you need without overbuying.', to:'/compare?goal=automation', label:'Explore automation options'},
  {n:'03', title:'Sell products online', description:'Evaluate storefronts, fulfilment and email tools with realistic costs.', to:'/compare?goal=ecommerce', label:'Explore ecommerce stacks'},
];
export const HomeView: React.FC<Props> = ({onNavigate}) => {
 const { ready } = useHostingerLink();
 const go=(path:string)=>{ if(path.includes('?')){window.location.href=path;return;} onNavigate(path); };
 return <div className="field-guide-page affiliate-home">
   <SeoHead title="Business Software Comparisons & Cost Tools | Bennie Tay Resources" canonicalPath="/" />
   <section className="field-hero">
      <div className="field-hero-copy">
       <p className="field-eyebrow"><span className="field-eyebrow-mark"/> Independent software decision guides</p>
       <h1>Better tools.<br/><em>Clearer decisions.</em><br/>Less wasted money.</h1>
       <p className="field-hero-intro">Find software that fits the way you actually run your business. Compare trade-offs, understand monthly costs and choose your next tool with confidence.</p>
       <div className="field-hero-actions">
        <button type="button" className="field-button" onClick={()=>go('/compare')}>Find the right tools <ArrowRight size={16}/></button>
        <button type="button" className="field-text-button" onClick={()=>go('/stack-calculator')}>Calculate your monthly stack <Calculator size={17}/></button>
       </div>
       <p className="field-disclosure">Some recommendations may include affiliate links. We separate disclosed referral links from independent product information. <a href="/affiliate-disclosure" className="underline">Editorial and affiliate disclosure</a>.</p>
      </div>
      <figure className="field-hero-image"><img src="/images/editorial/field-guide-hero.jpg" alt="Worktable with laptop and business planning materials" fetchPriority="high"/><figcaption><span>THE DECISION DESK</span> Practical research, not software hype.</figcaption></figure>
   </section>
   <section className="field-pathways">
     <div className="field-section-heading"><div><p className="field-eyebrow">Start with the problem</p><h2>What are you trying to solve?</h2></div><p>A good software purchase starts with an outcome, not a product shortlist.</p></div>
     <div className="field-path-list">{paths.map(p=><a key={p.n} href={p.to} className="field-path-row"><span className="field-path-number">{p.n}</span><div><h3>{p.title}</h3><p>{p.description}</p></div><span className="field-path-link">{p.label} <ArrowUpRight size={16}/></span></a>)}</div>
   </section>
   <section aria-labelledby="hosting-feature" className="mt-14 mx-auto max-w-[1200px] px-5 sm:px-8">
     <div className="relative overflow-hidden rounded-[2rem] bg-[#291861] px-7 py-9 sm:px-10 sm:py-12 text-white grid lg:grid-cols-[1.3fr_0.7fr] gap-8 items-center">
       <div className="relative z-10">
         <p className="text-xs uppercase tracking-[0.18em] font-bold text-violet-200">Featured hosting partner</p>
         <h2 id="hosting-feature" className="mt-3 text-2xl sm:text-3xl font-black leading-tight">Planning a website? Compare Hostinger before you buy.</h2>
         <p className="mt-4 text-sm sm:text-base text-indigo-100 leading-relaxed max-w-2xl">Explore web hosting, cloud hosting, VPS and AI site building. Learn which option suits your workload and what to verify about renewal prices.</p>
         <div className="mt-6 flex flex-wrap gap-3">
           <a href="/hostinger" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-950 hover:bg-indigo-50">Read hosting guide <ArrowRight size={16}/></a>
           <HostingerReferralLink placement="home-hostinger-feature" className="inline-flex items-center gap-2 rounded-xl border border-white/35 px-5 py-3 text-sm font-bold text-white hover:bg-white/10">See Hostinger plans</HostingerReferralLink>
         </div>
         <p className="mt-5 text-xs text-indigo-200">{ready ? 'Affiliate link: We may earn a commission when you purchase, at no extra cost to you.' : 'Official Hostinger link; referral not configured.'} <a href="/affiliate-disclosure" className="underline">Disclosure</a></p>
       </div>
       <div className="relative z-10 grid grid-cols-2 gap-3">
         {['Web hosting','Cloud hosting','VPS hosting','AI site builder'].map(item=><div key={item} className="rounded-xl border border-white/20 bg-white/10 p-5 text-sm font-bold text-indigo-50">{item}</div>)}
       </div>
     </div>
   </section>
   <section className="field-tools">
     <div className="field-section-heading"><div><p className="field-eyebrow">Make a better buying decision</p><h2>Compare before you subscribe.</h2></div><p>Understand which option fits a beginner, a small business or an agency, and why.</p></div>
     <div className="affiliate-feature-grid">
      <a href="/compare?pair=highlevel-systeme" className="affiliate-feature-card"><span className="affiliate-kicker"><GitCompareArrows size={16}/> CRM & automation</span><h3>HighLevel vs Systeme.io</h3><p>Capabilities, price structures, setup complexity and when not to choose either.</p><span className="affiliate-card-link">Read comparison <ArrowRight size={16}/></span></a>
      <a href="/decisions/automate-website-enquiries" className="affiliate-feature-card"><span className="affiliate-kicker"><MousePointerClick size={16}/> Lead response</span><h3>Automate website enquiries</h3><p>A practical, consent-aware process to capture enquiries, assign staff and follow up.</p><span className="affiliate-card-link">Read the workflow <ArrowRight size={16}/></span></a>
      <a href="/stack-calculator" className="affiliate-feature-card"><span className="affiliate-kicker"><Calculator size={16}/> Free interactive tool</span><h3>Software stack cost calculator</h3><p>Build a sensible budget and see the recurring annual impact of your tool choices.</p><span className="affiliate-card-link">Calculate your costs <ArrowRight size={16}/></span></a>
     </div>
   </section>
   <section className="field-tools"><div className="field-section-heading"><div><p className="field-eyebrow">Buyer research</p><h2>Guides for decisions that matter.</h2></div><p>Practical, sourced evaluations for owner-led businesses, agencies and independent creators.</p></div><div className="affiliate-feature-grid"><a className="affiliate-feature-card" href="/decisions/crm-for-service-business"><span className="affiliate-kicker">Service businesses</span><h3>Choose a CRM that staff will use</h3><p>Use a weighted scorecard based on lead ownership, follow-up and cost.</p><span className="affiliate-card-link">Read guide <ArrowRight size={16}/></span></a><a className="affiliate-feature-card" href="/decisions/highlevel-vs-systeme-io"><span className="affiliate-kicker">CRM & funnels</span><h3>HighLevel vs Systeme.io</h3><p>Compare agency workloads with single-business sales operations.</p><span className="affiliate-card-link">Read guide <ArrowRight size={16}/></span></a><a className="affiliate-feature-card" href="/decisions/automate-website-enquiries"><span className="affiliate-kicker">Lead operations</span><h3>Stop losing website enquiries</h3><p>Build a consent-safe response and ownership workflow.</p><span className="affiliate-card-link">Read guide <ArrowRight size={16}/></span></a></div><a className="field-text-button" style={{marginTop:22}} href="/decisions">Browse all buying guides <ArrowRight size={16}/></a></section><section className="affiliate-insight-band"><div><p className="field-eyebrow">The selection method</p><h2>Useful recommendations need context.</h2></div><div className="affiliate-proof-items"><p><Search size={20}/> Start with the job you need done and the buyer's constraints.</p><p><CheckCircle2 size={20}/> Compare relevant strengths, limitations and real pricing models.</p><p><ShieldCheck size={20}/> Check provider terms and distinguish research from hands-on testing.</p></div></section>
   <section className="field-tools"><div className="field-section-heading"><div><p className="field-eyebrow">More practical resources</p><h2>Keep the useful guides.</h2></div><p>Existing ecommerce and print-on-demand tools remain available, without dominating the homepage.</p></div><div className="affiliate-feature-grid"><a className="affiliate-feature-card" href="/tools"><h3>Software directory</h3><p>Explore current tools and provider information.</p><span className="affiliate-card-link">Browse directory <ArrowRight size={15}/></span></a><a className="affiliate-feature-card" href="/pod-profit-calculator"><h3>POD profit calculator</h3><p>Model actual order costs, margins and advertising break-even.</p><span className="affiliate-card-link">Open calculator <ArrowRight size={15}/></span></a><a className="affiliate-feature-card" href="/guides"><h3>Guides and field notes</h3><p>Practical tutorials and existing resources for creators and business owners.</p><span className="affiliate-card-link">Read guides <ArrowRight size={15}/></span></a></div></section>
   <aside className="field-trust-note"><ShieldCheck size={17}/><p>{siteConfig.disclaimer.short} Product information is research-led unless explicitly labelled as hands-on testing. Check provider pricing and terms before purchasing.</p><button onClick={()=>onNavigate('/affiliate-disclosure')}>How this site earns <ArrowRight size={15}/></button></aside>
 </div>;
};
