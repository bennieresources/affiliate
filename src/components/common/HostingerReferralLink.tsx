import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { trackingService } from '../../services/trackingService';
import { HOSTINGER_DESTINATION, HOSTINGER_LINK_REL, HOSTINGER_REFERRAL_ACTIVE } from '../../config/hostingerReferral';

type Props = { placement: string; children?: React.ReactNode; className?: string };
export const HostingerReferralLink: React.FC<Props> = ({placement, children, className}) => (
  <a href={HOSTINGER_DESTINATION} target="_blank" rel={HOSTINGER_LINK_REL} className={className}
    onClick={() => trackingService.trackAffiliateClick({
      toolSlug: 'hostinger', toolName: 'Hostinger', ctaPosition: placement,
      targetUrl: HOSTINGER_DESTINATION, isAffiliate: HOSTINGER_REFERRAL_ACTIVE,
    })}>
    {children || 'Explore Hostinger plans'} <ArrowUpRight size={17} aria-hidden="true" />
  </a>
);
