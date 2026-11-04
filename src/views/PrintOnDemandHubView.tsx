import React from 'react';
import { 
  Layers, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  Package, 
  Sparkles, 
  TrendingUp, 
  ShieldCheck, 
  AlertTriangle, 
  HelpCircle, 
  ShoppingBag,
  Palette,
  Clock,
  Printer,
  ChevronRight
} from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { TableOfContents } from '../components/common/TableOfContents';
import { AffiliateCTA } from '../components/common/AffiliateCTA';
import { AuthorBox } from '../components/common/AuthorBox';
import { AffiliateDisclosureNotice } from '../components/common/AffiliateDisclosureNotice';
import { InteractiveProfitCalculator } from '../components/common/InteractiveProfitCalculator';
import { PODLeadMagnetFunnel } from '../components/common/PODLeadMagnetFunnel';
import { ComparisonTable } from '../components/common/ComparisonTable';
import { getGuideBySlug } from '../data/guidesData';

interface PrintOnDemandHubViewProps {
  onNavigate: (path: string) => void;
}

export const PrintOnDemandHubView: React.FC<PrintOnDemandHubViewProps> = ({ onNavigate }) => {
  const guide = getGuideBySlug('print-on-demand');
  const tocItems = guide?.tableOfContents || [];

  const handleSubNav = (path: string) => {
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20">
      <SeoHead
        title="Print on Demand: The Complete Beginner’s Guide (2026)"
        description="Understand print-on-demand fulfillment, compare products and providers, connect selling channels, and model order contribution with editable pricing assumptions."
        canonicalPath="/print-on-demand"
        ogType="article"
        publishedTime={guide?.publishedDate}
        modifiedTime={guide?.updatedDate}
      />

      <aside className="mt-6 rounded-xl bg-indigo-50 border border-indigo-200 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-xs uppercase tracking-widest text-indigo-700 font-bold">Editable launch system</p><p className="text-sm text-slate-700 mt-1">One $79 kit: a 24-sheet Excel workbook, supplier and pricing models, 30 Pin captions, and four action guides.</p></div>
        <a href="/toolkit" className="px-4 py-2.5 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white text-sm font-bold">Explore paid toolkit →</a>
      </aside>
      {/* A free, usable mini-kit before the commercial content */}
      <PODLeadMagnetFunnel compact />
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'Print on Demand', path: '/print-on-demand' },
          { label: 'Complete Beginner Guide' },
        ]}
        onNavigate={onNavigate}
      />

      {/* Pillar Header */}
      <header className="my-8 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
          <Layers className="w-3.5 h-3.5 text-indigo-600" />
          <span>Major Pillar Resource Hub</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
          Print on Demand: Complete Beginner’s Guide (2026)
        </h1>

        <p className="text-lg sm:text-xl text-slate-600 leading-relaxed">
          A practical framework for designing and selling custom products that are typically produced after purchase, with sample, listing, marketing, and operating costs planned separately.
        </p>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-3 border-y border-slate-200 py-3">
          <span>By <strong>Bennie Tay</strong></span>
          <span>•</span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> 14 min read</span>
          <span>•</span>
          <span>Last Updated: February 2026</span>
          <span>•</span>
          <span className="text-emerald-700 font-semibold">Source-based research & methodology</span>
        </div>

        {/* Affiliate Disclosure callout */}
        <AffiliateDisclosureNotice onNavigate={onNavigate} compact />
      </header>

      {/* Quick Access to Sub-Guides (Pillar cluster navigation) */}
      <div className="my-8 p-6 bg-slate-50 border border-slate-200 rounded-2xl">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">
          Essential Guides in this Cluster:
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => handleSubNav('/print-on-demand/printify-review')}
            className="p-3 text-left bg-white border border-slate-200 hover:border-emerald-500 rounded-xl transition-all flex items-center justify-between group shadow-2xs"
          >
            <div>
              <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 block">Printify Full Review (2026)</span>
              <span className="text-[11px] text-slate-500">Source-based overview of provider model and comparison checks</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
          </button>

          <button
            onClick={() => handleSubNav('/print-on-demand/printify-tutorial')}
            className="p-3 text-left bg-white border border-slate-200 hover:border-emerald-500 rounded-xl transition-all flex items-center justify-between group shadow-2xs"
          >
            <div>
              <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 block">Printify Beginner Tutorial</span>
              <span className="text-[11px] text-slate-500">Product setup and publishing checks; interface steps may change</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
          </button>

          <button
            onClick={() => handleSubNav('/print-on-demand/etsy-printify')}
            className="p-3 text-left bg-white border border-slate-200 hover:border-emerald-500 rounded-xl transition-all flex items-center justify-between group shadow-2xs"
          >
            <div>
              <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 block">How to Connect Printify to Etsy</span>
              <span className="text-[11px] text-slate-500">Authorization, production partner disclosure, listings and order sync</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
          </button>

          <button
            onClick={() => handleSubNav('/print-on-demand/canva-to-printify')}
            className="p-3 text-left bg-white border border-slate-200 hover:border-emerald-500 rounded-xl transition-all flex items-center justify-between group shadow-2xs"
          >
            <div>
              <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 block">Canva to Printify Workflow</span>
              <span className="text-[11px] text-slate-500">Product-specific dimensions and transparent export guidance</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
          </button>

          <button
            onClick={() => handleSubNav('/print-on-demand/best-products')}
            className="p-3 text-left bg-white border border-slate-200 hover:border-emerald-500 rounded-xl transition-all flex items-center justify-between group shadow-2xs"
          >
            <div>
              <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 block">How to Evaluate POD Products</span>
              <span className="text-[11px] text-slate-500">Ranked by margin potential and low return risk</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
          </button>

          <button
            onClick={() => handleSubNav('/case-studies/printify-desk-mat')}
            className="p-3 text-left bg-emerald-50/60 border border-emerald-200 hover:border-emerald-500 rounded-xl transition-all flex items-center justify-between group shadow-2xs"
          >
            <div>
              <span className="text-xs font-bold text-emerald-900 group-hover:text-emerald-700 block">Desk Mat Build Log: Hypothesis & Evidence</span>
              <span className="text-[11px] text-emerald-700">Detailed experiment log & cost breakdown</span>
            </div>
            <ChevronRight className="w-4 h-4 text-emerald-600 shrink-0" />
          </button>
        </div>
      </div>

      {/* Table of Contents */}
      <TableOfContents items={tocItems} />

      {/* Main Article Content */}
      <article className="prose prose-slate max-w-none space-y-12 text-slate-700 leading-relaxed text-base sm:text-lg">
        
        {/* Section 1 */}
        <section id="what-is-pod" className="space-y-4 pt-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            1. What is Print on Demand & How It Works
          </h2>
          <p>
            <strong>Print on demand (POD)</strong> is an ecommerce fulfillment model where physical products—such as apparel, desk mats, ceramic mugs, canvas prints, and tote bags—are printed, packaged, and shipped to the customer only after an order has been placed.
          </p>
          <p>
            Unlike traditional retail, you do not buy wholesale inventory in advance or store boxes in a garage. You create a digital design file, map it onto a virtual mockup provided by a platform like Printify, and list the item on a storefront like Etsy or Shopify.
          </p>

          <div className="my-6 p-6 bg-slate-900 text-white rounded-2xl space-y-4">
            <h4 className="text-base font-bold text-emerald-400">The 4-Step Order Cycle:</h4>
            <p className="text-xs text-slate-300">Illustrative flow: exact payment, order-sync, and fulfillment steps depend on your selling channel and provider settings.</p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 bg-slate-800 rounded-xl border border-slate-700">
                <span className="font-bold text-slate-400 block mb-1">Step 1</span>
                <p className="text-white font-medium">A customer places an order through your store.</p>
              </div>
              <div className="p-3 bg-slate-800 rounded-xl border border-slate-700">
                <span className="font-bold text-slate-400 block mb-1">Step 2</span>
                <p className="text-white font-medium">Order details sync if the integration and order settings allow it.</p>
              </div>
              <div className="p-3 bg-slate-800 rounded-xl border border-slate-700">
                <span className="font-bold text-slate-400 block mb-1">Step 3</span>
                <p className="text-white font-medium">Your fulfillment provider charges the current product and shipping costs.</p>
              </div>
              <div className="p-3 bg-slate-800 rounded-xl border border-slate-700">
                <span className="font-bold text-slate-400 block mb-1">Step 4</span>
                <p className="text-white font-medium">The provider ships the order; packaging and branding options vary.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2 */}
        <section id="pod-vs-inventory" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            2. Print on Demand vs. Holding Inventory
          </h2>
          <p>
            Understanding the real trade-offs between on-demand printing and bulk inventory purchasing is essential for setting realistic expectations.
          </p>

          <ComparisonTable
            nameA="Print on Demand (Printify)"
            nameB="Bulk Inventory / Wholesale"
            badgeA="No pre-purchased inventory"
            rows={[
              { feature: 'Finished stock', itemA: 'Usually produced after an order; samples and operating cash may still be needed', itemB: 'Stock is purchased before resale; amount depends on the order and supplier', notes: 'POD reduces finished-stock exposure, not all business costs' },
              { feature: 'Storage & Warehousing', itemA: 'None (Handled by provider)', itemB: 'Requires warehouse or home storage' },
              { feature: 'Product range experimentation', itemA: 'Can publish without buying finished inventory; platform and listing limits apply', itemB: 'Range depends on purchased stock and supplier terms' },
              { feature: 'Per-Item Profit Margin', itemA: 'Varies with product, price and costs', itemB: 'Varies with volume and sell-through', notes: 'Model actual unit costs before comparing' },
              { feature: 'Packaging & packing labour', itemA: 'Provider fulfills orders; seller still handles store operations and customer service', itemB: 'Seller or logistics partner handles fulfillment' },
              { feature: 'Defect / return handling', itemA: 'Follow the provider’s current claim policy; resolution depends on case and terms', itemB: 'Seller or supplier handles the issue under their terms' },
            ]}
          />
        </section>

        {/* Section 3 */}
        <section id="choosing-products" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            3. Choosing the Right Products for Beginners
          </h2>
          <p>
            Product fit depends on the audience, design, listing, fulfillment route, and cost structure. Apparel requires clear sizing and variant information; every category needs its own demand and margin checks.
          </p>
          <p>
            These categories can be evaluated as candidates; none has a guaranteed conversion rate or margin:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
            <div className="p-5 bg-white border border-slate-200 rounded-xl">
              <h4 className="font-bold text-slate-900 mb-1">🎮 Desk Mats & Extended Mousepads</h4>
              <p className="text-xs text-slate-600">Large design area and no clothing sizes; verify dimensions, sample quality, current delivered costs, and buyer demand.</p>
              <button 
                onClick={() => handleSubNav('/case-studies/printify-desk-mat')}
                className="text-xs font-bold text-emerald-700 mt-2 inline-flex items-center gap-1 hover:underline"
              >
                Read our Desk Mat Case Study →
              </button>
            </div>

            <div className="p-5 bg-white border border-slate-200 rounded-xl">
              <h4 className="font-bold text-slate-900 mb-1">☕ Ceramic Mugs & Drinkware</h4>
              <p className="text-xs text-slate-600">Gift and everyday-use potential; compare current production estimates, shipping, packaging, and damage policies.</p>
            </div>

            <div className="p-5 bg-white border border-slate-200 rounded-xl">
              <h4 className="font-bold text-slate-900 mb-1">🖼️ Framed Posters & Canvas Art</h4>
              <p className="text-xs text-slate-600">Compare sizes, materials, frame options, packaging, delivery cost, and the audience’s willingness to pay.</p>
            </div>

            <div className="p-5 bg-white border border-slate-200 rounded-xl">
              <h4 className="font-bold text-slate-900 mb-1">👜 Heavyweight Canvas Tote Bags</h4>
              <p className="text-xs text-slate-600">Check materials, print area, weight, shipping, and whether the design suits a defined buyer group.</p>
            </div>
          </div>

          <p>
            For a deep comparison of product margins, defect rates, and shipping weights, see our detailed guide on{' '}
            <button onClick={() => handleSubNav('/print-on-demand/best-products')} className="text-emerald-700 font-bold underline">
              Best Print-on-Demand Products to Start With
            </button>.
          </p>
        </section>

        {/* Section 4: Contextual Printify CTA */}
        <section id="choosing-provider" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            4. Selecting a Print Provider (The Printify Ecosystem)
          </h2>
          <p>
            Printify operates differently from single-factory printers. Printify is a decentralized marketplace that connects you to over 100 print facilities across North America, Europe, Australia, and Asia.
          </p>
          <p>
            This model offers three major advantages:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base">
            <li><strong>Price Competition:</strong> Multiple providers produce the same base item (e.g. Gildan 18000 or stitched desk mats), keeping base costs lower.</li>
            <li><strong>Geographic Routing:</strong> If a customer orders from the UK, Printify can fulfill through a UK printer to save on international postage and customs fees.</li>
            <li><strong>Backup Redundancy:</strong> If a specific provider runs out of stock during Q4 holidays, you can switch the underlying provider with one click without remaking your Etsy listing.</li>
          </ul>

          <AffiliateCTA
            toolSlug="printify"
            trackingPlacement="pod-pillar-middle"
            variant="inline-box"
            customTitle="Explore the current Printify catalog"
            customDescription="Browse base product costs, mockup templates, and provider ratings before you start designing."
          />
        </section>

        {/* Section 5 */}
        <section id="design-creation" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            5. Preparing Artwork for Product Requirements
          </h2>
          <p>
            Artwork resolution should match the product dimensions and the provider’s current file requirements. A 300 DPI target at the final print size is a useful starting point for many raster designs, but the product template and provider’s effective-resolution check should guide the final export.
          </p>
          <p>
            For example, a 31.5" × 15.5" design at 300 pixels per inch corresponds to <strong>9,450 × 4,650 pixels</strong>. That arithmetic does not replace the selected product’s template, bleed and safe-area requirements. Low effective resolution may reduce print sharpness; check the provider preview before publishing.
          </p>
          <p>
            Learn the exact Canva export settings and transparent PNG workflow in our guide on{' '}
            <button onClick={() => handleSubNav('/print-on-demand/canva-to-printify')} className="text-emerald-700 font-bold underline">
              How to Create a Design in Canva and Sell It With Printify
            </button>.
          </p>
        </section>

        {/* Section 6 */}
        <section id="connecting-etsy" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            6. Connecting Your Provider to Etsy
          </h2>
          <p>
            Connecting a provider to Etsy requires authorizing the integration and configuring the store. Exact fields, sync behavior, order status, and shipping settings can change; verify each order and listing in both services. A typical workflow may include:
          </p>
          <ol className="list-decimal pl-6 space-y-2 text-sm sm:text-base">
            <li>You design and title the item in Printify.</li>
            <li>You click <strong>"Publish to Etsy"</strong>.</li>
            <li>Depending on the integration workflow, the item is published or saved as a draft for review.</li>
            <li>Order details may sync to the fulfillment service when the integration settings and order status permit.</li>
            <li>Review fulfillment status and tracking updates in both services; do not assume every order is automatically completed without intervention.</li>
          </ol>
          <p>
            Read our step-by-step walkthrough covering production partner disclosures and shipping profile setups in{' '}
            <button onClick={() => handleSubNav('/print-on-demand/etsy-printify')} className="text-emerald-700 font-bold underline">
              How to Connect and Use Printify With Etsy
            </button>.
          </p>
        </section>

        {/* Section 7: Pricing & Interactive Calculator */}
        <section id="pricing-margins" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            7. Realistic Pricing & Profit Margin Calculations
          </h2>
          <p>
            When pricing, include product and shipping costs, marketplace and payment fees, discounts, advertising, refunds, and other applicable expenses. Rates and fee bases vary by account and location.
          </p>
          <p>
            Use our interactive calculator below to test real numbers for your products:
          </p>

          {/* Interactive Calculator Component */}
          <InteractiveProfitCalculator />
        </section>

        {/* Section 8 */}
        <section id="mockups-presentation" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            8. Product Mockups & Visual Presentation
          </h2>
          <p>
            Product images help shoppers understand scale, detail, and use. Use accurate mockups and product information; do not imply that a styled mockup proves print quality or guarantees higher conversion.
          </p>
          <p>
            Tools like <strong>Placeit</strong> and <strong>Canva</strong> allow you to create lifestyle mockups, zoom-in texture shots showing stitch details, and dimension diagrams.
          </p>
        </section>

        {/* Section 9 */}
        <section id="fulfillment-flow" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            9. How Order Fulfillment Works Automatically
          </h2>
          <p>
            Order submission and approval settings vary by account and integration. Check the current order approval and cancellation settings; once production starts, edits or cancellations may be limited.
          </p>
          <p>
            Production and delivery estimates vary by provider, product, destination, season, and shipping method. Review the current estimate for the exact quote; production time is separate from carrier transit time.
          </p>
        </section>

        {/* Section 10 */}
        <section id="common-mistakes" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            10. 7 Common Beginner Mistakes to Avoid
          </h2>
          <div className="space-y-3 my-6">
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3">
              <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-rose-950 block text-sm">1. Using Trademarked or Copyrighted Characters</strong>
                <span className="text-xs text-rose-900">Use artwork and marks only when you have the rights or required permission. Marketplace policies and intellectual-property law apply; alleged infringement can lead to listing or account action.</span>
              </div>
            </div>

            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3">
              <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-rose-950 block text-sm">2. Never Ordering a Physical Sample</strong>
                <span className="text-xs text-rose-900">Consider ordering a sample when print quality, materials, packaging, or fit matters to your listing claims; record what you actually observe.</span>
              </div>
            </div>

            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3">
              <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-rose-950 block text-sm">3. Artwork that does not meet product requirements</strong>
                <span className="text-xs text-rose-900">Use the selected provider’s template, dimensions, bleed/safe area, and effective-resolution guidance; requirements vary by product.</span>
              </div>
            </div>

            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3">
              <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-rose-950 block text-sm">4. Underpricing and Squeezing Net Margins</strong>
                <span className="text-xs text-rose-900">Set a contribution target that fits your costs and business goals; include platform fees, fulfillment, advertising, refunds, and support work.</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 11 */}
        <section id="action-plan" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            11. Your Step-by-Step Launch Checklist
          </h2>
          <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Step 1: Sign up for a free Printify account</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Step 2: Choose a product candidate and compare its current costs and demand evidence</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Step 3: Prepare artwork to the selected product’s current template and file requirements</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Step 4: Upload artwork into Printify and position on print area</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Step 5: Connect Printify to your Etsy shop via API integration</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Step 6: Publish listing and test with a physical sample order</span>
            </div>
          </div>
        </section>
      </article>

      {/* Flagship Affiliate CTA */}
      <div className="my-12">
        <AffiliateCTA
          toolSlug="printify"
          trackingPlacement="pod-pillar-bottom"
          variant="card"
          customTitle="Start Your Print-on-Demand Journey With Printify"
          customDescription="Review the current catalog, product availability, account terms, and supported store integrations."
          customButtonText="Get Started on Printify for Free"
        />
      </div>

      {/* Author Profile */}
      <AuthorBox showMainSiteLink={true} />
    </div>
  );
};
