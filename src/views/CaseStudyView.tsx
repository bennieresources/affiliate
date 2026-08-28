import React from 'react';
import { 
  Compass, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  DollarSign, 
  Layers, 
  Image as ImageIcon,
  Tag,
  TrendingUp,
  FileEdit,
  ShieldCheck
} from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { AffiliateCTA } from '../components/common/AffiliateCTA';
import { AuthorBox } from '../components/common/AuthorBox';
import { AffiliateDisclosureNotice } from '../components/common/AffiliateDisclosureNotice';
import { getCaseStudyBySlug } from '../data/guidesData';

interface CaseStudyViewProps {
  onNavigate: (path: string) => void;
}

export const CaseStudyView: React.FC<CaseStudyViewProps> = ({ onNavigate }) => {
  // Get the slug from window.location.pathname
  const path = window.location.pathname;
  const cleanPath = path.replace(/^\/+/, ''); // e.g., 'case-studies/printify-desk-mat'
  const caseStudy = getCaseStudyBySlug(cleanPath);

  if (!caseStudy) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20">
      <SeoHead
        title={`${caseStudy.title} | Bennie Tay Resources`}
        description={caseStudy.excerpt || caseStudy.subtitle || "A transparent documentation of creating, pricing, and listing a custom product."}
        canonicalPath={`/${caseStudy.slug}`}
        ogType="article"
      />

      <Breadcrumbs
        items={[
          { label: 'Case Studies & Experiments', path: '/guides' },
          { label: 'Printify Desk Mat Experiment' },
        ]}
        onNavigate={onNavigate}
      />

      {/* Case Study Header */}
      <header className="my-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
            <Compass className="w-3.5 h-3.5 text-amber-700" />
            <span>Active Experiment Template</span>
          </span>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
            Status: {caseStudy.status}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
          {caseStudy.title}
        </h1>

        <p className="text-lg sm:text-xl text-slate-600 leading-relaxed">
          {caseStudy.subtitle}
        </p>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-3 border-y border-slate-200 py-3">
          <span>Documented by <strong>Bennie Tay</strong></span>
          <span>•</span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {caseStudy.readTimeMinutes} min read</span>
          <span>•</span>
          <span>Updated: {caseStudy.updatedDate}</span>
        </div>

        <AffiliateDisclosureNotice onNavigate={onNavigate} compact />
      </header>

      {/* Experiment Key Metrics Grid */}
      <div className="my-8">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
          Experiment Parameters & Cost Structure
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {caseStudy.metrics.map((metric, idx) => (
            <div 
              key={idx} 
              className="p-4 rounded-xl border bg-white border-slate-200 shadow-2xs"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                {metric.label}
              </span>
              <span className="text-base font-extrabold text-slate-900">
                {metric.value}
              </span>
              {metric.note && (
                <span className="text-[11px] text-slate-500 block mt-1">
                  {metric.note}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Structured Case Study Sections */}
      <article className="prose prose-slate max-w-none space-y-10 text-slate-700 leading-relaxed text-base sm:text-lg">
        
        {/* Stage 1: The Product Thesis */}
        <section className="space-y-4 pt-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            1. Why Choose a Desk Mat (The Product Thesis)
          </h2>
          <p>
            When testing print on demand, the primary risk for beginners is apparel sizing returns and thin profit margins. For this experiment, I wanted to test a product that satisfies four strict criteria:
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-sm sm:text-base">
            <li><strong>Zero Sizing Inquiries:</strong> A 31.5" × 15.5" desk mat fits standard home office desks universally.</li>
            <li><strong>High Perceived Retail Value:</strong> Customers comfortably pay $34.00 to $38.00 for aesthetic workspace gear.</li>
            <li><strong>Durable Postal Shipping:</strong> Unlike mugs, neoprene rubber and polyester fabric do not break when dropped by postal carriers.</li>
            <li><strong>Target Margin:</strong> Base item cost of ~$14.50 yields roughly $14.00+ net profit per transaction.</li>
          </ul>
        </section>

        {/* Stage 2: Design Concept & Canvas Setup */}
        <section className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            2. Design Concept & Canvas Resolution Setup
          </h2>
          <p>
            I set up a custom canvas in Canva adhering to Printify's recommended bleed requirements:
          </p>
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-sm">
            <div><strong>Canvas Size:</strong> 9,450 × 4,650 px (300 DPI equivalent)</div>
            <div><strong>Niche Angle:</strong> Minimalist Japanese topographical line art / dark botanical aesthetic.</div>
            <div><strong>File Export:</strong> High-resolution PNG (RGB color profile).</div>
          </div>

          {/* Technical Artwork Specifications */}
          <div className="my-6 p-5 bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-2">
              <span className="font-mono font-medium">Artwork Blueprint Specs (31.5" × 15.5")</span>
              <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono text-[10px]">300 DPI Export</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Canvas Dimensions</span>
                <span className="text-white font-mono font-bold text-sm">9,450 × 4,650 px</span>
              </div>
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Safety Margin / Bleed</span>
                <span className="text-white font-mono font-bold text-sm">150 px Edge Bleed</span>
              </div>
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Color Profile</span>
                <span className="text-white font-mono font-bold text-sm">sRGB / 32-bit PNG</span>
              </div>
            </div>
          </div>
        </section>

        {/* Stage 3: Printify Provider Selection */}
        <section className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            3. Vetting the Printify Provider
          </h2>
          <p>
            Inside Printify’s catalog, I compared print facilities offering the <strong>Extended Gaming Mousepad (Hemmed Stitched Edges)</strong>:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base">
            <li><strong>Selected Provider:</strong> Vetted provider with a 9.4+ customer rating.</li>
            <li><strong>Base Production Rate:</strong> $14.20 (Standard Account) / $11.36 (Printify Premium).</li>
            <li><strong>Average Turnaround:</strong> 2.8 business days.</li>
            <li><strong>Edge Construction:</strong> Reinforced black stitching along the perimeter to prevent fraying.</li>
          </ul>

          <AffiliateCTA
            toolSlug="printify"
            trackingPlacement="case-study-printify"
            variant="inline-box"
            customTitle="Explore Printify's Desk Mat Specs & Provider Scores"
            customDescription="View live base prices, shipping rates, and mockup angles for gaming desk pads."
            customButtonText="View Desk Mats on Printify"
          />
        </section>

        {/* Stage 4: Etsy Listing & Pricing Structure */}
        <section className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            4. Etsy Listing Setup & Pricing Math
          </h2>
          <p>
            To attract buyers on Etsy, I priced the item at <strong>$35.95</strong> with <strong>Free Standard US Shipping</strong> baked into the list price:
          </p>
          <div className="p-5 bg-slate-900 text-white rounded-2xl space-y-2 font-mono text-xs sm:text-sm">
            <div className="flex justify-between">
              <span>List Price (Buyer Pays):</span>
              <span className="text-emerald-400 font-bold">$35.95</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>- Printify Base Item Cost:</span>
              <span>-$14.20</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>- Printify US Standard Shipping:</span>
              <span>-$5.99</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>- Etsy Transaction & Processing Fees (~9.5% + $0.45):</span>
              <span>-$3.86</span>
            </div>
            <div className="pt-2 border-t border-slate-700 flex justify-between text-emerald-400 font-bold text-sm">
              <span>Estimated Net Profit per Order:</span>
              <span>+$11.90 (33.1% Net Margin)</span>
            </div>
          </div>
        </section>

        {/* Stage 5: Sample Review & Lessons */}
        <section className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            5. Key Takeaways & Quality Checklist
          </h2>
          <p>
            When testing samples, pay close attention to:
          </p>
          <div className="space-y-3 my-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3 text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong>Non-Slip Rubber Backing:</strong> Check that the 4mm natural rubber base grips desk surfaces without sliding.
              </div>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3 text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong>Corner Stitching Alignment:</strong> Inspect the four corners for smooth thread transitions without bunching.
              </div>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3 text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong>Color Saturation (CMYK Shift):</strong> Verify that dark blacks and contrast gradients print rich without muddy grays.
              </div>
            </div>
          </div>
        </section>
      </article>

      {/* Flagship CTA */}
      <div className="my-12">
        <AffiliateCTA
          toolSlug="printify"
          trackingPlacement="case-study-bottom"
          variant="card"
          customTitle="Ready to Test Your Own Product Concept?"
          customDescription="Use Printify's free mockup generator to place your artwork on desk mats, apparel, and lifestyle accessories."
          customButtonText="Start Your Experiment on Printify"
        />
      </div>

      {/* Author Box */}
      <AuthorBox showMainSiteLink={true} />
    </div>
  );
};
