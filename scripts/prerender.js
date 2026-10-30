import fs from 'fs';
import path from 'path';

const distDir = path.join(process.cwd(), 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error("Cannot prerender: dist/index.html does not exist. Run 'vite build' first.");
  process.exit(1);
}

const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');

const pages = [
  // 1. Program Pages
  {
    path: 'printify',
    title: 'Printify Review & Etsy Setup Guide | Bennie Tay Resources',
    description: 'Review Printify product options, provider availability, store integrations, and the costs to compare before choosing a print-on-demand workflow.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/printify'
  },
  {
    path: 'shopify',
    title: 'Shopify for Print on Demand: Setup & Integration Guide',
    description: 'Compare storefront setup, plan fees, payment costs, and eligible integrations when evaluating Shopify for a print-on-demand business.',
    ogImage: 'https://resources.bennietay.com/og-shopify.png',
    canonical: 'https://resources.bennietay.com/shopify'
  },
  {
    path: 'leadpages',
    title: 'Leadpages Review & Landing Page Guide | Bennie Tay Resources',
    description: 'Review Leadpages landing page tools, lead capture options, plan terms, and delivery features for creators and digital publishers.',
    ogImage: 'https://resources.bennietay.com/og-leadpages.png',
    canonical: 'https://resources.bennietay.com/leadpages'
  },
  {
    path: 'printful',
    title: 'Printful Review: Fulfillment, Embroidery & Printify Comparison',
    description: 'Compare Printful product options, customization, fulfillment, and current quotes with alternatives for your print-on-demand workflow.',
    ogImage: 'https://resources.bennietay.com/og-printful.png',
    canonical: 'https://resources.bennietay.com/printful'
  },
  {
    path: 'bluehost',
    title: 'Bluehost Hosting Guide & WordPress Setup | Bennie Tay Resources',
    description: 'Review Bluehost hosting plans, WordPress setup options, renewal pricing, resource limits, and support terms before choosing a host.',
    ogImage: 'https://resources.bennietay.com/og-bluehost.png',
    canonical: 'https://resources.bennietay.com/bluehost'
  },
  {
    path: 'namecheap',
    title: 'Namecheap Domain Registration & DNS Setup Guide',
    description: 'Review domain registration, DNS management, renewal pricing, and privacy eligibility for the domain extension you plan to use.',
    ogImage: 'https://resources.bennietay.com/og-namecheap.png',
    canonical: 'https://resources.bennietay.com/namecheap'
  },

  // 2. Main Directory & Hub Pages
  {
    path: 'tools',
    title: 'POD & Ecommerce Tools Directory | Bennie Tay',
    description: 'Tested tools, platforms, and services for print on demand, ecommerce, lead generation, and website infrastructure.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/tools'
  },
  {
    path: 'free-pod-resources',
    title: 'Free POD Starter Kits & Excel Templates | Bennie Tay',
    description: 'Download free POD Excel mini-kits: a profit calculator, seven-day launch plan and Pinterest planner. Practical worksheets with no required payment.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/free-pod-resources'
  },
  {
    path: 'toolkit',
    title: 'POD Profit Workbook & Launch Kit | Bennie Tay Resources',
    description: 'Plan Etsy and Shopify POD pricing, supplier checks, listings, and launch tasks with a 24-tab Excel workbook and four playbooks. $79 once.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/toolkit'
  },
  {
    path: 'services',
    title: 'Website, Funnel & SEO Services | Bennie Tay',
    description: 'Fixed-scope website, ecommerce, landing page, and SEO implementation services for creators and small businesses.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/services'
  },
  {
    path: 'guides',
    title: 'Guides & Tested Tutorials | Bennie Tay Resources',
    description: 'Comprehensive, step-by-step guides on print on demand, Etsy store operations, creator business models, and margin optimization.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/guides'
  },
  {
    path: 'case-studies',
    title: 'Real-World Case Studies & Experiments | Bennie Tay Resources',
    description: 'Transparent documentation of real business experiments, desk mat product launches, Etsy listing tests, and unit economics.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/case-studies'
  },

  // 3. Key Guides & Case Studies
  {
    path: 'print-on-demand',
    title: 'Print on Demand Beginner Guide (2026) | Bennie Tay',
    description: 'Learn how print on demand works, how to choose products, connect Printify with Etsy, calculate realistic profit margins, and avoid beginner pitfalls.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/print-on-demand'
  },
  {
    path: 'print-on-demand/printify-review',
    title: 'Printify Review: Is It Worth Using for Print on Demand? (2026)',
    description: 'An honest, practical review of Printify: product catalogue, print network reliability, Etsy integration, pricing structure, and alternatives.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/print-on-demand/printify-review'
  },
  {
    path: 'case-studies/printify-desk-mat',
    title: 'Case Study: Creating a Print-on-Demand Desk Mat | Bennie Tay Resources',
    description: 'A transparent breakdown of product selection, Canva artwork, Printify provider vetting, Etsy listing setup, and real testing lessons.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/case-studies/printify-desk-mat'
  },

  // 4. Information & Compliance Pages
  {
    path: 'affiliate-disclosure',
    title: 'Affiliate Disclosure & Editorial Integrity Policy | Bennie Tay Resources',
    description: 'Transparent disclosure of affiliate relationships, editorial standards, testing methodologies, and how we earn compensation.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/affiliate-disclosure'
  },
  {
    path: 'privacy',
    title: 'Privacy Policy | Bennie Tay Resources',
    description: 'Our data privacy standards, analytics usage, cookie policy, and GDPR/CCPA compliance protections.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/privacy'
  },
  {
    path: 'terms',
    title: 'Terms of Service | Bennie Tay Resources',
    description: 'Terms and conditions governing the use of Bennie Tay Resources educational guides, calculators, and tools.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/terms'
  },
  {
    path: 'cookie-policy',
    title: 'Cookie Policy | Bennie Tay Resources',
    description: 'How we use essential cookies and anonymous analytics to improve user experience and deliver educational content.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/cookie-policy'
  },
  {
    path: 'about',
    title: 'About Bennie Tay & Editorial Mission | Bennie Tay Resources',
    description: 'The story behind Bennie Tay Resources, transparent testing philosophy, and commitment to clear online business guides.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/about'
  },
  {
    path: 'admin',
    title: 'Admin Portal | Bennie Tay Resources',
    description: 'Private administration portal for managing tools, guides, lead magnets, email sequences, experiments, and affiliate performance.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/admin',
    noindex: true
  }
];

// Keep every public category and long-form guide discoverable as a real HTML
// entry point. The React app remains interactive, but crawlers also receive
// unique metadata and a useful no-JavaScript fallback.
pages.push(
  { path: 'clickbank-offers-review', title: 'ClickBank Offer Research Review | Bennie Tay Resources', description: 'A dated research review of ClickBank offer candidates, qualification scores, evidence and publication gates.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/clickbank-offers-review', noindex: true },
  { path: 'programs', title: 'Affiliate Programs & Online Business Tools | Bennie Tay Resources', description: 'Compare the online business platforms and tools used across our practical workflows, tutorials, and product experiments.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/programs' },
  { path: 'ecommerce', title: 'Ecommerce & Store Strategy | Bennie Tay Resources', description: 'Practical ecommerce guides for Etsy sellers and independent store owners, including pricing, fees, product research, and conversion workflows.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/ecommerce' },
  { path: 'creator-tools', title: 'Creator Tools & Design Software | Bennie Tay Resources', description: 'Practical reviews and workflows for creator software, design tools, mockups, product research, and content production.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/creator-tools' },
  { path: 'website-tools', title: 'Website Tools, Hosting & Domains | Bennie Tay Resources', description: 'Practical guides to hosting, domains, landing pages, email capture, and the infrastructure behind a manageable online business.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/website-tools' },
  { path: 'contact', title: 'Contact Bennie Tay Resources | Partnerships & Collaborations', description: 'Contact Bennie Tay for website, ecommerce, SEO, affiliate, and online business collaborations.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/contact' },
  { path: 'print-on-demand/printify-tutorial', title: 'Printify Tutorial for Beginners: Step-by-Step Workflow (2026)', description: 'Step-by-step beginner tutorial for Printify: account setup, picking providers, uploading artwork, generating mockups, and pricing.', ogImage: 'https://resources.bennietay.com/og-printify.png', canonical: 'https://resources.bennietay.com/print-on-demand/printify-tutorial' },
  { path: 'print-on-demand/etsy-printify', title: 'How to Connect & Use Printify With Etsy (Step-by-Step Guide)', description: 'Learn how to connect Printify to Etsy, publish listings, set up production partner disclosures, automate order routing, and handle customer service.', ogImage: 'https://resources.bennietay.com/og-printify.png', canonical: 'https://resources.bennietay.com/print-on-demand/etsy-printify' },
  { path: 'print-on-demand/canva-to-printify', title: 'Canva to Printify: Artwork Export and Product Workflow', description: 'A practical Canva to Printify workflow for creating, exporting, checking, and publishing print-on-demand artwork.', ogImage: 'https://resources.bennietay.com/og-printify.png', canonical: 'https://resources.bennietay.com/print-on-demand/canva-to-printify' },
  { path: 'print-on-demand/best-products', title: 'Best Print-on-Demand Products for New Sellers (2026)', description: 'A practical framework for choosing print-on-demand products using demand, fulfilment risk, differentiation, and margin checks.', ogImage: 'https://resources.bennietay.com/og-printify.png', canonical: 'https://resources.bennietay.com/print-on-demand/best-products' },
  { path: 'ecommerce/etsy-pricing-strategy', title: 'Etsy Pricing Strategy: Fees, Margins, and Break-Even Math', description: 'Calculate Etsy listing fees, transaction costs, fulfilment costs, discounts, and a sustainable contribution margin before publishing.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/ecommerce/etsy-pricing-strategy' },
  { path: 'creator-tools/best-design-tools-pod', title: 'Best Design Tools for Print-on-Demand Sellers', description: 'Compare practical design and mockup workflows for creating print-ready products without adding unnecessary software costs.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/creator-tools/best-design-tools-pod' },
  { path: 'website-tools/essential-stack', title: 'Essential Website Stack for a Manageable Online Business', description: 'A practical stack for domains, hosting, email capture, analytics, content, and affiliate attribution.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/website-tools/essential-stack' }
);


pages.push(
 { path:'products',title:'POD & Etsy Digital Workbooks and Seller Tools | Bennie Tay',description:'Compare editable seller workbooks: free POD starters, Etsy pricing $29, Pinterest system $39, launch QA $49 and complete operating kit $79.',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/products' },
 { path:'products/etsy-pod-pricing',title:'Etsy & POD Pricing Decision Pack — $29 | Bennie Tay',description:'Seven editable financial decision sheets for marketplace fees, contribution, discount scenarios, ad break-even, supplier shipping and fee evidence.',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/products/etsy-pod-pricing' },
 { path:'products/pod-pinterest-system',title:'POD Pinterest Content & Conversion System — $39 | Bennie Tay',description:'24 distinct buyer-intent Pin briefs, 30-day content calendar, creative QA, landing checks and attribution formulas in a seven-sheet workbook.',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/products/pod-pinterest-system' },
 { path:'products/pod-launch-qa',title:'First Product POD Launch & QA System — $49 | Bennie Tay',description:'Thirty-five evidence-led launch checks, supplier sample scorecard, SKU readiness, artwork rights and customer support plans in an eight-sheet workbook.',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/products/pod-launch-qa' }
);

pages.push({
  path:'pod-profit-calculator',
  title:'Free POD & Etsy Profit Calculator: Order Contribution | Bennie Tay Resources',
  description:'Calculate print-on-demand contribution, marketplace fees, advertising break-even and realistic pricing. Free live tool, with CSV export and no signup required.',
  ogImage:'https://resources.bennietay.com/og-image.png',
  canonical:'https://resources.bennietay.com/pod-profit-calculator'
});
const STATIC_PAGES = {
  'clickbank-offers-review': {
    heading:'ClickBank offer research review: candidates and qualification gate',
    intro:'Research snapshot checked October 28, 2026. No candidate in this group currently clears the site’s 80/100 recommendation threshold. Marketplace figures are historical observations, not expected results. This page contains no affiliate links.',
    sections:[
      ['Build Your Business Tonight — 66/100','Good audience fit for new creators, but no useful ClickBank conversion history was visible. Product quality and checkout terms still need independent review. Status: not qualified for promotion.'],
      ['Launch90 — 66/100','Relevant to digital product builders. The ClickBank snapshot showed no useful performance history; recurring billing and vendor launch-date wording need rechecking. Status: not qualified for promotion.'],
      ['Ready Client Sites — 65/100','A narrower fit for web freelancers. Vendor says hosting and installation are separate and setup is self-service. The ClickBank snapshot showed no useful performance history. Status: not qualified for promotion.'],
      ['Stealth Streams — 60/100','Marketplace metrics were stronger in this snapshot, but vendor earnings claims create a substantial review concern. Hold pending claim, funnel and terms review.'],
      ['Scoring method','Audience relevance (25), product credibility (20), marketplace evidence (15), commission (15), content opportunity (15), and compliance suitability (10). Only scores of 80 or higher may be recommended; critical verification failures disqualify.']
    ],
    links:[['Read the educational guides','/guides'],['Compare practical tools','/tools'],['Free POD resources','/free-pod-resources']]
  },
  'pod-profit-calculator': {
    heading:'Free print-on-demand profit calculator: realistic contribution, fees and break-even',
    intro:'Model a print-on-demand order using real selling prices, buyer-paid shipping, production costs, seller delivery charges, marketplace transaction fees, payment processing, advertising and expected refund losses. This free interactive calculator runs in your browser without signup or payment, even when the website database is temporarily offline.',
    sections:[
      ['Enter true selling price and delivery costs','Customer payment is product price plus buyer shipping. Manufacturer production charges and seller-paid delivery are separate inputs. Make sure all amounts use the same currency, verify the supplier quote for the relevant SKU and destination, and never assume that customer shipping revenue equals your actual fulfilment cost.'],
      ['Check current marketplace and payment fees','You can adjust percentage transaction fees, payment processing charges, listing fees and optional Offsite Ads. Marketplace fee bases, renewals, processing rates and tax rules vary by country and eligibility. All initial numbers are hypothetical examples, not certified Etsy or payment-provider rates.'],
      ['Interpret contribution rather than promised earnings','The output estimates order contribution and contribution margin after listed costs. It also estimates how much advertising could be spent before breaking even on the individual order, and the price required to break even under the assumptions. It does not calculate taxes, value-added tax, exchange-rate conversion, subscriptions, staff time or total company profit.'],
      ['Keep control over your data','Change the inputs directly in the web browser and download a CSV showing your assumptions and results. No email form, Neon Postgres database, subscription or payment account is needed for this calculator. When the data changes, rerun the model and inspect actual customer costs.'],
      ['Use the right resource for the next decision','The $29 editable pricing pack offers seven related decision sheets, including price discounts, advertising break-even, product prioritization, supplier geography and a fee-source register. The free interactive calculator remains usable even if the paid checkout has not been configured.']
    ],
    links:[['Open the live calculator','/pod-profit-calculator'],['Compare pricing workbook $29','/products/etsy-pod-pricing'],['Browse digital products','/products'],['Free downloadable mini-kits','/free-pod-resources']]
  },

 'products': {
  heading:'Print-on-demand and Etsy business workbooks for practical sellers',
  intro:'Compare usable free starter kits and three task-specific paid products, from $29 to $49, before committing to the $79 complete operating kit. Each paid pack contains a genuine Excel workbook, individual editable CSV sheets and a multi-step manual. The products are not courses or guaranteed-income systems.',
  sections:[
   ['Choose a specific business problem','The Etsy and POD Pricing Decision Pack is designed for realistic contribution, marketplace fee assumptions, discounts and advertising limits. The Pinterest Content and Conversion System helps plan original Pin briefs, avoid misleading visuals, match destination promises and measure paid orders. The First Product Launch and Quality Assurance System helps document buyer evidence, sample quality, intellectual property rights and listing operations.'],
   ['Understand what the $79 kit adds','The complete operating kit has a broader twenty-four-sheet workbook covering research, pricing, operations, Pinterest and more. Buyers do not need to purchase individual packs to benefit from the free resources and should select the offer that most directly solves their problem.'],
   ['Secure payment and direct delivery','Payments are accepted only when the Stripe integration and server-side verification are configured. After a verified purchase the server releases the selected product files. A payment for one product does not grant access to another pack.'],
   ['Earnings and policy limits','All examples use illustrative values, not actual commercial results. Marketplace fees and local payment processing can differ by region. Verify current official policies, production quotes and taxes before relying on a calculation.']
  ],
  links:[['Free POD starters','/free-pod-resources'],['Pricing pack $29','/products/etsy-pod-pricing'],['Pinterest system $39','/products/pod-pinterest-system'],['Launch QA $49','/products/pod-launch-qa'],['Complete kit $79','/toolkit']]
 },
 'products/etsy-pod-pricing':{
  heading:'Etsy and POD Pricing Decision Pack: editable contribution and fee models',
  intro:'A $29 one-time workbook for evaluating whether a print-on-demand product has positive contribution after production, seller-paid shipping, marketplace fees, transaction processing, advertising and return allowances. Seven independently editable sheets and an implementation guide are included.',
  sections:[
   ['Model real order contribution','Calculate a price using separate customer shipping, manufacturing, seller paid shipping, transaction fees, processing fees, listing fees, advertising and reserves. A positive contribution is not equivalent to net profit after overhead, taxes and time.'],
   ['Check the price under pressure','Compare discount scenarios, advertising acquisition budgets and different delivery regions. Record actual evidence from official Etsy policy and your own supplier quotes.'],
   ['Prioritize one product','Use the evidence scorecard to document buyer interest, differentiation, supplier confidence and artwork readiness. Do not mistake a hypothetical score for proven consumer demand.']
  ],
  links:[['All products','/products'],['Free profit calculator','/free-pod-resources'],['Complete $79 operating kit','/toolkit']]
 },
 'products/pod-pinterest-system':{
  heading:'POD Pinterest Content and Conversion System: creative planning and real results',
  intro:'A $39 one-time seven-sheet workbook and manual for sellers who need original content briefs, a thirty-day Pin schedule and attribution decisions. Includes twenty-four distinct buyer-intent concepts and a transparent performance-tracking model.',
  sections:[
   ['Plan Pins around a specific question','Create visuals that help a buyer understand materials, use, pricing, shipping or product quality. Use real photographs or clearly representative imagery. Never fabricate orders or endorsements.'],
   ['Match Pins with destination pages','Give each content idea a relevant destination and verify the landing page matches the claim, works on mobile and has a clear next step.'],
   ['Measure beyond impressions','Use the editable performance tracker for impressions, outbound clicks, orders, gross revenue and actual costs, including refund exposure. Small samples should not be presented as guaranteed performance.']
  ],
  links:[['Browse the catalog','/products'],['Free Pinterest mini-kit','/free-pod-resources'],['POD launch guide','/print-on-demand']]
 },
 'products/pod-launch-qa':{
  heading:'First Product POD Launch and Quality Assurance: thirty-five readiness checks',
  intro:'A $49 seller execution system with an eight-sheet workbook, sample quality scorecard, marketplace readiness checks, customer service scripts and a practical guide. It helps reduce avoidable mistakes, not guarantee orders.',
  sections:[
   ['Check buyer and supplier evidence','Define one buyer, verify relevant product listings, compare real manufacturing and shipping quotations and request test samples where practical. Record whether a provider can deliver each offered variation.'],
   ['Clear design rights and listing risks','Inspect artwork dimensions, licensing, trademarks, personalization inputs, product care instructions, mobile imagery and relevant marketplace production-partner declarations.'],
   ['Verify fulfillment and customer service','Review returns and damaged-item handling, order confirmation, shipment tracking and test order flow. Use thirty-five status- and owner-based quality checks before announcing a launch.'],
   ['Review the first thirty days','Record verified traffic, paid orders, refunds, variable costs and product contribution. Use the decision board to improve, pause or scale one product at a time.']
  ],
  links:[['All products','/products'],['Free launch mini-kit','/free-pod-resources'],['Complete $79 kit','/toolkit']]
 },
  '': {
    heading: 'Free print-on-demand profit calculators and practical launch guides',
    intro: 'Build your print-on-demand business with decisions you can document. Check manufacturing, shipping, marketplace charges and advertising before treating revenue as profit. Start with a real editable free calculator, then choose a provider and launch your product carefully.',
    sections: [
      ['Price for contribution, not just revenue','Selling price minus production, seller-paid shipping, transaction charges, ads and a refund allowance is the amount available to support your operations. A low supplier price alone does not guarantee a profitable order. Work from real quotations and the current fee schedules for your marketplace.'],
      ['Compare fulfilment with evidence','Printify and Printful have different product options, print networks and delivery capabilities. Compare supplier geography, variations, available stock, print samples, shipment costs and defect replacement terms before choosing a provider.'],
      ['Use an achievable first-week plan','Clarify who you are selling to, what makes your product different, and why someone would buy it. Check artwork dimensions, order a sample where practical and test the listing before spending on advertising. The free seven-day plan helps track those decisions.'],
      ['Promote without mistaking engagement for sales','Prepare useful Pinterest content around buyer problems and use a tracking worksheet to distinguish impressions, visits, subscriptions and completed purchases. An effective Pin is not necessarily a profitable marketing channel.'],
      ['Only pay for tools when necessary','You can learn with free resources first. The $79 operating kit provides a wider set of editable business workbooks, whereas software tools solve specific needs such as fulfilment, website infrastructure and lead capture. They are optional.']
    ],
    links: [['Get the free profit calculator','/free-pod-resources'],['Explore complete $79 kit','/toolkit'],['Read the POD guide','/print-on-demand'],['Compare tools','/tools'],['Request implementation review','/services']]
  },
  'free-pod-resources': {
    heading: 'Free POD profit calculator, seven-day launch plan and Pinterest starter',
    intro: 'Choose one practical resource that matches the part of your print-on-demand launch you are planning. Each free kit contains a working multi-sheet Excel model, editable CSV worksheets and a step-by-step guide, not an empty sample. A delivery email is transactional, while marketing messages require separate consent.',
    sections: [
      ['POD Profit Calculator Starter','Estimate your selling price, production cost, shipping, fees, discounts and reserve for returns. Compare alternatives in a worked example then replace every demonstration assumption with real marketplace fees and provider quotes.'],
      ['POD Seven-Day Launch Plan','Follow a structured sequence to choose a buyer, validate your product, compare providers, check artwork, prepare accurate listings and review fulfilment and support. Do not assume that a published listing guarantees purchases.'],
      ['Pinterest Traffic Starter','Use twelve content concepts and a seven-day publishing calendar to create helpful Pins. Measure actual site visits and conversions. Advertising or social impressions are not counted as paid orders.'],
      ['Control consent and delivery','Choose the kit in the interactive form, enter your email and download the private archive. Promotional follow-up is optional and should never be required for obtaining the resource.']
    ],
    links: [['Choose a free mini-kit','/free-pod-resources'],['Read the product guide','/print-on-demand'],['Compare with the $79 kit','/toolkit']]
  },
  'toolkit': {
    heading: 'POD Profit Workbook and Launch Kit: editable Etsy and Shopify planning system',
    intro: 'The $79 one-time kit combines a 24-tab Excel workbook, editable templates and four playbooks for print-on-demand product research, pricing, listings, traffic planning and day-to-day operations. Use it to document a launch decision with your own supplier quotes and platform fees. It is a practical planning resource, not a course or earnings promise.',
    sections: [
      ['Calculate what may remain after a sale','A selling price is not take-home profit. Enter production, shipping you absorb, marketplace and payment fees, discounts, advertising and a reserve for refunds or replacements. Review the estimated contribution before publishing a listing, then update the model when real quotes or costs change.'],
      ['Worked example: follow the money','For illustration only, a $35 order minus $14 production, $5 seller-paid shipping, $4 channel costs and a $4 advertising allowance leaves $8 before tax and fixed overhead. These numbers are made up, not typical or forecast. Fees vary by platform, country, payment method and seller settings, so replace them with current values from your own account.'],
      ['Choose products using evidence','Record the buyer, comparable offers, supplier availability, production locations, delivery estimates, sample quality and source links. A scorecard helps you compare options consistently; it does not measure guaranteed demand. Order and inspect a sample when appropriate, and verify artwork rights, platform policies and fulfilment details before accepting customer orders.'],
      ['Build a listing and traffic routine','Use the listing checklist for original photos, accurate descriptions, production disclosures and fulfilment expectations. The Pinterest planner and drafts help organize useful product education; they are starting points to edit, not pre-approved or proven ads. Track impressions, visits, add-to-carts and paid orders separately so you can see which step needs attention.'],
      ['Use the 30-day plan to learn','Break a launch into small research, setup, quality checks, publishing and review tasks. Record actual visits, orders, cancellations, refunds, variable costs and contribution each week. Use that evidence to keep improving, pause an unpromising listing or test one change at a time. The plan cannot create demand by itself.'],
      ['Who the kit is for—and what it does not do','It is for new and early-stage POD sellers who want a repeatable spreadsheet workflow before spending on inventory or promotion. It opens as an Excel workbook plus individual files and HTML playbooks. It does not connect to Etsy, Shopify, Printify or Printful, refresh their fees, supply market-demand data, run your store, or guarantee sales.'],
      ['Preview first, then choose','The free profit starter, seven-day launch plan and Pinterest starter are usable mini-kits. Download the sample pricing sheet to inspect the format. Buy the $79 bundle only if combining the broader workbook and playbooks saves you time. After payment is verified, the ZIP and workbook download from the receipt page.']
    ],
    links: [['Download the free sample pricing sheet','/api/revenue/sample'],['Choose a free POD starter kit','/free-pod-resources'],['Use the free live POD calculator','/pod-profit-calculator'],['View the $79 one-time toolkit','/toolkit']]
  },
  'print-on-demand': {
    heading: 'Print on demand: product selection, fulfilment and realistic pricing',
    intro: 'Print on demand produces an item after a customer orders it, removing the need to purchase finished stock upfront. It does not remove design effort, production risk, sample expenses, late shipments or customer service. Evaluate product and provider choices using your actual business constraints.',
    sections: [
      ['Choose one product and customer segment','Compare desk mats, ceramic mugs, apparel, pouches and wall art for actual buyer demand, differentiation, production cost, damage risk and expected delivery conditions. Validate demand with real shopping behaviour and competitive offers.'],
      ['Test fulfilment expectations','Printify offers many product and provider combinations, while Printful provides other options for production and branding. Compare landed cost and order real samples when practical. Read returns and replacement terms before making promises.'],
      ['Use contribution instead of headline margin','Calculate price minus fulfilment, fees, shipping, ads and refunds. Revenue, markups and net profit are different metrics, and margin varies substantially by item and channel.'],
      ['Launch with feedback loops','Start with a supplier scorecard, listing quality checks and a small content calendar. Review traffic quality, checkout performance, refunds and the amount left per order before scaling any channel.']
    ],
    links: [['Download free profit template','/free-pod-resources'],['Read Printify guide','/printify'],['Get editable toolkit','/toolkit']]
  },
  'services': {
    heading: 'Implementation services for store launches, landing pages and SEO',
    intro: 'Practical fixed-scope assistance for sellers and small businesses when an implementation problem cannot be solved by another checklist. Choose a store launch, focused landing page or SEO and funnel audit with a documented scope and agreed delivery terms.',
    sections: [
      ['Store Launch Sprint','A streamlined storefront, product and order workflow, initial measurement and an actionable handover, with scope-dependent pricing starting from $2,000.'],
      ['Landing Page Conversion Sprint','A targeted page that explains the offer, provides a clear visitor action and tracks progress toward enquiries or sales, starting from $1,500.'],
      ['SEO and Funnel Audit','A review of search intent, technical discoverability, offer messaging and conversion friction, followed by a prioritized action plan, starting from $750.'],
      ['Request a fit review','Use the secure enquiry form to explain the business problem, goals, budget and timeline. A request is not a confirmed booking or a promise of results.']
    ],
    links: [['Request a project review','/services'],['Compare free resources','/free-pod-resources']]
  },
  'tools': {
    heading: 'Compare practical tools for print on demand, storefronts and websites',
    intro: 'Choose software for the exact task you are trying to complete, rather than buying an entire stack. Compare provider restrictions and ongoing costs before subscribing. Some recommendations use affiliate tracking only when the configured merchant link is available.',
    sections: [
      ['Fulfilment and products','Compare Printify and Printful using regional shipping, product variants, actual total cost and supplier quality evidence.'],
      ['Sales channels','Shopify can support an independent storefront and customer relationship, while marketplace selling has different discovery, fees and operational requirements.'],
      ['Lead capture and infrastructure','Leadpages, hosting and domain tools can serve different use cases. Avoid overlapping purchases when a simpler setup would solve the problem.']
    ],
    links: [['Printify review','/printify'],['Shopify review','/shopify'],['Free templates','/free-pod-resources']]
  }
};

// Search-visible decision support. These sections are educational checks, not
// claims of personal testing, guaranteed results, or current merchant prices.
const BUYER_DECISION_SECTIONS = {
  '': [
    ['Before you publish a print-on-demand listing', 'Start with one specific buyer and one product category. Record the production quote for the exact size, print position, color, shipping destination, and packaging options. A catalog headline price is not a usable cost estimate. Include listing fees, transaction fees, payment processing, advertising, returns, and sample orders before deciding whether the selling price is sustainable. The free calculator models contribution per order, not take-home business profit.'],
    ['What the calculator does and does not show', 'Enter your product sale price separately from the shipping fee charged to customers. Add the production invoice, seller-paid shipping, fixed and percentage marketplace fees, advertising per order, and a refund reserve. The result estimates contribution after those items. It excludes many business overheads, taxes, exchange-rate effects, your time, and subscription costs. Export a CSV to preserve assumptions before comparing alternative suppliers or sales channels.'],
    ['Choose the next resource by your actual bottleneck', 'If your numbers do not work yet, use the calculator and the free pricing mini-kit before subscribing to a fulfilment service. If numbers are workable but your listing is not launch-ready, use the seven-day QA checklist and order a sample. If the listing is live but discovery is weak, the Pinterest planning mini-kit provides a measurable publishing workflow. The paid pricing and launch workbooks add editable evidence registers and repeatable operations once you know which decision needs more depth.'],
    ['Compare providers with the same product and delivery address', 'Printify and Printful are different fulfilment approaches, not interchangeable price tags. For a fair comparison, request prices for similar materials and variants delivered to the same market. Consider production facilities, shipping reliability, integrations, sample quality, branding options, returns, and operational controls. Use the vendor pages to investigate current conditions and confirm every material fee on the official site before publishing your store.'],
  ],
  'tools': [
    ['Start with the workflow, not an impressive software stack', 'An Etsy seller deciding whether to launch a first product needs different software from a publisher collecting leads or a business operating its own checkout. Write down the specific task, expected usage, actual customer, and current constraint. Pick one essential tool per job. Avoid subscribing to a storefront, funnel builder, hosting service and extra design tools before there is a reason to pay for all of them. Record renewal dates and who owns the account and domain.'],
    ['Fulfilment: Printify versus Printful', 'Start with a single product and request quotations from both providers using the same variant and destination. Include production, shipping, taxes when applicable, branding, sample orders, and returns. Read published product-specific shipping estimates and verify availability in your buyer region. A lower catalog base price is not necessarily the lowest delivered cost, and a stronger branding option is not always valuable to a low-priced product. Keep supplier evidence and test quality before scaling.'],
    ['Storefront and website infrastructure', 'Shopify addresses independent ecommerce checkout and store management; Bluehost addresses hosting and WordPress workflows; Namecheap focuses on domains and related infrastructure. These solve different problems. If you only sell on a marketplace, an additional storefront may be premature. If you need an owned store, compare total monthly costs, payment eligibility for your country, domain renewals, data portability, template limits, support, and the time needed to operate the platform.'],
    ['Lead capture and conversion', 'Leadpages can be considered when a landing page, conversion-focused forms, and integrations solve an active business problem. Confirm that your marketing consent, download fulfillment, unsubscribe behavior and analytics work before buying a paid plan. A lead magnet by itself does not create demand; it needs a clearly described benefit, qualified distribution, an immediately usable asset, and a sensible follow-up sequence. Measure unique visitors, opt-ins, deliveries, merchant clicks and qualified outcomes separately.'],
    ['Evaluating a recommendation responsibly', 'Some merchant links are affiliate links, and a qualifying purchase may generate compensation to this publisher. Commissions never substitute for product testing or fit. Every buyer should verify current vendor features, geographic coverage, renewal terms, cancellation policies, support quality, and customer data export. If a configured referral becomes unavailable, the site redirects to its own comparison directory rather than silently switching to an untracked third-party link.'],
  ],
  'printify': [
    ['How to choose a print provider', 'Printify offers a catalog that may include multiple production partners for a comparable product. Begin with the exact product variant, available print area, manufacturing country, and buyer destination. Inspect current supplier ratings and policies, but treat published ratings as a research signal rather than a guarantee. Consider sample quality, processing time variability, stock and variant availability, customer support, and the practical consequences of changing suppliers after you have published a listing.'],
    ['Calculate a usable selling price', 'Record the selected provider quote, shipping for your destination, marketplace and payment-processing charges, promotion costs and a refund allowance. Then work backward from the contribution you need per order. Do not treat customer-paid shipping as pure profit. If discounts or advertising make contribution negative, revise the product, supplier or price instead of assuming that additional sales will fix the problem. Use our free calculator and export the inputs for later review.'],
    ['Connect a shop without skipping operations checks', 'Before linking Etsy or an independent storefront, verify current platform integration availability and eligibility. Check which account authorizes the connection, whether variants and shipping profiles synchronize correctly, how orders reach the provider, when you are charged, and what happens when a customer requests a change or refund. Publish an accurate production-partner disclosure where the marketplace requires one. Run a sample workflow and examine the storefront on mobile.'],
    ['What to verify before using an affiliate link', 'Our referral opens the merchant through the site tracked redirect, and a qualifying action may earn this publisher compensation. It does not change the need to compare provider terms. Confirm the current account type, product and shipping availability, any subscription options, billing, and regional restrictions on Printify itself. We do not claim that every product is profitable or that opening an account guarantees commission, sales or fulfilment performance.'],
  ],
  'printful': [
    ['Evaluate Printful for your actual product', 'Printful provides print-on-demand production and fulfilment options, including certain apparel and branding workflows. Compare only the products and options available in your market. Confirm the exact blank garment or substrate, decoration method, size chart, color availability, production location, and current shipping quote. Branding services may be useful for repeat customers, but they add no value unless the customer experience supports their cost.'],
    ['Compare delivered cost rather than catalog price', 'For a fair Printful and Printify comparison, calculate total cost for the same target market and a similar product. Include production, shipping, marketplace or storefront fees, packaging extras, return exposure, advertising and expected discounts. A comparison that omits one side of delivery or uses a different print quality can be misleading. Record the date and source of each quote, then refresh it before launching a new country or variant.'],
    ['Review fulfilment and support conditions', 'Read the current production-time estimates, carrier options, integration requirements, reprint policy, returns handling and responsibility for damaged parcels. Test at least one sample where economically feasible. Some fulfillment issues become customer-service obligations for the seller even when production is outsourced. Keep a written plan for complaints, replacements, address errors, cancelled orders, and out-of-stock variants.'],
    ['Decide when a provider is the right fit', 'Printful may be relevant when its supported products, branding options or fulfilment locations match your particular workflow; alternatives can be better for other products. Compare the vendor current terms directly rather than relying on any universal best-provider claim. The referral link may compensate this publisher for eligible activity. It is not evidence of personal use, a promised return or a substitute for a physical sample and supplier checks.'],
  ],
  'shopify': [
    ['Choose Shopify for an owned store, not merely because it is popular', 'Shopify can support a direct-to-customer storefront, product catalog, checkout, payment integrations and customer operations. Determine whether you have enough buyer demand to justify another selling channel. Compare available plans, transaction and payment fees, app subscriptions, theme costs, support and your time. Verify payment-provider support in your country and whether the storefront functionality you need is included at the intended plan level.'],
    ['Plan product fulfilment before launch', 'For print-on-demand, map which integration connects the store to the supplier, how inventory variants synchronize, when the fulfilment charge occurs and how tracking reaches the buyer. Document shipping policies, estimated delivery times, refund terms, customer contact details, taxes and duties as applicable. Test checkout on mobile, review order emails, and confirm that your customer-facing terms agree with what your production partner can actually fulfil.'],
    ['Measure the full customer journey', 'An attractive storefront is not proof of product demand. Track qualified acquisition sources, product-page views, add-to-cart actions, completed purchases, gross revenue, discounts, refunds, and contribution after marketing and fulfilment costs. Start with one clear conversion goal and a small catalog rather than a complicated stack. Use the free profit calculator to test assumptions before spending on software or ads.'],
    ['Compare alternatives and referral conditions', 'Marketplace platforms may provide built-in shopper search, while an independent store usually needs deliberate traffic generation. Decide on channels based on your buyer and ability to operate them. When using a referral link, read the merchant own eligibility and pricing terms, including geographic restrictions and renewal changes. This publisher may receive compensation from qualifying activity, but free trials or account creation do not automatically imply a commission or business success.'],
  ],
  'leadpages': [
    ['Define the lead before building a landing page', 'A useful landing page asks a visitor to complete one specific action and explains why that action matters. Choose an audience with a recognizable problem, an offer that answers it, and a form that collects only essential information. A long list of generic marketing claims rarely substitutes for a concrete downloadable resource or relevant service. State how the form will deliver the promised asset and how follow-up communication works.'],
    ['Verify forms and email delivery end to end', 'Check which forms and integrations are supported on the current plan. Submit a real test lead, inspect whether the address reaches the intended destination, confirm that the resource can be downloaded, and test consent and unsubscribe handling. A page that reports conversion while email delivery fails creates frustration and unreliable statistics. Keep transactional delivery separate from optional promotional subscription, and make the privacy notice clear near the form.'],
    ['Compare cost with the conversion volume you need', 'Calculate total recurring spend for the landing page product, connected email platform, domain, analytics and any integrations. Decide what a qualified lead is worth based on actual measured results, not published benchmark figures alone. Split tests need enough relevant traffic to make their results useful. If you only need a single basic form, check whether your existing website already covers the requirement before paying for another service.'],
    ['Track the outcome, not only the click', 'Useful metrics include source and landing page, form starts and submits, confirmed deliveries, consent rates, qualified inquiries and completed orders. Do not mix test submissions with real demand. When an affiliate link is offered here, it goes through the site attribution route and may compensate the publisher if the merchant recognizes an eligible action. Check current vendor features and policies before subscribing.'],
  ],
  'bluehost': [
    ['Decide whether hosting is actually the missing piece', 'Bluehost is a hosting option for certain website and WordPress workflows. Before choosing any plan, list expected traffic, storage, email needs, installation support, backup requirements, technical maintenance and control over the site. A hosted storefront or simple landing-page service may already include hosting, in which case another hosting subscription may be unnecessary. Hosting is one component of the full website operating cost.'],
    ['Compare introductory and renewal pricing separately', 'Look at the complete first-year and following-year totals, including domain charges, SSL where relevant, backups, email, migration help, privacy products and other extras. Promotional prices can be time-limited; always verify the current checkout and renewal screen. Read refund and cancellation conditions and note whether an annual or multiyear commitment changes the effective rate. This guide is not a live quote or price guarantee.'],
    ['Check the practical support and security workload', 'Review how you will update WordPress and its plugins, manage accounts, restore backups, monitor uptime and protect the site from unauthorized access. Confirm support channels, response expectations and what assistance is included versus paid. Test the administrative workflow rather than judging a host only by advertised speed. Website performance also depends on themes, plugins, images, caching, server location and application configuration.'],
    ['Connect hosting with your business objective', 'A website should help visitors understand the offer and take a relevant next step. Plan clear navigation, a useful service description, contact forms, analytics, privacy notices and a maintenance routine before selecting infrastructure. Our referral may generate compensation for eligible activity; compare alternatives and the merchant own terms before purchasing. No hosting plan by itself guarantees search traffic, inquiries or revenue.'],
  ],
  'namecheap': [
    ['Register a domain you can keep and control', 'Namecheap is one option for domain registrations and associated DNS services. Choose a name that is clear, legally appropriate and easy to communicate. Verify the extension rules, ownership information, contact email and available privacy features for the specific TLD. The business should control its registrar account and renewal contacts. Do not register a domain that could infringe another party trademark or depend on a temporary staff personal account.'],
    ['Look beyond the first-year price', 'Registration promotions do not necessarily reflect renewal or transfer costs. Check the current price of the exact extension, annual renewal rate, redemption fees, transfer restrictions, privacy eligibility, currency conversion and any extras at checkout. Compare the complete cost over several years if the domain will represent a long-term business asset. Keep automatic renewals and payment details under the appropriate account owner control.'],
    ['Plan DNS, security and email separately', 'A registrar does not automatically provide the web hosting and transactional email delivery your website requires. Document where your DNS records are managed, which provider hosts the website, and who manages SPF, DKIM and DMARC for sending mail. Enable account protection and domain lock where supported. Preserve records before switching DNS providers, and allow appropriate propagation time when migrating live services.'],
    ['Verify the current offer before clicking', 'Compare registration and renewal terms on the official vendor website, including extension-specific conditions and service limitations. For an established business, account security and renewability usually matter more than the smallest temporary promotion. This site may receive an affiliate commission for eligible referrals, but there is no guarantee of savings, conversion or particular availability. The server validates the referral destination before redirecting.'],
  ]
};

const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderStaticLanding(page) {
  const data=STATIC_PAGES[page.path] || {
    heading: page.title.split(' | ')[0], intro: page.description,
    sections: [['What to check before choosing a tool','Start with your business goal, the intended customer and the actual cost of operating this product or service. Compare pricing, limits, compliance obligations and support using current provider information.'],['Make an informed decision','Use the tutorial and alternatives to evaluate whether the platform solves a specific business problem. Profitability and performance depend on the merchant, product and traffic source.']],
    links: [['Free POD templates','/free-pod-resources'],['Practical guides','/guides'],['Tool comparisons','/tools']]
  };
  const sections=[...data.sections, ...(BUYER_DECISION_SECTIONS[page.path] || [])].map(([h,p])=>'<section><h2>'+escapeHtml(h)+'</h2><p>'+escapeHtml(p)+'</p></section>').join('');
  const links=data.links.map(([text,url])=>'<a href="'+escapeHtml(url)+'">'+escapeHtml(text)+'</a>').join(' ');
  const disclaimer=page.path==='clickbank-offers-review'?'No affiliate links are active on this research page. Marketplace observations are dated and are not forecasts.':'Some linked programs have affiliate relationships. Educational material cannot guarantee earnings or sales. Check current provider terms and use actual supplier costs.';
  const picture=page.path===''?'<img src="/images/editorial/field-guide-hero.jpg" alt="Print-on-demand seller comparing product and pricing options" width="760" height="950" fetchpriority="high">':'';
  return '<div data-static-page="true"><header><a href="/">Bennie Tay Resources</a> · <a href="/free-pod-resources">Free templates</a> · <a href="/toolkit">Operating kit</a> · <a href="/tools">Tools</a></header><main><article><p class="eyebrow">PRACTICAL SELLER RESOURCES</p><h1>'+escapeHtml(data.heading)+'</h1><p class="intro">'+escapeHtml(data.intro)+'</p>'+picture+sections+'<h2>Choose your next step</h2><p class="links">'+links+'</p><p class="disclaimer">'+escapeHtml(disclaimer)+'</p></article></main></div>';
}
const staticStyle='<style>[data-static-page]{font:16px/1.7 system-ui,sans-serif;color:#17253c;background:#fafbf9;min-height:100vh}[data-static-page] header{padding:20px max(20px,calc((100vw - 920px)/2));background:#fff;border-bottom:1px solid #e1e6ed}[data-static-page] a{color:#24558d}[data-static-page] main{max-width:920px;margin:auto;padding:40px 22px}[data-static-page] h1{font-size:clamp(32px,5vw,52px);line-height:1.15;margin:12px 0 20px}[data-static-page] h2{font-size:24px;line-height:1.3;margin:30px 0 10px}[data-static-page] img{max-width:100%;height:auto;border-radius:15px;margin:20px 0}[data-static-page] .eyebrow{font-size:12px;font-weight:800;letter-spacing:.14em;color:#36649a}[data-static-page] .intro{font-size:20px}[data-static-page] .links{display:flex;gap:12px;flex-wrap:wrap}[data-static-page] .links a{background:#e8eff8;border-radius:8px;padding:9px 13px;font-weight:700}[data-static-page] .disclaimer{margin-top:30px;border-top:1px solid #dce3ea;padding-top:18px;font-size:13px;color:#657183}</style>';

function injectMetadata(template, page) {
  let html = template;

  if (page.path === '') {
    html = html.replace('</head>', '  <link rel="preload" as="image" href="/images/editorial/field-guide-hero.jpg" fetchpriority="high">\n</head>');
  }

  // Replace Title
  html = html.replace(/<title>.*?<\/title>/i, `<title>${page.title}</title>`);

  // Replace Meta Description
  if (html.includes('<meta name="description"')) {
    html = html.replace(/<meta name="description" content=".*?"/i, `<meta name="description" content="${page.description}"`);
  } else {
    html = html.replace('</head>', `  <meta name="description" content="${page.description}">\n</head>`);
  }

  // Replace Canonical Link
  if (html.includes('<link rel="canonical"')) {
    html = html.replace(/<link rel="canonical" href=".*?"/i, `<link rel="canonical" href="${page.canonical}"`);
  } else {
    html = html.replace('</head>', `  <link rel="canonical" href="${page.canonical}">\n</head>`);
  }

  // Replace Open Graph Tags
  const ogTags = [
    `<meta property="og:title" content="${page.title}">`,
    `<meta property="og:description" content="${page.description}">`,
    `<meta property="og:url" content="${page.canonical}">`,
    `<meta property="og:image" content="${page.ogImage}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Bennie Tay Resources">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${page.title}">`,
    `<meta name="twitter:description" content="${page.description}">`,
    `<meta name="twitter:image" content="${page.ogImage}">`
  ].join('\n  ');

  // Clean old og tags
  html = html.replace(/<meta property="og:[^>]+>/g, '');
  html = html.replace(/<meta name="twitter:[^>]+>/g, '');

  html = html.replace('</head>', `  ${ogTags}\n</head>`);

  const canonicalUrl = page.canonical;
  const schema = page.path === 'toolkit' ? {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'POD Launch & Profit Operating Kit',
    description: page.description,
    image: page.ogImage,
    brand: { '@type': 'Brand', name: 'Bennie Tay Resources' },
    category: 'Digital product',
    offers: {
      '@type': 'Offer',
      price: '79.00',
      priceCurrency: 'USD',
      // Checkout availability is runtime-dependent; do not claim stock status in a static build.
      url: canonicalUrl,
      seller: { '@type': 'Organization', name: 'Bennie Tay Resources' }
    }
  } : {
    '@context': 'https://schema.org',
    '@type': page.path.includes('/') ? 'Article' : 'WebPage',
    name: page.title,
    description: page.description,
    url: canonicalUrl,
    isPartOf: { '@type': 'WebSite', name: 'Bennie Tay Resources', url: 'https://resources.bennietay.com/' },
    author: { '@type': 'Person', name: 'Bennie Tay', url: 'https://resources.bennietay.com/about' }
  };
  html = html.replace('</head>', `  <script type="application/ld+json">${JSON.stringify(schema)}</script>\n</head>`);

  if (page.noindex) {
    html = html.replace('</head>', '  <meta name="robots" content="noindex,nofollow">\n</head>');
  }

  // Initial semantic HTML is visible before React JavaScript loads.
  html = html.replace('<div id="root"></div>', '<div id="root">' + renderStaticLanding(page) + '</div>');
  html = html.replace('</head>', staticStyle + '</head>');

  return html;
}

let generatedCount = 0;

for (const page of pages) {
  const targetDir = path.join(distDir, page.path);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const customizedHtml = injectMetadata(baseHtml, page);
  const outFilePath = path.join(targetDir, 'index.html');
  fs.writeFileSync(outFilePath, customizedHtml, 'utf8');
  generatedCount++;
  console.log(`✓ Prerendered route: /${page.path} -> dist/${page.path}/index.html`);
}

const home = { path:'', title:'POD Pricing Tools & Free Templates | Bennie Tay', description:'Free print-on-demand profit calculators, product launch worksheets, tutorials and a complete seller operating kit.', ogImage:'https://resources.bennietay.com/og-image.png', canonical:'https://resources.bennietay.com/' };
fs.writeFileSync(indexHtmlPath, injectMetadata(baseHtml, home), 'utf8');
console.log('Pre-rendered semantic homepage HTML.');
console.log(`Successfully generated ${generatedCount} prerendered route HTML files with custom SEO & OG metadata.`);
