import React from 'react';
import { ArrowRight } from 'lucide-react';
import { adminDataService } from '../../services/adminDataService';
import { trackingService } from '../../services/trackingService';

interface ServiceCTAProps {
  context?: 'ecommerce' | 'pod' | 'design' | 'general' | 'seo';
  placement?: string;
  className?: string;
}

export const ServiceCTA: React.FC<ServiceCTAProps> = ({
  context = 'general',
  placement = 'content-footer',
  className = '',
}) => {
  const serviceBaseUrl = adminDataService.getSettings()?.serviceCtaUrl || 'https://bennietay.com';
  const localServiceUrl = (service: string) => '/services?ref=bennietay-resources&service=' + encodeURIComponent(service) + '#apply';

  const getCopy = () => {
    switch (context) {
      case 'pod':
      case 'ecommerce':
        return {
          eyebrow: 'POD store setup help',
          title: 'Want help setting up the storefront and fulfilment workflow?',
          description: 'Review the Store Launch Sprint scope and request a fit review. The services page shows the current starting price and lets you explain your timeline and budget.',
          details: ['Responsive storefront setup', 'POD or product workflow', 'Analytics and launch checklist'],
          buttonText: 'View the Store Launch Sprint',
          url: localServiceUrl('ecommerce-setup'),
          prompt: 'Ecommerce Storefront Setup'
        };
      case 'design':
        return {
          eyebrow: 'Need help with the build?',
          title: 'I design and build landing pages and business websites.',
          description: 'The work focuses on a clear offer, usable page structure, responsive implementation and a straightforward path for visitors to take action.',
          details: ['Page structure', 'Responsive design', 'Build and launch'],
          buttonText: 'See website services',
          url: `${serviceBaseUrl}?ref=bennietay-resources&service=landing-pages`,
          prompt: 'Landing Page & Design Systems'
        };
      case 'seo':
        return {
          eyebrow: 'Need a second pair of eyes?',
          title: 'Get a practical SEO and funnel audit for your POD or Etsy store.',
          description: 'Review the audit scope and current starting price, then explain the search or conversion problem you want help prioritising.',
          details: ['Search-intent review', 'Content and conversion friction', 'Prioritised action plan'],
          buttonText: 'View the SEO & Funnel Audit',
          url: localServiceUrl('seo-audit'),
          prompt: 'SEO & Search Strategy'
        };
      default:
        return {
          eyebrow: 'Need help putting it into practice?',
          title: 'I build websites and practical digital systems for small businesses.',
          description: 'If a guide gets you most of the way there but you would rather hand off the implementation, you can see the services on my main site.',
          details: ['Website design', 'Implementation', 'Launch support'],
          buttonText: 'Visit BennieTay.com',
          url: `${serviceBaseUrl}?ref=bennietay-resources`,
          prompt: 'General Web & Marketing Consulting'
        };
    }
  };

  const copy = getCopy();
  const isInternal = copy.url.startsWith('/');

  const handleClick = () => {
    trackingService.trackServiceClick({
      servicePrompt: copy.prompt,
      targetUrl: copy.url,
      ctaPosition: placement,
    });
  };

  return (
    <div className={`service-cta-wrap ${className}`}>
      <div className="service-cta-card">
        <div className="service-cta-copy">
          <p className="service-cta-eyebrow">{copy.eyebrow}</p>
          <h3>{copy.title}</h3>
          <p className="service-cta-description">{copy.description}</p>
          <div className="service-cta-details" aria-label="Service scope">
            {copy.details.map((detail) => <span key={detail}>{detail}</span>)}
          </div>
        </div>

        <div className="service-cta-action">
          <a
            href={copy.url}
            target={isInternal ? undefined : '_blank'}
            rel={isInternal ? undefined : 'noopener noreferrer'}
            onClick={handleClick}
          >
            <span>{copy.buttonText}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
          <span>{isInternal ? 'Opens the service enquiry on this site' : 'Opens BennieTay.com in a new tab'}</span>
        </div>
      </div>
    </div>
  );
};
