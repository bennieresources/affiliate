import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { trackingService } from '../../services/trackingService';

interface FloatingArticleCTAProps {
  category: string;
  onNavigate: (path: string) => void;
}

export const FloatingArticleCTA: React.FC<FloatingArticleCTAProps> = ({ category, onNavigate }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const windowHeight = window.innerHeight;
      const bodyHeight = document.body.offsetHeight;
      
      // Show when scrolled down 25% of the page
      if (scrollPosition > bodyHeight * 0.25 && scrollPosition < bodyHeight - windowHeight - 200) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Dynamically set CTA based on category
  let ctaTitle = 'Start Your Business';
  let destinationPath = '/printify';
  let ctaAction = () => onNavigate(destinationPath);
  
  if (category === 'print-on-demand') {
    ctaTitle = 'Start Print on Demand Free';
    destinationPath = '/printify';
    ctaAction = () => onNavigate('/printify');
  } else if (category === 'ecommerce') {
    ctaTitle = 'Launch Your Storefront';
    destinationPath = '/shopify';
    ctaAction = () => onNavigate('/shopify');
  } else if (category === 'design-tools') {
    ctaTitle = 'Try Pro Design Tools';
    destinationPath = '/canva';
    ctaAction = () => onNavigate('/canva');
  }

  const handleCTA = () => {
    trackingService.trackMeasurementEvent('internal_cta_click', {
      destination_path: destinationPath,
      cta_text: ctaTitle,
      content_category: category,
      cta_position: 'article-floating-bar',
    });
    ctaAction();
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-sm sm:max-w-md"
        >
          <div className="bg-slate-900 text-white rounded-full p-2.5 pr-3 shadow-2xl border border-slate-700/50 flex items-center justify-between gap-4 backdrop-blur-lg">
            <div className="flex items-center gap-3 pl-3">
              <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-indigo-400" />
              </div>
              <span className="text-sm font-bold truncate">
                Ready to take action?
              </span>
            </div>
            
            <button
              onClick={handleCTA}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-full transition-all shadow-md shrink-0 cursor-pointer"
            >
              {ctaTitle}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
