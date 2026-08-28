import React, { useState } from 'react';
import { motion } from 'motion/react';
import { SeoHead } from '../components/common/SeoHead';
import { AffiliateDisclosureNotice } from '../components/common/AffiliateDisclosureNotice';
import { getAllPrograms } from '../services/programService';
import { ProgramConfig } from '../types';
import { LeadMagnetsSection } from '../components/common/LeadMagnetsSection';
import { ServiceCTA } from '../components/common/ServiceCTA';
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

interface ToolsDirectoryViewProps {
  onNavigate: (path: string) => void;
}

export const ToolsDirectoryView: React.FC<ToolsDirectoryViewProps> = ({ onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const allPrograms = Object.values(getAllPrograms());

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
    <div className="min-h-screen bg-[#f8fafc]">
      <SeoHead
        title="Recommended Creator & Ecommerce Tools Stack (2026) | Bennie Tay"
        description="Curated tools for print-on-demand fulfillment, graphic design, mockup rendering, Etsy SEO keyword research, and independent ecommerce storefronts."
        canonicalPath="/tools"
      />

      <AffiliateDisclosureNotice />

      {/* Directory Hero */}
      <section className="py-12 sm:py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-center max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Curated Software Architecture</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
            Recommended Tools & Software Stack
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            The exact software programs and platforms I use and recommend for building profitable print-on-demand operations, creating design assets, and scaling ecommerce revenue.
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

      {/* Directory Grid */}
      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredPrograms.map((prog, index) => {

            return (
              <motion.div
                key={prog.slug}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between space-y-6 group"
              >
                <div className="space-y-4">
                  {/* Top Row: Icon, Category & Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white font-black text-lg flex items-center justify-center shadow-xs">
                      {prog.name.charAt(0)}
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                        {prog.category}
                      </span>
                      {prog.badge && (
                        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full inline-block mt-0.5">
                          {prog.badge}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Tagline */}
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {prog.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                      {prog.tagline}
                    </p>
                  </div>

                  {/* Best For Box */}
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-700 space-y-1">
                    <span className="font-bold text-slate-900 block">Best For:</span>
                    <p className="leading-relaxed text-slate-600">{prog.bestFor}</p>
                  </div>

                  {/* Quick Feature Checkmarks */}
                  <div className="space-y-1.5 pt-1 text-xs text-slate-700">
                    {prog.benefits.slice(0, 2).map((b, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="line-clamp-1">{b.title}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Actions: View Program Landing Page vs Visit Link */}
                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <button
                    onClick={() => handleProgramNavigate(prog)}
                    className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Read Full Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Lead Magnet CTA */}
        <LeadMagnetsSection />

        {/* Agency Service CTA */}
        <ServiceCTA context="pod" placement="tools-directory-bottom" />
      </section>
    </div>
  );
};
