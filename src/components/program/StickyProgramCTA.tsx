import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ExternalLink, X, Sparkles } from 'lucide-react';
import { ProgramConfig } from '../../types';
import { trackingService } from '../../services/trackingService';
import { getEffectiveToolUrl } from '../../config/affiliateConfig';
import { useAffiliateExperiment } from '../../hooks/useAffiliateExperiment';
import { usePartnerAvailability } from '../../hooks/usePartnerAvailability';

interface StickyProgramCTAProps {
  program: ProgramConfig;
}

export const StickyProgramCTA: React.FC<StickyProgramCTAProps> = ({ program }) => {
  const experiment = useAffiliateExperiment('sticky-bottom-bar');
  const { active: hasAffiliate } = usePartnerAvailability(program.slug);
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isLeadFormVisible, setIsLeadFormVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (isDismissed) return;
      // Show when scrolled down 450px
      if (window.scrollY > 450) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isDismissed]);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll('[data-lead-magnet="true"]'));
    if (!targets.length) return;
    const observer = new IntersectionObserver((entries) => setIsLeadFormVisible(entries.some((entry) => entry.isIntersecting)), { threshold: 0.15 });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  if (isDismissed) return null;


  const outboundUrl = hasAffiliate ? getEffectiveToolUrl(program.slug, { placement: 'sticky-bottom-bar' }) : program.standardUrl;

  const handleCtaClick = () => {
    experiment.trackCtaClick();
    trackingService.trackAffiliateClick({
      toolSlug: program.slug,
      toolName: program.name,
      ctaPosition: 'sticky-bottom-bar',
      targetUrl: outboundUrl,
      isAffiliate: hasAffiliate,
    });
  };

  return (
    <AnimatePresence>
      {isVisible && !isLeadFormVisible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-40 max-w-lg w-full"
        >
          <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-2xl p-4 sm:p-4.5 shadow-2xl flex items-center justify-between gap-4 text-white">
            
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
                {program.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm text-white truncate">{program.name}</span>
                  <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded font-mono shrink-0">Merchant review</span>
                </div>
                <p className="text-[11px] text-slate-300 truncate max-w-[200px] sm:max-w-xs">
                  {program.tagline}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={outboundUrl}
                target="_blank"
                rel={hasAffiliate ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer"}
                onClick={handleCtaClick}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-900 bg-white hover:bg-slate-100 transition-colors shadow-sm cursor-pointer whitespace-nowrap"
              >
                <span>{hasAffiliate ? (experiment.content.buttonText || 'Get Started') : 'Official website'}</span>
                {hasAffiliate ? <ArrowRight className="w-3.5 h-3.5" /> : <ExternalLink className="w-3.5 h-3.5" />}
              </a>

              <button
                onClick={() => setIsDismissed(true)}
                aria-label="Dismiss banner"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
