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
        <p className="text-lg text-slate-600">Last updated: {new Date().toLocaleDateString()}</p>
      </div>
      <div className="prose prose-slate prose-lg max-w-none prose-headings:font-display prose-headings:font-bold prose-a:text-indigo-600">
        <h2>What Are Cookies</h2>
        <p>
          As is common practice with almost all professional websites, this site uses cookies, which are tiny files that are downloaded to your computer, to improve your experience. This page describes what information they gather, how we use it, and why we sometimes need to store these cookies.
        </p>
        
        <h2>How We Use Cookies</h2>
        <p>
          We use cookies for a variety of reasons detailed below. You can choose to accept or decline analytics and tracking cookies via our cookie consent banner. Essential cookies, which are required for the website to function properly, cannot be disabled.
        </p>

        <h2>Managing Cookies</h2>
        <p>
          You can manage your cookie preferences at any time. You can also prevent the setting of cookies by adjusting the settings on your browser (see your browser Help for how to do this). Note that disabling certain cookies may affect the functionality of some third-party integrations (like embedded videos or interactive widgets).
        </p>

        <h2>The Cookies We Set</h2>
        <ul>
          <li>
            <strong>Site Preferences & Consent Cookies (Essential)</strong>
            <p>We use local storage and essential cookies to remember your consent preferences and basic site settings.</p>
          </li>
        </ul>

        <h2>Third Party Cookies</h2>
        <p>
          With your consent, we use cookies provided by trusted third parties.
        </p>
        <ul>
          <li>
            <p><strong>Google Analytics:</strong> We use Google Analytics to understand how you use the site and ways that we can improve your experience. These cookies may track things such as how long you spend on the site and the pages that you visit.</p>
          </li>
          <li>
            <p><strong>Affiliate Tracking:</strong> When you click on an affiliate link on this site and visit a partner merchant, the merchant may place a cookie on your browser to track any sales for purposes of assigning commissions.</p>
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
