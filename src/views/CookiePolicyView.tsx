import React from 'react';
import { SeoHead } from '../components/common/SeoHead';
import { Shield } from 'lucide-react';
import { motion } from 'motion/react';

export const CookiePolicyView: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  return (
    <div className="w-full max-w-4xl mx-auto px-6 py-12 md:py-24">
      <SeoHead title="Cookie Policy" canonicalPath="/cookie-policy" />
      <div className="mb-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-sm font-semibold mb-6">
          <Shield className="w-4 h-4 text-indigo-500" />
          <span>Legal & Compliance</span>
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 font-display tracking-tight">
          Cookie Policy
        </h1>
        <p className="text-lg text-slate-600">Last updated: 4 November 2026</p>
      </div>
      <div className="prose prose-slate prose-lg max-w-none prose-headings:font-display prose-headings:font-bold prose-a:text-indigo-600">
        <h2>What Are Cookies</h2>
        <p>
          This site uses browser storage and may set a first-party session cookie after analytics consent. This page describes what is stored, what is sent to analytics services, and how to change your choice.
        </p>
        
        <h2>How We Use Cookies</h2>
        <p>
          Google Analytics and Pinterest tags load only after you accept analytics. Page-view and optional browser click telemetry are also sent only after consent. If you decline, these tools are not loaded and optional browser analytics events are not sent.
        </p>

        <h2>Managing Cookies</h2>
        <p>
          You can change your choice at any time using Cookie Preferences in the footer. Declining analytics does not affect site navigation, the calculator, or product downloads. Partner sites may apply their own cookies after you choose to visit them.
        </p>
        <button type="button" onClick={() => window.dispatchEvent(new Event('cookie-preferences-open'))} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Change cookie preferences</button>

        <h2>The Cookies We Set</h2>
        <ul>
          <li>
            <strong>Consent and session storage</strong>
            <p>The site stores your analytics choice in local storage. After consent, a first-party session cookie may connect accepted page views with a partner referral click for up to 30 minutes. The browser also keeps a short-lived session identifier for page attribution.</p>
          </li>
        </ul>

        <h2>Third Party Cookies</h2>
        <p>
          Analytics tags are loaded only after consent. Affiliate referral clicks are processed by our server when you select an active affiliate link so the partner can receive a referral identifier. This click record can include the page, placement, browser user agent, and a one-way hashed IP address; it is separate from Google Analytics consent and is described here so the behavior is clear.
        </p>
        <ul>
          <li>
            <p><strong>Google Analytics:</strong> After consent, we send page views and events such as calculator use, article engagement, affiliate clicks, and checkout activity. Calculator amounts, contact details, and unverified purchases are not sent.</p>
          </li>
          <li>
            <p><strong>Pinterest:</strong> The Pinterest tag loads only after analytics consent and may collect usage information according to Pinterest's terms and your account settings.</p>
          </li>
          <li>
            <p><strong>Partner tracking:</strong> After you follow a tracked partner link, the partner may place its own cookie or use another attribution method under its own privacy policy.</p>
          </li>
        </ul>

        <h2>More Information</h2>
        <p>
          If you are looking for more information, you can contact us via email at <a href="mailto:support@bennietay.com">support@bennietay.com</a>
        </p>
      </div>
    </div>
  );
};
