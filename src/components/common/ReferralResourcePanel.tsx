import React from 'react';
import { ArrowRight, Download, FileText } from 'lucide-react';
import { getReferralResource, referralResources } from '../../data/referralResources.js';
import { LeadMagnetCTA } from './LeadMagnetCTA';
type Props={slug:string;referralReady?:boolean;capture?:boolean;action?:React.ReactNode};
export function ReferralResourcePanel({slug,referralReady=false,capture=false,action}:Props){
 const kit=getReferralResource(slug);
 if(!kit)return null;
 return <section className="referral-resource-panel" aria-label={kit.name+' companion resources'}>
  <div className="referral-resource-intro"><p className="editorial-label">THE RESOURCE DESK / FREE COMPANION KIT</p><h2>{kit.title}</h2><p>{kit.summary}</p>
  {referralReady&&<div className="referral-support"><strong>Why use our referral link?</strong><p>If this tool suits your needs, choosing our disclosed referral link may earn us a commission that helps fund these independent guides and calculators. Check the provider's current checkout price and terms before buying.</p></div>}
  {action&&<div className="referral-action">{action}</div>}
  <p><a className="editorial-inline" href={'/resource-centre?kit='+kit.slug}>Open the implementation workbench <ArrowRight size={16}/></a></p>
  <p className="referral-note">The resources are free for everyone, whether or not you use our link. No purchase, referral proof or marketing signup is required. Provider support and pricing are separate.</p></div>
  <div className="referral-resource-files"><a href={'/downloads/'+kit.id+'.html'} target="_blank" rel="noopener noreferrer"><FileText size={22}/><span><strong>Read the six-step setup guide</strong><small>Printable HTML guide · open immediately</small></span><ArrowRight size={16}/></a><a href={'/downloads/'+kit.id+'.csv'} download><Download size={22}/><span><strong>Download the editable worksheet</strong><small>CSV · Excel, Numbers or Google Sheets</small></span><ArrowRight size={16}/></a><a href={kit.guide}><FileText size={22}/><span><strong>Read the decision guide</strong><small>Worked examples and official references</small></span><ArrowRight size={16}/></a><a href={kit.calculator}><span aria-hidden="true" className="referral-calculator-icon">=</span><span><strong>Check your own numbers</strong><small>Free planning calculator</small></span><ArrowRight size={16}/></a></div>
  {capture&&<details className="referral-email"><summary>Email me a copy (optional)</summary><LeadMagnetCTA resourceId={kit.id} resourceTitle={'Email me the '+kit.title} resourceSubtitle="Optional email delivery of the same free guide, including a worksheet link. Marketing follow-up is separately optional." sourceArticle={kit.slug+'-companion-kit'}/></details>}
 </section>;
}
export function ReferralResourceLibrary(){return <section id="starter-kits" className="referral-library"><div className="editorial-section-title"><h2>Free companion kits</h2><a href="/resource-centre" className="editorial-inline">Open the resource centre <ArrowRight size={16}/></a></div><p>Before you choose a tool, use the setup guides and worksheets to prepare the work. All six are available without a purchase.</p><div className="referral-library-grid">{referralResources.map(k=><article key={k.id}><p className="editorial-label">{k.name}</p><h3>{k.title}</h3><p>{k.summary}</p><div><a href={'/downloads/'+k.id+'.html'} target="_blank" rel="noopener noreferrer">Read guide <ArrowRight size={14}/></a><a href={'/downloads/'+k.id+'.csv'} download>Worksheet <Download size={14}/></a><a href={k.page}>Provider guide <ArrowRight size={14}/></a></div></article>)}</div><p className="referral-note">Independent resources, not vendor-endorsed offers. If you find a provider suitable, disclosed referral links can support our work.</p></section>;}
