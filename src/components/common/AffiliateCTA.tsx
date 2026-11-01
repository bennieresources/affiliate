import React from 'react';
import { motion } from 'motion/react';
import { ExternalLink, CheckCircle2, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { getProgramConfig } from '../../services/programService';
import { ProgramConfig } from '../../types';
import { trackingService } from '../../services/trackingService';
import { useAffiliateExperiment } from '../../hooks/useAffiliateExperiment';
import { usePartnerAvailability } from '../../hooks/usePartnerAvailability';
import { getEffectiveToolUrl } from '../../config/affiliateConfig';

interface AffiliateCTAProps {
  toolSlug: string;
  trackingPlacement: string;
  variant?: 'banner' | 'card' | 'inline-box' | 'button-only';
  customTitle?: string;
  customDescription?: string;
  customButtonText?: string;
  highlightFeatures?: string[];
  showDisclosure?: boolean;
}

export const AffiliateCTA: React.FC<AffiliateCTAProps> = ({
  toolSlug,
  trackingPlacement,
  variant = 'card',
  customTitle,
  customDescription,
  customButtonText,
  highlightFeatures,
  showDisclosure = true,
}) => {
  const experiment = useAffiliateExperiment(trackingPlacement);
  const { active: approvedAffiliate } = usePartnerAvailability(toolSlug);
  const tool = getProgramConfig(toolSlug);

  if (!tool) {
    return null;
  }
  const destinationUrl = approvedAffiliate ? getEffectiveToolUrl(toolSlug, { placement: trackingPlacement }) : tool.standardUrl;
  const buttonText = approvedAffiliate ? (customButtonText || experiment.content.buttonText || tool.primaryCtaText) : `Visit ${tool.name} official website`;
  const title = customTitle || `Start with ${tool.name}`;
  const description = customDescription || tool.tagline;
  const features = highlightFeatures || tool.features.map(f => f.title).slice(0, 3);

  const handleClick = () => {
    experiment.trackCtaClick();
    trackingService.trackAffiliateClick({
      toolSlug,
      toolName: tool.name,
      ctaPosition: trackingPlacement,
      targetUrl: destinationUrl,
      isAffiliate: approvedAffiliate,
    });
  };

  if (variant === 'button-only') {
    return (
      <motion.a
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        id={`cta-btn-${toolSlug}-${trackingPlacement}`}
        href={destinationUrl}
        target="_blank"
        rel={approvedAffiliate ? 'nofollow sponsored noopener noreferrer' : 'noopener noreferrer'}
        onClick={handleClick}
        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 active:bg-slate-950 transition-all shadow-md"
      >
        <span>{buttonText}</span>
        <ArrowRight className="w-4 h-4" />
      </motion.a>
    );
  }

  if (variant === 'inline-box') {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        id={`cta-box-${toolSlug}-${trackingPlacement}`}
        className="my-8 p-6 sm:p-7 bg-slate-50 border border-slate-200/90 rounded-3xl shadow-2xs hover:border-slate-300 transition-all"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full">
                Provider recommendation
              </span>
              {tool.badge && (
                <span className="text-xs font-semibold text-slate-500">
                  {tool.badge}
                </span>
              )}
            </div>
            <h4 className="text-lg font-bold text-slate-900">{title}</h4>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl">{description}</p>
          </div>

          <motion.a
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            href={destinationUrl}
            target="_blank"
            rel={approvedAffiliate ? 'nofollow sponsored noopener noreferrer' : 'noopener noreferrer'}
            onClick={handleClick}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 active:bg-slate-950 transition-all shadow-md whitespace-nowrap"
          >
            <span>{buttonText}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </motion.a>
        </div>

        {showDisclosure && approvedAffiliate && (
          <p className="mt-4 pt-3 border-t border-slate-200/70 text-[11px] text-slate-400 font-medium flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
            <span>Referral link: At no extra cost to you, we may receive a commission if you sign up.</span>
          </p>
        )}
      </motion.div>
    );
  }

  // Default 'card' or 'banner'
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      id={`cta-card-${toolSlug}-${trackingPlacement}`}
      className="my-10 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-800 relative overflow-hidden"
    >
      <div className="max-w-2xl space-y-4 relative z-10">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            {tool.name} Direct Workflow
          </span>
          {tool.badge && (
            <span className="text-xs text-slate-400 font-medium">{tool.badge}</span>
          )}
        </div>

        <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
          {title}
        </h3>

        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
          {description}
        </p>

        {features && features.length > 0 && (
          <ul className="space-y-2 pt-2 pb-1">
            {features.map((feat, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="font-medium">{feat}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <motion.a
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            href={destinationUrl}
            target="_blank"
            rel={approvedAffiliate ? 'nofollow sponsored noopener noreferrer' : 'noopener noreferrer'}
            onClick={handleClick}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl text-sm sm:text-base font-bold text-slate-950 bg-indigo-400 hover:bg-indigo-300 active:bg-indigo-500 transition-all shadow-md"
          >
            <span>{buttonText}</span>
            <ArrowRight className="w-4 h-4 text-slate-950" />
          </motion.a>

          <span className="text-xs text-slate-400 font-medium">
            {tool.pricingSummary.split('.')[0]}.
          </span>
        </div>

        {showDisclosure && approvedAffiliate && (
          <div className="pt-4 border-t border-slate-800/80 mt-4">
            <p className="text-[11px] text-slate-400 flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
              <span>Affiliate disclosure: We may earn a commission if you sign up through this link at no additional charge to you.</span>
            </p>
          </div>
        )}
      </div>

      <div className="absolute right-0 top-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
    </motion.div>
  );
};
