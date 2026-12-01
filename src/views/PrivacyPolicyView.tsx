import React from 'react';
import { SeoHead } from '../components/common/SeoHead';
import { Shield } from 'lucide-react';
import { motion } from 'motion/react';


export const PrivacyPolicyView: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  return (
    <>
      <SeoHead title="Privacy Policy | Bennie Tay Resources" description="Privacy Policy for resources.bennietay.com" canonicalPath="/privacy" />
      <div className="w-full max-w-4xl mx-auto px-6 py-12 md:py-24">
      <div className="mb-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-sm font-semibold mb-6">
          <Shield className="w-4 h-4 text-indigo-500" />
          <span>Legal & Compliance</span>
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 font-display tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-lg text-slate-600">Last updated: {new Date().toLocaleDateString()}</p>
      </div>

      <div className="prose prose-slate prose-lg max-w-none prose-headings:font-display prose-headings:font-bold prose-a:text-indigo-600">
        <h2>1. Introduction</h2>
        <p>
          Welcome to Bennie Tay Resources. We respect your privacy and are committed to protecting your personal data. 
          This privacy policy will inform you as to how we look after your personal data when you visit our website 
          (regardless of where you visit it from) and tell you about your privacy rights and how the law protects you.
        </p>

        <h2>2. The Data We Collect About You</h2>
        <p>
          We may collect, use, store and transfer different kinds of personal data about you which we have grouped together as follows:
        </p>
        <ul>
          <li><strong>Identity Data</strong> includes first name, last name, username or similar identifier.</li>
          <li><strong>Contact Data</strong> includes email address.</li>
          <li><strong>Technical Data</strong> includes internet protocol (IP) address, your login data, browser type and version, time zone setting and location, browser plug-in types and versions, operating system and platform, and other technology on the devices you use to access this website.</li>
          <li><strong>Usage Data</strong> includes information about how you use our website, products and services.</li>
          <li><strong>Marketing and Communications Data</strong> includes your preferences in receiving marketing from us and our third parties and your communication preferences.</li>
        </ul>

        <h2>3. How We Use Your Personal Data</h2>
        <p>We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:</p>
        <ul>
          <li>Where we need to perform the contract we are about to enter into or have entered into with you (such as delivering a lead magnet).</li>
          <li>Where it is necessary for our legitimate interests (or those of a third party) and your interests and fundamental rights do not override those interests.</li>
          <li>Where we need to comply with a legal obligation.</li>
        </ul>

        <h3>Orders, delivery and optional reminders</h3><p>Stripe processes payments. We receive the information necessary to verify your order and deliver the purchased files. We retain order references and a private hashed email identifier to reconcile purchases and avoid inappropriate reminders. A purchase delivery email is transactional. Optional checkout reminders require separate consent at checkout and an active marketing subscription; you can withdraw marketing consent using the unsubscribe link. We do not automatically enrol you in marketing because you bought a workbook.</p><h2>4. Data Security</h2>
        <p>
          We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used, or accessed in an unauthorized way, altered, or disclosed.
        </p>

        <h2>5. Your Legal Rights</h2>
        <p>
          Under certain circumstances, you have rights under data protection laws in relation to your personal data, including the right to request access, correction, erasure, restriction, transfer, to object to processing, to portability of data and (where the lawful ground of processing is consent) to withdraw consent.
        </p>

        <h2>6. Contact Us</h2>
        <p>
          If you have any questions about this privacy policy or our privacy practices, please contact us at: <a href="mailto:support@bennietay.com">support@bennietay.com</a>
        </p>
      </div>
    </div>
    </>

  );
};
