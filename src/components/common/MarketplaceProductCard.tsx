import React from 'react';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import type { ProgramConfig } from '../../types';
import { usePartnerAvailability } from '../../hooks/usePartnerAvailability';
import { getEffectiveToolUrl } from '../../config/affiliateConfig';
import { trackingService } from '../../services/trackingService';
import { HostingerReferralLink } from './HostingerReferralLink';

export function MarketplaceProductCard({program, placement}:{program:ProgramConfig;placement:string}) {
  const {active, approvalVerified}=usePartnerAvailability(program.slug);
  const affiliate=active && approvalVerified;
  const href=affiliate ? getEffectiveToolUrl(program.slug,{placement}) : program.standardUrl;
  const track=()=>trackingService.trackEvent({eventType:affiliate?'affiliate_click':'outbound_click',toolSlug:program.slug,toolName:program.name,ctaPosition:placement,targetUrl:href,isAffiliate:affiliate});
  return <article className="market-product">
    <div className="market-product-heading"><span className="market-monogram" aria-hidden="true">{program.name.slice(0,2)}</span><div><p className="market-kicker">{program.category}</p><h3><a href={'/'+program.slug}>{program.name}</a></h3></div></div>
    <p className="market-product-tagline">{program.tagline}</p>
    <div className="market-product-fit"><strong>Useful for</strong><p>{program.bestFor}</p></div>
    <p className="market-product-price">{program.pricingSummary}</p>
    <div className="market-product-actions">
      {program.slug==='hostinger' ? <HostingerReferralLink placement={placement} className="market-primary">See current plans</HostingerReferralLink> :
      <a className="market-primary" href={href} target="_blank" rel={affiliate?'sponsored nofollow noopener noreferrer':'noopener noreferrer'} onClick={track} onAuxClick={e=>{if(e.button===1)track();}}>Visit website <ArrowUpRight size={16}/></a>}
      <a className="market-secondary" href={'/'+program.slug}>Read guide <ArrowRight size={16}/></a>
    </div>
    {affiliate && program.slug!=='hostinger' && <p className="market-note">Affiliate link · We may earn a commission.</p>}
  </article>;
}
