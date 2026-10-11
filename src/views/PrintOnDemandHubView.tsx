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
import { LeadMagnetCTA } from '../components/common/LeadMagnetCTA';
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
        description="Master print on demand with our comprehensive pillar guide: how fulfillment works, choosing high-margin products, Printify setup, Etsy sync, and pricing formulas."
        canonicalPath="/print-on-demand"
        ogType="article"
        publishedTime={guide?.publishedDate}
        modifiedTime={guide?.updatedDate}
      />

      <aside className="mt-6 rounded-xl bg-indigo-50 border border-indigo-200 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-xs uppercase tracking-widest text-indigo-700 font-bold">Editable launch system</p><p className="text-sm text-slate-700 mt-1">One $79 kit: a 24-sheet Excel workbook, supplier and pricing models, 30 Pin captions, and four action guides.</p></div>
        <a href="/toolkit?utm_source=pod_guide&utm_medium=internal&utm_campaign=pod_toolkit" className="px-4 py-2.5 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white text-sm font-bold">Explore paid toolkit →</a>
      </aside>
      <div className="my-4 px-5 py-4 bg-white border border-emerald-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
        <div><strong className="text-slate-900 text-sm">New: Free POD mini-kits</strong><p className="text-xs text-slate-600 mt-1">A working profit calculator, guided seven-day launch plan or 10 Pinterest content starters — each with Excel templates.</p></div>
        <a href="/free-pod-resources?utm_source=pod_hub&utm_medium=internal&utm_campaign=mini_kit" className="text-emerald-800 font-bold text-xs underline underline-offset-2">Choose your free kit →</a>
      </div>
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
          A realistic, step-by-step framework for designing, creating, and selling custom physical products with zero upfront inventory using Printify and Etsy.
        </p>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-3 border-y border-slate-200 py-3">
          <span>By <strong>Bennie Tay</strong></span>
          <span>•</span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> 14 min read</span>
          <span>•</span>
          <span>Last Updated: February 2026</span>
          <span>•</span>
          <span className="text-emerald-700 font-semibold">Practical Testing & Methodology</span>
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
              <span className="text-[11px] text-slate-500">Unbiased pros, cons & print network analysis</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
          </button>

          <button
            onClick={() => handleSubNav('/print-on-demand/printify-tutorial')}
            className="p-3 text-left bg-white border border-slate-200 hover:border-emerald-500 rounded-xl transition-all flex items-center justify-between group shadow-2xs"
          >
            <div>
              <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 block">Printify Beginner Tutorial</span>
              <span className="text-[11px] text-slate-500">Step-by-step: From blank canvas to published item</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
          </button>

          <button
            onClick={() => handleSubNav('/print-on-demand/etsy-printify')}
            className="p-3 text-left bg-white border border-slate-200 hover:border-emerald-500 rounded-xl transition-all flex items-center justify-between group shadow-2xs"
          >
            <div>
              <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 block">How to Connect Printify to Etsy</span>
              <span className="text-[11px] text-slate-500">API connection, shipping profiles & order routing</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
          </button>

          <button
            onClick={() => handleSubNav('/print-on-demand/canva-to-printify')}
            className="p-3 text-left bg-white border border-slate-200 hover:border-emerald-500 rounded-xl transition-all flex items-center justify-between group shadow-2xs"
          >
            <div>
              <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 block">Canva to Printify Workflow</span>
              <span className="text-[11px] text-slate-500">300 DPI dimensions & transparent export guide</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
          </button>

          <button
            onClick={() => handleSubNav('/print-on-demand/best-products')}
            className="p-3 text-left bg-white border border-slate-200 hover:border-emerald-500 rounded-xl transition-all flex items-center justify-between group shadow-2xs"
          >
            <div>
              <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 block">Best POD Products to Start With</span>
              <span className="text-[11px] text-slate-500">Ranked by margin potential and low return risk</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
          </button>

          <button
            onClick={() => handleSubNav('/case-studies/printify-desk-mat')}
            className="p-3 text-left bg-emerald-50/60 border border-emerald-200 hover:border-emerald-500 rounded-xl transition-all flex items-center justify-between group shadow-2xs"
          >
            <div>
              <span className="text-xs font-bold text-emerald-900 group-hover:text-emerald-700 block">Real Case Study: Desk Mat</span>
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
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 bg-slate-800 rounded-xl border border-slate-700">
                <span className="font-bold text-slate-400 block mb-1">Step 1</span>
                <p className="text-white font-medium">Customer orders and pays you $36.00 on Etsy.</p>
              </div>
              <div className="p-3 bg-slate-800 rounded-xl border border-slate-700">
                <span className="font-bold text-slate-400 block mb-1">Step 2</span>
                <p className="text-white font-medium">Order syncs automatically to Printify via API.</p>
              </div>
              <div className="p-3 bg-slate-800 rounded-xl border border-slate-700">
                <span className="font-bold text-slate-400 block mb-1">Step 3</span>
                <p className="text-white font-medium">Printify charges you base cost ($14.50) + shipping.</p>
              </div>
              <div className="p-3 bg-slate-800 rounded-xl border border-slate-700">
                <span className="font-bold text-slate-400 block mb-1">Step 4</span>
                <p className="text-white font-medium">Provider ships direct to customer with your brand label.</p>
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
            badgeA="Zero Risk"
            rows={[
              { feature: 'Upfront Capital Required', itemA: '$0 (Pay only upon sale)', itemB: '$1,000 - $10,000+ upfront', notes: 'No unsold stock risk in POD' },
              { feature: 'Storage & Warehousing', itemA: 'None (Handled by provider)', itemB: 'Requires warehouse or home storage' },
              { feature: 'Product Range Experimentation', itemA: 'Unlimited (Test 50+ items)', itemB: 'Limited to purchased SKUs' },
              { feature: 'Per-Item Profit Margin', itemA: '30% - 55% Net Margin', itemB: '60% - 80% Net Margin', notes: 'Wholesale yields higher unit margin' },
              { feature: 'Packaging & Packing Labour', itemA: '100% Automated', itemB: 'Manual daily packing or 3PL' },
              { feature: 'Defect / Return Risk Handling', itemA: 'Provider reprints defects', itemB: 'Seller absorbs damaged stock' },
            ]}
          />
        </section>

        {/* Section 3 */}
        <section id="choosing-products" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            3. Choosing the Right Products for Beginners
          </h2>
          <p>
            The biggest mistake new sellers make is starting exclusively with unisex t-shirts. Apparel carries significant sizing return rates (customers ordering wrong sizes), extreme competition, and lower margins for beginners.
          </p>
          <p>
            Instead, high-converting beginner categories often include:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
            <div className="p-5 bg-white border border-slate-200 rounded-xl">
              <h4 className="font-bold text-slate-900 mb-1">🎮 Desk Mats & Extended Mousepads</h4>
              <p className="text-xs text-slate-600">Zero sizing issues, large flat artwork area, high perceived value, and steady $12 - $18 net profit per unit.</p>
              <button 
                onClick={() => handleSubNav('/case-studies/printify-desk-mat')}
                className="text-xs font-bold text-emerald-700 mt-2 inline-flex items-center gap-1 hover:underline"
              >
                Read our Desk Mat Case Study →
              </button>
            </div>

            <div className="p-5 bg-white border border-slate-200 rounded-xl">
              <h4 className="font-bold text-slate-900 mb-1">☕ Ceramic Mugs & Drinkware</h4>
              <p className="text-xs text-slate-600">Strong gift-buying intent year-round on Etsy. Fast production times and low base product entry cost.</p>
            </div>

            <div className="p-5 bg-white border border-slate-200 rounded-xl">
              <h4 className="font-bold text-slate-900 mb-1">🖼️ Framed Posters & Canvas Art</h4>
              <p className="text-xs text-slate-600">Commands premium retail pricing ($40 - $90+) with high dollar margins, especially in home office decor niches.</p>
            </div>

            <div className="p-5 bg-white border border-slate-200 rounded-xl">
              <h4 className="font-bold text-slate-900 mb-1">👜 Heavyweight Canvas Tote Bags</h4>
              <p className="text-xs text-slate-600">Lightweight shipping, durable construction, and universal sizing make this a low-risk starter item.</p>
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
            customTitle="Explore the Printify Catalog (1000+ Items)"
            customDescription="Browse base product costs, mockup templates, and provider ratings before you start designing."
          />
        </section>

        {/* Section 5 */}
        <section id="design-creation" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            5. Creating High-Resolution Designs (300 DPI Rule)
          </h2>
          <p>
            Physical printing requires significantly higher resolution than screen displays. The universal rule for print on demand is <strong>300 DPI (Dots Per Inch)</strong> at the exact physical dimensions of the item.
          </p>
          <p>
            For example, a 31.5" × 15.5" desk mat requires a digital canvas of at least <strong>9,450 × 4,650 pixels</strong>. If you upload a low-resolution 1080p image, Printify's system will display a low-DPI warning, and the finished physical print will appear blurry or pixelated.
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
            Connecting Printify to Etsy requires an official API authorization. Once connected:
          </p>
          <ol className="list-decimal pl-6 space-y-2 text-sm sm:text-base">
            <li>You design and title the item in Printify.</li>
            <li>You click <strong>"Publish to Etsy"</strong>.</li>
            <li>Printify creates a draft or live listing on Etsy containing the mockups, item description, and pricing.</li>
            <li>When a customer purchases, Etsy automatically transmits the buyer’s address to Printify.</li>
            <li>Printify fulfills the order and automatically posts the USPS/carrier tracking number back into Etsy to mark the order complete.</li>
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
            Many beginners fail because they only compare the retail price against the product base cost, forgetting about platform transaction fees, payment processing fees, and shipping expenses.
          </p>
          <p>
            Use our interactive calculator below to test real numbers for your products:
          </p>

          {/* Interactive Calculator Component */}
          <InteractiveProfitCalculator />
          <LeadMagnetCTA
            resourceId="pod-profit-starter"
            resourceTitle="Free: Download the POD Profit Starter Workbook"
            resourceSubtitle="Keep your numbers. Get the three-tab Excel calculator, three worked product examples, a current-fee verification checklist and a guided margin stress test. No payment needed."
            sourceArticle="print-on-demand"
          />
        </section>

        {/* Section 8 */}
        <section id="mockups-presentation" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            8. Product Mockups & Visual Presentation
          </h2>
          <p>
            On Etsy and social platforms, buyers purchase with their eyes. A generic flat digital graphic will rarely convert compared to a photorealistic mockup placed inside a beautifully lit modern workspace or styled room.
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
            Once your store receives an order, Printify provides an order approval delay (usually 24 hours). This grace period allows customers to request address changes or cancel orders before the print provider starts the irreversible printing process.
          </p>
          <p>
            Once pushed to production, production typically takes <strong>2 to 5 business days</strong>, followed by <strong>3 to 5 business days</strong> for domestic standard shipping.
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
                <span className="text-xs text-rose-900">Never use Disney, anime characters, sports team logos, or brand trademarks. Etsy strictly issues DMCA takedowns and will suspend non-compliant accounts permanently.</span>
              </div>
            </div>

            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3">
              <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-rose-950 block text-sm">2. Never Ordering a Physical Sample</strong>
                <span className="text-xs text-rose-900">Always order a sample to check color accuracy (RGB screens look different from CMYK physical ink), fabric feel, and edge-stitching quality.</span>
              </div>
            </div>

            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3">
              <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-rose-950 block text-sm">3. Low-Resolution 72 DPI File Uploads</strong>
                <span className="text-xs text-rose-900">Always ensure 300 DPI exports to prevent blurry or pixelated physical prints.</span>
              </div>
            </div>

            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3">
              <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-rose-950 block text-sm">4. Underpricing and Squeezing Net Margins</strong>
                <span className="text-xs text-rose-900">Ensure at least $10 - $15 net profit per sale so you can comfortably afford marketing, returns, and customer service.</span>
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
              <span>Step 2: Choose a high-margin starter product (e.g. Desk Mat or Mug)</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Step 3: Create a 300 DPI design in Canva and export transparent PNG</span>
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
          customDescription="Sign up for free, browse over 900 customizable products, generate mockups, and connect directly with Etsy."
          customButtonText="Get Started on Printify for Free"
        />
      </div>

      {/* Author Profile */}
      <AuthorBox showMainSiteLink={true} />
    </div>
  );
};
