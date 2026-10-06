import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { gsap } from 'gsap';
import { 
  ArrowRight, 
  Layers, 
  ShoppingBag, 
  Globe, 
  Sparkles, 
  Clock, 
  Calculator,
  ArrowUpRight,
  Check,
  ShieldCheck,
  Lightbulb,
  ChevronRight
} from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { adminDataService } from '../services/adminDataService';
import { allGuides as builtInGuides } from '../data/guidesData';
import { siteConfig } from '../config/siteConfig';
import { LeadMagnetsSection } from '../components/common/LeadMagnetsSection';
import { ServiceCTA } from '../components/common/ServiceCTA';
import { getEffectiveToolUrl } from '../config/affiliateConfig';

const launchPartnerCards = [
  { slug: 'printify', name: 'Printify', lane: 'Fulfillment', promise: 'Launch products without buying inventory first.' },
  { slug: 'printful', name: 'Printful', lane: 'Fulfillment', promise: 'Compare premium fulfilment and branded apparel options.' },
  { slug: 'shopify', name: 'Shopify', lane: 'Storefront', promise: 'Build an owned store and keep your customer relationship.' },
  { slug: 'leadpages', name: 'Leadpages', lane: 'Lead capture', promise: 'Turn a useful checklist into an email list.' },
  { slug: 'hostinger', name: 'Hostinger', lane: 'Hosting', promise: 'Publish a lean website with hosting and email infrastructure.' },
  { slug: 'bluehost', name: 'Bluehost', lane: 'Hosting', promise: 'Start a WordPress or content site with a familiar setup.' },
  { slug: 'everbee', name: 'EverBee', lane: 'Etsy research', promise: 'Research demand before spending time on designs.' },
  { slug: 'erank', name: 'eRank', lane: 'Etsy SEO', promise: 'Find and prioritise keywords for listings people can discover.' },
];

interface HomeViewProps {
  onNavigate: (path: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const pageRef = useRef<HTMLDivElement>(null);
  let allGuides = adminDataService.getGuides();
  if (!allGuides || allGuides.length === 0) {
    allGuides = builtInGuides;
  }
  const featuredGuide = allGuides.find((g) => g.featured) || allGuides[0];
  const secondaryGuides = allGuides.filter((g) => g.id !== featuredGuide.id);
  const leadEditorialGuide = secondaryGuides[0] || featuredGuide;
  const remainingGuides = secondaryGuides.slice(1, 6);
  // Interactive Quick Margin Estimator state in the Hero section
  const [calcRetail, setCalcRetail] = useState<number>(38);
  const [calcBaseCost, setCalcBaseCost] = useState<number>(14.5);
  const [calcShipping, setCalcShipping] = useState<number>(5.5);

  const totalCost = calcBaseCost + calcShipping;
  const etsyFees = calcRetail * 0.095 + 0.45; // ~6.5% transaction + 3% processing + $0.45 listing/fixed
  const netProfit = Math.max(0, calcRetail - totalCost - etsyFees);
  const netMarginPercent = Math.round((netProfit / calcRetail) * 100);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = gsap.context(() => {
      const sections = gsap.utils.toArray<HTMLElement>('[data-gsap-reveal]');
      gsap.fromTo(sections,
        { autoAlpha: 0, y: 22 },
        { autoAlpha: 1, y: 0, duration: .72, stagger: .08, ease: 'power3.out', clearProps: 'transform' }
      );
    }, pageRef);
    return () => context.revert();
  }, []);

  return (
    <div ref={pageRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16 pb-24">
      <SeoHead
        title="Build Your Online Business With Tested Tools | Bennie Tay Resources"
        description="A practical eight-tool stack for researching demand, creating products, capturing leads, launching a store, and publishing your online business."
        canonicalPath="/"
      />

      {/* Editorial hero: one clear promise and a useful interactive pricing tool. */}
      <section data-gsap-reveal className="home-hero grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -4, transition: { duration: 0.25, ease: 'easeOut' } }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="home-hero-copy lg:col-span-7 bg-transparent rounded-none border-0 p-0 sm:py-10 sm:pr-12 shadow-none flex flex-col justify-between relative overflow-hidden group"
        >
          <div className="space-y-6 relative z-10">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="hero-kicker inline-flex items-center gap-2 text-xs font-bold text-slate-900"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
              <span>Tested Practical Workflows & Software</span>
            </motion.div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-[1.12]">
              Start an Online Business{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600">
                With a Clear Plan
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Use one focused seven-day sprint to validate demand, choose a product, publish a simple offer, and start building an owned audience.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4">
              <motion.button
                id="hero-primary-cta"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => document.getElementById('free-launch-kit')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 rounded-2xl text-sm sm:text-base font-bold text-white bg-slate-900 hover:bg-slate-800 active:bg-slate-950 transition-all shadow-md cursor-pointer"
              >
                <span>Get the Free Launch Toolkit</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <button
                id="hero-secondary-cta"
                onClick={() => document.getElementById('launch-sprint')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 rounded-2xl text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer"
              >
                <span>See the 7-Day Plan</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          <div className="pt-8 mt-8 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 relative z-10">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-4 h-4 text-indigo-600" /> Free Open Tutorials • No Paywalls
            </span>
            <span className="hidden sm:inline text-slate-400">Updated {new Date().getFullYear()}</span>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -4, transition: { duration: 0.25, ease: 'easeOut' } }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="home-hero-calculator lg:col-span-5 bg-[#e9e4d9] text-slate-900 rounded-none border-0 p-8 sm:p-10 flex flex-col justify-between shadow-none relative overflow-hidden"
        >
          <div className="space-y-5 relative z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Calculator className="w-4 h-4" />
                </div>
                <span className="font-mono text-[10px] sm:text-xs font-bold text-indigo-300 uppercase tracking-wider">
                  Live Margin Calculator
                </span>
              </div>
              <span className="hidden sm:inline-block text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-400">
                Desk Mat Example
              </span>
            </div>

            <h3 className="text-xl font-bold text-white tracking-tight">
              Test Your Real Unit Profit
            </h3>

            {/* Slider 1: Retail Price */}
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-300 font-medium">
                <span>Etsy Listing Retail Price</span>
                <span className="font-mono font-bold text-white">${calcRetail}</span>
              </div>
              <input 
                type="range" 
                min="20" 
                max="65" 
                step="1"
                value={calcRetail}
                onChange={(e) => setCalcRetail(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            {/* Slider 2: Base Cost */}
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-300 font-medium">
                <span>Printify Base Wholesale Cost</span>
                <span className="font-mono font-bold text-white">${calcBaseCost.toFixed(2)}</span>
              </div>
              <input 
                type="range" 
                min="8" 
                max="30" 
                step="0.5"
                value={calcBaseCost}
                onChange={(e) => setCalcBaseCost(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            {/* Results Box */}
            <div className="pt-2">
              <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-700/60 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-400 block tracking-wider">
                    Estimated Net Profit / Order
                  </span>
                  <span className="text-2xl font-black text-emerald-300 font-mono">
                    ${netProfit.toFixed(2)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold font-mono text-emerald-400 px-2.5 py-1 rounded-full bg-emerald-900/60 border border-emerald-700/50">
                    {netMarginPercent}% Margin
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 relative z-10">
            <span>Want the full formula?</span>
            <button
              onClick={() => onNavigate('/ecommerce/etsy-pricing-strategy')}
              className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 cursor-pointer"
            >
              <span>Read Pricing Blueprint</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      </section>


      {/* =========================================================================
          2. FEATURED AFFILIATE PROGRAMS (Dedicated Landing Pages)
          ========================================================================= */}
      <section data-gsap-reveal className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md mb-2 inline-block">
              Core Program Stack
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Recommended Software & Fulfillment Partners
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Research, create, capture, publish, and fulfil with eight tools organised around the jobs that move a first sale forward.
            </p>
          </div>

          <button
            onClick={() => onNavigate('/tools')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            <span>View the complete stack</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="tool-lineup">
          {launchPartnerCards.map((partner, index) => (
            <a
              key={partner.slug}
              href={getEffectiveToolUrl(partner.slug, { placement: 'home-eight-tool-stack', campaign: 'seven-day-launch' })}
              className="group transition-colors"
            >
              <span className="tool-lineup-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="tool-lineup-lane">{partner.lane}</span>
              <span className="tool-lineup-name">{partner.name}</span>
              <span className="tool-lineup-action">Explore <ArrowUpRight className="inline w-3.5 h-3.5" /></span>
              <span className="tool-lineup-promise">{partner.promise}</span>
            </a>
          ))}
        </div>
      </section>

      <section data-gsap-reveal id="launch-sprint" className="scroll-mt-24 rounded-3xl bg-slate-900 p-7 sm:p-10 text-white shadow-xl">
        <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-300">7-day first-sale sprint</span>
          <h2 className="mt-3 text-2xl sm:text-3xl font-black tracking-tight">One outcome per day. No bloated tool stack.</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">Pick one product lane, use the matching worksheet, and measure qualified clicks and email subscribers before adding more software.</p>
        </div>
        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
          {[
            ['Day 1', 'Research demand', 'EverBee + eRank'],
            ['Day 2', 'Choose product economics', 'Margin worksheet'],
            ['Day 3', 'Create and sample', 'Printify or Printful'],
            ['Day 4', 'Publish the offer', 'Etsy or Shopify'],
            ['Day 5', 'Capture interest', 'Leadpages'],
            ['Day 6', 'Publish helpful traffic content', 'Guides + Pinterest drafts'],
            ['Day 7', 'Review clicks and improve', 'Admin analytics'],
          ].map(([day, title, tool]) => (
            <div key={day} className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">{day}</span>
              <h3 className="mt-2 font-bold text-white">{title}</h3>
              <p className="mt-1 text-xs text-slate-400">{tool}</p>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          3. FREE RESOURCES: THE GROWTH VAULT
          ========================================================================= */}
      <section data-gsap-reveal id="free-launch-kit" className="scroll-mt-24">
        <LeadMagnetsSection />
      </section>

      {/* =========================================================================
          4. START HERE: CORE PATHWAYS (Magazine Bento Grid with Varied Spans)
          ========================================================================= */}
      <section data-gsap-reveal className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md mb-2 inline-block">
              Guided Pathways
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Start Here: Core Pathways
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md">
            Choose your current stage to find step-by-step blueprints, tool recommendations, and real case experiments.
          </p>
        </div>

        <div className="home-pathway-grid grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-0">
          
          {/* Bento Card 1: Primary Featured Hub (Col span 12 md:col-span-6) */}
          <motion.div 
            id="start-here-pod"
            whileHover={{ y: -5, scale: 1.01, transition: { duration: 0.2 } }}
            onClick={() => onNavigate('/print-on-demand')}
            className="md:col-span-1 group p-6 bg-transparent rounded-none border-0 border-t border-slate-300 shadow-none hover:border-indigo-300 transition-colors cursor-pointer flex flex-col justify-between relative overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="home-pathway-icon flex items-center justify-center">
                  <Layers className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-100/80 border border-indigo-200 px-3 py-1 rounded-full">
                  Primary Pillar Hub
                </span>
              </div>

              <h3 className="text-2xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                Start Print on Demand
              </h3>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                Learn how to design, create and sell custom physical products without holding inventory. Complete blueprint for Printify fulfillment, Etsy integration, and high-margin product selection.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 border-t border-slate-300 font-medium text-slate-700 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Zero Inventory Risk</span>
                </div>
                <div className="p-2.5 border-t border-slate-300 font-medium text-slate-700 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Direct Etsy Sync</span>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-slate-200/70 flex items-center justify-between text-sm font-bold text-indigo-600">
              <span>Explore Complete 11-Chapter Hub</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </motion.div>

          {/* Bento Card 2: Start an Online Store (Col span 12 md:col-span-6 lg:col-span-3) */}
          <motion.div 
            id="start-here-ecommerce"
            whileHover={{ y: -5, scale: 1.01, transition: { duration: 0.2 } }}
            onClick={() => onNavigate('/ecommerce')}
            className="md:col-span-1 group p-6 bg-transparent rounded-none border-0 border-t border-slate-300 shadow-none hover:border-emerald-500 transition-colors cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="home-pathway-icon flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full inline-block mb-2">
                Store Setup
              </span>
              <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                Online Store & Etsy
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                Pricing math, SEO ranking factors, and calculating real net profit margins after transaction fees.
              </p>
            </div>
            <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700">
              <span>View Store Guides</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </motion.div>

          {/* Bento Card 3: Build Your Website (Col span 12 md:col-span-12 lg:col-span-3) */}
          <motion.div 
            id="start-here-website"
            whileHover={{ y: -5, scale: 1.01, transition: { duration: 0.2 } }}
            onClick={() => onNavigate('/website-tools')}
            className="md:col-span-1 group p-6 bg-transparent rounded-none border-0 border-t border-slate-300 shadow-none hover:border-blue-500 transition-colors cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="home-pathway-icon flex items-center justify-center">
                <Globe className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 bg-blue-50 px-2.5 py-0.5 rounded-full inline-block mb-2">
                Infrastructure
              </span>
              <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                Website Tools
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                Domains, high-performance hosting stacks, and the minimalist toolkit for independent modern creators.
              </p>
            </div>
            <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-700">
              <span>Explore Web Tools</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================================
          5. MAGAZINE EDITORIAL BENTO GRID (Varied Spans 8 / 4 + 3-Col Lower Row)
          ========================================================================= */}
      <section data-gsap-reveal className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 inline-block px-2.5 py-1 rounded-md mb-2">
              Editorial & Tutorials
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Latest Guides & Experiment Logs
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Step-by-step walkthroughs to execute your ecommerce and content strategy.
            </p>
          </div>

          <button
            onClick={() => onNavigate('/guides')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            <span>Browse all {allGuides.length} articles</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Asymmetrical Bento Grid: 8-col Lead Editorial + 4-col Strategic Takeaway */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Lead Editorial Card (Col span 12 lg:col-span-8) */}
          {leadEditorialGuide && (
            <motion.div
              whileHover={{ y: -5, scale: 1.01, transition: { duration: 0.2 } }}
              onClick={() => onNavigate(`/${leadEditorialGuide.slug}`)}
              className="home-editorial-feature lg:col-span-8 p-8 bg-transparent border-0 rounded-none shadow-none transition-colors cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100 font-mono">
                      {leadEditorialGuide.category.replace('-', ' ')}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-amber-50 text-amber-800 rounded-full border border-amber-200">
                      Editor's Pick
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                    <Clock className="w-3.5 h-3.5" /> {leadEditorialGuide.readTimeMinutes} min read
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight">
                  {leadEditorialGuide.title}
                </h3>

                <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
                  {leadEditorialGuide.excerpt}
                </p>

                {leadEditorialGuide.tags && (
                  <div className="flex flex-wrap gap-1.5 mt-5">
                    {leadEditorialGuide.tags.map((tag, i) => (
                      <span key={i} className="text-xs px-2.5 py-1 rounded-lg bg-slate-50 text-slate-600 border border-slate-100">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-indigo-600">
                <span>Read Full Blueprint & Workflow</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.div>
          )}

          {/* Strategic Takeaway / Quote Bento Card (Col span 12 lg:col-span-4) */}
          <motion.div
            whileHover={{ y: -5, scale: 1.01, transition: { duration: 0.2 } }}
            className="home-editorial-principle lg:col-span-4 p-8 bg-slate-900 text-white rounded-none shadow-none border-0 flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center mb-4">
                <Lightbulb className="w-5 h-5 text-indigo-400" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 bg-indigo-900/60 px-2.5 py-1 rounded-full inline-block mb-3">
                Core Principle
              </span>
              <h4 className="text-lg font-bold text-white leading-snug">
                The Golden Rule of Print on Demand Margins
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 mt-2.5 leading-relaxed">
                "Never price a product assuming standard free shipping without padding retail price by at least 1.35x total production cost + platform deductions."
              </p>
            </div>

            <div className="pt-5 mt-5 border-t border-slate-800 flex items-center justify-between text-xs text-indigo-300 font-semibold">
              <span>Explore Fee Formulas</span>
              <button 
                onClick={() => onNavigate('/ecommerce/etsy-pricing-strategy')}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Secondary Guides Row (3-Column Bento Cards with Motion) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {remainingGuides.slice(0, 3).map((guide) => (
            <motion.div
              key={guide.id}
              whileHover={{ y: -5, scale: 1.01, transition: { duration: 0.2 } }}
              onClick={() => onNavigate(`/${guide.slug}`)}
              className="home-guide-row p-6 bg-transparent border-0 rounded-none shadow-none transition-colors cursor-pointer flex flex-col justify-between group"
            >
              <div>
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

                <p className="text-xs sm:text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                  {guide.excerpt}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-600">
                <span>Read Tutorial</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          6. SERVICE MONETIZATION: BENNIETAY.COM DIGITAL MARKETING & WEB SERVICES
          ========================================================================= */}
      <section data-gsap-reveal>
        <ServiceCTA context="pod" placement="homepage-service-cross-sell" />
      </section>
    </div>
  );
};
