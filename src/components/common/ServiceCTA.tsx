import React from 'react';
import { adminDataService } from '../../services/adminDataService';
import { motion } from 'motion/react';
import { ArrowRight, ExternalLink, Sparkles, CheckCircle2, Globe, Laptop, Zap } from 'lucide-react';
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

  const getCopy = () => {
    switch (context) {
      case 'pod':
      case 'ecommerce':
        return {
          badge: 'Need Done-For-You Execution?',
          title: 'Want a Custom Ecommerce Store Built for You?',
          description: 'Skip the setup headaches. I design high-converting Shopify storefronts, connect automated Printify fulfillment pipelines, and configure payment gateways for brands.',
          bullets: ['Custom Responsive Storefront', 'Automated Printify & Etsy Integration', 'SEO & Speed Optimization'],
          buttonText: 'Explore Web Design & Setup Services',
          url: `${serviceBaseUrl}?ref=bennietay-resources&service=ecommerce-setup`,
          prompt: 'Ecommerce Storefront Setup'
        };
      case 'design':
        return {
          badge: 'Digital Marketing & Design',
          title: 'Looking for High-Converting Landing Page Design?',
          description: 'Transform your marketing funnels with custom-crafted, fast-loading landing pages and conversion-focused visual architectures tailored for creators.',
          bullets: ['Conversion-Focused UI/UX', 'Mobile-First Layouts', 'Tailored Visual Systems'],
          buttonText: 'Work With Bennie Tay',
          url: `${serviceBaseUrl}?ref=bennietay-resources&service=landing-pages`,
          prompt: 'Landing Page & Design Systems'
        };
      case 'seo':
        return {
          badge: 'Search & Growth Strategy',
          title: 'Need a Technical SEO & Content Architecture Audit?',
          description: 'Get an in-depth audit of your organic search rankings, site structure, and keyword opportunities to drive sustainable organic traffic.',
          bullets: ['Technical SEO Architecture', 'Keyword Clustering Strategy', 'Conversion Rate Audit'],
          buttonText: 'Request an SEO Audit',
          url: `${serviceBaseUrl}?ref=bennietay-resources&service=seo-audit`,
          prompt: 'SEO & Search Strategy'
        };
      default:
        return {
          badge: 'Agency & Advisory Services',
          title: 'Need Custom Website Design or Digital Marketing Systems?',
          description: 'I help businesses, creators, and ecommerce founders design modern websites, optimize organic traffic, and deploy automated marketing infrastructure.',
          bullets: ['Modern Web Development', 'Conversion Funnel Strategy', 'Organic SEO Optimization'],
          buttonText: 'Visit BennieTay.com Services',
          url: `${serviceBaseUrl}?ref=bennietay-resources`,
          prompt: 'General Web & Marketing Consulting'
        };
    }
  };

  const copy = getCopy();

  const handleClick = () => {
    trackingService.trackServiceClick({
      servicePrompt: copy.prompt,
      targetUrl: copy.url,
      ctaPosition: placement,
    });
  };

  return (
    <div className={`my-8 ${className}`}>
      <div className="service-cta-card bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xl relative overflow-hidden">
        
        {/* Subtle Ambient Background */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          
          <div className="lg:col-span-8 space-y-4">
            
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>{copy.badge}</span>
            </div>

            <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-snug">
              {copy.title}
            </h3>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              {copy.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              {copy.bullets.map((bullet, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-slate-200 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>{bullet}</span>
                </div>
              ))}
            </div>

          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-center">
            <motion.a
              href={copy.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleClick}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-xs sm:text-sm font-bold text-slate-900 bg-white hover:bg-slate-100 active:bg-slate-200 transition-all shadow-md cursor-pointer whitespace-nowrap"
            >
              <span>{copy.buttonText}</span>
              <ArrowRight className="w-4 h-4 text-indigo-600" />
            </motion.a>
            <span className="text-[11px] text-slate-400 mt-2">
              Opens BennieTay.com in new tab
            </span>
          </div>

        </div>

      </div>
    </div>
  );
};
