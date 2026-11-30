import React from 'react';
import { Catalogue } from './MarketplaceView';
import { SeoHead } from '../components/common/SeoHead';
import { AffiliateDisclosureNotice } from '../components/common/AffiliateDisclosureNotice';
import { LeadMagnetsSection } from '../components/common/LeadMagnetsSection';
import { ServiceCTA } from '../components/common/ServiceCTA';
import { Search, ArrowRight, Sparkles } from 'lucide-react';
import { affiliateOSPublicService } from '../services/affiliateOSPublicService';
import { PartnerOpportunities } from '../components/common/PartnerOpportunities';
import { HostingerReferralLink } from '../components/common/HostingerReferralLink';
import { useHostingerLink } from '../config/hostingerReferral';

const launchStack = [
  ['printify', 'Printify', 'Create and fulfil products without holding inventory.'],
  ['printful', 'Printful', 'Compare premium fulfilment and branded apparel.'],
  ['shopify', 'Shopify', 'Own the storefront and customer relationship.'],
  ['leadpages', 'Leadpages', 'Capture email leads with a focused landing page.'],
  ['bluehost', 'Bluehost', 'Launch a familiar WordPress content site.'],
  ['namecheap', 'Namecheap', 'Register a domain and manage DNS settings.'],
] as const;

interface ToolsDirectoryViewProps {
  onNavigate: (path: string) => void;
}

export const ToolsDirectoryView: React.FC<ToolsDirectoryViewProps> = () => {
  const { ready } = useHostingerLink();
  const selectedCategory=new URLSearchParams(window.location.search).get('category')||'all';
  const searchQuery=new URLSearchParams(window.location.search).get('q')||'';

  const merchandising = affiliateOSPublicService.getConfig().adaptiveMerchandising;
  const orderedLaunchStack = [...launchStack].sort((a, b) => {
    const preferred = merchandising.enabled ? merchandising.recommendedProgram : null;
    if (!preferred) return 0;
    if (a[0] === preferred && b[0] !== preferred) return -1;
    if (b[0] === preferred && a[0] !== preferred) return 1;
    return 0;
  });

  return (
    <div className="tools-directory-view market-directory min-h-screen">
      <SeoHead
        title="Business Software & Ecommerce Tool Directory | Bennie Tay"
        description="Browse research-led software tools for CRM, lead generation, ecommerce, website operations, and online sellers."
        canonicalPath="/tools"
      />

      <AffiliateDisclosureNotice />

      <section className="max-w-7xl mx-auto px-4 py-5"><a href="/calculators" className="block rounded-xl border border-indigo-200 bg-indigo-50 p-4 font-bold text-indigo-900">Explore free business calculators — compare supplier costs, pricing and royalties →</a></section>
      {/* Directory Hero */}
      <section className="tools-directory-hero py-12 sm:py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-center max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Curated Software Architecture</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
            Recommended Tools & Software Stack
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Start with the job to be done: research demand, protect your margins, create the product, publish the offer, capture interest, and improve from measured clicks.
          </p>

        </div>
      </section>

      <div className="market-page"><Catalogue/></div>
      {selectedCategory === 'all' && !searchQuery.trim() && <section className="tools-stack-section py-10 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 p-7 sm:p-9 text-white">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-300">Start with the 6-tool stack</span>
          <h2 className="mt-3 text-2xl sm:text-3xl font-black tracking-tight">Choose the next action, not another subscription.</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">These recommendations are organised by launch task. Use one or two that solve today’s bottleneck, then return to your numbers before expanding the stack.</p>
          <div className="tools-stack-list mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {orderedLaunchStack.map(([slug, name, description]) => (
              <a key={slug} href={'/' + slug} className="tools-stack-row rounded-2xl border border-slate-700 bg-slate-800/70 p-4 hover:bg-slate-800 hover:border-indigo-400 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-white">{name}</h3>
                  <ArrowRight className="w-4 h-4 text-indigo-300" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{description}</p>
              </a>
            ))}
          </div>
        </div>
      </section>}

      {selectedCategory === 'all' && !searchQuery.trim() && <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-labelledby="hosting-directory-feature">
        <div className="rounded-3xl border border-indigo-200 bg-indigo-50/70 p-7 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-7">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-widest font-bold text-indigo-700">Hosting & website tools · Partner resource</p>
            <h2 id="hosting-directory-feature" className="text-2xl sm:text-3xl font-black text-slate-900 mt-3">Explore Hostinger hosting options</h2>
            <p className="text-sm text-slate-600 leading-relaxed mt-3">Review web, cloud and VPS hosting plus the AI website builder. Compare requirements, limitations, and renewal terms before paying.</p>
            <p className="text-xs text-slate-500 mt-4">{ready ? 'Affiliate disclosure: Purchases through this link may earn us a commission at no additional cost to you.' : 'Official provider link; referral not configured.'}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 md:justify-end">
            <a href="/hostinger" className="inline-flex items-center rounded-xl border border-indigo-200 bg-white px-5 py-3 text-sm font-bold text-indigo-900 hover:bg-indigo-100">Read the guide</a>
            <HostingerReferralLink placement="tools-hostinger-feature" className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-800">See current plans</HostingerReferralLink>
          </div>
        </div>
      </section>}
      {/* Official merchant links unless verified referrals exist. */}
      {selectedCategory === 'all' && !searchQuery.trim() && <PartnerOpportunities />}

      <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Lead Magnet CTA */}
        <LeadMagnetsSection />

        {/* Agency Service CTA */}
        <ServiceCTA context="pod" placement="tools-directory-bottom" />
      </section>
    </div>
  );
};
