import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { trackingService } from '../../services/trackingService';
import { useHostingerLink } from '../../config/hostingerReferral';

type Props = { placement: string; children?: React.ReactNode; className?: string };

export const HostingerReferralLink: React.FC<Props> = ({ placement, children, className }) => {
  const { url, ready } = useHostingerLink();
  const recordClick = () => {
    const fromPlaybook = /^https:\/\/resources\.bennietay\.com\/learn\//.test(document.referrer);
    trackingService.trackEvent({
      eventType: ready ? 'affiliate_click' : 'outbound_click',
      toolSlug: 'hostinger',
      toolName: 'Hostinger',
      ctaPosition: fromPlaybook && placement.startsWith('hostinger-') ? placement + '-from-playbook' : placement,
      targetUrl: url,
      isAffiliate: ready,
    });
  };
  return (
    <a href={url} target="_blank" rel={ready ? 'sponsored nofollow noopener noreferrer' : 'noopener noreferrer'}
      className={className} onClick={recordClick} onAuxClick={event => { if (event.button === 1) recordClick(); }}>
      {children || 'Explore Hostinger plans'} <ArrowUpRight size={17} aria-hidden="true" />
    </a>
  );
};
