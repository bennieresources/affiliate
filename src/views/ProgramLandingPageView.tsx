import { ReferralResourcePanel } from '../components/common/ReferralResourcePanel';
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
import { RelatedPrograms } from '../components/program/RelatedPrograms';
import { RelatedArticles } from '../components/program/RelatedArticles';
import { ProgramFAQ } from '../components/program/ProgramFAQ';
import { StickyProgramCTA } from '../components/program/StickyProgramCTA';
import { LeadMagnetCTA } from '../components/common/LeadMagnetCTA';
import { ServiceCTA } from '../components/common/ServiceCTA';
import { adminDataService } from '../services/adminDataService';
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
    // Record page view for internal analytics
    adminDataService.recordPageView(`/${program.slug}`);
    window.scrollTo(0, 0);
  }, [program.slug]);

  const { active: hasAffiliate } = usePartnerAvailability(program.slug);
  const outboundUrl = hasAffiliate ? getEffectiveToolUrl(program.slug, { placement: 'program-final-cta' }) : program.standardUrl;

  return (
    <div className="min-h-screen bg-white market-program">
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

      <section className="market-review-summary" aria-label="Quick decision summary">
        <div><p className="market-kicker">Research-led guide</p><h2>Is {program.name} right for you?</h2><p>{program.recommendation.whyRecommended}</p></div>
        <div className="market-review-grid"><div><h3>Who should consider it</h3><ul>{program.recommendation.whoShouldUse.map(item=><li key={item}>{item}</li>)}</ul></div><div><h3>When to look elsewhere</h3><ul>{program.recommendation.whoMayNotNeed.map(item=><li key={item}>{item}</li>)}</ul></div><div><h3>Check the price</h3><p>{program.pricingSummary}</p></div></div>
        <p className="market-note">Product details may change. This summary does not imply hands-on testing or a verified user rating.</p>
      </section>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><ReferralResourcePanel slug={program.slug} referralReady={hasAffiliate} capture action={<a className="editorial-button" href={outboundUrl} target="_blank" rel={hasAffiliate?'sponsored nofollow noopener noreferrer':'noopener noreferrer'} onClick={()=>trackingService.trackAffiliateClick({toolName:program.name,toolSlug:program.slug,ctaPosition:'program-companion-kit',targetUrl:outboundUrl,isAffiliate:hasAffiliate})}>{hasAffiliate?'Continue via our referral link':'Check official plans'} <ArrowRight size={16}/></a>} /></div>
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

      {/* 11. Lead Magnet Opt-In: POD Launch & Profit Checklist */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <LeadMagnetCTA
          resourceId={program.categorySlug === 'ecommerce' ? 'ecommerce-profit-calculator-sheet' : program.categorySlug === 'website-tools' ? 'website-stack-blueprint' : program.categorySlug === 'creator-tools' ? 'affiliate-conversion-toolkit' : 'pod-launch-checklist'}
          resourceTitle={program.leadMagnet?.title || `Free Print-on-Demand & ${program.name} Launch Checklist`}
          resourceSubtitle={program.leadMagnet?.subtitle || `The exact tactical checklist to streamline your workflow with ${program.name} and eliminate costly beginner mistakes.`}
        />
      </div>

      {/* 12. Related Programs / Tool Stack Pairing */}
      <RelatedPrograms program={program} onNavigate={onNavigate} />

      {/* 13. Related Tutorials & In-Depth Articles */}
      <RelatedArticles program={program} onNavigate={onNavigate} />

      {/* 14. Context-Aware Done-For-You Service Cross-Sell */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <ServiceCTA
          context={
            program.categorySlug === 'print-on-demand' ? 'pod' :
            program.categorySlug === 'ecommerce' ? 'ecommerce' :
            program.categorySlug === 'creator-tools' ? 'design' : 'general'
          }
          placement={`program-${program.slug}-footer`}
        />
      </div>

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
              rel={hasAffiliate ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer"}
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

      {/* 17. Sticky Floating Outbound Bar on Scroll */}
      <StickyProgramCTA program={program} />
    </div>
  );
};
