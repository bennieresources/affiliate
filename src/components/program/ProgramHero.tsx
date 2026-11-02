import React from 'react';
import { motion } from 'motion/react';
import { 
  ArrowRight, 
  ExternalLink, 
  ShieldCheck, 
  CheckCircle2, 
  Sparkles, 
  BookOpen, 
  Info,
  Layers,
  Star
} from 'lucide-react';
import { ProgramConfig } from '../../types';
import { trackingService } from '../../services/trackingService';
import { getEffectiveToolUrl } from '../../config/affiliateConfig';
import { useAffiliateExperiment } from '../../hooks/useAffiliateExperiment';
import { usePartnerAvailability } from '../../hooks/usePartnerAvailability';

interface ProgramHeroProps {
  program: ProgramConfig;
  onNavigate: (path: string) => void;
}

export const ProgramHero: React.FC<ProgramHeroProps> = ({ program, onNavigate }) => {
  const experiment = useAffiliateExperiment('program-hero-primary-cta');
  const { active: hasAffiliate } = usePartnerAvailability(program.slug);
  const outboundUrl = getEffectiveToolUrl(program.slug, { placement: 'program-hero-primary-cta' });

  const handleAffiliateClick = () => {
    experiment.trackCtaClick();
    trackingService.trackAffiliateClick({
      toolSlug: program.slug,
      toolName: program.name,
      ctaPosition: 'program-hero-primary-cta',
      targetUrl: outboundUrl,
      isAffiliate: hasAffiliate,
    });
  };


  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50/50 to-white border-b border-slate-200/80 pt-8 pb-12 sm:pt-12 sm:pb-16">
      {/* Background Subtle Ambient Glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-50/60 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-10 w-72 h-72 bg-purple-50/40 rounded-full blur-2xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Headline, Description & CTAs */}
          <div className="lg:col-span-6 space-y-6">
            
            {/* Badges & Breadcrumb Pill */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => onNavigate('/tools')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                <span>Recommended Tools</span>
                <span className="text-slate-400">/</span>
                <span className="text-indigo-600 font-bold">{program.category}</span>
              </button>

              {program.badge && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                  <Sparkles className="w-3 h-3 text-indigo-600" />
                  <span>{program.badge}</span>
                </div>
              )}
            </div>

            {/* Main Benefit Headline (H1) */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-[1.14]">
              {program.headline}
            </h1>

            {/* Supporting Copy */}
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              {program.heroSubhead}
            </p>

            {/* Quick Benefits Bullet List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              {program.benefits.slice(0, 4).map((benefit, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="line-clamp-1">{benefit.title}</span>
                </div>
              ))}
            </div>

            {/* CTA Action Buttons */}
            <div className="pt-4 flex flex-wrap items-center gap-3 sm:gap-4">
              <motion.a
                id={`program-hero-cta-${program.slug}`}
                href={outboundUrl}
                target="_blank"
                rel="sponsored nofollow noopener noreferrer"
                onClick={handleAffiliateClick}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-2xl text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 active:bg-slate-950 transition-all shadow-md hover:shadow-indigo-500/10 cursor-pointer group"
              >
                <span>{hasAffiliate ? (experiment.content.buttonText || program.primaryCtaText) : `Visit ${program.name} official site`}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </motion.a>

           </div>

            {/* Pricing & Free Tier Indicator */}
            <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{program.pricingSummary}</span>
            </div>

          </div>

          {/* One visual decision framework and the same single provider action. */}
          <div className="lg:col-span-6">
            <figure className="commerce-card bg-white p-4 sm:p-5">
              <img src={'/visuals/provider-' + program.slug + '.svg'}
                alt={program.name + ' workflow: key decisions to review before visiting the official provider'}
                width="840" height="520" fetchPriority="high"
                className="commerce-visual commerce-visual--wide"/>
              <figcaption className="commerce-illustration-caption mt-3">
                Illustrative decision framework, not a screenshot or independent performance test.
              </figcaption>
              <div className="border-t border-slate-200 pt-5 mt-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-indigo-50 p-3 shrink-0"><ShieldCheck size={22} className="text-indigo-700"/></div>
                  <div>
                    <p className="text-xs uppercase tracking-wider font-bold text-indigo-800">Who it may suit</p>
                    <p className="text-sm text-slate-700 leading-relaxed mt-1">{program.bestFor}</p>
                  </div>
                </div>
                <a href={outboundUrl} target="_blank"
                   rel="sponsored nofollow noopener noreferrer"
                   onClick={handleAffiliateClick}
                   className="commerce-primary w-full px-6 py-3.5 mt-5">
                  {hasAffiliate ? 'Visit ' + program.name + ' via approved referral' : 'View ' + program.name + ' official site'}
                  <ExternalLink size={17} />
                </a>
              </div>
            </figure>
          </div>

        </div>
      </div>
    </section>
  );
};
