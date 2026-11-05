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
    description: 'Research and compare software for print on demand, ecommerce, lead capture and website infrastructure using your actual workflow and costs.',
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
    title: 'Practical POD Guides & Tutorials | Bennie Tay Resources',
    description: 'Comprehensive, step-by-step guides on print on demand, Etsy store operations, creator business models, and margin optimization.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/guides'
  },
  {
    path: 'case-studies',
    title: 'POD Case Studies & Build Logs | Bennie Tay Resources',
    description: 'Owner-documented product hypotheses, cost assumptions, and evidence still needed for print-on-demand seller decisions.',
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
    description: 'A source-based review of Printify’s provider model, current product and plan information, integrations, limitations, and comparison criteria.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/print-on-demand/printify-review'
  },
  {
    path: 'case-studies/printify-desk-mat',
    title: 'Case Study: Creating a Print-on-Demand Desk Mat | Bennie Tay Resources',
    description: 'An owner-documented launch hypothesis with product selection, artwork checks, provider quote requirements, Etsy listing steps, and evidence still needed.',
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
  { path: 'print-on-demand/etsy-printify', title: 'How to Connect Printify and Etsy: Integration & Order Checks', description: 'Review the Printify and Etsy integration, configure production partner disclosures, verify listing sync, and check order settings.', ogImage: 'https://resources.bennietay.com/og-printify.png', canonical: 'https://resources.bennietay.com/print-on-demand/etsy-printify' },
  { path: 'print-on-demand/canva-to-printify', title: 'Prepare Artwork for Printify Products: Dimensions & Export', description: 'Check product dimensions, provider templates, resolution guidance, transparent exports, and artwork placement before publishing.', ogImage: 'https://resources.bennietay.com/og-printify.png', canonical: 'https://resources.bennietay.com/print-on-demand/canva-to-printify' },
  { path: 'print-on-demand/best-products', title: 'How to Evaluate Print-on-Demand Products', description: 'Compare product candidates by current quotes, fulfillment, artwork fit, sample quality, buyer research, and order contribution.', ogImage: 'https://resources.bennietay.com/og-printify.png', canonical: 'https://resources.bennietay.com/print-on-demand/best-products' },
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
pages.push({
  path:'printify-vs-printful',
  title:'Printify vs Printful: Compare POD Costs, Fulfillment & Branding',
  description:'Compare Printify and Printful by provider model, plans, production estimates, branding eligibility, and the total quote for your product and destination.',
  ogImage:'https://resources.bennietay.com/og-printify.png',
  canonical:'https://resources.bennietay.com/printify-vs-printful'
});
const STATIC_PAGES = {
  "printify": {
  "heading": "Printify for Etsy and print-on-demand sellers: pricing and supplier decisions",
  "intro": "Printify connects ecommerce sellers with independent print providers who manufacture and ship products on demand. It can reduce the need to hold finished inventory, but the cost of an order depends on the chosen product, print provider, destination, shipping service, and what your selling platform charges. This buyer guide explains what to verify before connecting an account.",
  "sections": [
    [
      "Understand the third-party provider model",
      "Printify is a network rather than a single production facility. A listing may show alternative print providers with different product variants, base prices, stock availability, branding options, geographic coverage, and production estimates. A low catalog base price does not tell you the final amount billed when a customer orders. Compare the exact product and variant you intend to sell. Verify current provider availability, shipping destination and packaging requirements before making promises on an Etsy listing."
    ],
    [
      "Compare full landed cost, not just the starting price",
      "Write down the production quote, customer delivery address, shipping method, possible split shipments, marketplace fees and payment processing charges. If you plan to offer free shipping, the shipping amount still needs to be recovered somewhere in your product economics. Use the free order calculator with real quote values, and repeat the model for the same product from a different provider. Consider discounts and estimated return or damage costs only when supported by reasonable assumptions."
    ],
    [
      "Decide whether an optional paid plan makes sense",
      "The availability and economics of paid subscription tiers can change. Calculate the difference between the actual product costs available on your account and the costs available after upgrading, then compare those savings with the subscription cost at your expected qualifying order volume. If you are launching only a few listings, delaying an upgrade may preserve cash while you validate demand. Do not assume a premium plan is profitable just because it advertises discounts."
    ],
    [
      "Validate production and customer expectations",
      "Order a real sample where practical. Check print placement, colors, materials, washing or care information, packaging and any provider-specific requirements. Confirm production estimates and separately estimate shipping transit time. Read the current policy for damaged, misprinted, lost or delayed orders and communicate realistic processing times to the buyer. A supplier sample should be treated as evidence for that particular item and print provider, not every item in the catalogue."
    ],
    [
      "When Printify may not be the right fit",
      "If you require one tightly controlled production workflow, identical packaging across numerous products, bespoke manufacturing, or extremely predictable branding across destinations, compare alternative production models before listing. Likewise, an inexpensive product with costly delivery can be unattractive after marketplace fees and advertising. Use provider selection as an operational decision rather than an assumed shortcut to sales. The platform does not generate customer demand by itself."
    ]
  ],
  "links": [
    [
      "Compare Printify and Printful",
      "/printify-vs-printful"
    ],
    [
      "Model the per-order margin",
      "/pod-profit-calculator"
    ],
    [
      "Read supplier selection guidance",
      "/print-on-demand"
    ],
    [
      "Read affiliate disclosure",
      "/affiliate-disclosure"
    ]
  ]
},
  "printful": {
  "heading": "Printful for print-on-demand: fulfillment, branding and seller margin",
  "intro": "Printful offers print-on-demand production and fulfillment through its facilities and selected production partners. Sellers should evaluate Printful as one possible fulfillment workflow rather than assume it is universally more expensive, higher quality or faster than another provider. This guide focuses on the specific costs, product requirements and shipping conditions that affect a real order.",
  "sections": [
    [
      "Review the fulfillment route for your product",
      "A supplier may offer several production locations or fulfillment arrangements. Product assortment, printing technology, embroidery eligibility, stock and local delivery options can vary. Select a real SKU, color and size before comparing suppliers. Consider whether orders containing multiple types of items can ship separately and how that affects total delivery charges. Confirm current processing and shipping estimates for the exact buyer region instead of relying on a generalized delivery promise."
    ],
    [
      "Understand what branding actually requires",
      "Inside labels, pack-ins and branded packaging can have setup, stock, product or facility restrictions. Some options require additional payment or explicit eligibility checks. List each branding feature you truly need, verify its availability for your selected product and destination, and include associated fees in the contribution calculation. Do not promise packaging or inserts to customers until you have verified the service and reviewed a sample where practical."
    ],
    [
      "Compare current plans using expected volume",
      "A free onboarding path may be sufficient for initial testing, whereas optional paid plans can offer benefits whose value depends on your order volume and product mix. Check published subscription conditions, discounts and any eligibility thresholds using current official plan details. Calculate your expected savings for realistic monthly orders and compare them to additional spend. Do not estimate a return on investment using a hypothetical order volume you have not yet achieved."
    ],
    [
      "Check customer-service and returns exposure",
      "Print-on-demand fulfillment does not remove the seller obligation to handle buyer questions, damaged goods, transit delays or incorrect orders. Review reported issue requirements, submission windows, proof requirements and reprint or refund terms directly with the supplier. Include a reasonable loss allowance in your own product pricing. A positive estimated margin before returns, listing fees and customer acquisition costs may not remain positive after those costs."
    ],
    [
      "When to research an alternative provider",
      "If the exact item is unavailable, a required shipping region is difficult to serve, or branding requirements add too much cost, compare alternative providers with equivalent print specifications. On the other hand, a lower product quote elsewhere may be offset by shipping or operational friction. The important comparison is what remains after fulfillment, platform fees, advertising and customer service—not only the price of the blank product."
    ]
  ],
  "links": [
    [
      "Compare Printful and Printify",
      "/printify-vs-printful"
    ],
    [
      "Run free margin calculator",
      "/pod-profit-calculator"
    ],
    [
      "Browse seller tools",
      "/tools"
    ],
    [
      "Affiliate transparency",
      "/affiliate-disclosure"
    ]
  ]
},
  "shopify": {
  "heading": "Shopify for POD sellers: when to add an independent ecommerce storefront",
  "intro": "Shopify is a hosted ecommerce platform that can support direct-to-customer selling. For an Etsy seller, the important decision is not whether a standalone website is fashionable. It is whether the business can attract, convert and serve customers directly while covering subscriptions, processing, operations, and acquisition costs. This guide evaluates that decision without promising traffic or earnings.",
  "sections": [
    [
      "Understand why a standalone store changes the business model",
      "A marketplace can provide exposure to shoppers already searching within the marketplace, while an independent website gives the seller more control over presentation, customer journeys, analytics and brand experience. That additional control comes with additional responsibilities. You must plan how qualified buyers will find the storefront and how returns, delivery questions, product compliance and payments will be handled. A store launch by itself does not produce organic search rankings or orders."
    ],
    [
      "Model platform and operational expenses",
      "Review the actual subscription tier, payment processor, transaction-related fees, any external payment provider charges, integrations and additional apps you need. Prices and features change by country and plan. Some useful capabilities may be available without third-party apps; avoid installing a long paid stack without a reason. Include expected advertising and time costs separately from the per-order production and delivery expenses of your print-on-demand supplier."
    ],
    [
      "Decide whether your Etsy sales justify expansion",
      "Start with evidence from actual customer interest and orders when available. If you already have repeat buyers, a differentiated brand, a clear traffic source and a dependable fulfillment process, a direct storefront may provide a useful additional channel. If you are still validating the first product and have no customer acquisition plan, focus on listing quality and supplier economics first rather than taking on another subscription."
    ],
    [
      "Validate integrations and fulfillment automation",
      "Check that your chosen print-on-demand provider supports the products and sales channel you plan to use. Review how orders import, how payments and fulfillment charges are collected, what happens when products go out of stock, how tracking reaches customers, and what manual steps remain. Place a controlled test order or use appropriate test modes when available, and verify order status, confirmation, refunds and customer service handling before accepting paid traffic."
    ],
    [
      "Use a customer acquisition plan before spending",
      "A direct store needs acquisition through useful content, returning customers, email with permission, social media, referral relationships or carefully measured paid advertising. Avoid confusing clicks with profit. Identify your conversion events and realistic contribution after payment fees and fulfillment; then assess what you can afford to spend acquiring an order. Review current Shopify terms and eligibility before signing up through any referral link."
    ]
  ],
  "links": [
    [
      "Review POD costs first",
      "/pod-profit-calculator"
    ],
    [
      "Compare fulfillment providers",
      "/printify-vs-printful"
    ],
    [
      "Browse tool decisions",
      "/tools"
    ],
    [
      "Learn affiliate disclosure policy",
      "/affiliate-disclosure"
    ]
  ]
},
  'case-studies': {
    heading:'Case studies and build logs',
    intro:'Owner-documented product hypotheses, cost assumptions, and evidence still needed for print-on-demand seller decisions. Planning assumptions are not reported sales, traffic, or sample results.',
    sections:[['TheNamedNest desk mat build log','Review the product hypothesis, provider quote requirements, artwork checks, and measurements still needed before the offer can be assessed.']],
    links:[['Read the desk mat build log','/case-studies/printify-desk-mat'],['Compare provider options','/printify-vs-printful'],['Model order contribution','/pod-profit-calculator']]
  },
  'printify-vs-printful': {
    heading:'Printify vs Printful: compare real POD order costs, shipping and branding',
    intro:'There is no universal winner between Printify and Printful. For a useful comparison, select the same product type, size or variant, print placement, customer destination and shipping speed. Then compare quotes from the providers currently able to fulfill that specific order. This page describes a transparent research method, not an independent quality test or an earnings forecast.',
    sections:[
      ['Different fulfillment models and why they matter','Printify operates a marketplace of independent print providers; your production costs, print technique, available colors, production location and delivery terms can vary by provider. Printful offers an integrated fulfillment workflow alongside selected production partners; its available products and routing can also vary. Neither structure guarantees faster shipping, superior prints or fewer buyer complaints. Review which exact provider will produce the particular SKU you intend to sell. Keep an internal record of its location, current inventory, production estimate, customer service policy and specific artwork requirements.'],
      ['Compare the actual landed cost','Start with the same item and buyer location. Write down the base item quote, the price of selected customizations, seller-paid delivery, any additional shipment charges, optional labeling and the expected total fulfillment charge. Next enter customer-paid item price and shipping separately from your own expense. Include applicable marketplace transaction fees, payment processing, listing fees, advertising, returns and refunds. A supplier offering a cheaper headline price may be more costly after shipping, fees or split orders. The reverse can also be true. Use a consistent currency and confirm current exchange rates where relevant.'],
      ['Plans, discounts and subscription break-even','Both platforms may offer free access and optional paid benefits, but the current costs and conditions should always be checked directly. If you are considering a supplier subscription, calculate the savings on your own likely product mix, not a fictional best-case order. Compare savings per qualifying order multiplied by realistic monthly volume against the additional subscription charge. If expected savings fail to cover that charge, the plan is not financially justified by item discounts alone. Review eligibility, renewal, cancellation terms and taxes before upgrading. A paid plan does not create customers or guarantee a better conversion rate.'],
      ['Production estimates versus delivery promises','A stated production time is usually not the full time until a parcel reaches your buyer. Add transit time, processing cutoffs, regional holidays, shipping availability and potential customs delays when estimating the customer-facing date. Verify each provider’s current estimates for your selected SKU and route. If different products use separate facilities, a multi-item order may arrive in multiple shipments. Explain realistic processing and shipping expectations on your marketplace or storefront page, and avoid claiming guaranteed arrival unless the merchant explicitly offers that service.'],
      ['Branding and product quality requirements','Check whether inside labels, custom packing inserts, embroidery, branded slips or other add-ons are available for the exact product and fulfillment location. Eligibility, artwork sizes, storage charges and stock handling may affect real costs. For product quality, order representative samples where practical, inspect print accuracy, color, substrate, seams and packaging, and document what was actually tested. A sample from one supplier, garment or print method is not proof that every product in either network performs the same way. Publish only claims supported by products you reviewed.'],
      ['Returns, damages and operational workload','The seller remains responsible for buyer expectations and customer communications even when a fulfillment partner handles production. Compare each provider’s current complaint windows, evidence requirements, replacement rules, customer service handoffs, shipment tracking and refund policies. Consider how you will handle defective prints, wrong sizes, damaged deliveries, delayed parcels and customer cancellations. Set aside a defensible reserve for these outcomes in your margin calculation. The lowest production quote is not always the best choice when support workload or replacement losses are substantial.'],
      ['A repeatable decision workflow','Choose a product and variation, identify the buyer destination, obtain actual quotes, verify fulfillment eligibility, inspect the sample where possible, model all variable costs, and document the tradeoffs. Compare Printify and Printful using the same dated spreadsheet assumptions. Recalculate before your first listing and whenever costs, shipping regions or fee schedules change. Use the free browser profit calculator to test contribution per order, then consult the detailed provider guides for limitations and current official source links. These tools are optional; only proceed when the numbers and customer expectations make sense.']
    ],
    links:[['Compare Printify options','/printify'],['Review Printful options','/printful'],['Calculate true contribution','/pod-profit-calculator'],['Inspect the optional $29 pricing workbook','/products/etsy-pod-pricing'],['Affiliate disclosure','/affiliate-disclosure']]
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
const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderStaticLanding(page) {
  const data=STATIC_PAGES[page.path] || {
    heading: page.title.split(' | ')[0], intro: page.description,
    sections: [['What to check before choosing a tool','Start with your business goal, the intended customer and the actual cost of operating this product or service. Compare pricing, limits, compliance obligations and support using current provider information.'],['Make an informed decision','Use the tutorial and alternatives to evaluate whether the platform solves a specific business problem. Profitability and performance depend on the merchant, product and traffic source.']],
    links: [['Free POD templates','/free-pod-resources'],['Practical guides','/guides'],['Tool comparisons','/tools']]
  };
  const sections=data.sections.map(([h,p])=>'<section><h2>'+escapeHtml(h)+'</h2><p>'+escapeHtml(p)+'</p></section>').join('');
  const links=data.links.map(([text,url])=>'<a href="'+escapeHtml(url)+'">'+escapeHtml(text)+'</a>').join(' ');
  const picture=page.path===''?'<img src="/images/editorial/field-guide-hero.jpg" alt="Print-on-demand seller comparing product and pricing options" width="760" height="950" fetchpriority="high">':'';
  return '<div data-static-page="true"><header><a href="/">Bennie Tay Resources</a> · <a href="/free-pod-resources">Free templates</a> · <a href="/toolkit">Operating kit</a> · <a href="/tools">Tools</a></header><main><article><p class="eyebrow">PRACTICAL SELLER RESOURCES</p><h1>'+escapeHtml(data.heading)+'</h1><p class="intro">'+escapeHtml(data.intro)+'</p>'+picture+sections+'<h2>Choose your next step</h2><p class="links">'+links+'</p><p class="disclaimer">Some linked programs have affiliate relationships. Educational material cannot guarantee earnings or sales. Check current provider terms and use actual supplier costs.</p></article></main></div>';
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
      availability: 'https://schema.org/InStock',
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
