import React,{useEffect,useRef} from 'react';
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
import { trackingService } from '../services/trackingService';
import type { GuideArticle } from '../types';

interface ArticleViewProps {
  slug: string;
  onNavigate: (path: string) => void;
  guideData?: GuideArticle;
}

const renderInlineMarkdown = (text: string, keyPrefix: string) => {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const [, label, href] = link;
      const safeHref = href.startsWith('/') && !href.startsWith('//') || /^https?:\/\//i.test(href);
      if (!safeHref) return label;
      const external = /^https?:\/\//i.test(href);
      return <a key={key} href={href} className="text-indigo-700 underline underline-offset-2" {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{label}</a>;
    }
    const bold = part.match(/^\*\*(.+)\*\*$/);
    return bold ? <strong key={key}>{bold[1]}</strong> : part;
  });
};

const renderMarkdownArticle = (markdown: string) => {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  let ordered = false;
  const flushParagraph = () => {
    if (!paragraph.length) return;
    const text = paragraph.join(' ').trim();
    if (text) blocks.push(<p key={`p-${blocks.length}`}>{renderInlineMarkdown(text, `p-${blocks.length}`)}</p>);
    paragraph = [];
  };
  const flushList = () => {
    if (!list.length) return;
    const items = list.map((item, index) => <li key={`li-${blocks.length}-${index}`}>{renderInlineMarkdown(item, `li-${blocks.length}-${index}`)}</li>);
    blocks.push(ordered ? <ol key={`ol-${blocks.length}`} className="list-decimal pl-6 space-y-2">{items}</ol> : <ul key={`ul-${blocks.length}`} className="list-disc pl-6 space-y-2">{items}</ul>);
    list = [];
  };
  lines.forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line) { flushParagraph(); flushList(); return; }
    const heading = line.match(/^(#{2,3})\s+(.+)$/);
    if (heading) {
      flushParagraph(); flushList();
      const level = heading[1].length;
      const title = heading[2];
      const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      blocks.push(level === 2
        ? <h2 key={`h-${blocks.length}`} id={id} className="text-2xl font-bold text-slate-900 mt-10 mb-4">{renderInlineMarkdown(title, `h-${blocks.length}`)}</h2>
        : <h3 key={`h-${blocks.length}`} id={id} className="text-xl font-bold text-slate-900 mt-8 mb-3">{renderInlineMarkdown(title, `h-${blocks.length}`)}</h3>);
      return;
    }
    const listItem = line.match(/^(?:[-*]\s+|\d+[.)]\s+)(.+)$/);
    if (listItem) {
      flushParagraph();
      const nextOrdered = /^\d+[.)]\s+/.test(line);
      if (list.length && nextOrdered !== ordered) flushList();
      if (!list.length) ordered = nextOrdered;
      list.push(listItem[1]);
      return;
    }
    flushList(); paragraph.push(line);
  });
  flushParagraph(); flushList();
  return <div className="space-y-5">{blocks}</div>;
};

export const ArticleView: React.FC<ArticleViewProps> = ({ slug, onNavigate, guideData }) => {
  const guide = guideData || getGuideBySlug(slug);
  const engagementTracked = useRef(false);
  useEffect(() => {
    if (!guide) return;
    engagementTracked.current = false;
    const articleKey = `article-engagement:${guide.slug}`;
    const onScroll = () => {
      if (engagementTracked.current) return;
      const article = document.querySelector('[data-article-content]');
      if (!article) return;
      const rect = article.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const progress = total <= 0 ? 1 : Math.max(0, Math.min(1, -rect.top / total));
      if (progress < 0.5) return;
      if (!trackingService.hasAnalyticsConsent()) return;
      engagementTracked.current = true;
      try {
        if (sessionStorage.getItem(articleKey)) return;
        sessionStorage.setItem(articleKey, '1');
      } catch {}
      trackingService.trackMeasurementEvent('article_engagement', { content_id: guide.slug, engagement_type: '50_percent_scroll' });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('analytics-consent-granted', onScroll);
    onScroll();
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('analytics-consent-granted', onScroll); };
  }, [guide]);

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
    if (guide.contentMarkdown?.trim()) return renderMarkdownArticle(guide.contentMarkdown);
    // -------------------------------------------------------------
    // 1. PRINTIFY REVIEW
    // -------------------------------------------------------------
    if (cleanSlug === 'print-on-demand/printify-review') {
      return (
        <div className="space-y-10">
          <section id="overview-what-is-printify" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">What Printify Actually Does</h2>
            <p>
              Printify is a print-on-demand platform that connects sellers with third-party print providers. Available providers, products, integrations, and routing options vary by item and destination, so check the current catalog for the products you plan to sell.
            </p>
            <p>
              Through Printify, you can create customized t-shirts, hoodies, gaming desk mats, ceramic mugs, tote bags, phone cases, and home decor items. When an order is placed on your integrated store (Etsy, Shopify, TikTok Shop, or WooCommerce), Printify routes the order directly to the print facility you selected, charges you the wholesale base price, and dropships the finished product directly to your customer.
            </p>
          </section>

          <section id="print-network-model" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">The Decentralized Print Network Model</h2>
            <p>
              Printify presents a network of third-party providers. Compare the provider model and current options with other fulfillment services for each specific product rather than assuming a platform-wide cost or quality advantage.
            </p>
            <p>
              The model gives sellers provider choices, with tradeoffs that need to be checked at product level:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base">
              <li><strong>Provider choice:</strong> Compare base cost, shipping, print method, production estimates, and provider availability for the exact variant.</li>
              <li><strong>Different fulfillment options:</strong> Alternative providers may exist for a product, but availability and order routing depend on current settings and stock.</li>
              <li><strong>Destination-specific fulfillment:</strong> Check available production locations, delivery estimates, duties, and taxes for the buyer’s destination.</li>
            </ul>
          </section>

          {/* Contextual CTA */}
          <AffiliateCTA
            toolSlug="printify"
            trackingPlacement="printify-review-mid"
            variant="inline-box"
            customTitle="Check Printify's Live Catalog & Base Costs"
            customDescription="Review the current catalog, provider availability, product costs, and shipping estimates before choosing a product."
          />

          <section id="catalogue-and-pricing" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Product Variety & Base Pricing</h2>
            <p>
              Product range and prices change. Use Printify’s current catalog to compare the exact product, variant, print area, provider, shipping destination, and account terms before setting a retail price.
            </p>
            <a className="inline-flex rounded-lg bg-slate-900 px-4 py-3 text-white font-semibold" href="https://printify.com/app/products/">Browse Printify catalog and current prices</a>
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
              Printify supports integrations with selected selling channels. Available publishing fields and sync behavior can vary, so review the current integration flow and confirm each listing in your store before advertising it.
            </p>
            <p>
              Order import and fulfillment timing depend on integration settings, order status, and current platform behavior. Check the order appears correctly in both systems and follow the current provider instructions.
            </p>
          </section>

          {/* Pros and Cons */}
          <section id="pros-and-cons">
            <ProsAndCons
              title="Printify: Verified Pros & Limitations"
              pros={[
                'Provider choices can be compared within the current catalog',
                'Product and fulfillment options vary across categories and destinations',
                'Selected selling-channel integrations can reduce manual order handling',
                'An optional paid plan may change product costs or features; check current terms',
                'Routing options depend on the product and account settings',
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
                  <li>• Sellers comparing provider options and checking whether a current quote fits their contribution target</li>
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
              Printify may suit sellers who value provider choice and find a suitable current product quote. Compare it with alternatives using the same item specification, destination, delivery method, branding needs, and selling fees. This guide is a research summary, not a firsthand product test or a guarantee of lower costs.
            </p>
            <p><a className="font-semibold text-sky-800 underline" href="/printify-vs-printful">Compare Printify and Printful using the same product and destination</a></p>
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
              <li><strong>Resolution indicator:</strong> Check the provider’s current effective-resolution warning for the selected product and print area; the appropriate value depends on its dimensions and file requirements.</li>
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
              Follow the current authorization flow and review the permissions before granting access. Printify is an authorized Etsy integration partner; check both services’ current account and integration guidance if the connection flow differs.
            </p>
          </section>

          <section id="step-2-production-partner" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">2. Set Up the Production Partner on Etsy</h2>
            <p>
              If a third party physically produces your original design, Etsy requires disclosure of qualifying production partners on applicable listings. Follow Etsy’s current policy and enter accurate partner information; do not assume a platform name substitutes for the actual details Etsy requests. See <a href="https://help.etsy.com/hc/en-us/articles/360000336547-Working-with-Production-Partners-on-Etsy" target="_blank" rel="noopener noreferrer">Etsy’s production partner instructions</a>.
            </p>
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-sm">
              <span className="font-bold text-slate-900 block">How to configure on Etsy:</span>
              <p>1. In Etsy Shop Manager, open <strong>Settings → Partners you work with</strong>, or edit a listing’s production partner section.</p>
              <p>2. Add the actual production partner and location as Etsy requests. Describe the working relationship accurately.</p>
              <p>3. Link the partner to relevant listings and update shipping origin information where applicable.</p>
            </div>
          </section>

          {/* Contextual CTA */}
          <AffiliateCTA
            toolSlug="printify"
            trackingPlacement="etsy-printify-guide"
            variant="inline-box"
            customTitle="Connect Your Etsy Shop to Printify"
            customDescription="Review the integration options, then confirm published listings and order settings in both services."
            customButtonText="Connect Printify & Etsy"
          />

          <section id="step-3-shipping-profiles" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">3. Configure Accurate Shipping Profiles</h2>
            <p>
              Review the shipping profile and processing time after publishing. Etsy’s current shipping origin, delivery estimate, and rate settings should reflect the selected fulfillment setup; verify them in the listing before it goes live. See <a href="https://help.etsy.com/hc/en-us/articles/360001922768-How-to-Set-Up-Estimated-Delivery-Dates" target="_blank" rel="noopener noreferrer">Etsy’s delivery-date guidance</a>.
            </p>
            <p>
              Do not copy a generic delivery window: use the provider’s current estimate for the product and destination, and separate production time from carrier transit.
            </p>
          </section>

          <section id="step-4-publish-flow" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">4. Publishing Products From Printify to Etsy</h2>
            <p>
              Review the current publish settings in Printify. A product may be published or saved as a draft depending on configuration; check the resulting Etsy listing, variants, price, shipping profile, and images before promoting it.
            </p>
          </section>

          <section id="step-5-etsy-seo" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">5. Optimizing Titles, 13 Tags, and Categories</h2>
            <p>
              Etsy says it matches listing tags with shopper searches. Use relevant, accurate phrases and current attributes; filling every available tag does not guarantee ranking or traffic. See <a href="https://help.etsy.com/hc/en-us/articles/360000336307-How-to-Use-Tags-to-Get-Found-in-Search" target="_blank" rel="noopener noreferrer">Etsy’s tag guidance</a>.
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base">
              <li>You can use up to 13 tags; choose accurate phrases relevant to the actual product and buyer intent.</li>
              <li>Review titles, attributes, categories, and descriptions against Etsy’s current listing guidance.</li>
              <li>Measure actual impressions and visits where available; no keyword arrangement guarantees organic traffic.</li>
            </ul>
          </section>

          <section id="step-6-order-automation" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">6. How Automated Order Routing Works</h2>
            <p>
              For orders from a connected Etsy store, Printify describes this general flow; approval settings and exceptions affect timing:
            </p>
            <ol className="list-decimal pl-6 space-y-1.5 text-sm sm:text-base">
              <li>Etsy collects the customer payment and deposits funds into your Etsy payment account.</li>
              <li>The order is imported and forwarded according to the configured order approval settings.</li>
              <li>Printify charges the linked payment method or balance for product and shipping costs; Etsy separately processes the buyer’s payment and fees.</li>
              <li>The provider prints and packages the product.</li>
              <li>Once shipped, tracking can sync to the sales channel; confirm the order status and customer notification settings.</li>
            </ol>
          </section>

          <section id="step-7-returns-and-cs" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">7. Managing Damages, Returns, and Customer Inquiries</h2>
            <p>
              If an item arrives misprinted or damaged, document the issue and review Printify’s current merchant policy and claim process. Resolution depends on the case, evidence, and applicable terms; a replacement or refund is not automatic in every situation.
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
              Physical print sharpness depends on the source pixel dimensions, final print size, print method, and provider requirements. A small screen-sized graphic may not contain enough detail for a large print area, so inspect the product template and preview.
            </p>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm">
              <strong>Resolution planning:</strong> target pixels per inch × final physical inches = approximate pixel dimensions. Follow the selected product’s current template, bleed, safe area, and resolution guidance.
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
              Upload artwork that follows the selected product’s file requirements. Review the provider’s resolution indicator and placement preview for the actual print area before publishing.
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
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Criteria for Comparing POD Product Candidates</h2>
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
                <span>Does the current quote leave your required contribution after fulfillment, selling fees, shipping, and other costs?</span>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <strong className="text-slate-900 block mb-1">3. Shipping Durability</strong>
                <span>Is the product resistant to breakage during postal transit? (e.g. stitched cloth vs fragile glass).</span>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <strong className="text-slate-900 block mb-1">4. Perceived Retail Value</strong>
                <span>Is the intended price supported by comparable offers, product quality, and buyer research?</span>
              </div>
            </div>
          </section>

          <section id="desk-mats-mousepads" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">1. Desk Mats & Gaming Mousepads</h2>
            <p>
              Desk mats offer a broad design surface, but demand, quality, and economics depend on the audience, provider, artwork, and destination. Treat them as one candidate to validate rather than a universally strong starter product.
            </p>
            <ul className="list-disc pl-6 space-y-1.5 text-sm sm:text-base">
              <li>Compare current cost for the exact dimensions, print method, provider, and shipping destination.</li>
              <li>Inspect a sample for color, edge finish, surface feel, packaging, and production time.</li>
              <li>Model fees, discounts, advertising, refunds, and seller-paid shipping with the <a href="/pod-profit-calculator" className="underline">editable contribution calculator</a>.</li>
              <li>Check whether the design is meaningfully differentiated for a specific buyer group and whether you have evidence of demand.</li>
            </ul>
          </section>

          {/* Contextual CTA */}
          <AffiliateCTA
            toolSlug="printify"
            trackingPlacement="best-products-guide"
            variant="inline-box"
            customTitle="Explore Desk Mats & High-Margin Items on Printify"
            customDescription="Review current product options and compare the production and shipping quote for your selected item."
            customButtonText="Browse Printify Catalog"
          />

          <section id="ceramic-mugs" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">2. Ceramic Mugs & Accent Drinkware</h2>
            <p>
              Mugs can serve gift and everyday-use audiences. Compare current production and shipping costs, packaging, breakage resolution terms, and design competition. Personalization adds listing and customer-service work that should be included in the workflow estimate.
            </p>
          </section>

          <section id="wall-art-posters" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">3. Framed Posters & Canvas Wall Art</h2>
            <p>
              Posters and canvas products vary in size, materials, packaging, and shipping costs. Compare delivered quotes and inspect a sample before making claims about print quality, damage risk, or achievable pricing.
            </p>
          </section>

          <section id="tote-bags" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">4. Heavyweight Canvas Tote Bags</h2>
            <p>
              Tote bags can fit illustration, text, and practical-use designs. Verify the blank, print area, weight, shipping quote, and product-specific material claims with current provider information.
            </p>
          </section>

          <section id="products-to-avoid" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Products Beginners Should Generally Avoid Initially</h2>
            <p>
              We recommend avoiding:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base text-slate-700">
              <li><strong>Highly generic apparel:</strong> Compare competing offers, blank quality, sizing information, and realistic contribution before investing in a saturated-looking design.</li>
              <li><strong>Fragile products:</strong> Check packaging and breakage policies, then order a sample to assess how the item is protected in transit.</li>
              <li><strong>Low-priced single items:</strong> Model fixed fees and shipping as a share of the order; consider bundles only if the product and fulfillment terms support them.</li>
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
          <section id="hidden-fees-breakdown" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Costs to Check Before Pricing an Etsy Order</h2>
            <p>
              Etsy charges and tax treatment vary by country, account, order, and optional services. Confirm current fees in Etsy’s official fee policy and account dashboard, then enter the applicable amounts in the calculator below. Common items to check include:
            </p>
            <div className="space-y-2 text-sm">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex justify-between">
                <span>1. Listing Fee:</span>
                <strong>Listing and renewal charges; check current terms</strong>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex justify-between">
                <span>2. Transaction Fee:</span>
                <strong>Transaction charge and its current fee basis</strong>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex justify-between">
                <span>3. Payment Processing Fee:</span>
                <strong>Country-specific processing rate and fixed charge</strong>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex justify-between">
                <span>4. Offsite Ads (Optional / Tiered):</span>
                <strong>Eligibility, rate, and participation rules vary; check Etsy’s current policy</strong>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex justify-between">
                <span>5. Regulatory Operating Fees:</span>
                <strong>May apply in certain locations; confirm whether it applies to your shop</strong>
              </div>
            </div>
          </section>

          <section id="the-pricing-formula" className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">A Flexible POD Pricing Model</h2>
            <div className="p-5 bg-slate-900 text-white rounded-2xl font-mono text-xs sm:text-sm">
              Required price = (fulfillment + seller-paid delivery + fixed fees + target contribution) / (1 - variable fee rate)
            </div>
            <p className="text-sm text-slate-600">This model is only valid when the fee base and cost assumptions match your order. Add each applicable fee once, configure the current rates for your location, and use the calculator to explore scenarios.</p>
          </section>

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
          This guide summarizes the topic and links to relevant tools. Provider and platform details should be checked against current sources before use.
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
      <header className="my-8 space-y-4">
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
        <TableOfContents items={guide.tableOfContents} />
      )}

      {/* Article Body */}
      <article data-article-content className="prose prose-slate max-w-none text-slate-700 leading-relaxed text-base sm:text-lg">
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
                  <h4 className="text-sm font-bold text-slate-900 transition-colors line-clamp-2">
                    {rel.title}
                  </h4>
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
