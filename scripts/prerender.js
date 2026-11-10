import { buyingGuides } from '../src/data/buyingGuides.js';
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
    title: 'Printify Review, Pricing & Etsy Setup Guide (2026) | Bennie Tay Resources',
    description: 'A practical, transparent breakdown of Printify: provider network reliability, Etsy integration, product base pricing, realistic profit margins, and honest testing verdict.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/printify'
  },
  {
    path: 'shopify',
    title: 'Shopify for Print on Demand: Setup, Pricing & Integration Guide (2026)',
    description: 'How to build and scale an independent print-on-demand storefront with Shopify, connect Printify automated order routing, and build your direct creator brand.',
    ogImage: 'https://resources.bennietay.com/og-shopify.png',
    canonical: 'https://resources.bennietay.com/shopify'
  },
  {
    path: 'leadpages',
    title: 'Leadpages Review & Conversion System Guide (2026) | Bennie Tay Resources',
    description: 'In-depth review of Leadpages for creator lead capture, digital resource downloads, conversion rates, pricing tiers, and direct comparison with website builders.',
    ogImage: 'https://resources.bennietay.com/og-leadpages.png',
    canonical: 'https://resources.bennietay.com/leadpages'
  },
  {
    path: 'printful',
    title: 'Printful Review: Print Quality, Embroidery & Printify Comparison (2026)',
    description: 'Detailed analysis of Printful in-house fulfillment, embroidery quality, pricing structure, and when to choose Printful vs Printify for apparel and wall art.',
    ogImage: 'https://resources.bennietay.com/og-printful.png',
    canonical: 'https://resources.bennietay.com/printful'
  },
  {
    path: 'bluehost',
    title: 'Bluehost WordPress Hosting Guide & Resource Site Setup (2026)',
    description: 'How to launch a fast, cost-effective WordPress resource site or creator blog with 1-click installation, SSL certificates, and clean content architecture.',
    ogImage: 'https://resources.bennietay.com/og-bluehost.png',
    canonical: 'https://resources.bennietay.com/bluehost'
  },
  {
    path: 'namecheap',
    title: 'Namecheap Domain Registration & DNS Setup Guide (2026)',
    description: 'Clean domain registration, free lifetime WhoisGuard privacy protection, DNS configuration, and custom email forwarding for independent creator brands.',
    ogImage: 'https://resources.bennietay.com/og-namecheap.png',
    canonical: 'https://resources.bennietay.com/namecheap'
  },

  // 2. Main Directory & Hub Pages
  {
    path: 'tools',
    title: 'Curated Tools & Software Directory | Bennie Tay Resources',
    description: 'Tested tools, platforms, and services for print on demand, ecommerce, lead generation, and website infrastructure.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/tools'
  },
  {
    path: 'free-pod-resources',
    title: 'Free POD Profit Calculator, 7-Day Launch Plan & Pinterest Mini-Kits',
    description: 'Free Excel POD mini-kits with real formulas: seller profit calculator, seven-day launch plan with 35 checks and twelve Pinterest content ideas. Instant editable ZIP downloads.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/free-pod-resources'
  },
  {
    path: 'toolkit',
    title: 'POD Launch & Profit Operating Kit — Editable Templates | Bennie Tay Resources',
    description: 'Editable POD contribution-margin model, supplier scorecard and 30-day launch planner for sellers. One-time purchase when secure checkout is enabled.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/toolkit'
  },
  {
    path: 'services',
    title: 'Done-for-You Website, Funnel & SEO Services | Bennie Tay Resources',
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
    title: 'Print on Demand: The Complete Beginner’s Guide (2026) | Bennie Tay Resources',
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

pages.push(
 { path:'compare', title:'Compare Business Software: CRM, Email & Fulfilment | Bennie Tay Resources', description:'Practical HighLevel vs Systeme.io comparison for CRM, funnels, email automation and lead management.', ogImage:'https://resources.bennietay.com/og-image.png', canonical:'https://resources.bennietay.com/compare' },
 { path:'business-software', title:'Business Software Comparison Hub | Bennie Tay Resources', description:'Practical comparisons of software for small-business lead generation, email marketing and ecommerce.', ogImage:'https://resources.bennietay.com/og-image.png', canonical:'https://resources.bennietay.com/business-software' },
 { path:'stack-calculator', title:'Free Business Software Stack Cost Calculator | Bennie Tay Resources', description:'Add your monthly software costs and calculate an annual subscription budget using an interactive calculator.', ogImage:'https://resources.bennietay.com/og-image.png', canonical:'https://resources.bennietay.com/stack-calculator' }
);
pages.push({
  path:'pod-profit-calculator',
  title:'Free POD & Etsy Profit Calculator: Order Contribution | Bennie Tay Resources',
  description:'Calculate print-on-demand contribution, marketplace fees, advertising break-even and realistic pricing. Free live tool, with CSV export and no signup required.',
  ogImage:'https://resources.bennietay.com/og-image.png',
  canonical:'https://resources.bennietay.com/pod-profit-calculator'
});
// Individually crawlable commercial decision pages
pages.push({path:'decisions',title:'Business Software Buying Guides | Bennie Tay Resources',description:'HighLevel, Systeme.io, CRM and lead-management buying guides with practical decision criteria.',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/decisions'});
pages.push(...buyingGuides.map(g=>({path:'decisions/'+g.slug,title:g.title,description:g.description,ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/decisions/'+g.slug,noindex:g.slug==='kit-vs-beehiiv'})));
const STATIC_PAGES = {
  '': {
    heading:'Find the right tools to build, run and grow your business',
    intro:'Independent research-led software comparisons, useful cost calculators and practical guides for service businesses, solo operators, online sellers and growing agencies. Start with the job you need done, compare alternatives and understand the real monthly commitment before subscribing.',
    sections:[
      ['Start with a business problem','If your website is generating enquiries but follow-up is inconsistent, compare CRM and automation software by the capabilities you actually need. If you are publishing a newsletter or selling digital products, choose an email platform built around your audience and customer lifecycle.'],
      ['Compare software before you spend','Read the differences between HighLevel and Systeme.io for agency versus solo workflows. Review product limits, implementation difficulty and recurring subscription costs before committing.'],
      ['Plan your monthly and annual subscriptions','Use our free interactive software stack calculator to estimate your recurring software budget. Enter your own prices, switch products on and off, and check what a year of subscriptions would cost before adding unnecessary tools.'],
      ['Keep practical ecommerce resources','Our existing print-on-demand calculator and product fulfilment guides remain available for sellers comparing Printify, Printful and their own store costs. These resources are supporting guides rather than the entire site focus.'],
      ['Understand how recommendations are funded','Some existing guide links may result in affiliate commissions. We clearly disclose commercial relationships. New software comparison links lead to the official websites without unapproved affiliate redirects. Reviews are research-led unless specifically marked as first-hand tests.']
    ],
    links:[['Compare business software','/compare'],['Software budget calculator','/stack-calculator'],['Browse software tools','/tools'],['Read our editorial disclosure','/affiliate-disclosure']]
  },
  'compare': {
    heading:'Business software comparisons for real operating decisions',
    intro:'Compare CRM, funnels, email marketing and print-on-demand fulfilment by use case, limitations and ongoing expense. Our published comparisons are research-led summaries rather than claims of hands-on testing.',
    sections:[
      ['HighLevel versus Systeme.io','HighLevel is worth evaluating for agencies managing multiple customer pipelines and workflows. Systeme.io may be more appropriate for solo operators who need a simpler funnel and email setup. Check implementation time, usage-based costs and the features in your required tier.'],
      ['Enquiry follow-up essentials','A business needs lead ownership, customer permission controls and repeatable follow-up before paying for complicated CRM software.'],
      ['Printify versus Printful','A reliable print-on-demand comparison requires the exact product, manufacturing location, shipping destination, branding options and sample quality. Do not choose from headline base prices alone.'],
      ['Our editorial standard','We do not claim to have tested platforms unless we can document that testing. Features and pricing may change after publication, so verify final costs with official merchants.']
    ],
    links:[['Open the interactive comparisons','/compare'],['Calculate software costs','/stack-calculator'],['Read our disclosures','/affiliate-disclosure']]
  },
  'business-software': {
    heading:'Business software comparisons for independent teams',
    intro:'Choose software based on business size, customer journey and the true cost of the tools.',
    sections:[['Compare lead-generation tools','Evaluate CRM, funnel and automation requirements before selecting HighLevel, Systeme.io or an alternative.'],['Avoid unnecessary subscriptions','A subscription should have an owner and a measurable operational purpose. List your current subscriptions and remove overlapping tools where appropriate.']],
    links:[['Browse the comparisons','/compare'],['Use the cost calculator','/stack-calculator']]
  },
  'stack-calculator': {
    heading:'Free software stack cost calculator for small businesses',
    intro:'Add your real subscription prices, choose the tools you expect to use, and calculate a monthly and yearly recurring commitment. All calculations happen in your browser; no sign-up is required.',
    sections:[['Know your monthly software expenses','Include website platforms, CRM, email software, automation tools, ecommerce subscriptions and any miscellaneous recurring fees.'],['Include the overlooked costs','Seats, email sends, messaging, payment fees, tax and service usage charges may not appear in published base plan prices.'],['Compare annual impact','Multiply your true monthly commitment by twelve and review whether each subscription is delivering measurable value.']],
    links:[['Open the calculator','/stack-calculator'],['Compare business software','/compare']]
  },
  'pod-profit-calculator': {
    heading:'Free print-on-demand profit calculator: realistic contribution, fees and break-even',
    intro:'Model a print-on-demand order using real selling prices, buyer-paid shipping, production costs, seller delivery charges, marketplace transaction fees, payment processing, advertising and expected refund losses. This free interactive calculator runs in your browser without signup or payment, even when the website database is temporarily offline.',
    sections:[
      ['Enter true selling price and delivery costs','Customer payment is product price plus buyer shipping. Manufacturer production charges and seller-paid delivery are separate inputs. Make sure all amounts use the same currency, verify the supplier quote for the relevant SKU and destination, and never assume that customer shipping revenue equals your actual fulfilment cost.'],
      ['Check current marketplace and payment fees','You can adjust percentage transaction fees, payment processing charges, listing fees and optional Offsite Ads. Marketplace fee bases, renewals, processing rates and tax rules vary by country and eligibility. All initial numbers are hypothetical examples, not certified Etsy or payment-provider rates.'],
      ['Interpret contribution rather than promised earnings','The output estimates order contribution and contribution margin after listed costs. It also estimates how much advertising could be spent before breaking even on the individual order, and the price required to break even under the assumptions. It does not calculate taxes, value-added tax, exchange-rate conversion, subscriptions, staff time or total company profit.'],
      ['Keep control over your data','Change the inputs directly in the web browser and download a CSV showing your assumptions and results. No email form, Firestore database, subscription or payment account is needed for this calculator. When the data changes, rerun the model and inspect actual customer costs.'],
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
    heading: 'POD Launch and Profit Operating Kit: 24-sheet editable Excel system',
    intro: 'The $79 one-time toolkit combines pricing calculators, supplier evaluation, competitor research, listing preparation and a thirty-day operating schedule. It includes a 24-tab Excel workbook, practical guides, Pinterest drafts and evidence-first AI prompts. It is an operating resource, not a guaranteed income system.',
    sections: [
      ['Know where your selling price goes','Enter production, seller-paid shipping, marketplace fees, payment processing, marketing spend and allowance for refunds. Use the spreadsheet to evaluate margin and discount sensitivity from real costs, not generic claims.'],
      ['Make an evidence-based supplier choice','Record current prices and availability, production regions, shipping policies, samples, customer problems and alternative providers. This makes it easier to compare operational constraints before committing to a listing.'],
      ['Plan the first thirty days','Use a structured operating plan and weekly metrics instead of treating product launches as a one-time publish button. Build in research, listing quality assurance, test purchases and traffic measurement.'],
      ['Try a smaller kit without paying','The free profit starter, launch plan and Pinterest starter are complete downloadable mini-kits. A free sample pricing sheet also previews part of the paid work. Choose the $79 version only when you need the combined resource library.'],
      ['Understand payment and delivery','Purchasing is only possible if the secure checkout and database verification services are functioning. Upon a verified payment, the paid archive is delivered through receipt-protected download routes.']
    ],
    links: [['Free POD mini-kits','/free-pod-resources'],['Download sample pricing sheet','/api/revenue/sample'],['Explore implementation help','/services']]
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
const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderStaticLanding(page) {
  const guide=page.path.startsWith('decisions/')?buyingGuides.find(g=>'decisions/'+g.slug===page.path):null;
  if(guide){
    const sections=guide.sections.map(([h,p])=>'<section><h2>'+escapeHtml(h)+'</h2><p>'+escapeHtml(p)+'</p></section>').join('');
    const exercise=typeof guide.exercise==='string'&&guide.exercise.trim() ? '<section><h2>Worked decision example</h2><p>'+escapeHtml(guide.exercise)+'</p><p><em>Illustrative, not a tested customer result.</em></p></section>' : '';
    const checks=guide.checks.map(s=>'<li>'+escapeHtml(s)+'</li>').join('');
    const sources=guide.sources.map(([name,url])=>'<li><a href="'+escapeHtml(url)+'">'+escapeHtml(name)+'</a></li>').join('');
    return '<div data-static-page="true"><header><a href="/">Bennie Tay Resources</a> · <a href="/decisions">Buying guides</a> · <a href="/compare">Compare software</a></header><main><article><p class="eyebrow">'+escapeHtml(guide.category)+' · RESEARCH-LED</p><h1>'+escapeHtml(guide.title)+'</h1><p class="intro">'+escapeHtml(guide.lead)+'</p>'+sections+'<h2>Before you subscribe</h2><ul>'+checks+'</ul><h2>Primary references</h2><ul>'+sources+'</ul><p>Prices, features and eligibility may change. Research-led guidance; personal product testing is not claimed.</p><p><a href="/compare?pair='+escapeHtml(guide.pair)+'">Compare the alternatives</a> · <a href="/stack-calculator">Calculate cost</a> · <a href="/affiliate-disclosure">Disclosure</a></p></article></main></div>';
  }
  if(page.path==='decisions'){
    const rows=buyingGuides.filter(g=>g.slug!=='kit-vs-beehiiv').map(g=>'<section><h2><a href="/decisions/'+escapeHtml(g.slug)+'">'+escapeHtml(g.title)+'</a></h2><p>'+escapeHtml(g.description)+'</p></section>').join('');
    return '<div data-static-page="true"><header><a href="/">Bennie Tay Resources</a> · <a href="/compare">Software comparisons</a></header><main><article><h1>Business software buying guides</h1><p class="intro">Research-led CRM, funnel, lead-management and software decision frameworks for small businesses.</p>'+rows+'</article></main></div>';
  }
  const data=STATIC_PAGES[page.path] || {
    heading: page.title.split(' | ')[0], intro: page.description,
    sections: [['What to check before choosing a tool','Start with your business goal, the intended customer and the actual cost of operating this product or service. Compare pricing, limits, compliance obligations and support using current provider information.'],['Make an informed decision','Use the tutorial and alternatives to evaluate whether the platform solves a specific business problem. Profitability and performance depend on the merchant, product and traffic source.']],
    links: [['Free POD templates','/free-pod-resources'],['Practical guides','/guides'],['Tool comparisons','/tools']]
  };
  const sections=data.sections.map(([h,p])=>'<section><h2>'+escapeHtml(h)+'</h2><p>'+escapeHtml(p)+'</p></section>').join('');
  const links=data.links.map(([text,url])=>'<a href="'+escapeHtml(url)+'">'+escapeHtml(text)+'</a>').join(' ');
  const picture=page.path===''?'<img src="/images/editorial/field-guide-hero.jpg" alt="Business owner comparing software costs and tools" width="760" height="460">':'';
  return '<div data-static-page="true"><header><a href="/">Bennie Tay Resources</a> · <a href="/compare">Compare software</a> · <a href="/stack-calculator">Cost calculator</a> · <a href="/tools">Tool directory</a></header><main><article><p class="eyebrow">BUSINESS SOFTWARE DECISION GUIDES</p><h1>'+escapeHtml(data.heading)+'</h1><p class="intro">'+escapeHtml(data.intro)+'</p>'+picture+sections+'<h2>Choose your next step</h2><p class="links">'+links+'</p><p class="disclaimer">Some linked programs have affiliate relationships. Educational material cannot guarantee earnings or sales. Check current provider terms and use actual supplier costs.</p></article></main></div>';
}
const staticStyle='<style>[data-static-page]{font:16px/1.7 system-ui,sans-serif;color:#17253c;background:#fafbf9;min-height:100vh}[data-static-page] header{padding:20px max(20px,calc((100vw - 920px)/2));background:#fff;border-bottom:1px solid #e1e6ed}[data-static-page] a{color:#24558d}[data-static-page] main{max-width:920px;margin:auto;padding:40px 22px}[data-static-page] h1{font-size:clamp(32px,5vw,52px);line-height:1.15;margin:12px 0 20px}[data-static-page] h2{font-size:24px;line-height:1.3;margin:30px 0 10px}[data-static-page] img{max-width:100%;height:auto;border-radius:15px;margin:20px 0}[data-static-page] .eyebrow{font-size:12px;font-weight:800;letter-spacing:.14em;color:#36649a}[data-static-page] .intro{font-size:20px}[data-static-page] .links{display:flex;gap:12px;flex-wrap:wrap}[data-static-page] .links a{background:#e8eff8;border-radius:8px;padding:9px 13px;font-weight:700}[data-static-page] .disclaimer{margin-top:30px;border-top:1px solid #dce3ea;padding-top:18px;font-size:13px;color:#657183}</style>';

function injectMetadata(template, page) {
  let html = template;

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
  const schema = {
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

const home = { path:'', title:'Business Software Comparisons & Cost Tools | Bennie Tay Resources', description:'Compare CRM, email, website and ecommerce software by use case and monthly cost. Free calculators and practical business software guides.', ogImage:'https://resources.bennietay.com/og-image.png', canonical:'https://resources.bennietay.com/' };
fs.writeFileSync(indexHtmlPath, injectMetadata(baseHtml, home), 'utf8');
console.log('Pre-rendered semantic homepage HTML.');
console.log(`Successfully generated ${generatedCount} prerendered route HTML files with custom SEO & OG metadata.`);
