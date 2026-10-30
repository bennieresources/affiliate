import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { SeoHead } from '../components/common/SeoHead';
import { AffiliateDisclosureNotice } from '../components/common/AffiliateDisclosureNotice';
import { getAllPrograms } from '../services/programService';
import { ProgramConfig } from '../types';
import { LeadMagnetsSection } from '../components/common/LeadMagnetsSection';
import { ServiceCTA } from '../components/common/ServiceCTA';
import { Search, ArrowRight, ExternalLink } from 'lucide-react';
import { trackingService } from '../services/trackingService';
import { affiliateOSPublicService } from '../services/affiliateOSPublicService';
import { PartnerOpportunities } from '../components/common/PartnerOpportunities';
import { usePartnerAvailability } from '../hooks/usePartnerAvailability';
import { getEffectiveToolUrl } from '../config/affiliateConfig';

const DirectoryMerchantLink: React.FC<{ program: ProgramConfig }> = ({ program }) => {
  const { active } = usePartnerAvailability(program.slug);
  const isTrackedPartner = program.isAffiliate !== false;
  const destination = isTrackedPartner ? getEffectiveToolUrl(program.slug, { placement: 'tools-directory', article: '/tools' }) : program.standardUrl;
  return <a href={destination} target="_blank" rel={isTrackedPartner ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer"}
    onClick={() => trackingService.trackAffiliateClick({ toolSlug: program.slug, toolName: program.name, ctaPosition: 'tools-directory', targetUrl: destination, isAffiliate: isTrackedPartner })}>
    {isTrackedPartner ? (active ? 'Visit via referral' : 'Check availability') : 'Official site'}<ExternalLink className="w-3.5 h-3.5" />
  </a>;
};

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

export const ToolsDirectoryView: React.FC<ToolsDirectoryViewProps> = ({ onNavigate }) => {
  const [customOffers,setCustomOffers] = useState<Array<{slug:string;name:string;description:string}>>([]);
  useEffect(() => { let live=true;
    fetch('/api/public/offers').then(r=>r.ok?r.json():{offers:[]}).then(data=>{if(live)setCustomOffers(Array.isArray(data.offers)?data.offers:[]);}).catch(()=>{});
    return () => {live=false;};
  }, []);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const merchandising = affiliateOSPublicService.getConfig().adaptiveMerchandising;
  const allPrograms = affiliateOSPublicService.orderPrograms(Object.values(getAllPrograms()));
  const orderedLaunchStack = [...launchStack].sort((a, b) => {
    const preferred = merchandising.enabled ? merchandising.recommendedProgram : null;
    if (!preferred) return 0;
    if (a[0] === preferred && b[0] !== preferred) return -1;
    if (b[0] === preferred && a[0] !== preferred) return 1;
    return 0;
  });

  const categories = [
    { id: 'all', label: 'All Tools' },
    { id: 'print-on-demand', label: 'Print on Demand' },
    { id: 'ecommerce', label: 'Marketplace & Storefront' },
    { id: 'creator-tools', label: 'Design & Visuals' },
  ];

  const filteredPrograms = allPrograms.filter((prog) => {
    const matchesCategory = selectedCategory === 'all' || prog.categorySlug === selectedCategory;
    const matchesSearch = 
      prog.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prog.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prog.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleProgramNavigate = (prog: ProgramConfig) => {
    trackingService.trackProgramToProgram({
      fromProgram: 'tools-directory',
      toProgram: prog.slug,
      ctaPosition: 'directory-card',
    });
    onNavigate(`/${prog.slug}`);
  };

  return (
    <div className="tools-directory-view min-h-screen">
      <SeoHead
        title="Recommended Creator & Ecommerce Tools Stack (2026) | Bennie Tay"
        description="The six-tool launch stack for Etsy research, product fulfilment, storefronts, lead capture, hosting, and SEO."
        canonicalPath="/tools"
      />

      <AffiliateDisclosureNotice />

      {/* Directory Hero */}
      <section className="tools-directory-hero py-12 sm:py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-center max-w-3xl">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
            Recommended Tools
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Compare tools for product research, fulfilment, storefronts, lead capture, hosting and SEO.
          </p>

          {/* Search & Filter Controls */}
          <div className="pt-4 max-w-xl mx-auto space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tools by name, category, or workflow..."
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-xs"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="tools-stack-section py-10 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="tools-stack-panel">
          <h2 className="text-2xl sm:text-3xl">Tools by launch task</h2>
          <p>Compare these options against the task you need to complete.</p>
          <div className="tools-stack-list mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {orderedLaunchStack.map(([slug, name, description]) => (
              <a key={slug} href={'/' + slug} className="tools-stack-row">
                <div className="flex items-center justify-between gap-2">
                  <h3>{name}</h3>
                  <ArrowRight className="w-4 h-4" />
                </div>
                <p>{description}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Configured affiliate programs use server-validated, tracked redirects. */}
      <PartnerOpportunities />

      {/* Directory Grid */}
      <section className="tools-directory-listing py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="tools-program-list">
          {filteredPrograms.map((prog, index) => {

            return (
              <motion.div
                key={prog.slug}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="tools-program-row group"
              >
                <div className="tools-program-summary">
                  <span className="tools-program-category">{prog.category}{prog.badge ? ` · ${prog.badge}` : ''}</span>
                  <h3>{prog.name}</h3>
                </div>
                <p className="tools-program-best"><strong>Useful for</strong> {prog.bestFor}</p>
                <ul className="tools-program-benefits">
                  {prog.benefits.slice(0, 2).map((benefit, i) => <li key={i}>{benefit.title}</li>)}
                </ul>
                <div className="tools-program-actions">
                  <button
                    onClick={() => handleProgramNavigate(prog)}
                    className="tools-review-link"
                  >
                    <span>Read the guide</span><ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <DirectoryMerchantLink program={prog} />
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4" aria-labelledby="choosing-software">
          <h2 id="choosing-software" className="text-2xl font-black text-slate-900">Before you subscribe</h2>
          <p className="text-sm text-slate-700 leading-relaxed">Before paying for software, identify the actual blocker. Test current product cost and marketplace fees with the <a href="/pod-profit-calculator" className="text-indigo-700 underline">free profit calculator</a>, and verify each supplier's real delivery costs and policies.</p>
          <p className="text-sm text-slate-700 leading-relaxed">Compare current official prices, renewal conditions, geographic availability, cancellation policies, integration limits and data-export options. A listing or official-site link does not establish an approved affiliate relationship. Recommendations are not revenue guarantees.</p>
          <p className="text-sm text-slate-700 leading-relaxed">For your next step, <a href="/free-pod-resources" className="text-indigo-700 underline">download the free POD starter kit</a>, or <a href="/toolkit" className="text-indigo-700 underline">compare the integrated 24-sheet workbook</a>.</p>
        </div>
        {customOffers.length > 0 && <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4" aria-label="Additional curated tools">
          <h2 className="text-2xl font-black text-slate-900">More curated tools</h2>
          <div className="grid sm:grid-cols-2 gap-4">{customOffers.map(offer=><article key={offer.slug} className="rounded-xl border border-slate-200 p-4">
            <h3 className="text-base font-bold text-slate-900">{offer.name}</h3><p className="text-sm text-slate-600 mt-2">{offer.description}</p>
            <a className="text-indigo-700 font-semibold underline mt-3 inline-block" href={'/offers/'+offer.slug}>Review this tool</a>
          </article>)}</div>
        </section>}
        {/* Lead Magnet CTA */}
        <LeadMagnetsSection />

        {/* Agency Service CTA */}
        <ServiceCTA context="pod" placement="tools-directory-bottom" />
      </section>
    </div>
  );
};
