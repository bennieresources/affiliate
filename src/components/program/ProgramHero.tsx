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
  const isTrackedPartner = program.isAffiliate !== false;
  // Route all affiliate CTAs through our server even before availability loads.
  // The server validates destinations and refuses suspended or unconfigured offers.
  const outboundUrl = isTrackedPartner ? getEffectiveToolUrl(program.slug, { placement: 'program-hero-primary-cta' }) : program.standardUrl;

  const handleAffiliateClick = () => {
    experiment.trackCtaClick();
    trackingService.trackAffiliateClick({
      toolSlug: program.slug,
      toolName: program.name,
      ctaPosition: 'program-hero-primary-cta',
      targetUrl: outboundUrl,
      isAffiliate: isTrackedPartner,
    });
  };

  const handleSecondaryClick = () => {
    trackingService.trackProgramToArticle({
      articleSlug: program.secondaryCtaPath.replace(/^\//, ''),
      programSlug: program.slug,
      ctaPosition: 'program-hero-secondary-cta',
    });
    onNavigate(program.secondaryCtaPath);
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50/50 to-white border-b border-slate-200/80 pt-8 pb-12 sm:pt-12 sm:pb-16">
      {/* Background Subtle Ambient Glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-50/60 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-10 w-72 h-72 bg-purple-50/40 rounded-full blur-2xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Headline, Description & CTAs */}
          <div className="lg:col-span-7 space-y-6">
            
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
                rel={isTrackedPartner ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer"}
                onClick={handleAffiliateClick}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-2xl text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 active:bg-slate-950 transition-all shadow-md hover:shadow-indigo-500/10 cursor-pointer group"
              >
                <span>{isTrackedPartner ? (hasAffiliate ? (experiment.content.buttonText || program.primaryCtaText) : 'Check partner availability') : 'Visit official website'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </motion.a>

              {program.secondaryCtaText && program.secondaryCtaPath && (
                <motion.button
                  id={`program-hero-secondary-${program.slug}`}
                  onClick={handleSecondaryClick}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 rounded-2xl text-sm font-bold text-indigo-900 bg-indigo-50 hover:bg-indigo-100/80 active:bg-indigo-200 transition-all border border-indigo-100 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-indigo-600" />
                  <span>{program.secondaryCtaText}</span>
                </motion.button>
              )}
            </div>

            {/* Pricing & Free Tier Indicator */}
            <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{program.pricingSummary}</span>
            </div>

          </div>

          {/* Right Column: Visual Product Card / Live Preview Mockup */}
          <div className="lg:col-span-5">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl relative overflow-hidden"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white font-black text-lg flex items-center justify-center shadow-sm">
                    {program.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">{program.name}</h3>
                    <span className="text-xs text-slate-500 font-medium">{program.category}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-amber-500">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="text-xs font-bold text-slate-700">Recommended</span>
                </div>
              </div>

              {/* Best For */}
              <div className="py-4 space-y-3">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-700 space-y-1">
                  <span className="font-bold text-slate-900 block">Best Suited For:</span>
                  <p className="leading-relaxed text-slate-600">{program.bestFor}</p>
                </div>
              </div>

              {/* Key Highlights Grid */}
              <div className="space-y-2 pt-1 border-t border-slate-100">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block pt-2">Key Highlights</span>
                {program.features.slice(0, 3).map((feat, idx) => (
                  <div key={idx} className="flex items-start justify-between text-xs py-1">
                    <span className="text-slate-700 font-medium">{feat.title}</span>
                    {feat.highlight && (
                      <span className="font-mono text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                        {feat.highlight}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Direct Outbound Action Inside Mockup */}
              <div className="pt-5 mt-2 border-t border-slate-100">
                <a
                  href={outboundUrl}
                  target="_blank"
                  rel={isTrackedPartner ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer"}
                  onClick={handleAffiliateClick}
                  className="w-full py-2.5 px-4 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>{isTrackedPartner ? (hasAffiliate ? 'Visit via referral' : 'Check partner availability') : 'Visit official website'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
};
