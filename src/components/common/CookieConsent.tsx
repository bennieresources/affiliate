import { trackingService } from '../../services/trackingService';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export const CookieConsent: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let consent: string | null = null;
    try { consent = localStorage.getItem('cookie-consent'); } catch {}
    if (!consent) {
      setIsVisible(true);
    }
    const openPreferences = () => setIsVisible(true);
    window.addEventListener('cookie-preferences-open', openPreferences);
    return () => window.removeEventListener('cookie-preferences-open', openPreferences);
  }, []);

  const acceptCookies = () => {
    try { localStorage.setItem('cookie-consent', 'accepted'); } catch {}
    setIsVisible(false);
    
    trackingService.initAnalytics();
    window.dispatchEvent(new Event('analytics-consent-granted'));
    trackingService.trackPageView(window.location.pathname || '/');
  };

  const declineCookies = () => {
    try { localStorage.setItem('cookie-consent', 'declined'); } catch {}
    setIsVisible(false);
    trackingService.revokeOptionalAnalytics();
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-0 left-0 right-0 z-[100] p-4 pointer-events-none"
        >
          <div className="max-w-4xl mx-auto bg-slate-900 text-white rounded-2xl shadow-2xl p-5 md:p-6 pointer-events-auto flex flex-col md:flex-row items-center justify-between gap-4 border border-slate-700">
            <div className="text-sm text-slate-300 flex-1">
              <p>
                Optional analytics measure site use. Affiliate partners may also use their own tracking. The calculator works if you decline.
                Read our{' '}
                <button onClick={() => onNavigate('/cookie-policy')} className="text-white underline hover:text-indigo-300">
                  Cookie Policy
                </button>
                {' '}and{' '}
                <button onClick={() => onNavigate('/privacy')} className="text-white underline hover:text-indigo-300">
                  Privacy Policy
                </button>
                .
              </p>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <button
                onClick={declineCookies}
                className="flex-1 md:flex-none px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors"
              >
                Decline
              </button>
              <button
                onClick={acceptCookies}
                className="flex-1 md:flex-none px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl transition-colors whitespace-nowrap"
              >
                Accept Analytics
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
