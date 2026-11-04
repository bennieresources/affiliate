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
          Last Updated: 4 November 2026
        </p>
      </header>

      <div className="prose prose-slate max-w-none space-y-8 text-slate-700 leading-relaxed text-base sm:text-lg">
        <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl text-sm text-amber-950 space-y-2">
          <strong>Summary for Readers:</strong>
          <p>
            Where a current affiliate or referral relationship is active, a link is identified as such. If you use that link and the merchant records a qualifying signup or purchase, Bennie Tay may earn a commission at <strong>no additional cost to you</strong>. Other links go directly to the provider without affiliate tracking.
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">1. How Affiliate Links Work</h2>
          <p>
            A disclosed affiliate link may include a tracking parameter or cookie so the provider can attribute a qualifying action to this website. Availability and attribution depend on the provider's current program and terms.
          </p>
          <p>For an active tracked link, our server records the outbound click and generates a referral ID for the partner. Google Analytics events are sent only after analytics consent. A click is not a conversion or commission, and no earnings are inferred from click counts.</p>
          <p>
            A click does not guarantee a commission. The provider determines whether an action qualifies and reports any resulting commission. We do not claim personal testing or purchases unless a guide explicitly describes that work.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">2. Editorial Independence & Integrity</h2>
          <p>
            Our guides compare tools using the information and research described on each page. A recommendation does not imply that we have personally tested every product or feature.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base">
            <li>We do not accept payment to write positive reviews for tools we believe are inferior or deceptive.</li>
            <li>If a tool has drawbacks, limitations, or customer service bottlenecks, we openly highlight them in our "Pros & Cons" sections.</li>
            <li>Affiliate status does not determine whether a tool is included. We may link directly to a provider when no affiliate referral destination is configured.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">3. Specific Partner Disclosures</h2>
          <p>Specific relationships can change. Any active affiliate relationship is disclosed next to the relevant link; please check the provider's current terms before signing up.</p>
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
