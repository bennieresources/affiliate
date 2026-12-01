import React from 'react';
import { 
  Clock, 
  ChevronRight, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  AlertCircle, 
  Layers, 
  Sparkles,
  ExternalLink,
  BookOpen,
  Info
} from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { TableOfContents } from '../components/common/TableOfContents';
import { AffiliateCTA } from '../components/common/AffiliateCTA';
import { AuthorBox } from '../components/common/AuthorBox';
import { AffiliateDisclosureNotice } from '../components/common/AffiliateDisclosureNotice';
import { ProsAndCons } from '../components/common/ProsAndCons';
import { ComparisonTable } from '../components/common/ComparisonTable';
import { InteractiveProfitCalculator } from '../components/common/InteractiveProfitCalculator';
import { FloatingArticleCTA } from '../components/common/FloatingArticleCTA';
import { getGuideBySlug, getRelatedGuides } from '../data/guidesData';
import { toolsRegistry } from '../config/affiliateConfig';

interface ArticleViewProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export const ArticleView: React.FC<ArticleViewProps> = ({ slug, onNavigate }) => {
  const guide = getGuideBySlug(slug);

  if (!guide) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">Article Not Found</h1>
        <p className="text-slate-600">The requested guide could not be found.</p>
        <button
          onClick={() => onNavigate('/guides')}
          className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800"
        >
          Browse All Guides
        </button>
      </div>
    );
  }

  const relatedGuides = getRelatedGuides(guide.slug, guide.category, 3);
  const cleanSlug = guide.slug.replace(/^\/+|\/+$/g, '');

  const renderArticleBody = () => {
    // -------------------------------------------------------------
    // 1. PRINTIFY REVIEW
    // -------------------------------------------------------------
    if (cleanSlug === 'print-on-demand/printify-review') {
      return (
        <div className="space-y-10">
          <section id="overview-what-is-printify" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">What Printify Actually Does</h2>
            <p>
              Printify is one of the largest print-on-demand networks in the ecommerce industry. Unlike traditional single-warehouse printing services, Printify operates as an aggregator and technology platform that connects online creators with more than 100 print facilities worldwide.
            </p>
            <p>
              Through Printify, you can create customized t-shirts, hoodies, gaming desk mats, ceramic mugs, tote bags, phone cases, and home decor items. When an order is placed on your integrated store (Etsy, Shopify, TikTok Shop, or WooCommerce), Printify routes the order directly to the print facility you selected, charges you the wholesale base price, and dropships the finished product directly to your customer.
            </p>
          </section>

          <section id="print-network-model" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">The Decentralized Print Network Model</h2>
            <p>
              The defining architectural difference between Printify and its main competitors (like Printful) is its network model. Rather than owning machines in private warehouses, Printify partners with specialized industrial print houses like Monster Digital, SwiftPOD, Sensaria, and Spoke Custom.
            </p>
            <p>
              This provides three distinct benefits:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base">
              <li><strong>Lower Base Prices:</strong> Print providers compete on Printify for seller volume, driving base item costs down by 15% to 30% compared to single-factory alternatives.</li>
              <li><strong>Redundancy & Stock Availability:</strong> If your primary US provider runs out of Black L Gildan hoodies in November, you can re-route orders to an alternative partner in seconds.</li>
              <li><strong>Global Localization:</strong> Fulfill UK and EU orders through European print partners to provide fast domestic shipping and eliminate customs duties for international buyers.</li>
            </ul>
          </section>

          {/* Contextual CTA */}
          <AffiliateCTA
            toolSlug="printify"
            trackingPlacement="printify-review-mid"
            variant="inline-box"
            customTitle="Check Printify's Live Catalog & Base Costs"
            customDescription="Sign up for free and browse wholesale prices across 100+ global print facilities."
          />

          <section id="catalogue-and-pricing" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Product Variety & Base Pricing</h2>
            <p>
              With over 900 customizable items, Printify offers one of the deepest product catalogs available. Base prices for popular items (standard account pricing):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-xs font-bold text-slate-500 uppercase">Bella+Canvas 3001 T-Shirt</span>
                <span className="text-xl font-black text-slate-900 block mt-1">$8.85 - $11.20</span>
                <span className="text-xs text-slate-600">Depending on provider & color</span>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-xs font-bold text-slate-500 uppercase">Gaming Desk Mat (31.5" x 15.5")</span>
                <span className="text-xl font-black text-slate-900 block mt-1">$13.20 - $16.50</span>
                <span className="text-xs text-slate-600">Stitched edge, rubber backing</span>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-xs font-bold text-slate-500 uppercase">11oz Ceramic Accent Mug</span>
                <span className="text-xl font-black text-slate-900 block mt-1">$4.60 - $5.80</span>
                <span className="text-xs text-slate-600">Microwave & dishwasher safe</span>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-xs font-bold text-slate-500 uppercase">Gildan 18000 Crewneck Sweatshirt</span>
                <span className="text-xl font-black text-slate-900 block mt-1">$12.50 - $15.80</span>
                <span className="text-xs text-slate-600">Heavy blend fleece</span>
              </div>
            </div>
          </section>

          <section id="printify-premium" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Is Printify Premium Worth It?</h2>
            <p>
              Printify has a free plan for getting started. Premium is an optional paid subscription with additional features and product discounts, but pricing, benefits, and eligibility can change by plan, currency, region, or promotion. Check the current official pricing before subscribing.
            </p>
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-950">
              <strong>How to decide:</strong> Compare the current subscription price with the actual discount shown for the products you sell. Upgrade only when the expected savings and features justify the fee; do not assume a promotion or a particular payback point applies to every account.
            </div>
          </section>

          <section id="etsy-integration" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Etsy & Shopify Integration Experience</h2>
            <p>
              The direct integration with Etsy is smooth and automated. You can create a product in Printify’s 3D mockup builder, set your retail prices, choose mockup angles, write your tags and description, and click publish. The item immediately appears in your Etsy store dashboard.
            </p>
            <p>
              When a buyer purchases on Etsy, the order is automatically imported to Printify within 15–30 minutes without requiring manual order entry.
            </p>
          </section>

          {/* Pros and Cons */}
          <section id="pros-and-cons">
            <ProsAndCons
              title="Printify: Verified Pros & Limitations"
              pros={[
                'Among the lowest base product costs in the on-demand printing industry',
                'Massive catalog with 1000+ items across multiple categories',
                'Multiple competing print providers per SKU with public reliability scores',
                'Automatic 2-way sync with Etsy, Shopify, TikTok Shop, and WooCommerce',
                'Printify Premium allows scaling stores to increase margins by up to 20%',
                'Order routing feature automatically sends orders to backup providers during stockouts',
              ]}
              cons={[
                'Print quality and packaging can vary slightly between different partner providers',
                'Branding options (e.g. custom neck labels) vary depending on the chosen provider',
                'Shipping costs are calculated per provider if customer orders items from two different printers in one cart',
              ]}
            />
          </section>

          <section id="who-should-use" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Who Should (and Should Not) Use Printify</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 bg-white border border-slate-200 rounded-xl">
                <h4 className="font-bold text-emerald-800 mb-2">Ideal For:</h4>
                <ul className="text-xs space-y-1.5 text-slate-700">
                  <li>• Etsy and Shopify sellers wanting maximum profit margins</li>
                  <li>• Creators wanting to sell unique items (desk mats, blankets, decor)</li>
                  <li>• Store owners testing multiple niches without upfront stock</li>
                  <li>• International sellers needing local European, UK, or Australian fulfillment</li>
                </ul>
              </div>

              <div className="p-5 bg-white border border-slate-200 rounded-xl">
                <h4 className="font-bold text-rose-800 mb-2">Not Ideal For:</h4>
                <ul className="text-xs space-y-1.5 text-slate-700">
                  <li>• Sellers wanting custom bespoke hangtags and branded polymailers on every SKU</li>
                  <li>• Sellers needing all items to ship in a single consolidated box when using 3 different providers</li>
                </ul>
              </div>
            </div>
          </section>

          <section id="final-verdict" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Final Verdict & Recommendation</h2>
            <p>
              For the vast majority of print-on-demand creators, Etsy store owners, and ecommerce entrepreneurs, <strong>Printify remains our primary recommended platform</strong>. Its combination of competitive pricing, catalog depth, and provider redundancy makes it the most practical vehicle for launching and scaling an online physical product brand without holding inventory.
            </p>
          </section>
        </div>
      );
    }

    // -------------------------------------------------------------
    // 2. PRINTIFY TUTORIAL FOR BEGINNERS
    // -------------------------------------------------------------
    if (cleanSlug === 'print-on-demand/printify-tutorial') {
      return (
        <div className="space-y-10">
          <section id="step-1-account-setup" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Step 1: Setting Up Your Free Printify Account</h2>
            <p>
              To get started, visit Printify and create a free account. No credit card is required to sign up or browse the product catalog and mockup creator.
            </p>
            <p>
              Once your account is created, navigate to <strong>Manage My Stores</strong> and select <strong>Add New Store</strong>. You can name your store and connect it directly to Etsy or create standalone mockup listings.
            </p>
          </section>

          <section id="step-2-catalogue-selection" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Step 2: Choosing a Base Product & Provider</h2>
            <p>
              Click <strong>Catalog</strong> in the top navigation. When browsing items (for example, gaming desk mats or apparel), you will see multiple print providers listed with their:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base">
              <li><strong>Provider Rating:</strong> Scored from 1 to 10 based on on-time delivery and reprint rates.</li>
              <li><strong>Production Speed:</strong> Average business days to print and pack.</li>
              <li><strong>Base Price & Shipping:</strong> Production cost and domestic postage rates.</li>
            </ul>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700">
              <strong>Tip:</strong> Always look for providers with a rating of <strong>9.2 or higher</strong> and consistent 2-to-4 business day average production times.
            </div>
          </section>

          {/* Contextual CTA */}
          <AffiliateCTA
            toolSlug="printify"
            trackingPlacement="printify-tutorial-mid"
            variant="inline-box"
            customTitle="Open Printify & Follow Along Step-by-Step"
            customDescription="Set up your free account to access the 3D product mockup builder."
            customButtonText="Start Creating With Printify"
          />

          <section id="step-3-upload-design" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Step 3: Uploading and Positioning Artwork</h2>
            <p>
              Click <strong>"Start Designing"</strong> on your chosen product. Drag and drop your high-resolution PNG file into the designated print area.
            </p>
            <p>
              Ensure the following:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base">
              <li><strong>Green "High Resolution" indicator:</strong> Printify will calculate the effective DPI of your graphic. Make sure it shows <strong>300 DPI</strong> or higher.</li>
              <li><strong>Safe Print Zone:</strong> Keep critical text and focal points inside the dashed line to prevent accidental cropping during edge cutting or stitching.</li>
              <li><strong>Bleed Area:</strong> For all-over print products like desk mats, extend background colors completely to the outer edge.</li>
            </ul>
          </section>

          <section id="step-4-mockup-generator" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Step 4: Using the Mockup Generator</h2>
            <p>
              Switch between <strong>Front</strong>, <strong>Context/Lifestyle</strong>, and <strong>Detail Close-up</strong> views. Printify offers multiple mockup angles showing the product in realistic indoor settings.
            </p>
            <p>
              Select which mockup will serve as your primary cover photo on Etsy. You can also download high-resolution mockups to edit further in Canva.
            </p>
          </section>

          <section id="step-5-product-details" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Step 5: Titles, Descriptions, and Tags</h2>
            <p>
              Fill in your product title using search keywords (e.g. <em>"Minimalist Japanese Landscape Desk Mat, Extended Gaming Mousepad, Aesthetic Desk Setup Accessory"</em>).
            </p>
            <p>
              Write clear bullet points covering material composition, dimensions, care instructions, and estimated production turnaround times.
            </p>
          </section>

          <section id="step-6-pricing-table" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Step 6: Setting Selling Price and Profit Margins</h2>
            <p>
              Printify displays a pricing table showing the base product cost, your set retail price, and estimated gross margin. Ensure you factor in shipping costs and Etsy marketplace fees.
            </p>
          </section>

          <section id="step-7-sample-orders" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Step 7: Ordering a Physical Sample</h2>
            <p>
              Before running ad campaigns or heavily promoting a new product line, click <strong>"Order Sample"</strong>. Printify allows you to purchase your own items at the wholesale base cost plus shipping. Check the color saturation, fabric texture, and packaging before scaling.
            </p>
          </section>
        </div>
      );
    }

    // -------------------------------------------------------------
    // 3. ETSY + PRINTIFY GUIDE
    // -------------------------------------------------------------
    if (cleanSlug === 'print-on-demand/etsy-printify') {
      return (
        <div className="space-y-10">
          <section id="prerequisites" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Prerequisites Before You Start</h2>
            <p>
              Before linking Printify to Etsy, make sure you have:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base">
              <li>An active Etsy account (Etsy seller shop created).</li>
              <li>A free Printify account.</li>
              <li>A valid credit card or debit card connected to Printify to fund wholesale production orders.</li>
            </ul>
          </section>

          <section id="step-1-connect-api" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">1. Connect Printify to Etsy via API</h2>
            <p>
              In your Printify dashboard, click the store dropdown at the top right, select <strong>"Add New Store"</strong>, and choose <strong>Etsy</strong>.
            </p>
            <p>
              You will be redirected to Etsy’s official authorization screen. Click <strong>"Grant Access"</strong>. Printify is an official Etsy integration partner, so the connection is secure and uses official REST APIs.
            </p>
          </section>

          <section id="step-2-production-partner" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">2. Set Up the Production Partner on Etsy</h2>
            <p>
              Etsy requires full transparency regarding how physical items are produced. According to Etsy’s Handmade Policy, you are the designer, and Printify’s print facilities are your <strong>Production Partners</strong>.
            </p>
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-sm">
              <span className="font-bold text-slate-900 block">How to configure on Etsy:</span>
              <p>1. Go to <strong>Etsy Shop Manager → Settings → Production Partners</strong>.</p>
              <p>2. Click <strong>"Add a new production partner"</strong>.</p>
              <p>3. Production Partner Name: <em>Printify (or Print Facility Partner)</em>.</p>
              <p>4. Role: Select <em>"I design this item from scratch"</em> and <em>"They produce the physical item for me"</em>.</p>
            </div>
          </section>

          {/* Contextual CTA */}
          <AffiliateCTA
            toolSlug="printify"
            trackingPlacement="etsy-printify-guide"
            variant="inline-box"
            customTitle="Connect Your Etsy Shop to Printify"
            customDescription="Automate product publishing and order fulfillment with 1-click API synchronization."
            customButtonText="Connect Printify & Etsy"
          />

          <section id="step-3-shipping-profiles" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">3. Configure Accurate Shipping Profiles</h2>
            <p>
              When you publish an item from Printify, Printify automatically creates a dedicated shipping profile on Etsy reflecting the carrier transit times and postage rates of your chosen print facility.
            </p>
            <p>
              Ensure the origin zip code and processing times match (e.g. 2–5 business days processing + 3–5 business days delivery).
            </p>
          </section>

          <section id="step-4-publish-flow" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">4. Publishing Products From Printify to Etsy</h2>
            <p>
              Once your mockups, descriptions, and prices are set in Printify, click the green <strong>"Publish"</strong> button. Within seconds, Printify pushes the title, photos, pricing, and variant inventory directly to Etsy as an active listing.
            </p>
          </section>

          <section id="step-5-etsy-seo" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">5. Optimizing Titles, 13 Tags, and Categories</h2>
            <p>
              Etsy search relies heavily on exact and broad keyword matching. To maximize organic search traffic:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base">
              <li>Always utilize all <strong>13 available tags</strong> on every Etsy listing.</li>
              <li>Use multi-word keyword phrases (e.g. <em>"desk mat aesthetic", "gaming desk pad", "home office gift"</em>) rather than single words.</li>
              <li>Match your listing tags with phrases in your title and the first 160 characters of your item description.</li>
            </ul>
          </section>

          <section id="step-6-order-automation" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">6. How Automated Order Routing Works</h2>
            <p>
              When a buyer purchases on Etsy:
            </p>
            <ol className="list-decimal pl-6 space-y-1.5 text-sm sm:text-base">
              <li>Etsy collects the customer payment and deposits funds into your Etsy payment account.</li>
              <li>Etsy notifies Printify via webhook API.</li>
              <li>Printify charges your payment method for the base production cost + shipping.</li>
              <li>The provider prints and packages the product.</li>
              <li>The tracking number is automatically uploaded to Etsy, triggering Etsy’s "Your item has shipped!" notification to the buyer.</li>
            </ol>
          </section>

          <section id="step-7-returns-and-cs" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">7. Managing Damages, Returns, and Customer Inquiries</h2>
            <p>
              If an item arrives misprinted or damaged in transit, ask the customer for a clear photo of the defect. Submit the photo to Printify support—Printify will issue a <strong>free reprint or refund</strong> for verified defective items.
            </p>
          </section>
        </div>
      );
    }

    // -------------------------------------------------------------
    // 4. CANVA TO PRINTIFY WORKFLOW
    // -------------------------------------------------------------
    if (cleanSlug === 'print-on-demand/canva-to-printify') {
      return (
        <div className="space-y-10">
          <section id="understanding-dpi" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Understanding 300 DPI & Canvas Dimensions</h2>
            <p>
              The most common technical error beginner creators make is designing graphics at standard screen resolution (72 DPI or 1080×1080 px). While this looks crisp on a smartphone screen, stretching it onto a physical 36-inch desk mat or t-shirt chest will result in blurry pixelation.
            </p>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm">
              <strong>Formula for 300 DPI:</strong> Physical Inches × 300 = Pixel Dimensions required.
              <br />
              <em>Example for Desk Mat (31.5" × 15.5"):</em> 31.5 × 300 = 9,450px width, 15.5 × 300 = 4,650px height.
            </div>
          </section>

          <section id="setting-up-canvas" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Setting Up Your Canvas in Canva</h2>
            <p>
              In Canva, click <strong>"Create a design" → "Custom size"</strong>.
            </p>
            <ul className="list-disc pl-6 space-y-1.5 text-sm sm:text-base">
              <li>For T-shirts & Hoodies: <strong>4500 × 5400 px</strong></li>
              <li>For Extended Desk Mats: <strong>9450 × 4650 px</strong> (or highest supported custom resolution)</li>
              <li>For Ceramic Mugs: <strong>2700 × 1050 px</strong> (wraparound print)</li>
            </ul>
          </section>

          {/* Contextual CTA */}
          <AffiliateCTA
            toolSlug="canva"
            trackingPlacement="canva-to-printify-guide"
            variant="inline-box"
            customTitle="Open Canva to Create Your Print Assets"
            customDescription="Use custom pixel dimensions and transparent PNG exports to prepare artwork for Printify."
          />

          <section id="design-principles-pod" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Key Design Principles for Print Products</h2>
            <p>
              Physical printing absorbs ink into fibers or neoprene. Keep these design rules in mind:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base">
              <li><strong>High Contrast:</strong> Subtle light-gray typography on a white shirt will be barely readable. Use bold, contrasting color pairings.</li>
              <li><strong>Vector & Clean Typography:</strong> Use Canva’s bold sans-serif or display fonts. Ensure letters are spaced adequately.</li>
              <li><strong>Avoid Ultra-Fine Hairlines:</strong> Extremely thin 0.5px lines may drop out during digital direct-to-garment (DTG) printing.</li>
            </ul>
          </section>

          <section id="export-settings" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Exporting Transparent PNGs Correctly</h2>
            <p>
              When designing for t-shirts or stickers, you need the background to be transparent so the garment color shows through:
            </p>
            <ol className="list-decimal pl-6 space-y-1.5 text-sm sm:text-base">
              <li>Click <strong>Share → Download</strong> in Canva.</li>
              <li>File type: <strong>PNG</strong>.</li>
              <li>Check the box for <strong>"Transparent background"</strong> (Available on Canva Pro or via free background removal tools).</li>
              <li>Download the high-resolution file to your computer.</li>
            </ol>
          </section>

          <section id="importing-to-printify" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Importing & Layering in Printify</h2>
            <p>
              Upload the exported PNG file directly into the Printify product builder. Check the DPI meter to confirm it displays green <strong>"High resolution (300+ DPI)"</strong>.
            </p>
          </section>
        </div>
      );
    }

    // -------------------------------------------------------------
    // 5. BEST POD PRODUCTS TO START WITH
    // -------------------------------------------------------------
    if (cleanSlug === 'print-on-demand/best-products') {
      return (
        <div className="space-y-10">
          <section id="product-selection-criteria" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">The 4 Criteria of a Great Beginner POD Item</h2>
            <p>
              Not all print-on-demand products are equal. We evaluate beginner products based on four objective criteria:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <strong className="text-slate-900 block mb-1">1. Sizing Risk & Return Rates</strong>
                <span>Items with no clothing size variants (desk mats, mugs, wall art) have near-zero buyer sizing returns.</span>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <strong className="text-slate-900 block mb-1">2. Net Profit Margin per Unit</strong>
                <span>Does the item generate at least $12 - $18 net profit after base cost, fees, and shipping?</span>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <strong className="text-slate-900 block mb-1">3. Shipping Durability</strong>
                <span>Is the product resistant to breakage during postal transit? (e.g. stitched cloth vs fragile glass).</span>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <strong className="text-slate-900 block mb-1">4. Perceived Retail Value</strong>
                <span>Can the item comfortably command $30 - $45+ retail on Etsy or your storefront?</span>
              </div>
            </div>
          </section>

          <section id="desk-mats-mousepads" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">1. Desk Mats & Gaming Mousepads (Top Recommendation)</h2>
            <p>
              Extended desk mats (31.5" × 15.5") are one of the best starter products in print on demand.
            </p>
            <ul className="list-disc pl-6 space-y-1.5 text-sm sm:text-base">
              <li><strong>Base Cost:</strong> ~$13.50 - $16.00 on Printify.</li>
              <li><strong>Retail Price:</strong> $34.00 - $38.00 on Etsy.</li>
              <li><strong>Net Margin:</strong> ~$14.00 - $17.00 per unit.</li>
              <li><strong>Why it works:</strong> Zero sizing returns, durable rubber/polyester construction that doesn't break in transit, and large creative surface area for aesthetic niche artwork (gaming, anime, minimal botanical, mechanical keyboard setups).</li>
            </ul>
          </section>

          {/* Contextual CTA */}
          <AffiliateCTA
            toolSlug="printify"
            trackingPlacement="best-products-guide"
            variant="inline-box"
            customTitle="Explore Desk Mats & High-Margin Items on Printify"
            customDescription="Compare production base costs across 1000+ items and start designing in minutes."
            customButtonText="Browse Printify Catalog"
          />

          <section id="ceramic-mugs" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">2. Ceramic Mugs & Accent Drinkware</h2>
            <p>
              Mugs are classic year-round gift items on Etsy. While unit dollar profit is smaller ($6 - $9 per mug), conversion rates on personalized gifts (names, profession humor, pet illustrations) are consistently high.
            </p>
          </section>

          <section id="wall-art-posters" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">3. Framed Posters & Canvas Wall Art</h2>
            <p>
              Wall art commands premium prices ($45 to $120+). Premium paper prints rolled in tubes have very low shipping costs relative to their retail price, creating exceptional profit margins.
            </p>
          </section>

          <section id="tote-bags" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">4. Heavyweight Canvas Tote Bags</h2>
            <p>
              Durable, eco-friendly canvas tote bags are popular for literary quotes, aesthetic line art, and typography. Extremely lightweight shipping keeps delivery rates low.
            </p>
          </section>

          <section id="products-to-avoid" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Products Beginners Should Generally Avoid Initially</h2>
            <p>
              We recommend avoiding:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base text-slate-700">
              <li><strong>Standard White T-Shirts:</strong> Extreme competition from high-volume automated sellers, thin margins ($4 - $6), and high sizing return inquiries.</li>
              <li><strong>Thin Glassware:</strong> High postal breakage risk unless packed in reinforced molded styrofoam.</li>
              <li><strong>Low-ticket 2-inch Stickers:</strong> High shipping cost percentage relative to retail price unless sold in bundled multi-packs.</li>
            </ul>
          </section>
        </div>
      );
    }

    // -------------------------------------------------------------
    // 6. ETSY PRICING STRATEGY
    // -------------------------------------------------------------
    if (cleanSlug === 'ecommerce/etsy-pricing-strategy') {
      return (
        <div className="space-y-10">
          <p>Price for contribution per order, not just the difference between the retail price and the blank product cost. The worked example below is illustrative, in USD, not a claim about actual seller results.</p>
          <section id="hidden-fees-breakdown" className="space-y-4">
            <h2>Which Etsy fees should you include?</h2>
            <ul className="list-disc pl-5 space-y-2"><li>Listing fee: generally USD 0.20 per listing or renewal, subject to Etsy's rules.</li><li>Transaction fee: 6.5% of the applicable order amount, including buyer-paid shipping.</li><li>Payment processing: depends on the seller's payment-account country; US 3% + USD 0.25 is only an example.</li><li>Offsite Ads: applicable attributed orders can incur 15% or 12%, depending on shop sales and enrollment rules.</li><li>Other charges: verify applicable regulatory, currency conversion, tax, advertising and refund costs separately.</li></ul>
            <p>Source checks (1 December 2026): <a href="https://help.etsy.com/hc/en-us/articles/115014483627-What-are-the-Fees-and-Taxes-for-Selling-on-Etsy">Etsy fee schedule</a>, <a href="https://help.etsy.com/hc/en-us/articles/115015628847-What-are-Payment-Processing-Fees-for-Selling-on-Etsy">country-specific processing fees</a>, and <a href="https://help.printify.com/hc/en-us/articles/4483608897041-How-much-does-shipping-cost">Printify shipping costs</a>. Check current terms before pricing.</p>
          </section>
          <section id="the-pricing-formula" className="space-y-4">
            <h2>Calculate the minimum order revenue</h2>
            <div className="p-5 bg-slate-900 text-white rounded-2xl break-words">Required order revenue = (production + seller-paid shipping + fixed fees + other per-order costs + desired contribution) ÷ (1 − total applicable percentage fees)</div>
            <p>This simplified model assumes percentage fees use the same revenue base. When taxes or marketplace fees use different bases, calculate each line separately. Contribution excludes business overhead and income tax unless explicitly included.</p>
          </section>
          <section id="free-shipping-psychology" className="space-y-4"><h2>Free shipping vs buyer-paid shipping</h2><p>Charging shipping separately does not automatically increase margin: marketplace percentage fees can apply to shipping charged to the buyer. Compare the total delivered price and the actual supplier shipping cost for the destination. At equal total revenue and equal fee bases, the two pricing presentations have the same modeled contribution.</p></section>
          <section id="real-world-worked-example" className="space-y-4"><h2>Worked example: a hypothetical USD 25 order</h2>
            <p>Assume production $10, shipping $5, listing plus fixed processing $0.45, and combined transaction and processing rates of 9.5%. Contribution is $25 − $10 − $5 − $0.45 − $2.375 = $7.175, or about $7.18. If a 15% Offsite Ads fee applies on the same $25 base, contribution falls to about $3.43.</p>
            <p>To earn $5 contribution under those assumptions, the price floor is about $22.60 without the additional advertising fee and $27.09 with it. Round upward and verify actual charges before listing.</p>
            <p><a href="/pod-profit-calculator?utm_source=etsy_pricing_guide&utm_medium=internal&utm_campaign=december_content">Model your own costs with the free POD profit calculator</a>.</p>
          </section>
          <section id="discount-and-sale-buffers" className="space-y-4"><h2>Set a discount floor and track real orders</h2><p>Model the discounted revenue before advertising a sale. Reserve an amount for replacements or refunds using your actual experience, and separate recurring software subscriptions from the contribution of each order. Reconcile the model with your payment account and fulfilment invoice after the first sales.</p><p><a href="/free-pod-resources?utm_source=etsy_pricing_guide&utm_medium=internal&utm_campaign=december_content">Get the free pricing worksheets</a> or <a href="/products/etsy-pod-pricing?utm_source=etsy_pricing_guide&utm_medium=internal&utm_campaign=december_content">compare the editable pricing workbook</a> if you need to evaluate several listings.</p></section>
          <InteractiveProfitCalculator />
        </div>
      );
    }

    // Default Fallback
    return (
      <div className="space-y-6">
        <p className="text-base text-slate-700 leading-relaxed">
          {guide.excerpt}
        </p>
        <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600">
          This comprehensive guide covers practical strategies and tested workflows for online business creators.
        </div>
      </div>
    );
  };

  return (
    <div className="article-reading-view max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20">
      <SeoHead
        title={guide.seoTitle}
        description={guide.metaDescription}
        canonicalPath={`/${guide.slug}`}
        ogType="article"
        publishedTime={guide.publishedDate}
        modifiedTime={guide.updatedDate}
      />

      {/* Breadcrumb Trail */}
      <Breadcrumbs
        items={[
          { label: guide.category.replace('-', ' '), path: `/${guide.category}` },
          { label: guide.title },
        ]}
        onNavigate={onNavigate}
      />

      {/* Article Header */}
      <header className="article-public-header rd-article-header my-8 space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
            {guide.category.replace('-', ' ')}
          </span>
          {guide.tags.slice(0, 2).map((t, idx) => (
            <span key={idx} className="text-xs text-slate-600 font-medium">
              #{t}
            </span>
          ))}
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
          {guide.title}
        </h1>

        <p className="text-lg text-slate-600 leading-relaxed">
          {guide.excerpt}
        </p>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-3 border-y border-slate-200 py-3">
          <span>By <strong>{guide.author.name}</strong> ({guide.author.role})</span>
          <span>•</span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {guide.readTimeMinutes} min read</span>
          <span>•</span>
          <span>Updated: {guide.updatedDate}</span>
        </div>

        {guide.coverImage && (
          <figure className="article-hero-media">
            <img
              src={guide.coverImage}
              alt={guide.coverAlt || guide.title}
              fetchPriority="high"
            />
          </figure>
        )}

        {/* Affiliate disclosure banner */}
        <AffiliateDisclosureNotice onNavigate={onNavigate} compact />
      </header>

      {/* Table of Contents */}
      {guide.tableOfContents && guide.tableOfContents.length > 0 && (
        <div className="article-toc-panel"><TableOfContents items={guide.tableOfContents} /></div>
      )}

      {/* Article Body */}
      <article className="prose prose-slate max-w-none text-slate-700 leading-relaxed text-base sm:text-lg">
        {renderArticleBody()}
      </article>

      {/* Bottom CTA for primary tool */}
      {guide.primaryToolSlug && toolsRegistry[guide.primaryToolSlug] && (
        <div className="my-12">
          <AffiliateCTA
            toolSlug={guide.primaryToolSlug}
            trackingPlacement={`${cleanSlug.replace(/\//g, '-')}-bottom`}
            variant="card"
          />
        </div>
      )}

      {(guide.primaryToolSlug === 'printify' || guide.primaryToolSlug === 'printful') && (
        <aside className="my-10 rounded-2xl border border-indigo-200 bg-indigo-50 p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-700">For sellers ready to take the next step</p>
          <h2 className="text-2xl font-black text-slate-900 mt-2">Turn your product research into a real launch plan.</h2>
          <p className="text-sm text-slate-700 mt-3">The $79 POD Launch & Profit Operating Kit includes a 24-sheet Excel workbook, 30 customisable Pinterest copy starters, 20 practical AI workflow prompts and four guides. No sales or income guarantees.</p>
          <a href="/toolkit"
            className="inline-flex items-center rounded-xl mt-5 px-5 py-3 bg-indigo-700 text-white text-sm font-bold hover:bg-indigo-600">View the operating kit →</a>
        </aside>
      )}

      {/* Author Profile */}
      <AuthorBox showMainSiteLink={true} />

      {/* Related Guides */}
      {relatedGuides.length > 0 && (
        <div className="mt-12 pt-8 border-t border-slate-200">
          <h3 className="text-xl font-bold text-slate-900 mb-6">
            Related Guides & Tutorials
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedGuides.map((rel) => (
              <div
                key={rel.id}
                onClick={() => {
                  onNavigate(`/${rel.slug}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="related-guide-row cursor-pointer group"
              >
                {rel.coverImage && (
                  <img
                    className="related-guide-thumb"
                    src={rel.coverImage}
                    alt=""
                    loading="lazy"
                  />
                )}
                <div>
                  <span className="related-guide-meta">
                    {rel.category.replace('-', ' ')}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 transition-colors line-clamp-2"><a href={`/${rel.slug}`} onClick={e=>{e.stopPropagation();if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();onNavigate(`/${rel.slug}`);}}}>{rel.title}</a></h4>
                  <span className="related-guide-link">
                    <span>Read</span> <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <FloatingArticleCTA category={guide.category} onNavigate={onNavigate} />
    </div>
  );
};
