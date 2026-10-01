import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Gift, ArrowRight } from 'lucide-react';

interface AnnouncementBarProps {
  onNavigate: (path: string) => void;
}

export const AnnouncementBar: React.FC<AnnouncementBarProps> = ({ onNavigate }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user previously dismissed the bar
    const dismissed = sessionStorage.getItem('promo_bar_dismissed_v1');
    if (!dismissed) {
      // Small delay so it drops in
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem('promo_bar_dismissed_v1', 'true');
  };

  const handleCTA = () => {
    onNavigate('/printify');
    // We could add tracking here too
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="bg-indigo-600 text-white relative z-50 overflow-hidden"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
            <div className="flex-1 flex items-center justify-center sm:justify-start gap-2 text-xs sm:text-sm font-medium">
              <Gift className="w-4 h-4 text-indigo-300 shrink-0" />
              <span>
                <strong className="font-bold text-white">Printify:</strong> Start with the free plan and check the current Premium pricing and eligibility before upgrading.
              </span>
            </div>
            
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={handleCTA}
                className="hidden sm:inline-flex items-center gap-1 px-3 py-1 bg-white text-indigo-700 rounded-full text-xs font-bold hover:bg-indigo-50 transition-colors cursor-pointer"
              >
                Explore Printify <ArrowRight className="w-3 h-3" />
              </button>
              
              <button 
                onClick={handleDismiss}
                className="p-1 hover:bg-indigo-500 rounded-md transition-colors text-indigo-200 hover:text-white"
                aria-label="Dismiss announcement"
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
