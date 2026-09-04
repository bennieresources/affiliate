import React, { useState } from 'react';
import { SeoHead } from '../components/common/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { Mail, MessageSquare, Send, CheckCircle2, Clock } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

interface ContactViewProps {
  onNavigate: (path: string) => void;
}

export const ContactView: React.FC<ContactViewProps> = ({ onNavigate }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Print on Demand / Printify Question');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    
    setIsSubmitting(true);
    setError('');
    
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, topic, message })
      });
      
      if (!response.ok) {
        throw new Error('Failed to submit message');
      }
      
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20">
      <SeoHead
        title="Contact Bennie Tay | Questions & Feedback"
        description="Contact Bennie Tay for resource questions, website agency partnerships, collaborations, and online business experiment feedback."
        canonicalPath="/contact"
      />

      <Breadcrumbs
        items={[
          { label: 'Contact & Inquiries' },
        ]}
        onNavigate={onNavigate}
      />

      <header className="my-8 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
          <Mail className="w-3.5 h-3.5 text-emerald-600" />
          <span>Direct Contact</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
          Questions, Feedback & Collaboration
        </h1>

        <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl">
          Have a question about a guide, found an update to a tool's feature, or want to discuss a collaboration or website project? Send a note and we’ll route it to the right next step.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 my-8">
        
        {/* Info Sidebar */}
        <div className="md:col-span-5 space-y-6">
          <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Direct Email Reachout</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Prefer writing a direct email from your inbox? You can send messages directly to:
            </p>
            <a href={`mailto:${siteConfig.contactEmail}`} className="block p-3 bg-white border border-slate-200 rounded-xl font-mono text-xs text-indigo-700 font-semibold select-all hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
              {siteConfig.contactEmail}
            </a>
            <div className="text-xs text-slate-500 flex items-center gap-1.5 pt-2 border-t border-slate-200">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Typical response time: 24–48 hours</span>
            </div>
          </div>

          <div className="p-6 bg-emerald-50/60 border border-emerald-200 rounded-2xl space-y-2">
            <h4 className="text-sm font-bold text-emerald-950">Commercial Note</h4>
            <p className="text-xs text-emerald-900/80 leading-relaxed">
              For collaborations, partnerships, or tool updates, email us. We do not accept paid guest posts or sponsored placements for software we have not actively tested. All reviews remain editorially independent.
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="md:col-span-7">
          <div className="p-6 sm:p-8 bg-white border border-slate-200 rounded-2xl shadow-xs">
            {submitted ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Message Received!</h3>
                <p className="text-sm text-slate-600 max-w-sm mx-auto">
                  Thank you for reaching out, <strong>{name}</strong>. Your message regarding <em>"{topic}"</em> has been logged. We will review and reply to <strong>{email}</strong> shortly.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                  }}
                  className="px-5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="text-base font-bold text-slate-900 mb-2">
                  Send a Note
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alex Miller"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="alex@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Subject / Topic
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="Print on Demand / Printify Question">Print on Demand / Printify Question</option>
                    <option value="Etsy Integration & Store Setup">Etsy Integration & Store Setup</option>
                    <option value="Desk Mat Case Study Feedback">Desk Mat Case Study Feedback</option>
                    <option value="Tool Review Suggestion">Tool Review Suggestion</option>
                    <option value="Collaboration / Partnership">Collaboration / Partnership</option>
                    <option value="Website Agency Project">Website Agency Project</option>
                    <option value="General Question / Feedback">General Question / Feedback</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="How can we help? Tell us about your question or feedback..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  ></textarea>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 active:bg-slate-950 transition-colors shadow-xs disabled:opacity-70"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
