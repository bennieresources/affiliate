import React, { useEffect } from 'react';
import { ProgramConfig } from '../types';
import { trackingService } from '../services/trackingService';
import { SeoHead } from '../components/common/SeoHead';
import { AffiliateDisclosureNotice } from '../components/common/AffiliateDisclosureNotice';
import { ProgramHero } from '../components/program/ProgramHero';
import { ProgramBenefits } from '../components/program/ProgramBenefits';
import { ProgramAudience } from '../components/program/ProgramAudience';
import { ProgramWorkflow } from '../components/program/ProgramWorkflow';
import { ProgramFeatures } from '../components/program/ProgramFeatures';
import { ProgramUseCases } from '../components/program/ProgramUseCases';
import { ProgramRecommendation } from '../components/program/ProgramRecommendation';
import { ProgramComparison } from '../components/program/ProgramComparison';
import { ProgramFAQ } from '../components/program/ProgramFAQ';
import { StickyProgramCTA } from '../components/program/StickyProgramCTA';
import { getEffectiveToolUrl } from '../config/affiliateConfig';
import { usePartnerAvailability } from '../hooks/usePartnerAvailability';
import { ArrowRight, Sparkles } from 'lucide-react';

interface ProgramLandingPageViewProps {
  program: ProgramConfig;
  onNavigate: (path: string) => void;
}

export const ProgramLandingPageView: React.FC<ProgramLandingPageViewProps> = ({
  program,
  onNavigate,
}) => {
  useEffect(() => {
    // The app-level pageview tracker records each route once.
    window.scrollTo(0, 0);
  }, [program.slug]);

  const { active: hasAffiliate } = usePartnerAvailability(program.slug);
  const outboundUrl = getEffectiveToolUrl(program.slug, { placement: 'program-final-cta' });

  return (
    <div className="commerce-refresh min-h-screen bg-white">
      {/* 1. Dynamic SEO Head & Structured Data */}
      <SeoHead
        title={program.seo.title}
        description={program.seo.metaDescription}
        canonicalPath={`/${program.slug}`}
        ogType="website"
      />

      {/* 2. Top FTC Affiliate & Editorial Disclosure Notice */}
      <AffiliateDisclosureNotice />

      {/* 3. Hero Section with Benefit-Led Headlines and CTAs */}
      <ProgramHero program={program} onNavigate={onNavigate} />
      <section className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-9 pb-3" aria-label="Provider decision steps">
        <div className="grid md:grid-cols-3 gap-3">
          {[
            ['01','Understand the fit','Check whether the provider serves your exact selling workflow.'],
            ['02','Verify the economics','Review current fees, product samples and relevant conditions.'],
            ['03','Visit the provider','Visit the configured partner link after checking the current merchant terms.'],
          ].map(step => <div key={step[0]} className="commerce-stage">
            <span className="commerce-stage-number">{step[0]}</span>
            <div><strong>{step[1]}</strong><p>{step[2]}</p></div>
          </div>)}
        </div>
      </section>

      {/* 4. Core Benefits Matrix (Problem -> Solution -> Business Outcome) */}
      <ProgramBenefits program={program} />

      {/* 5. Audience Identification (Who It Is Best Suited For) */}
      <ProgramAudience program={program} />

      {/* 6. Step-by-Step Practical Workflow */}
      <ProgramWorkflow program={program} />

      {/* 7. Key Features & Platform Capabilities */}
      <ProgramFeatures program={program} />

      {/* 8. Concrete Real-World Use Cases */}
      <ProgramUseCases program={program} />

      {/* 9. Balanced Personal Recommendation & Stack Placement */}
      <ProgramRecommendation program={program} onNavigate={onNavigate} />

      {/* 10. Competitor / Structural Comparison */}
      <ProgramComparison program={program} />

      {/* The provider decision is the only commercial goal on this page.
          Avoid unrelated workbooks, email capture, and agency service offers. */}
      {/* 15. Frequently Asked Questions */}
      <ProgramFAQ program={program} />

      {/* 16. Final Bottom Conversion CTA Banner */}
      <section className="py-16 sm:py-20 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 relative z-10">
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Get Started Today</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
            {program.finalCta?.title || `Ready to Start Using ${program.name}?`}
          </h2>

          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
            {program.finalCta?.description || `Start leveraging ${program.name} to scale operations.`}
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <a
              href={outboundUrl}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              onClick={() => {
                trackingService.trackAffiliateClick({
                  toolName: program.name,
                  toolSlug: program.slug,
                  ctaPosition: 'program-final-cta',
                  targetUrl: outboundUrl,
                  isAffiliate: hasAffiliate
                });
              }}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-sm font-bold text-slate-900 bg-white hover:bg-slate-100 active:bg-slate-200 transition-all shadow-xl cursor-pointer"
            >
              <span>{hasAffiliate ? (program.finalCta?.buttonText || `Get Started With ${program.name}`) : 'Visit official website directly'}</span>
              <ArrowRight className="w-4 h-4 text-indigo-600" />
            </a>
          </div>

          <span className="text-xs text-slate-400 block pt-1">
            {program.pricingSummary}
          </span>
        </div>
      </section>

      {/* Persistent provider CTA: same destination, same conversion goal */}
      <StickyProgramCTA program={program} />
    </div>
  );
};
