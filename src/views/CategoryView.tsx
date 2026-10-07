import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  Palette, 
  Globe, 
  Layers, 
  BookOpen, 
  Clock, 
  ArrowRight, 
  Search, 
  Filter,
  Sparkles,
  ChevronRight,
  Lightbulb,
  Check,
  Tag,
  Zap,
  TrendingUp,
  X
} from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { ToolCard } from '../components/common/ToolCard';
import { toolsRegistry } from '../config/affiliateConfig';
import { allGuides } from '../data/guidesData';
import { categoriesList } from '../config/siteConfig';
import { CategoryId } from '../types';

interface CategoryViewProps {
  categoryId?: CategoryId | 'all';
  onNavigate: (path: string) => void;
}

export const CategoryView: React.FC<CategoryViewProps> = ({ categoryId = 'all', onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>(categoryId === 'all' ? 'all' : categoryId);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const categoryMeta = categoriesList.find((c) => c.id === categoryId);

  // Extract all unique tags
  const allTags = useMemo(() => {
    const set = new Set<string>();
    allGuides.forEach((g) => g.tags?.forEach((t) => set.add(t)));
    return Array.from(set).slice(0, 8);
  }, []);

  // Filter guides
  const filteredGuides = useMemo(() => {
    return allGuides.filter((guide) => {
      const matchesCategory = selectedFilter === 'all' || guide.category === selectedFilter;
      const matchesTag = !selectedTag || guide.tags?.includes(selectedTag);
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = 
        q === '' ||
        guide.title.toLowerCase().includes(q) ||
        guide.excerpt.toLowerCase().includes(q) ||
        guide.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesTag && matchesSearch;
    });
  }, [selectedFilter, selectedTag, searchQuery]);

  // Lead story vs remaining
  const leadGuide = filteredGuides[0];
  const secondaryGuides = filteredGuides.slice(1);

  // Filter tools for current category
  const relevantTools = Object.values(toolsRegistry).filter((tool) => {
    if (selectedFilter === 'all') return true;
    return tool.category === selectedFilter;
  });

  const getPageTitle = () => {
    if (categoryId === 'ecommerce') return 'Ecommerce & Store Strategy';
    if (categoryId === 'creator-tools') return 'Creator & Design Software';
    if (categoryId === 'website-tools') return 'Website & Online Infrastructure';
    if (categoryId === 'print-on-demand') return 'Print on Demand Hub';
    return 'All Practical Guides & Resources';
  };

  const getPageDescription = () => {
    if (categoryMeta) return categoryMeta.description;
    return 'Browse our complete library of practical tutorials, software reviews, profit margin calculators, and real experiments for online businesses.';
  };

  // Category specific quick tip
  const getCategoryInsight = () => {
    if (selectedFilter === 'print-on-demand' || categoryId === 'print-on-demand') {
      return {
        badge: 'Fulfillment Metric',
        title: 'Sample Order Rule',
        text: 'Always order 1 physical test unit per provider to verify print alignment, color saturation, and packaging quality before publishing.',
      };
    }
    if (selectedFilter === 'ecommerce' || categoryId === 'ecommerce') {
      return {
        badge: 'Pricing Strategy',
        title: 'Fee Buffer Math',
        text: 'Always add $0.45 listing/fixed fee + 9.5% combined transaction and processing fees into your base margin formula.',
      };
    }
    if (selectedFilter === 'creator-tools' || categoryId === 'creator-tools') {
      return {
        badge: 'Asset Standard',
        title: '300 DPI Vector Requirement',
        text: 'Export artwork in 300 DPI RGB PNG format at minimum 4000x4000px resolution to prevent pixelated print results.',
      };
    }
    return {
      badge: 'Architecture Tip',
      title: 'Minimalist Tech Stack',
      text: 'Start with simple static hosting and managed domains before adding complex subscriptions or heavy backend plugins.',
    };
  };

  const currentInsight = getCategoryInsight();

  return (
    <div className="category-library-view max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 space-y-10">
      <SeoHead
        title={getPageTitle()}
        description={getPageDescription()}
        canonicalPath={categoryId === 'all' ? '/guides' : `/${categoryId}`}
      />

      <Breadcrumbs
        items={[
          { label: 'Resources', path: '/guides' },
          { label: getPageTitle() },
        ]}
        onNavigate={onNavigate}
      />

      {/* =========================================================================
          CATEGORY HERO HEADER
          ========================================================================= */}
      <div className="my-4 space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
          <span>Practical Resources Library</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
          {getPageTitle()}
        </h1>

        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          {getPageDescription()}
        </p>
      </div>

      {/* =========================================================================
          INTERACTIVE SEARCH & BENTO FILTER TOOLBAR
          ========================================================================= */}
      <div className="category-filter-panel p-5 sm:p-6 bg-white border border-slate-200/90 rounded-3xl shadow-2xs space-y-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          
          {/* Category Pill Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedFilter('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedFilter === 'all'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              All Topics ({allGuides.length})
            </button>
            {categoriesList.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedFilter(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedFilter === cat.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search guides, topics, tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:outline-none placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Quick Tag Chips Bar */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400 mr-1 flex items-center gap-1">
            <Tag className="w-3 h-3" /> Quick Tags:
          </span>
          {allTags.map((tag) => {
            const isSelected = selectedTag === tag;
            return (
              <button
                key={tag}
                onClick={() => setSelectedTag(isSelected ? null : tag)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                  isSelected
                    ? 'bg-indigo-100 text-indigo-800 font-bold border border-indigo-200'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/60'
                }`}
              >
                #{tag}
              </button>
            );
          })}
          {selectedTag && (
            <button
              onClick={() => setSelectedTag(null)}
              className="text-[11px] font-bold text-rose-600 hover:underline ml-2"
            >
              Clear tag filter
            </button>
          )}
        </div>
      </div>

      {/* =========================================================================
          MAGAZINE BENTO GRID SYSTEM FOR GUIDES
          ========================================================================= */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Articles & Step-by-Step Tutorials ({filteredGuides.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Showing {filteredGuides.length} matching resources
          </span>
        </div>

        {filteredGuides.length > 0 ? (
          <div className="space-y-6">
            
            {/* Top Bento Row: 8-col Lead Story + 4-col Strategic Insight */}
            <div className="category-feature-layout grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Lead Feature Story Card (Col span 12 lg:col-span-8) */}
              {leadGuide && (
                <motion.div
                  whileHover={{ y: -5, scale: 1.01, transition: { duration: 0.2 } }}
                  onClick={() => {
                    onNavigate(`/${leadGuide.slug}`);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="category-feature-story lg:col-span-8 p-8 bg-white border border-slate-200/90 rounded-3xl shadow-2xs hover:border-indigo-300 hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden"
                >
                  {leadGuide.coverImage && (
                    <figure className="category-feature-media">
                      <img
                        src={leadGuide.coverImage}
                        alt={leadGuide.coverAlt || leadGuide.title}
                        loading="eager"
                      />
                    </figure>
                  )}
                  <div className="category-feature-copy">
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100 font-mono">
                          {leadGuide.category.replace('-', ' ')}
                        </span>
                        {leadGuide.featured && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 bg-amber-50 text-amber-800 rounded-full border border-amber-200">
                            Flagship Resource
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5 text-slate-400" /> {leadGuide.readTimeMinutes} min read
                      </span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight">
                      {leadGuide.title}
                    </h3>

                    <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
                      {leadGuide.excerpt}
                    </p>

                    {leadGuide.tags && leadGuide.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-5">
                        {leadGuide.tags.map((t, i) => (
                          <span key={i} className="text-xs px-2.5 py-1 rounded-lg bg-slate-50 text-slate-600 border border-slate-100">
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-indigo-600">
                    <span>Read Complete Tutorial</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.div>
              )}

              {/* Strategic Takeaway / Insight Card (Col span 12 lg:col-span-4) */}
              <motion.div
                whileHover={{ y: -5, scale: 1.01, transition: { duration: 0.2 } }}
                className="category-insight lg:col-span-4 p-8 bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-3xl shadow-lg border border-slate-800 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center mb-4">
                    <Lightbulb className="w-5 h-5 text-indigo-400" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 bg-indigo-900/60 px-2.5 py-1 rounded-full inline-block mb-3">
                    {currentInsight.badge}
                  </span>
                  <h4 className="text-lg font-bold text-white leading-snug">
                    {currentInsight.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-300 mt-2.5 leading-relaxed">
                    "{currentInsight.text}"
                  </p>
                </div>

                <div className="pt-5 mt-5 border-t border-slate-800 flex items-center justify-between text-xs text-indigo-300 font-semibold">
                  <span>Practical planning note</span>
                  <div className="w-6 h-6 rounded-full bg-slate-800 text-indigo-300 flex items-center justify-center">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                </div>
              </motion.div>

            </div>

            {/* Secondary Bento Grid (3-Column Varied Cards with Motion) */}
            {secondaryGuides.length > 0 && (
              <div className="category-guide-list grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {secondaryGuides.map((guide) => (
                  <motion.div
                    key={guide.id}
                    whileHover={{ y: -5, scale: 1.01, transition: { duration: 0.2 } }}
                    onClick={() => {
                      onNavigate(`/${guide.slug}`);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="category-guide-row p-7 bg-white border border-slate-200/90 rounded-3xl shadow-2xs hover:border-slate-300 hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between group"
                  >
                    {guide.coverImage && (
                      <figure className="category-guide-media">
                        <img
                          src={guide.coverImage}
                          alt={guide.coverAlt || guide.title}
                          loading="lazy"
                        />
                      </figure>
                    )}
                    <div className="category-guide-copy">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 bg-slate-100 text-slate-700 rounded-full font-mono">
                          {guide.category.replace('-', ' ')}
                        </span>
                        <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                          <Clock className="w-3 h-3" /> {guide.readTimeMinutes} min
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug">
                        {guide.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                        {guide.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-600">
                      <span>Read Guide</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

          </div>
        ) : (
          <div className="py-16 text-center bg-white rounded-3xl border border-slate-200/90 p-8 shadow-2xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">No matching articles found</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
              Try adjusting your search query or reset the filter parameters.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedFilter('all');
                setSelectedTag(null);
              }}
              className="mt-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* =========================================================================
          CATEGORY RECOMMENDED TOOLS BENTO GRID
          ========================================================================= */}
      {relevantTools.length > 0 && (
        <div className="mt-16 pt-12 border-t border-slate-200/80 space-y-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 inline-block px-2.5 py-1 rounded-md mb-2">
              Recommended Software
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Tested Software for {getPageTitle()}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Production-ready platforms to streamline your workflow with verified referral links.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relevantTools.map((tool) => (
              <ToolCard
                key={tool.slug}
                tool={tool}
                trackingPlacement={`category-${categoryId}-${tool.slug}`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
