import React from 'react';
import { SeoHead } from '../components/common/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { ShieldCheck, Info, CheckCircle2 } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

interface AffiliateDisclosureViewProps {
  onNavigate: (path: string) => void;
}

export const AffiliateDisclosureView: React.FC<AffiliateDisclosureViewProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20">
      <SeoHead
        title="Affiliate & Commercial Disclosure Policy | Bennie Tay Resources"
        description="Our comprehensive disclosure policy regarding affiliate partnerships, referral links, editorial integrity, and how we monetize resources.bennietay.com."
        canonicalPath="/affiliate-disclosure"
      />

      <Breadcrumbs
        items={[
          { label: 'Affiliate & Commercial Disclosure' },
        ]}
        onNavigate={onNavigate}
      />

      <header className="my-8 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
          <span>Transparency & FTC Compliance</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
          Affiliate Disclosure & Editorial Policy
        </h1>

        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Last Updated: February 2026
        </p>
      </header>

      <div className="prose prose-slate max-w-none space-y-8 text-slate-700 leading-relaxed text-base sm:text-lg">
        <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl text-sm text-amber-950 space-y-2">
          <strong>Summary for Readers:</strong>
          <p>
            Some of the links on <strong>resources.bennietay.com</strong> are affiliate or referral links. This means that if you click on one of these links and create an account, purchase a plan, or place an order, Bennie Tay may earn an affiliate commission at <strong>no additional cost to you</strong>.
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">1. How Affiliate Links Work</h2>
          <p>
            When you click on an affiliate link on this website (such as our referral links for <strong>Printify</strong>), a tracking parameter (or cookie) is placed on your device to let the merchant know that you discovered their platform through our website.
          </p>
          <p>
            If you subsequently sign up or make a purchase, the merchant compensates us with a referral fee. This commission helps cover the hosting costs, research time, tool subscriptions, and physical sample purchases required to test and document these workflows.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">2. Editorial Independence & Integrity</h2>
          <p>
            Our recommendations are based strictly on practical testing, software capabilities, pricing fairness, and genuine utility for creators.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base">
            <li>We do not accept payment to write positive reviews for tools we believe are inferior or deceptive.</li>
            <li>If a tool has drawbacks, limitations, or customer service bottlenecks, we openly highlight them in our "Pros & Cons" sections.</li>
            <li>We clearly identify tools that do not have affiliate programs (such as standard marketplace tools) alongside affiliate partners when they are the best solution for the user.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">3. Specific Partner Disclosures</h2>
          <p>
            <strong>Printify Referral Program:</strong> Bennie Tay participates in the Printify referral program. When visitors register an account or subscribe to Printify Premium through our links, we may receive a commission based on their partner terms.
          </p>
          <p><strong>Hostinger referral:</strong> Hostinger links on this site may contain an owner-provided referral code. If you purchase through them, Bennie Tay may earn compensation. Any savings, commission eligibility, pricing, renewal rates and plan benefits are determined by Hostinger, not this website.</p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">4. Realistic Expectations & No Guarantees</h2>
          <p>
            We strictly avoid exaggerated income claims or "get rich quick" promises. Building an online business, print-on-demand store, or ecommerce brand requires consistent effort, product research, high-quality design work, customer service, and market testing. Results vary depending on niche selection, design quality, and marketing execution.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">5. Questions?</h2>
          <p>
            If you have any questions regarding our affiliate partnerships, disclosure practices, or testing methodology, please email us at{' '}
            <a href={`mailto:${siteConfig.contactEmail}`} className="text-emerald-700 font-bold underline">
              {siteConfig.contactEmail}
            </a>.
          </p>
        </section>
      </div>
    </div>
  );
};
