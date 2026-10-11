import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Sparkles, Check, ArrowRight, Lock } from 'lucide-react';
import { trackingService } from '../../services/trackingService';
import { adminDataService } from '../../services/adminDataService';
import { LeadMagnetItem } from '../../types';

interface ExitIntentModalProps {
  onNavigate: (path: string) => void;
}

export const ExitIntentModal: React.FC<ExitIntentModalProps> = ({ onNavigate }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [activeMagnet, setActiveMagnet] = useState<LeadMagnetItem | null>(null);

  useEffect(() => {
    const magnets = adminDataService.getLeadMagnets();
    const settings = adminDataService.getSettings();
    let selected: LeadMagnetItem | undefined;
    if (settings.exitIntentMagnetId) {
      selected = magnets.find(m => m.id === settings.exitIntentMagnetId);
    }
    if (!selected) {
      selected = magnets.find(m => m.id === 'exit-intent-toolkit') || magnets[0];
    }
    if (selected) {
      setActiveMagnet(selected);
    }

    const storageKey = 'exit_intent_state_v2';
    const readState = () => {
      try {
        const raw = localStorage.getItem(storageKey);
        return raw ? JSON.parse(raw) as { status?: string; at?: number } : null;
      } catch {
        try { return sessionStorage.getItem(storageKey) ? { status: 'seen' } : null; } catch { return null; }
      }
    };
    const saveState = (status: 'seen' | 'dismissed' | 'submitted') => {
      const value = JSON.stringify({ status, at: Date.now() });
      try { localStorage.setItem(storageKey, value); } catch { try { sessionStorage.setItem(storageKey, value); } catch {} }
    };
    const previous = readState();
    const cooldownMs = 14 * 24 * 60 * 60 * 1000;
    if (previous?.status === 'submitted' || (previous?.at && Date.now() - previous.at < cooldownMs)) return;

    const handleMouseLeave = (e: MouseEvent) => {
      // Trigger only when the pointer genuinely leaves through the top edge.
      if (e.clientY <= 0) {
        setIsVisible(true);
        saveState('seen');
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    try { localStorage.setItem('exit_intent_state_v2', JSON.stringify({ status: 'dismissed', at: Date.now() })); }
    catch { try { sessionStorage.setItem('exit_intent_state_v2', JSON.stringify({ status: 'dismissed', at: Date.now() })); } catch {} }
  };

  const magnetId = activeMagnet?.id || 'exit-intent-toolkit';
  const magnetTitle = activeMagnet?.title || 'Affiliate Conversion Toolkit';
  const magnetDesc = activeMagnet?.tagline || activeMagnet?.description || 'The exact architecture and workflows used to scale profitable affiliate campaigns.';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      // Capture the lead before counting a successful opt-in.
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email,
          marketingConsent,
          leadMagnetId: magnetId, 
          resourceName: magnetTitle,
          sourcePage: window.location.pathname,
          sourceCampaign: 'exit_intent_popup'
        })
      });
      
      const data = await response.json().catch(() => ({}));
      setIsSubmitting(false);
      
      if (response.ok) {
        trackingService.trackLeadSubmit({ resourceId: magnetId, resourceName: magnetTitle, email });
        setDownloadUrl(typeof data.downloadUrl === 'string' ? data.downloadUrl : '');
        try { localStorage.setItem('exit_intent_state_v2', JSON.stringify({ status: 'submitted', at: Date.now() })); }
        catch { try { sessionStorage.setItem('exit_intent_state_v2', JSON.stringify({ status: 'submitted', at: Date.now() })); } catch {} }
        setSuccessMessage(data.message || 'Your guide is on the way. Check your inbox.');
        setIsSuccess(true);
        // Keep the success view visible so the reader can open the asset.
      } else {
        setErrorMessage(data.error || 'Failed to subscribe. Please try again.');
      }
    } catch (err) {
      console.error('Failed to submit:', err);
      setIsSubmitting(false);
      setErrorMessage('Connection error. Please try again.');
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 pt-4 pb-20 text-center sm:p-0">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={handleClose}
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-[#f5f2eb] rounded-xl overflow-hidden shadow-2xl w-full max-w-lg text-left border border-slate-900"
            role="dialog"
            aria-modal="true"
            aria-labelledby="exit-intent-title"
          >
            <button 
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-8 sm:p-10">
              <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center mb-6">
                <Sparkles className="w-6 h-6 text-[#e05a43]" />
              </div>
              
              <h2 id="exit-intent-title" className="text-2xl sm:text-3xl font-black text-slate-900 mb-3 tracking-tight leading-tight">
                Take the useful bit with you.
              </h2>
              <p className="text-slate-600 mb-6 text-sm sm:text-base">
                Download the <strong>{magnetTitle}</strong>. {magnetDesc}
              </p>

              {!isSuccess ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <div className="relative">
                      <Mail className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your best email address"
                        className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-[#e05a43] focus:outline-none transition-all"
                      />
                    </div>
                  </div>
                  {errorMessage && (
                    <p className="text-xs text-rose-600 font-semibold">{errorMessage}</p>
                  )}
                  <label className="flex items-start gap-2 text-xs text-slate-600">
                    <input type="checkbox" checked={marketingConsent} onChange={(e) => setMarketingConsent(e.target.checked)} className="mt-0.5 accent-indigo-600" />
                    <span>Optional: send me relevant tutorials and tool recommendations. Unsubscribe anytime.</span>
                  </label>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-slate-900 hover:bg-[#e05a43] text-white rounded-md font-bold text-sm transition-all shadow-md active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                          <Sparkles className="w-4 h-4" />
                        </motion.div>
                        Preparing Download...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        Get the Free Guide <ArrowRight className="w-4 h-4" />
                      </span>
                    )}
                  </button>
                  <p className="text-center text-xs text-slate-500 pt-2 flex items-center justify-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Free download. Marketing emails only with your opt-in.</span>
                  </p>
                </form>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-emerald-50 border border-emerald-100 rounded-xl p-6 text-center"
                >
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Check className="w-6 h-6 text-emerald-600" />
                  </div>
                  <h3 className="font-bold text-emerald-900 mb-1">Check Your Inbox!</h3>
                  <p className="text-xs text-emerald-700">
                    {successMessage || 'Your resource is ready.'}
                  </p>
                  {downloadUrl && <a href={downloadUrl} target="_blank" rel="noopener noreferrer" className="inline-flex mt-3 px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold">Open free resource</a>}
                </motion.div>
              )}
            </div>
            
            <div className="bg-[#e9e4d9] border-t border-slate-300 p-4 sm:px-10 flex items-center justify-center gap-4 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500" /> Print on Demand</span>
              <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500" /> Etsy SEO</span>
              <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500" /> Web Tools</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
