
import React, { useState } from 'react';
import { Mail, User, CheckCircle2, ArrowRight, Lock, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { trackingService } from '../../services/trackingService';

interface LeadMagnetCTAProps {
  resourceId: string;
  resourceTitle: string;
  resourceSubtitle: string;
  className?: string;
  sourceArticle?: string;
}

export const LeadMagnetCTA: React.FC<LeadMagnetCTAProps> = ({
  resourceId,
  resourceTitle,
  resourceSubtitle,
  className = '',
  sourceArticle
}) => {
  const [name, setName] = useState('');
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [emailStatus, setEmailStatus] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('submitting');
    setErrorMessage('');

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          name,
          marketingConsent,
          source: new URLSearchParams(window.location.search).get('utm_source') || undefined,
          sourceCampaign: new URLSearchParams(window.location.search).get('utm_campaign') || undefined,
          utm: {
            source: new URLSearchParams(window.location.search).get('utm_source') || '',
            medium: new URLSearchParams(window.location.search).get('utm_medium') || '',
            campaign: new URLSearchParams(window.location.search).get('utm_campaign') || '',
          },
          leadMagnetId: resourceId,
          sourceArticle,
          sourcePage: window.location.pathname
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        trackingService.trackResourceSignup(resourceId, sourceArticle);
        setSuccessMessage(data.message || 'Your guide is ready.');
        setDownloadUrl(typeof data.downloadUrl === 'string' ? data.downloadUrl : '');
        setEmailStatus(typeof data.deliveryEmailStatus === 'string' ? data.deliveryEmailStatus : '');
        setStatus('success');
      } else {
        setErrorMessage(data.error || 'Something went wrong. Please try again.');
        setStatus('idle');
      }
    } catch (error) {
      setErrorMessage('Failed to connect. Please try again.');
      setStatus('idle');
    }
  };

  return (
    <div data-lead-magnet="true" className={`my-8 ${className}`}>
      <div className="bg-white border border-indigo-100 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/70 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
              <FileText className="w-3.5 h-3.5 text-indigo-600" />
              <span>Free Downloadable Resource</span>
            </div>
            <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
              {resourceTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {resourceSubtitle}
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-2xs">
              <AnimatePresence mode="wait">
                {status === 'success' ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center space-y-4 py-4"
                  >
                    <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-slate-900 text-base">You're All Set!</h4>
                      <p className="text-xs text-slate-600">
                        {successMessage || 'Your guide is ready.'}
                      </p>
                      {downloadUrl && <a href={downloadUrl} target="_blank" rel="noopener noreferrer" className="inline-flex bg-emerald-700 text-white rounded-lg px-4 py-2 text-xs font-bold">Open your resource</a>}
                      {emailStatus && emailStatus!=='not_applicable' && <p className="text-[11px] text-slate-600">{emailStatus === 'sent' ? 'A copy was sent to your email.' : emailStatus === 'waiting_for_smtp' ? 'Email delivery is not yet configured. Your download is available above.' : emailStatus==='queued' ? 'Your email is queued for automatic retry; download your files now.' : 'Email delivery was not confirmed. Download your file above.'}</p>}
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    className="space-y-3"
                  >
                    <div className="space-y-1">
                      <span className="font-bold text-slate-900 text-sm block">
                        Get Instant Free Access
                      </span>
                      <span className="text-xs text-slate-500 block">
                        Enter your email below to receive the resource:
                      </span>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        First Name (Optional)
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your Name"
                          className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    {errorMessage && (
                      <p className="text-[11px] text-rose-600 font-medium">{errorMessage}</p>
                    )}
                    <label className="flex items-start gap-2 text-[11px] text-slate-600">
                      <input type="checkbox" checked={marketingConsent} onChange={(e) => setMarketingConsent(e.target.checked)} className="mt-0.5 accent-indigo-600" />
                      <span>Optional: send me relevant tutorials and tool recommendations by email. I can unsubscribe anytime.</span>
                    </label>
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer disabled:opacity-70"
                    >
                      <span>{status === 'submitting' ? 'Sending...' : resourceId.startsWith('pod-') ? 'Get My Free Mini-Kit' : 'Send Me the Guide'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400 pt-1 text-center">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>Free resource delivery; promotional email only if you opt in.</span>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
