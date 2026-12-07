import {productEdition} from '../src/data/productEdition.js';
import {commercialV2Products} from '../src/data/commercialV2Products.js';
import {businessLaunchKits,launchKitPath,launchKitAsset} from '../src/data/businessLaunchKits.js';
import { workbenchKits } from '../src/data/resourceWorkbench.js';
import { referralResources } from '../src/data/referralResources.js';
import {marketplacePages, catalog, categories, bySlug, categoryName, stacks} from '../src/data/marketplaceCatalog.js';
import { buyingGuides } from '../src/data/buyingGuides.js';
import { primaryComparisonDetails, primaryComparisonSources } from '../src/data/primaryComparisonGuide.js';
import { hostingerPlans, hostingerChecks } from '../src/data/hostingerGuide.js';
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
    title: 'Printify Review & Etsy Guide | Bennie Tay Resources',
    description: 'A practical Printify review covering provider reliability, Etsy integration, base costs, realistic margins and testing considerations.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/printify'
  },
  {
    path: 'shopify',
    title: 'Shopify for POD: Setup & Pricing | Bennie Tay Resources',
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

  {
    path: 'hostinger',
    title: 'Hostinger Hosting Guide | Bennie Tay Resources',
    description: 'Compare Hostinger web hosting, cloud hosting, VPS and website builder options with practical advice on renewal costs and suitability.',
    ogImage: 'https://resources.bennietay.com/og-image.png',
    canonical: 'https://resources.bennietay.com/hostinger'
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
    title: 'Free POD Launch Kits | Bennie Tay Resources',
    description: 'Free POD Excel mini-kits: a profit calculator, seven-day launch plan, 35-point checklist and Pinterest ideas. Download editable ZIPs instantly.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/free-pod-resources'
  },
  {
    path: 'toolkit',
    title: 'POD Launch & Profit Kit | Bennie Tay Resources',
    description: 'Editable POD contribution-margin model, supplier scorecard and 30-day launch planner for sellers. One-time purchase when secure checkout is enabled.',
    ogImage: 'https://resources.bennietay.com/og-printify.png',
    canonical: 'https://resources.bennietay.com/toolkit'
  },
  {
    path: 'services',
    title: 'POD & Etsy SEO Audit Services | Bennie Tay',
    description: 'Practical SEO and funnel audits, landing pages, or store launches for POD and Etsy businesses. Compare scope and starting prices, then request a fit review.',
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
    title: 'Print on Demand Guide (2026) | Bennie Tay Resources',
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
    title: 'Affiliate Disclosure | Bennie Tay Resources',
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
  { path: 'programs', title: 'Business Software Directory | Bennie Tay Resources', description: 'Compare the online business platforms and tools used across our practical workflows, tutorials, and product experiments.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/tools' },
  { path: 'ecommerce', title: 'Ecommerce & Store Strategy | Bennie Tay Resources', description: 'Practical ecommerce guides for Etsy sellers and independent store owners, including pricing, fees, product research, and conversion workflows.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/ecommerce' },
  { path: 'creator-tools', title: 'Creator Tools & Design Software | Bennie Tay Resources', description: 'Practical reviews and workflows for creator software, design tools, mockups, product research, and content production.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/creator-tools' },
  { path: 'website-tools', title: 'Website Tools, Hosting & Domains | Bennie Tay Resources', description: 'Practical guides to hosting, domains, landing pages, email capture, and the infrastructure behind a manageable online business.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/website-tools' },
  { path: 'contact', title: 'Contact Bennie Tay Resources | Partnerships & Collaborations', description: 'Contact Bennie Tay for website, ecommerce, SEO, affiliate, and online business collaborations.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/contact' },
  { path: 'print-on-demand/printify-tutorial', title: 'Printify Tutorial for Beginners: Step-by-Step Workflow (2026)', description: 'Step-by-step beginner tutorial for Printify: account setup, picking providers, uploading artwork, generating mockups, and pricing.', ogImage: 'https://resources.bennietay.com/og-printify.png', canonical: 'https://resources.bennietay.com/print-on-demand/printify-tutorial' },
  { path: 'print-on-demand/etsy-printify', title: 'How to Connect & Use Printify With Etsy (Step-by-Step Guide)', description: 'Learn how to connect Printify to Etsy, publish listings, set up production partner disclosures, automate order routing, and handle customer service.', ogImage: 'https://resources.bennietay.com/og-printify.png', canonical: 'https://resources.bennietay.com/print-on-demand/etsy-printify' },
  { path: 'print-on-demand/canva-to-printify', title: 'Canva to Printify: Artwork Export and Product Workflow', description: 'A practical Canva to Printify workflow for creating, exporting, checking, and publishing print-on-demand artwork.', ogImage: 'https://resources.bennietay.com/og-printify.png', canonical: 'https://resources.bennietay.com/print-on-demand/canva-to-printify' },
  { path: 'print-on-demand/best-products', title: 'Best Print-on-Demand Products for New Sellers (2026)', description: 'A practical framework for choosing print-on-demand products using demand, fulfilment risk, differentiation, and margin checks.', ogImage: 'https://resources.bennietay.com/og-printify.png', canonical: 'https://resources.bennietay.com/print-on-demand/best-products' },
  { path: 'ecommerce/etsy-pricing-strategy', title: 'Etsy POD Pricing: Fees, Profit Margin & Break-Even', description: 'Calculate Etsy listing fees, transaction costs, fulfilment costs, discounts, and a sustainable contribution margin before publishing.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/ecommerce/etsy-pricing-strategy' },
  { path: 'creator-tools/best-design-tools-pod', title: 'Best Design Tools for Print-on-Demand Sellers', description: 'Compare practical design and mockup workflows for creating print-ready products without adding unnecessary software costs.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/creator-tools/best-design-tools-pod' },
  { path: 'website-tools/essential-stack', title: 'Essential Website Stack for a Manageable Online Business', description: 'A practical stack for domains, hosting, email capture, analytics, content, and affiliate attribution.', ogImage: 'https://resources.bennietay.com/og-image.png', canonical: 'https://resources.bennietay.com/website-tools/essential-stack' }
);


pages.push(
 { path:'products',title:'Business, POD and Publishing Workbooks | Bennie Tay',description:'Compare six paid business resources from $19: KDP, digital products, Etsy, Pinterest, POD launch and the complete operating kit.',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/products' },
 { path:'products/etsy-pod-pricing',title:'Etsy & POD Pricing Decision Pack — $29 | Bennie Tay',description:'Seven editable financial decision sheets for marketplace fees, contribution, discount scenarios, ad break-even, supplier shipping and fee evidence.',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/products/etsy-pod-pricing' },
 { path:'products/pod-pinterest-system',title:'POD Pinterest Content & Conversion System — $39 | Bennie Tay',description:'24 distinct buyer-intent Pin briefs, 30-day content calendar, creative QA, landing checks and attribution formulas in a fifteen-sheet workbook.',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/products/pod-pinterest-system' },
 { path:'products/pod-launch-qa',title:'First Product POD Launch & QA System — $49 | Bennie Tay',description:'Thirty-five evidence-led launch checks, supplier sample scorecard, SKU readiness, artwork rights and customer support plans in an sixteen-sheet workbook.',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/products/pod-launch-qa' }
);

pages.push(
 { path:'compare', title:'HighLevel vs Systeme.io — CRM & Funnels', description:'Practical HighLevel vs Systeme.io comparison for CRM, funnels, email automation and lead management.', ogImage:'https://resources.bennietay.com/og-image.png', canonical:'https://resources.bennietay.com/compare' },
 { path:'business-software', title:'Business Software Comparison Hub', description:'Choose between HighLevel and Systeme.io using real workflows and annual costs.', ogImage:'https://resources.bennietay.com/og-image.png', canonical:'https://resources.bennietay.com/compare', noindex:true },
 { path:'stack-calculator', title:'Software Stack Cost Calculator | Bennie Tay Resources', description:'Add your monthly software costs and calculate an annual subscription budget using an interactive calculator.', ogImage:'https://resources.bennietay.com/og-image.png', canonical:'https://resources.bennietay.com/stack-calculator' }
);
pages.push({
  path:'pod-profit-calculator',
  title:'POD & Etsy Profit Calculator | Bennie Tay Resources',
  description:'Calculate print-on-demand contribution, marketplace fees, advertising break-even and realistic pricing. Free live tool, with CSV export and no signup required.',
  ogImage:'https://resources.bennietay.com/og-image.png',
  canonical:'https://resources.bennietay.com/pod-profit-calculator'
});
// Individually crawlable commercial decision pages
pages.push({path:'decisions',title:'Business Software Buying Guides | Bennie Tay Resources',description:'HighLevel, Systeme.io, CRM and lead-management buying guides with practical decision criteria.',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/decisions'});
pages.push(...buyingGuides.map(g=>({path:'decisions/'+g.slug,title:g.title,description:g.description,ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/decisions/'+g.slug,noindex:g.slug==='kit-vs-beehiiv'})));
pages.push(...[["calculators","Free business calculators","Compare supplier costs, calculate product pricing, royalties and subscription break-even."],["printify-premium-calculator","Printify Premium break-even calculator","Estimate how many orders cover a paid subscription using your own costs."],["pod-provider-cost-calculator","POD provider cost comparison","Compare two supplier quotes including delivery, extras and recurring fees."],["kdp-royalty-calculator","KDP print royalty calculator","Estimate print royalties using editable royalty rates and printing costs."],["digital-product-pricing-calculator","Digital product pricing calculator","Estimate a selling price from target contribution, fees and expected sales."]].map(([path,title,description])=>({path,title:title+' | Bennie Tay Resources',description,ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/'+path})));
pages.push(...[["etsy-vs-shopify-cost-calculator","Etsy vs Shopify cost calculator","Compare marketplace and storefront costs using your monthly order and fee assumptions."],["advertising-break-even-calculator","Advertising break-even calculator","Calculate maximum acquisition cost, break-even ROAS and CPC using your order contribution."]].map(([path,title,description])=>({path,title:title+' | Bennie Tay Resources',description,ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/'+path})));
pages.push({path:'products/kdp-publishing-planner',title:'KDP Publishing Economics Planner | Bennie Tay Resources',description:'16 worksheets for book royalties, costs, release planning and performance tracking, plus clean-input Excel and a PDF guide.',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/products/kdp-publishing-planner'},{path:'products/digital-product-launch-planner',title:'Digital Product Launch Planner | Bennie Tay Resources',description:'16 worksheets for research, pricing, launch planning and funnel measurement, plus clean-input Excel and a PDF guide.',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/products/digital-product-launch-planner'});
pages.push(...marketplacePages().map(p=>({...p,title:p.title+' | Bennie Tay Resources',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/'+p.path})));
pages.push({path:'resource-centre',title:'Free Business Resource Workbench | Bennie Tay Resources',description:'Free Excel implementation workbooks with live scenario previews, readiness checklists and editable workflows.',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/resource-centre'});
pages.push({path:'launch-kits',title:'Free Business Launch Kits | Bennie Tay Resources',description:'Five free Excel launch kits, cost calculators and independent buying guides.',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/launch-kits'},...businessLaunchKits.map(k=>({path:launchKitPath(k.slug).slice(1),title:k.title+' | Bennie Tay Resources',description:k.description,ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com'+launchKitPath(k.slug)})));
pages.push(...commercialV2Products.map(p=>({path:'products/'+p.slug,title:p.name+' | Bennie Tay Resources',description:productEdition[p.id].headline+'; '+productEdition[p.id].sheets+' worksheets, clean-input workbook and PDF guide.',ogImage:'https://resources.bennietay.com/og-image.png',canonical:'https://resources.bennietay.com/products/'+p.slug})));
const STATIC_PAGES = {
 ...Object.fromEntries(commercialV2Products.map(p=>['products/'+p.slug,{heading:p.name,intro:productEdition[p.id].headline+'. '+productEdition[p.id].sheets+' connected and supporting worksheets, clean-input workbook and PDF guide. USD '+(p.priceCents/100).toFixed(2)+' one-time when secure checkout is available.',sections:productEdition[p.id].features.map(b=>[b,'Use the editable workbook with your own evidence and figures. Illustrative inputs are not business results.']),links:[['Download a limited CSV sample','/product-previews/'+p.slug+'.csv'],['Matching free launch kit',p.freePath],['All products','/products']]}])),
 'launch-kits':{heading:'Plan the business you want to build.',intro:'Five free business launch kits; no purchase or signup required.',sections:businessLaunchKits.map(k=>[k.title,k.description]),links:businessLaunchKits.flatMap(k=>[[k.title,launchKitPath(k.slug)],['Download '+k.name+' Excel kit','/downloads/'+launchKitAsset(k.slug)]])},
 ...Object.fromEntries(businessLaunchKits.map(k=>[launchKitPath(k.slug).slice(1),{heading:k.title,intro:k.description,sections:[...k.steps,['Try the cost model',k.result+'. '+k.note],['Free workbook','Five editable worksheets: Start Here, Scenario, Checklist, Resources and Review Log. No purchase or referral required.']],links:[['Download free Excel kit','/downloads/'+launchKitAsset(k.slug)],...k.tools,...k.guides,...k.offers,k.paid,...k.articles.map(s=>[buyingGuides.find(g=>g.slug===s)?.title||s,'/decisions/'+s]),...k.sources]}])),
 'resource-centre': {heading:'Free business workbooks',intro:'Six free implementation paths. No referral or purchase required.',sections:workbenchKits.map(k=>[k.name+': '+k.title,k.steps.map(s=>s[0]+': '+s[1]).join(' ')]),links:workbenchKits.flatMap(k=>[[k.name+' Excel workbook','/downloads/'+k.slug+'-implementation-workbook.xlsx'],[k.name+' setup guide','/downloads/'+k.kit+'.html'],[k.name+' workflow template','/downloads/'+k.slug+'-implementation-workflow.csv'],[k.name+' prompt library','/downloads/'+k.slug+'-prompt-library.txt'],[k.name+' provider guide',k.guide]])},
 'products/kdp-publishing-planner':{heading:'KDP Publishing Economics Planner',intro:'Six editable worksheets for independent authors. $19 one-time when secure checkout is available.',sections:[['Plan with evidence','Compare royalties, printing costs, fixed budgets, release checks and actual monthly results.']],links:[['Free royalty calculator','/kdp-royalty-calculator'],['All products','/products']]},
 'products/digital-product-launch-planner':{heading:'Digital Product Launch Planner',intro:'Six editable worksheets for creators. $19 one-time when secure checkout is available.',sections:[['Plan with evidence','Research buyer problems, compare prices, verify the launch and measure actual sales.']],links:[['Free pricing calculator','/digital-product-pricing-calculator'],['All products','/products']]},
"etsy-vs-shopify-cost-calculator": {heading:"Etsy vs Shopify cost calculator",intro:"Compare marketplace and storefront costs using your monthly order and fee assumptions.",sections:[['How to use','Enter actual costs and rates in a single currency. Defaults are hypothetical. Enable JavaScript for interactive results.']],links:[["Explore the $29 pricing workbook","/products/etsy-pod-pricing"],['All business calculators','/calculators'],['POD and Etsy profit calculator','/pod-profit-calculator']]},
"advertising-break-even-calculator": {heading:"Advertising break-even calculator",intro:"Calculate maximum acquisition cost, break-even ROAS and CPC using your order contribution.",sections:[['How to use','Enter actual costs and rates in a single currency. Defaults are hypothetical. Enable JavaScript for interactive results.']],links:[['All business calculators','/calculators'],['POD and Etsy profit calculator','/pod-profit-calculator']]},

"calculators": {heading:"Free business calculators",intro:"Compare supplier costs, calculate product pricing, royalties and subscription break-even.",sections:[['How to use this tool','Enter your actual costs and rates in a single currency. Defaults are illustrative, not current vendor prices. Enable JavaScript for interactive results.']],links:[["Printify Premium break-even calculator","/printify-premium-calculator"],["POD provider cost comparison","/pod-provider-cost-calculator"],["KDP print royalty calculator","/kdp-royalty-calculator"],["Digital product pricing calculator","/digital-product-pricing-calculator"],["Etsy vs Shopify cost calculator","/etsy-vs-shopify-cost-calculator"],["Advertising break-even calculator","/advertising-break-even-calculator"]]},
"printify-premium-calculator": {heading:"Printify Premium break-even calculator",intro:"Estimate how many orders cover a paid subscription using your own costs.",sections:[['How to use this tool','Enter your actual costs and rates in a single currency. Defaults are illustrative, not current vendor prices. Enable JavaScript for interactive results.']],links:[["Explore the $29 pricing workbook","/products/etsy-pod-pricing"],["Free business calculators","/calculators"],["POD provider cost comparison","/pod-provider-cost-calculator"],["KDP print royalty calculator","/kdp-royalty-calculator"],["Digital product pricing calculator","/digital-product-pricing-calculator"]]},
"pod-provider-cost-calculator": {heading:"POD provider cost comparison",intro:"Compare two supplier quotes including delivery, extras and recurring fees.",sections:[['How to use this tool','Enter your actual costs and rates in a single currency. Defaults are illustrative, not current vendor prices. Enable JavaScript for interactive results.']],links:[["Explore the $29 pricing workbook","/products/etsy-pod-pricing"],["Free business calculators","/calculators"],["Printify Premium break-even calculator","/printify-premium-calculator"],["KDP print royalty calculator","/kdp-royalty-calculator"],["Digital product pricing calculator","/digital-product-pricing-calculator"]]},
"kdp-royalty-calculator": {heading:"KDP print royalty calculator",intro:"Estimate print royalties using editable royalty rates and printing costs.",sections:[['How to use this tool','Enter your actual costs and rates in a single currency. Defaults are illustrative, not current vendor prices. Enable JavaScript for interactive results.']],links:[["Explore the $19 publishing planner","/products/kdp-publishing-planner"],["Free business calculators","/calculators"],["Printify Premium break-even calculator","/printify-premium-calculator"],["POD provider cost comparison","/pod-provider-cost-calculator"],["Digital product pricing calculator","/digital-product-pricing-calculator"]]},
"digital-product-pricing-calculator": {heading:"Digital product pricing calculator",intro:"Estimate a selling price from target contribution, fees and expected sales.",sections:[['How to use this tool','Enter your actual costs and rates in a single currency. Defaults are illustrative, not current vendor prices. Enable JavaScript for interactive results.']],links:[["Explore the $19 digital launch planner","/products/digital-product-launch-planner"],["Free business calculators","/calculators"],["Printify Premium break-even calculator","/printify-premium-calculator"],["POD provider cost comparison","/pod-provider-cost-calculator"],["KDP print royalty calculator","/kdp-royalty-calculator"]]},

  hostinger: {
    heading: 'Hostinger Hosting & Website Builder: Which Plan Fits?',
    intro: 'Compare the workload, operating costs and maintenance duties for web hosting, cloud, VPS and the website builder.',
    sections: [
      ...hostingerPlans.map(plan => [plan.title, plan.audience + '. ' + plan.detail]),
      ['Check the full cost before buying', hostingerChecks.join(' ')],
    ],
    links: [
      ...hostingerPlans.map(plan => ['Check ' + plan.title.toLowerCase() + ' details', plan.url]),
      ['Compare Hostinger and Bluehost', '/learn/hostinger-vs-bluehost-small-business-site'],
    ],
  },
  'ecommerce/etsy-pricing-strategy': {
    heading:'Etsy Pricing Strategy & Profit Margin Formula for Print on Demand',
    intro:'Calculate contribution per order after production, shipping and selling fees. All worked numbers are illustrative USD assumptions, not actual seller earnings.',
    sections:[
      ['Which Etsy fees should you include?','Record the USD 0.20 listing fee where applicable, 6.5% transaction fee, country-specific payment processing, applicable Offsite Ads and other regional charges. The US example uses 3% + USD 0.25 processing, which is not a universal rate. Check the official fee schedules linked below.'],
      ['Calculate the minimum order revenue','Add production, seller-paid shipping, fixed fees, other per-order costs and desired contribution. Divide by one minus applicable percentage fees when they share the same revenue base. Otherwise calculate each line separately.'],
      ['Free shipping vs buyer-paid shipping','At equal total order revenue and equal fee bases, changing the presentation of shipping does not change modeled contribution. Compare total delivered price and the actual destination-specific supplier charge.'],
      ['Worked example: a hypothetical USD 25 order','Assume production $10, shipping $5, fixed fees $0.45 and percentage fees 9.5%. Contribution is approximately $7.18 before overhead and income tax. An additional 15% advertising fee reduces contribution to approximately $3.43. To target $5 contribution, the price floor is about $22.60 without the added fee or $27.09 with it. Round upward.'],
      ['Set a discount floor and track real orders','Include an evidence-based reserve for replacements and refunds, and reconcile the model with invoices and the payment account after the first sales. Keep subscription costs separate from per-order contribution.']
    ],
    links:[['Free POD profit calculator','/pod-profit-calculator'],['Free pricing worksheets','/free-pod-resources'],['Editable pricing workbook','/products/etsy-pod-pricing'],['Etsy official fee schedule','https://help.etsy.com/hc/en-us/articles/115014483627-What-are-the-Fees-and-Taxes-for-Selling-on-Etsy'],['Etsy payment processing fees','https://help.etsy.com/hc/en-us/articles/115015628847-What-are-Payment-Processing-Fees-for-Selling-on-Etsy'],['Printify shipping costs','https://help.printify.com/hc/en-us/articles/4483608897041-How-much-does-shipping-cost']]
  },
  '': {
    heading:'Practical advice for building an online business.',
    intro:'Independent research-led software comparisons, useful cost calculators and practical guides for service businesses, solo operators, online sellers and growing agencies. Start with the job you need done, compare alternatives and understand the real monthly commitment before subscribing.',
    sections:[
      ['Start with a business problem','If your website is generating enquiries but follow-up is inconsistent, compare CRM and automation software by the capabilities you actually need. If you are publishing a newsletter or selling digital products, choose an email platform built around your audience and customer lifecycle.'],
      ['Compare software before you spend','Read the differences between HighLevel and Systeme.io for agency versus solo workflows. Review product limits, implementation difficulty and recurring subscription costs before committing.'],
      ['Plan your monthly and annual subscriptions','Use our free interactive software stack calculator to estimate your recurring software budget. Enter your own prices, switch products on and off, and check what a year of subscriptions would cost before adding unnecessary tools.'],
      ['Keep practical ecommerce resources','Our existing print-on-demand calculator and product fulfilment guides remain available for sellers comparing Printify, Printful and their own store costs. These resources are supporting guides rather than the entire site focus.'],
      ['Understand how recommendations are funded','Some existing guide links may result in affiliate commissions. We clearly disclose commercial relationships. New software comparison links lead to the official websites without unapproved affiliate redirects. Reviews are research-led unless specifically marked as first-hand tests.']
    ],
    links:[['Etsy listing conversion audit','/decisions/etsy-listing-conversion-audit'],['Printify vs Printful delivered cost','/decisions/pod-provider-order-cost'],['KDP advertising budget','/decisions/kdp-advertising-budget'],['Hosting renewal budget','/decisions/hosting-renewal-budget'],['CRM follow-up economics','/decisions/crm-follow-up-economics'],['Etsy pricing guide','/ecommerce/etsy-pricing-strategy'],['Free calculators','/calculators'],['Browse software tools','/tools'],['Editorial disclosure','/affiliate-disclosure']]
  },
  'compare': {
    heading:'HighLevel vs Systeme.io — CRM, funnels and automation',
    intro:'Practical research-led comparison for service businesses, agencies and solo operators. Choose by lead ownership, funnels, real annual costs and workflow reliability.',
    sections:primaryComparisonDetails.map(item=>[item.heading,item.body]),
    links:[['Read HighLevel vs Systeme.io buying guide','/decisions/highlevel-vs-systeme-io'],['Calculate software costs','/stack-calculator'],['Affiliate disclosure','/affiliate-disclosure']]
  },
  'business-software': {
    heading:'Business software comparison',
    intro:'Our primary software recommendations focus on HighLevel and Systeme.io. The main comparison lives at /compare.',
    sections:primaryComparisonDetails.map(item=>[item.heading,item.body]),
    links:[['Open the canonical comparison','/compare'],['Software buying guides','/decisions']]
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
  heading:'Business and publishing workbooks for independent creators',
  intro:'Compare free starter kits and five task-specific paid products, from $19 to $49, plus the $79 complete operating kit. Each paid pack contains a genuine Excel workbook, individual editable CSV sheets and a multi-step manual. The products are not courses or guaranteed-income systems.',
  sections:[
   ['Choose a specific business problem','The Etsy and POD Pricing Decision Pack is designed for realistic contribution, marketplace fee assumptions, discounts and advertising limits. The Pinterest Content and Conversion System helps plan original Pin briefs, avoid misleading visuals, match destination promises and measure paid orders. The First Product Launch and Quality Assurance System helps document buyer evidence, sample quality, intellectual property rights and listing operations.'],
   ['Publishing and digital-product planning','The $19 KDP workbook covers print royalties, release checks and actual book costs. The $19 digital product planner covers buyer validation, price scenarios and measurable funnel performance. Both include sixteen worksheets, clean-input workbook and a PDF guide.'],
   ['Understand what the $79 kit adds','The complete operating kit has a broader twenty-four-sheet workbook covering research, pricing, operations, Pinterest and more. Buyers do not need to purchase individual packs to benefit from the free resources and should select the offer that most directly solves their problem.'],
   ['Secure payment and direct delivery','Payments are accepted only when the Stripe integration and server-side verification are configured. After a verified purchase the server releases the selected product files. A payment for one product does not grant access to another pack.'],
   ['Earnings and policy limits','All examples use illustrative values, not actual commercial results. Marketplace fees and local payment processing can differ by region. Verify current official policies, production quotes and taxes before relying on a calculation.']
  ],
  links:[['Free POD starters','/free-pod-resources'],['Pricing pack $29','/products/etsy-pod-pricing'],['Pinterest system $39','/products/pod-pinterest-system'],['Launch QA $49','/products/pod-launch-qa'],['KDP publishing planner $19','/products/kdp-publishing-planner'],['Digital product planner $19','/products/digital-product-launch-planner'],['Complete kit $79','/toolkit'],...commercialV2Products.map(p=>[p.name+' USD '+(p.priceCents/100).toFixed(2),'/products/'+p.slug])]
 },
 'products/etsy-pod-pricing':{
  heading:'Etsy and POD Pricing Decision Pack: editable contribution and fee models',
  intro:'A $29 one-time workbook for evaluating whether a print-on-demand product has positive contribution after production, seller-paid shipping, marketplace fees, transaction processing, advertising and return allowances. Fifteen worksheets, a connected dashboard, clean-input workbook and PDF operating guide are included.',
  sections:[
   ['Model real order contribution','Calculate a price using separate customer shipping, manufacturing, seller paid shipping, transaction fees, processing fees, listing fees, advertising and reserves. A positive contribution is not equivalent to net profit after overhead, taxes and time.'],
   ['Check the price under pressure','Compare discount scenarios, advertising acquisition budgets and different delivery regions. Record actual evidence from official Etsy policy and your own supplier quotes.'],
   ['Prioritize one product','Use the evidence scorecard to document buyer interest, differentiation, supplier confidence and artwork readiness. Do not mistake a hypothetical score for proven consumer demand.']
  ],
  links:[['All products','/products'],['Free profit calculator','/free-pod-resources'],['Complete $79 operating kit','/toolkit']]
 },
 'products/pod-pinterest-system':{
  heading:'POD Pinterest Content and Conversion System: creative planning and real results',
  intro:'A $39 one-time fifteen-sheet workbook and manual for sellers who need original content briefs, a thirty-day Pin schedule and attribution decisions. Includes twenty-four distinct buyer-intent concepts and a transparent performance-tracking model.',
  sections:[
   ['Plan Pins around a specific question','Create visuals that help a buyer understand materials, use, pricing, shipping or product quality. Use real photographs or clearly representative imagery. Never fabricate orders or endorsements.'],
   ['Match Pins with destination pages','Give each content idea a relevant destination and verify the landing page matches the claim, works on mobile and has a clear next step.'],
   ['Measure beyond impressions','Use the editable performance tracker for impressions, outbound clicks, orders, gross revenue and actual costs, including refund exposure. Small samples should not be presented as guaranteed performance.']
  ],
  links:[['Browse the catalog','/products'],['Free Pinterest mini-kit','/free-pod-resources'],['POD launch guide','/print-on-demand']]
 },
 'products/pod-launch-qa':{
  heading:'First Product POD Launch and Quality Assurance: thirty-five readiness checks',
  intro:'A $49 seller execution system with an sixteen-sheet workbook, sample quality scorecard, marketplace readiness checks, customer service scripts and a practical guide. It helps reduce avoidable mistakes, not guarantee orders.',
  sections:[
   ['Check buyer and supplier evidence','Define one buyer, verify relevant product listings, compare real manufacturing and shipping quotations and request test samples where practical. Record whether a provider can deliver each offered variation.'],
   ['Clear design rights and listing risks','Inspect artwork dimensions, licensing, trademarks, personalization inputs, product care instructions, mobile imagery and relevant marketplace production-partner declarations.'],
   ['Verify fulfillment and customer service','Review returns and damaged-item handling, order confirmation, shipment tracking and test order flow. Use thirty-five status- and owner-based quality checks before announcing a launch.'],
   ['Review the first thirty days','Record verified traffic, paid orders, refunds, variable costs and product contribution. Use the decision board to improve, pause or scale one product at a time.']
  ],
  links:[['All products','/products'],['Free launch mini-kit','/free-pod-resources'],['Complete $79 kit','/toolkit']]
 },
  '': {
    heading: 'Make better Etsy and print-on-demand decisions.',
    intro: 'Check product costs, suppliers, listings and traffic with free calculators, evidence-led guides and editable workbooks. Choose the next step that fits your store.',
    sections: [
      ['Keep more of each order','Use the free POD profit calculator to estimate contribution, then explore the $9.99 margin workbook or $29 pricing pack.'],
      ['Plan a profitable release','Use the free KDP royalty or digital product pricing calculators before investing in a launch. The $9.99 starter workbooks help document your decisions.'],
      ['Find what is stopping sales','Request a $99 focused review of one public Etsy listing or existing landing page, with three prioritized actions. Scope and timing are confirmed before payment.'],
      ['Start with the business problem','Choose a practical system for website leads, follow-up and appointment booking, or compare automation, ecommerce and email tools based on your workflow.'],
      ['Understand total monthly cost','Add subscription fees, necessary add-ons, setup, payment processing and any usage charges. Compare first-year cost and ongoing commitment before you subscribe.'],
      ['Compare strengths and limitations','Review what each option does well, where it adds complexity, and which feature limits matter for your team. Start from provider information and distinguish research from firsthand testing.'],
      ['Use the calculators and guides','Use the monthly stack calculator to model your software budget. Read decision guides for CRM, automation, lead capture, websites and ecommerce.'],
      ['Keep relevant creator tools available','Print-on-demand and ecommerce calculators remain available for business owners who need them.']
    ],
    links: [['Choose a free POD starter kit','/free-pod-resources'],['Calculate profit free','/pod-profit-calculator?rt=pod'],['KDP royalty calculator','/kdp-royalty-calculator?rt=creator'],['Digital product pricing calculator','/digital-product-pricing-calculator?rt=creator'],['Request a $99 focused audit','/services?service=focused-audit&rt=service#apply'],['Compare software','/compare'],['Calculate monthly costs','/stack-calculator'],['Browse buying guides','/decisions'],['Explore the tool directory','/tools'],['Find tools','/find-tools'],['Compare multiple products','/compare-tools'],['Business stacks','/stacks'],['Hostinger hosting guide','/hostinger'],['Printify guide','/printify'],['Shopify guide','/shopify'],['Leadpages guide','/leadpages'],['Read practical guides','/guides'],['POD profit calculator','/pod-profit-calculator'],['POD Margin Check Workbook · $9.99','/products/pod-margin-starter'],['Book Budget & Royalty Workbook · $9.99','/products/kdp-book-budget-starter'],['Digital Offer Validation Workbook · $9.99','/products/digital-offer-starter'],['Request a $99 focused audit','/services?service=focused-audit#apply']]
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
    heading: 'POD Launch and Profit Operating Kit: 32-sheet editable Excel system',
    intro: 'The $79 one-time toolkit combines pricing calculators, supplier evaluation, competitor research, listing preparation and a thirty-day operating schedule. It includes a 32-tab Excel workbook, practical guides, Pinterest drafts and evidence-first AI prompts. It is an operating resource, not a guaranteed income system.',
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
    heading: 'SEO, funnel and store setup services for POD and Etsy sellers',
    intro: 'Getting Etsy views or store visits without enough orders? Start with a $99 focused review of one existing listing or landing page. For a deeper review, the SEO & Funnel Audit starts at $750. If the bottleneck is implementation, review the landing page and store launch sprints.',
    sections: [
      ['Focused Store or Website Audit','Request a $99 written review of one public Etsy listing or existing landing page with three prioritized improvements. No login credentials are needed. Scope and timing are confirmed before payment; implementation and ranking guarantees are not included.'],
      ['SEO and Funnel Audit','The audit reviews search intent, technical discoverability, content architecture, offer messaging and conversion friction. It includes a practical review of commercial keyword opportunities and a prioritised action plan, starting from $750. Scope is confirmed after the application is reviewed.'],
      ['Choose the right service','Choose the audit when you need help finding the main discoverability or conversion bottleneck. Choose the Landing Page Conversion Sprint when the offer and goal are clear and a focused page needs implementation, starting from $1,500. Choose the Store Launch Sprint when storefront setup, product workflow and launch measurement are the main work, starting from $2,000. Confirmed scope may differ.'],
      ['Who is the audit for?','An audit is most useful when there are pages, listings or existing visitor signals to review. If the shop is not yet set up, the Store Launch Sprint may fit better. If you are unsure, describe what exists and what you want to improve in the fit-review form.'],
      ['Does the service guarantee rankings or sales?','No. Rankings, traffic and sales depend on competition, product-market fit, store execution, pricing, customer demand and other factors outside the service. It provides a review and prioritised next steps, not a promised business result.'],
      ['What should I include in the application?','Share the store or business name, an optional website, preferred service and budget range, timing, and the outcome you need. A link to the relevant Etsy shop, product listing or landing page helps explain the problem. Never include passwords or payment details.'],
      ['What happens after I apply?','The application is reviewed for fit before any call. Submitting the form is an enquiry, not a confirmed booking or an obligation to buy. If a service seems suitable, the scope and next step can be discussed before work is agreed.'],
      ['Try the self-service resources','Start with the free POD profit calculator to check contribution and break-even, or compare the $79 POD operating kit for editable planning and cost worksheets.']
    ],
    links: [['Request a $99 focused audit','/services?service=focused-audit&rt=service#apply'],['Request a project review','/services'],['Use the free POD profit calculator','/pod-profit-calculator'],['Compare the $79 POD operating kit','/toolkit'],['Compare free resources','/free-pod-resources']]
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
    const exampleTable=guide.exampleRows?.length>1?'<table><caption>Illustrative calculation — replace these assumptions with your own</caption><thead><tr>'+guide.exampleRows[0].map(cell=>'<th scope="col">'+escapeHtml(cell)+'</th>').join('')+'</tr></thead><tbody>'+guide.exampleRows.slice(1).map(row=>'<tr>'+row.map((cell,i)=>i===0?'<th scope="row">'+escapeHtml(cell)+'</th>':'<td>'+escapeHtml(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'';
    const checks=guide.checks.map(s=>'<li>'+escapeHtml(s)+'</li>').join('');
    const sources=guide.sources.map(([name,url])=>'<li><a href="'+escapeHtml(url)+'">'+escapeHtml(name)+'</a></li>').join('');
    const nextSteps = guide.resourceLinks?.length ? guide.resourceLinks.map(([label,url])=>'<a href="'+escapeHtml(url)+'">'+escapeHtml(label)+'</a>').join(' · ') : '<a href="/compare?pair='+escapeHtml(guide.pair)+'">Compare the alternatives</a> · <a href="/stack-calculator">Calculate cost</a>';
    const migrationComparison = guide.slug === 'agency-crm-migration-checklist'
      ? '<p><a href="/downloads/crm-migration-checklist.csv">Download the free CRM migration checklist (CSV)</a> · <a href="/compare?pair='+escapeHtml(guide.pair)+'">Compare CRM options before you migrate</a></p>'
      : '';
    return '<div data-static-page="true"><header><a href="/">Bennie Tay Resources</a> · <a href="/decisions">Buying guides</a> · <a href="/compare">Compare software</a></header><main><article><p class="eyebrow">'+escapeHtml(guide.category)+' · RESEARCH-LED</p><h1>'+escapeHtml(guide.title)+'</h1><p class="intro">'+escapeHtml(guide.lead)+'</p>'+migrationComparison+sections+exercise+exampleTable+'<h2>Before you act</h2><ul>'+checks+'</ul><h2>Primary references</h2><ul>'+sources+'</ul><p>Prices, features and eligibility may change. Research-led guidance; personal product testing is not claimed.</p><p>'+nextSteps+' · <a href="/affiliate-disclosure">Disclosure</a></p></article></main></div>';
  }
  if(page.path==='decisions'){
    const rows=buyingGuides.filter(g=>g.slug!=='kit-vs-beehiiv').map(g=>'<section><h2><a href="/decisions/'+escapeHtml(g.slug)+'">'+escapeHtml(g.title)+'</a></h2><p>'+escapeHtml(g.description)+'</p></section>').join('');
    return '<div data-static-page="true"><header><a href="/">Bennie Tay Resources</a> · <a href="/compare">Software comparisons</a></header><main><article><h1>Business software buying guides</h1><p class="intro">Practical guides to Etsy, print on demand, KDP, hosting and business software, with worked examples and primary sources.</p>'+rows+'</article></main></div>';
  }
  const market=marketplacePages().find(p=>p.path===page.path); if(market){const [kind,slug]=page.path.split('/'); const p=bySlug(slug);const cat=categories.find(c=>c.id===slug);const stack=stacks.find(s=>s.id===slug); const options=p?catalog.filter(x=>x.category===p.category&&x.slug!==p.slug):cat?catalog.filter(x=>x.category===cat.id):stack?stack.slugs.map(bySlug).filter(Boolean):catalog;const kit=p&&referralResources.find(k=>k.slug===p.slug);const kitMarkup=kit?'<h2>Free companion resources</h2><p>Available without purchase or referral.</p><p><a href="/downloads/'+escapeHtml(kit.id)+'.html">'+escapeHtml(kit.title)+'</a> · <a href="/downloads/'+escapeHtml(kit.slug)+'-implementation-workbook.xlsx">Excel workbook</a> · <a href="/downloads/'+escapeHtml(kit.id)+'.csv">Editable worksheet</a></p>':'';const content=p?'<h2>Who should consider it?</h2><p>'+escapeHtml(p.best)+'</p><h2>When to consider alternatives</h2><p>'+escapeHtml(p.avoid)+'</p><h2>What to verify before buying</h2><p>'+escapeHtml(p.checks)+'</p><p><a href="'+escapeHtml(p.pricing)+'">Official pricing</a> · <a href="/pricing/'+p.slug+'">Pricing checklist</a> · <a href="/alternatives/'+p.slug+'">Alternatives</a></p>':'';const links=(kind==='deals'?[]:options).map(x=>'<li><a href="/reviews/'+escapeHtml(x.slug)+'">'+escapeHtml(x.name)+'</a> — '+escapeHtml(x.summary)+'</li>').join('');return '<div data-static-page="true"><header><a href="/">Bennie Tay Resources</a> · <a href="/tools">Software directory</a> · <a href="/compare-tools">Compare</a></header><main><h1>'+escapeHtml(market.title)+'</h1><p class="intro">'+escapeHtml(market.description)+'</p>'+content+kitMarkup+(links?'<h2>Options to investigate</h2><ul>'+links+'</ul>':'<p>No verified offers are published in the static preview. Check current status after the page loads.</p>')+'<p><a href="/find-tools">Find tools</a> · <a href="/stacks">Build a stack</a> · <a href="/affiliate-disclosure">Disclosure</a></p><p class="disclaimer">Research-led guidance; product testing, current prices and commissions are not guaranteed.</p></main></div>';}
  const data=STATIC_PAGES[page.path] || {
    heading: page.title.split(' | ')[0], intro: page.description,
    sections: [['What to check before choosing a tool','Start with your business goal, the intended customer and the actual cost of operating this product or service. Compare pricing, limits, compliance obligations and support using current provider information.'],['Make an informed decision','Use the tutorial and alternatives to evaluate whether the platform solves a specific business problem. Profitability and performance depend on the merchant, product and traffic source.']],
    links: [['Free POD templates','/free-pod-resources'],['Practical guides','/guides'],['Tool comparisons','/tools']]
  };
  const sections=data.sections.map(([h,p])=>'<section><h2>'+escapeHtml(h)+'</h2><p>'+escapeHtml(p)+'</p></section>').join('');
  const links=data.links.map(([text,url])=>'<a href="'+escapeHtml(url)+'">'+escapeHtml(text)+'</a>').join(' ');
  const relevantKits=page.path===''?referralResources:referralResources.filter(k=>k.slug===page.path||page.path==='reviews/'+k.slug||page.path==='pricing/'+k.slug||page.path==='alternatives/'+k.slug||page.path==='compare'&&(k.slug==='highlevel'||k.slug==='systeme-io'));
  const kitLinks=relevantKits.length?'<section><h2>Free companion resources</h2><p>Available to everyone; no purchase or referral required.</p><ul>'+relevantKits.map(k=>'<li><a href="/downloads/'+escapeHtml(k.id)+'.html">'+escapeHtml(k.title)+'</a> · <a href="/downloads/'+escapeHtml(k.slug)+'-implementation-workbook.xlsx">Excel workbook</a> · <a href="/downloads/'+escapeHtml(k.id)+'.csv">Editable worksheet</a></li>').join('')+'</ul></section>':'';
  const launchLinks=page.path===''?'<section><h2>Choose your business launch path</h2><ul>'+businessLaunchKits.map(k=>'<li><a href="'+escapeHtml(launchKitPath(k.slug))+'">'+escapeHtml(k.title)+'</a></li>').join('')+'</ul><a href="/launch-kits">All free launch kits</a></section>':'';
  const editorialHero={"print-on-demand":"pod-pillar","print-on-demand/printify-review":"printify-review","print-on-demand/printify-tutorial":"printify-tutorial","print-on-demand/etsy-printify":"etsy-printify","print-on-demand/canva-to-printify":"canva-to-printify","print-on-demand/best-products":"best-products","ecommerce/etsy-pricing-strategy":"etsy-pricing","creator-tools/best-design-tools-pod":"creator-tools","website-tools/essential-stack":"website-stack"}[page.path];
  const picture=page.path===''?'<img src="/images/editorial/field-guide-hero.jpg" alt="Business owner comparing software costs and tools" width="760" height="460">':editorialHero?'<img src="/images/editorial/'+editorialHero+'-v2.svg" alt="Independent editorial illustration: '+escapeHtml(page.title)+'" width="1200" height="630">':'';
  return '<div data-static-page="true"><header><a href="/">Bennie Tay Resources</a> · <a href="/compare">Compare software</a> · <a href="/stack-calculator">Cost calculator</a> · <a href="/tools">Tool directory</a></header><main><article><p class="eyebrow">BUSINESS SOFTWARE DECISION GUIDES</p><h1>'+escapeHtml(data.heading)+'</h1><p class="intro">'+escapeHtml(data.intro)+'</p>' +picture+sections+launchLinks+kitLinks+'<h2>Choose your next step</h2><p class="links">'+links+'</p><p class="disclaimer">Some linked programs have affiliate relationships. Educational material cannot guarantee earnings or sales. Check current provider terms and use actual supplier costs.</p></article></main></div>';
}
const staticStyle='<style>[data-static-page]{font:16px/1.7 Geist,Inter,system-ui,sans-serif;color:#141821;background:#f8f8f5;min-height:100vh}[data-static-page] header{padding:20px max(20px,calc((100vw - 920px)/2));background:#fff;border-bottom:1px solid #dfe2ea}[data-static-page] a{color:#1741ed}[data-static-page] main{max-width:920px;margin:auto;padding:40px 22px}[data-static-page] h1{font-size:clamp(32px,5vw,52px);line-height:1.15;margin:12px 0 20px}[data-static-page] h2{font-size:24px;line-height:1.3;margin:30px 0 10px}[data-static-page] img{max-width:100%;height:auto;border-radius:15px;margin:20px 0}[data-static-page] .eyebrow{font-size:12px;font-weight:800;letter-spacing:.14em;color:#1741ed}[data-static-page] .intro{font-size:20px}[data-static-page] .links{display:flex;gap:12px;flex-wrap:wrap}[data-static-page] .links a{background:#e9edff;border-radius:8px;padding:9px 13px;font-weight:700}[data-static-page] .disclaimer{margin-top:30px;border-top:1px solid #dfe2ea;padding-top:18px;font-size:13px;color:#526071}</style>';

// Route-level modulepreload: request only the destination's lazy code and
// static dependencies alongside the entry module, rather than after parsing it.
const releaseGraph=JSON.parse(fs.readFileSync(path.join(distDir,'.vite','release-graph.json'),'utf8'));
const chunkMap=new Map(releaseGraph.map(c=>[c.file,c]));
const marketRoutes=new Set(marketplacePages().map(p=>p.path));
const routeModule=(p)=>{
 if(!p)return null;
 if(marketRoutes.has(p))return 'MarketplaceView';
 if(p==='launch-kits'||p.startsWith('launch-kits/'))return 'BusinessLaunchView';
 if(p==='decisions'||p.startsWith('decisions/'))return 'BuyingGuidesView';
 if(p==='products'||p.startsWith('products/'))return 'DigitalProductsView';
 if(['compare','business-software','stack-calculator'].includes(p))return 'DecisionHubView';
 if(['tools','programs','software'].includes(p))return 'ToolsDirectoryView';
 if(['guides','ecommerce','creator-tools','website-tools'].includes(p))return 'CategoryView';
 if(p.startsWith('case-studies/'))return 'CaseStudyView';
 if(p.includes('/'))return 'ArticleView';
 const exact={'resource-centre':'ResourceWorkbenchView','hostinger':'HostingerView','services':'ServicesView','calculators':'CommercialCalculatorsView','pod-profit-calculator':'PODProfitCalculatorView','toolkit':'ToolkitView','free-pod-resources':'FreePODKitsView','print-on-demand':'PrintOnDemandHubView','about':'AboutView','contact':'ContactView','affiliate-disclosure':'AffiliateDisclosureView','sitemap':'SitemapView','privacy':'PrivacyPolicyView','terms':'TermsOfServiceView','cookie-policy':'CookiePolicyView'};
 if(exact[p])return exact[p];
 if(p.endsWith('-calculator'))return 'CommercialCalculatorsView';
 return 'ProgramLandingPageView';
};
function routePreloads(html,p){
 const name=routeModule(p);if(!name)return html;
 const root=releaseGraph.find(c=>c.modules.includes('src/views/'+name+'.tsx'));if(!root)return html;
 const seen=new Set();
 function visit(file){if(seen.has(file))return;seen.add(file);for(const dep of chunkMap.get(file)?.imports||[])visit(dep);}
 visit(root.file);
 const tags=[...seen].filter(file=>!html.includes('href="/'+file+'"')).map(file=>'<link rel="modulepreload" crossorigin href="/'+escapeHtml(file)+'">').join('');
 return html.replace('</head>',tags+'</head>');
}

function injectMetadata(template, page) {
  let html = template;

  // Replace Title
  html = html.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(page.title)}</title>`);

  // Replace Meta Description
  if (html.includes('<meta name="description"')) {
    html = html.replace(/<meta name="description" content=".*?"/i, `<meta name="description" content="${escapeHtml(page.description)}"`);
  } else {
    html = html.replace('</head>', `  <meta name="description" content="${escapeHtml(page.description)}">\n</head>`);
  }

  // Replace Canonical Link
  if (html.includes('<link rel="canonical"')) {
    html = html.replace(/<link rel="canonical" href=".*?"/i, `<link rel="canonical" href="${escapeHtml(page.canonical)}"`);
  } else {
    html = html.replace('</head>', `  <link rel="canonical" href="${escapeHtml(page.canonical)}">\n</head>`);
  }

  // Replace Open Graph Tags
  const ogTags = [
    `<meta property="og:title" content="${escapeHtml(page.title)}">`,
    `<meta property="og:description" content="${escapeHtml(page.description)}">`,
    `<meta property="og:url" content="${escapeHtml(page.canonical)}">`,
    `<meta property="og:image" content="${escapeHtml(page.ogImage)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Bennie Tay Resources">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escapeHtml(page.title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(page.description)}">`,
    `<meta name="twitter:image" content="${escapeHtml(page.ogImage)}">`
  ].join('\n  ');

  // Clean old og tags
  html = html.replace(/<meta property="og:[^>]+>/g, '');
  html = html.replace(/<meta name="twitter:[^>]+>/g, '');

  html = html.replace('</head>', `  ${ogTags}\n</head>`);

  const canonicalUrl = page.canonical;
  const schema = {
    '@context': 'https://schema.org',
    '@type': marketplacePages().some(p=>p.path===page.path) ? 'WebPage' : page.path.includes('/') ? 'Article' : 'WebPage',
    name: page.title,
    description: page.description,
    url: canonicalUrl,
    isPartOf: { '@type': 'WebSite', name: 'Bennie Tay Resources', url: 'https://resources.bennietay.com/' },
    author: { '@type': 'Person', name: 'Bennie Tay', url: 'https://resources.bennietay.com/about' }
  };
  html = html.replace('</head>', `  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>\n</head>`);

  if (page.noindex) {
    html = html.replace('</head>', '  <meta name="robots" content="noindex,nofollow">\n</head>');
  }

  // Initial semantic HTML is visible before React JavaScript loads.
  html = html.replace('<div id="root"></div>', '<div id="root">' + renderStaticLanding(page) + '</div>');
  html = html.replace('</head>', staticStyle + '</head>');

  return routePreloads(html,page.path);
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

const home = { path:'', title:'POD & Etsy Guides, Tools and Workbooks | Bennie Tay Resources', description:'Free POD profit calculators, Etsy pricing and listing guides, supplier comparisons and practical workbooks from $9.99.', ogImage:'https://resources.bennietay.com/og-image.png', canonical:'https://resources.bennietay.com/' };
fs.writeFileSync(indexHtmlPath, injectMetadata(baseHtml, home), 'utf8');
console.log('Pre-rendered semantic homepage HTML.');
console.log(`Successfully generated ${generatedCount} prerendered route HTML files with custom SEO & OG metadata.`);
