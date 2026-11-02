import React, { useState } from 'react';
import { motion } from 'motion/react';
import { SeoHead } from '../components/common/SeoHead';
import { AffiliateDisclosureNotice } from '../components/common/AffiliateDisclosureNotice';
import { getAllPrograms } from '../services/programService';
import { ProgramConfig } from '../types';
import { 
  Search, 
  ArrowRight, 
  ExternalLink, 
  Star, 
  CheckCircle2, 
  Sparkles, 
  Layers,
  Filter
} from 'lucide-react';
import { trackingService } from '../services/trackingService';
import { affiliateOSPublicService } from '../services/affiliateOSPublicService';
import { usePartnerAvailability } from '../hooks/usePartnerAvailability';
import { getEffectiveToolUrl } from '../config/affiliateConfig';

const launchStack = [
  ['salehoo', 'SaleHoo', 'Research wholesalers and dropshipping suppliers before paying for inventory.'],
  ['printify', 'Printify', 'Create and fulfil products without holding inventory.'],
  ['printful', 'Printful', 'Compare premium fulfilment and branded apparel.'],
  ['shopify', 'Shopify', 'Own the storefront and customer relationship.'],
  ['leadpages', 'Leadpages', 'Capture email leads with a focused landing page.'],
  ['bluehost', 'Bluehost', 'Launch a familiar WordPress content site.'],
  ['namecheap', 'Namecheap', 'Register a domain and manage DNS settings.'],
] as const;

/**
 * A merchant action uses the owner-configured tracked destination.
 * The merchant confirms earnings separately from click tracking.
 */
const MerchantOutboundLink: React.FC<{program:ProgramConfig}> = ({program}) => {
  const {active: hasAffiliate} = usePartnerAvailability(program.slug);
  const destination = getEffectiveToolUrl(program.slug,{placement:'tools-directory-card'});
  return <a href={destination} target="_blank"
    rel="sponsored nofollow noopener noreferrer"
    onClick={() => trackingService.trackAffiliateClick({
      toolSlug: program.slug,toolName: program.name,ctaPosition:'tools-directory-card',
      targetUrl:destination,isAffiliate:hasAffiliate,
    })}>
    {hasAffiliate ? 'Visit '+program.name+' partner link' : 'Visit '+program.name+' website'}
    <ExternalLink className="w-3.5 h-3.5"/>
  </a>;
};

interface ToolsDirectoryViewProps {
  onNavigate: (path: string) => void;
}

export const ToolsDirectoryView: React.FC<ToolsDirectoryViewProps> = ({ onNavigate }) => {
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
    { id: 'ecommerce', label: 'Suppliers & Storefront' },
    { id: 'creator-tools', label: 'Design & Visuals' },
  ];

  const filteredPrograms = allPrograms.filter((prog) => {
    const matchesCategory = selectedCategory === 'all' || prog.categorySlug === selectedCategory;
    const matchesSearch = 
      prog.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prog.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prog.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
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
    <div className="commerce-refresh tools-directory-view min-h-screen">
      <SeoHead
        title="Recommended Creator & Ecommerce Tools Stack (2026) | Bennie Tay"
        description="Compare POD production, ecommerce storefronts and creator software, then visit the right official provider through configured partner links when available."
        canonicalPath="/tools"
      />

      <AffiliateDisclosureNotice />

      {/* Directory Hero */}
      <section className="tools-directory-hero py-12 sm:py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 commerce-hero-split">
          <div className="space-y-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Software & supplier decisions</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
            Compare POD, Store & Creator Software
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Compare the provider that solves your current task. Visit its website when ready, or read the independent fit guide first. An official link is not automatically a commission-bearing referral.
          </p>

          {/* Search & Filter Controls */}
          <div className="pt-4 max-w-xl mx-auto space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="search"
                aria-label="Search recommended tools"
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
                  aria-pressed={selectedCategory === cat.id}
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
          <figure className="commerce-card bg-white p-4 lg:p-5">
            <img src="/visuals/provider-printify.svg" width="840" height="520" fetchPriority="high"
              alt="Illustrative tool-selection workflow: choose a product, compare provider quotes and test fulfilment"
              className="commerce-visual commerce-visual--wide"/>
            <figcaption className="commerce-illustration-caption mt-3">Provider decisions, illustrated. Read individual reviews for suitability and merchant terms.</figcaption>
          </figure>
        </div>
      </section>

      <section className="tools-stack-section py-10 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 p-7 sm:p-9 text-white">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-300">Find the right supplier or platform</span>
          <h2 className="mt-3 text-2xl sm:text-3xl font-black tracking-tight">Choose a provider that fits your task.</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">These recommendations are organised by sourcing and launch task. Use one or two that solve today’s bottleneck, then return to your numbers before expanding the stack.</p>
          <div className="tools-stack-list mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {orderedLaunchStack.map(([slug, name, description]) => (
              <a key={slug} href={'/' + slug} className="tools-stack-row rounded-2xl border border-slate-700 bg-slate-800/70 p-4 hover:bg-slate-800 hover:border-indigo-400 transition-colors">
                <img src={'/visuals/provider-' + slug + '.svg'} loading="lazy" width="840" height="520"
                  alt={name+' workflow illustration'} className="commerce-visual commerce-visual--wide mb-1" />
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-white">{name}</h3>
                  <ArrowRight className="w-4 h-4 text-indigo-300" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{description}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <p className="text-sm text-slate-600">Choose a software category, review its fit, then visit the provider. When an affiliate URL is configured, outbound buttons use that tracked destination; otherwise they go to the official site.</p>
      </div>

      {/* Directory Grid */}
      <section className="tools-directory-listing py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <p role="status" aria-live="polite" className="text-xs text-slate-600">{filteredPrograms.length} tool{filteredPrograms.length === 1 ? '' : 's'} match your filters.</p>
        {filteredPrograms.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center space-y-3">
            <h3 className="font-bold text-lg text-slate-900">No matching tools yet</h3>
            <p className="text-sm text-slate-600">Try a different keyword or view all tool categories.</p>
            <button type="button" className="text-indigo-700 underline font-semibold" onClick={() => {setSearchQuery('');setSelectedCategory('all');}}>Clear search and filters</button>
          </div>
        )}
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
                  <img src={'/visuals/provider-' + prog.slug + '.svg'} loading="lazy" width="840" height="520"
                    alt={prog.name+' decision workflow'} className="commerce-visual commerce-visual--wide mb-4"/>
                  <span className="tools-program-category">{prog.category}{prog.badge ? ` · ${prog.badge}` : ''}</span>
                  <h3>{prog.name}</h3>
                  <p className="tools-program-tagline">{prog.tagline}</p>
                </div>
                <p className="tools-program-best"><strong>Useful for</strong> {prog.bestFor}</p>
                <ul className="tools-program-benefits">
                  {prog.benefits.slice(0, 2).map((benefit, i) => <li key={i}>{benefit.title}</li>)}
                </ul>
                <div className="tools-program-actions">
                  <MerchantOutboundLink program={prog} />
                  <button
                    type="button"
                    onClick={() => handleProgramNavigate(prog)}
                    className="tools-review-link"
                    aria-label={`Read the independent ${prog.name} suitability guide`}
                  >
                    <span>Compare features first</span><ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        <p className="text-sm text-slate-500">Software pricing, eligibility and merchant terms can change. Review the provider's terms before purchasing.</p>
      </section>
    </div>
  );
};
