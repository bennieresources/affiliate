import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

interface LocalDataSchema {
  settings: Record<string, any>;
  tools: Record<string, any>;
  guides: any[];
  leadMagnets: any[];
  sequences: any[];
  leads: Record<string, any>;
  contacts: any[];
  commissions: Record<string, any>;
  clicks: Record<string, any>;
  pageviews: any[];
  suppressions: Record<string, any>;
  decisionSnapshots: any[];
  experiments: any[];
  serviceApplications: any[];
  contentQueue: any[];
}

const DEFAULT_SERVICE_OFFERS = [
  { id: 'ecommerce-setup', name: 'Store Launch Sprint', price: 'From $2,000', description: 'A fixed-scope launch for creators and small brands that need a clean storefront, product workflow, and conversion-ready foundation.', includes: ['Responsive storefront setup', 'Print-on-demand or product workflow', 'Analytics and launch checklist'], tone: 'indigo', icon: 'store', active: true, sortOrder: 1 },
  { id: 'landing-pages', name: 'Landing Page Conversion Sprint', price: 'From $1,500', description: 'A focused page and offer system for turning existing traffic into subscribers, qualified enquiries, or partner-tool conversions.', includes: ['Offer and page structure', 'Mobile-first implementation', 'CTA and tracking review'], tone: 'violet', icon: 'sparkles', active: true, sortOrder: 2 },
  { id: 'seo-audit', name: 'SEO & Funnel Audit', price: 'From $750', description: 'A practical review of search intent, content architecture, conversion leaks, and the next 30 days of highest-leverage fixes.', includes: ['Technical and content audit', 'Commercial keyword opportunities', 'Prioritised action plan'], tone: 'emerald', icon: 'search', active: true, sortOrder: 3 }
];

const DATA_FILE_PATH = path.join(process.cwd(), '.server_data_store.json');

const DEFAULT_LEAD_MAGNETS = [
  {
    id: 'pod-launch-checklist',
    title: 'Print on Demand Launch Checklist (2026 Edition)',
    tagline: '10-step zero-to-first-sale blueprint for Etsy & Shopify POD stores',
    description: 'Avoid supplier delays and low-margin traps. Itemized supplier vetting questions, sizing charts, mockup standards, and pricing formulas.',
    badge: 'FREE PDF',
    format: 'Printable Web Guide',
    pages: 14,
    features: ['Provider vetting checklist', 'Etsy SEO tag formula', 'Sample order quality scorecard', 'Margin calculation worksheet'],
    isPrimary: true,
    downloadUrl: '/downloads/pod-launch-checklist.pdf',
    associatedAffiliateProgram: 'printify',
    sequenceId: 'pod-nurture',
    status: 'active'
  },
  {
    id: 'ecommerce-margin-calculator',
    title: 'Ecommerce Net Profit & Fee Calculator',
    tagline: 'Interactive spreadsheet & formula breakdown for Shopify and Etsy',
    description: 'Calculate real take-home profit after accounting for transaction fees, payment processing, shipping, ad spend, and supplier costs.',
    badge: 'INTERACTIVE SPREADSHEET',
    format: 'Google Sheets / Excel',
    pages: 6,
    features: ['Multi-tier fee breakdowns', 'Shopify Starter vs Basic vs Advanced comparison', 'Break-even ROAS calculator', 'Cash flow projection tab'],
    isPrimary: false,
    downloadUrl: '/downloads/ecommerce-margin-calculator.pdf',
    associatedAffiliateProgram: 'shopify',
    sequenceId: 'shopify-nurture',
    status: 'active'
  },
  {
    id: 'affiliate-conversion-toolkit',
    title: 'Affiliate Conversion Rate Optimization Blueprint',
    tagline: 'Five wireframes and copy templates for planning landing pages',
    description: 'Above-the-fold layout frameworks, affiliate disclosure placement examples, and contextual comparison matrices.',
    badge: 'TOOLKIT',
    format: 'PDF & Swipe File',
    pages: 18,
    features: ['High-converting wireframes', 'Compliant disclosure swipe file', 'Review article outline template', 'Bonus CTA button styles'],
    isPrimary: false,
    downloadUrl: '/downloads/affiliate-conversion-toolkit.pdf',
    associatedAffiliateProgram: 'leadpages',
    sequenceId: 'leadpages-nurture',
    status: 'active'
  },
  {
    id: 'website-stack-blueprint',
    title: 'Website Stack & Domain Launch Blueprint',
    tagline: 'A practical domain, hosting, analytics, security, and launch checklist',
    description: 'Choose a maintainable website stack, avoid hidden renewal costs, and launch with tracking, backups, email, and security configured correctly.',
    badge: 'FREE BLUEPRINT',
    format: 'PDF Guide',
    pages: 12,
    features: ['Domain and hosting scorecard', 'DNS and email checklist', 'Analytics launch checklist', 'Renewal-cost planner'],
    isPrimary: false,
    downloadUrl: '/downloads/website-stack-blueprint.html',
    associatedAffiliateProgram: 'bluehost',
    sequenceId: 'website-nurture',
    status: 'active'
  }
];

const DEFAULT_SEQUENCES = [
  {
    id: 'pod-nurture',
    name: 'Print on Demand Welcome & Conversion Sequence',
    associatedAffiliateProgram: 'printify',
    isActive: true,
    steps: [
      {
        delayDays: 0,
        stepType: 'lead_magnet_delivery',
        subject: 'Here is your POD Launch Checklist (Step 1 of 5)',
        emailContent: `<p>Hi {{name}},</p><p>Thank you for requesting the <strong>POD Launch Checklist</strong>. You can download your asset immediately below:</p><p style="margin: 24px 0;"><a href="{{download_url}}" style="display:inline-block;padding:12px 24px;background-color:#4f46e5;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:700;">Download Launch Checklist (PDF)</a></p><p>Over the next few days, I will walk you through the exact provider testing framework we use to choose between Printify print providers and protect product quality.</p><p>Talk soon,<br>Bennie Tay</p>`,
        ctaLabel: 'Download Asset',
        affiliateProgram: 'printify'
      },
      {
        delayDays: 1,
        stepType: 'education',
        subject: 'How to pick the top 5% print providers on Printify',
        emailContent: `<p>Hi {{name}},</p><p>When launching a print-on-demand store, your product quality is only as reliable as the print provider handling fulfillment.</p><p>In Printify's catalog, multiple print providers compete on price, location, and speed. Here is our 3-point filter:</p><ul><li><strong>Rating > 9.2:</strong> Never route orders to providers under a 9.0 rating.</li><li><strong>Production speed < 2.5 business days:</strong> Essential for customer satisfaction.</li><li><strong>Dual US/EU facilities:</strong> Cuts shipping times and customs fees.</li></ul><p>We put together a detailed walkthrough on setting up your provider routing table:</p><p style="margin: 24px 0;"><a href="{{affiliate_url}}" style="display:inline-block;padding:12px 24px;background-color:#4f46e5;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:700;">Explore Printify Provider Catalog & Free Account</a></p><p>Best regards,<br>Bennie Tay</p>`,
        ctaLabel: 'Explore Printify Providers',
        affiliateProgram: 'printify'
      },
      {
        delayDays: 3,
        stepType: 'comparison',
        subject: 'Printify vs Printful: Which one has better profit margins?',
        emailContent: `<p>Hi {{name}},</p><p>One of the most common questions from new sellers is: <em>"Should I use Printify or Printful?"</em></p><p>There is no universal winner. Compare the exact product, provider, destination, shipping, sample quality, support, and current pricing for the item you plan to sell.</p><ul><li><strong>Printify:</strong> A marketplace model with multiple providers and product options to compare.</li><li><strong>Printful:</strong> A fulfilment option with its own product catalogue, pricing, and branding features.</li></ul><p>Use the current provider information and your own margin calculation before deciding.</p><p style="margin: 24px 0;"><a href="{{affiliate_url}}" style="display:inline-block;padding:12px 24px;background-color:#4f46e5;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:700;">Compare Printify for Your Workflow</a></p><p>Cheers,<br>Bennie Tay</p>`,
        ctaLabel: 'Start Free on Printify',
        affiliateProgram: 'printify'
      },
      {
        delayDays: 5,
        stepType: 'offer',
        subject: 'Ready to launch your POD store? (Step-by-step setup)',
        emailContent: `<p>Hi {{name}},</p><p>By now, you have the checklist and know how to filter providers. The next step is publishing your first 5 core listings.</p><p>Connect Printify directly to Etsy or Shopify in under 3 minutes with zero upfront inventory costs:</p><p style="margin: 24px 0;"><a href="{{affiliate_url}}" style="display:inline-block;padding:12px 24px;background-color:#10b981;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:700;">Claim Free Printify Account & Publish Products</a></p><p>If you have any questions along the way, simply reply to this email.</p><p>Bennie Tay</p>`,
        ctaLabel: 'Launch on Printify',
        affiliateProgram: 'printify'
      },
      {
        delayDays: 8,
        stepType: 'service_offer',
        subject: 'Want your first five products and storefront launched for you?',
        emailContent: `<p>Hi {{name}},</p><p>If supplier setup, product workflow, and storefront details are slowing you down, the Store Launch Sprint turns the plan into a working launch foundation.</p><p><a href="/services?service=ecommerce-setup">Apply for the Store Launch Sprint</a></p><p>Bennie Tay</p>`,
        ctaLabel: 'Apply for the sprint'
      },
      {
        delayDays: 12,
        stepType: 'education',
        subject: 'Your next POD milestone: validate before you scale',
        emailContent: `<p>Hi {{name}},</p><p>Before adding more products, validate one niche, five listings, sample quality, and contribution margin. Scale only after those numbers hold.</p><p><a href="{{affiliate_url}}">Review your Printify workflow</a></p><p>Bennie Tay</p>`,
        ctaLabel: 'Review the workflow',
        affiliateProgram: 'printify'
      }
    ]
  },
  {
    id: 'shopify-nurture',
    name: 'Shopify Storefront Strategy & Fee Sequence',
    associatedAffiliateProgram: 'shopify',
    isActive: true,
    steps: [
      {
        delayDays: 0,
        stepType: 'lead_magnet_delivery',
        subject: 'Your Ecommerce Margin & Fee Calculator is ready',
        emailContent: `<p>Hi {{name}},</p><p>Here is your copy of the <strong>Ecommerce Net Profit & Fee Calculator</strong>:</p><p style="margin: 24px 0;"><a href="{{download_url}}" style="display:inline-block;padding:12px 24px;background-color:#4f46e5;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:700;">Open Margin Calculator</a></p><p>Use this tool before setting your retail prices so you don't get surprised by platform transaction percentages.</p><p>Bennie Tay</p>`,
        ctaLabel: 'Open Calculator',
        affiliateProgram: 'shopify'
      },
      {
        delayDays: 2,
        stepType: 'education',
        subject: 'Why Shopify Starter ($5) vs Basic ($39) matters for margin',
        emailContent: `<p>Hi {{name}},</p><p>When launching a standalone brand, choosing the right Shopify tier can save hundreds in monthly fees:</p><ul><li><strong>Shopify Starter:</strong> Best for selling via social links and landing pages (5% transaction fee).</li><li><strong>Shopify Basic:</strong> Full online store builder, custom domain, and 2.9% + 30¢ processing.</li></ul><p>You can currently test Shopify with full features on their promotional trial:</p><p style="margin: 24px 0;"><a href="{{affiliate_url}}" style="display:inline-block;padding:12px 24px;background-color:#4f46e5;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:700;">Start Shopify $1/mo Promotional Trial</a></p><p>Warmly,<br>Bennie Tay</p>`,
        ctaLabel: 'Try Shopify Trial',
        affiliateProgram: 'shopify'
      },
      {
        delayDays: 4,
        stepType: 'offer',
        subject: 'The 3 high-converting apps we install on every Shopify store',
        emailContent: `<p>Hi {{name}},</p><p>To turn store visitors into paying buyers, keep your app stack lean and fast. Here are the 3 essentials:</p><ol><li>Direct POD Integration (Printify / Printful)</li><li>Speed-optimized Review App (Loox or Judge.me)</li><li>Abandoned Checkout Recovery Email Flow</li></ol><p>Ready to set up your store?</p><p style="margin: 24px 0;"><a href="{{affiliate_url}}" style="display:inline-block;padding:12px 24px;background-color:#10b981;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:700;">Build Your Shopify Store Now</a></p><p>Bennie Tay</p>`,
        ctaLabel: 'Get Started with Shopify',
        affiliateProgram: 'shopify'
      },
      {
        delayDays: 8,
        stepType: 'service_offer',
        subject: 'Need your storefront and tracking implemented?',
        emailContent: `<p>Hi {{name}},</p><p>The Store Launch Sprint is for founders who want the storefront, product workflow, measurement, and launch checklist implemented as one fixed scope.</p><p><a href="/services?service=ecommerce-setup">Apply for a Store Launch Sprint</a></p><p>Bennie Tay</p>`,
        ctaLabel: 'Apply for the sprint'
      },
      {
        delayDays: 12,
        stepType: 'education',
        subject: 'The store metric to review before buying more traffic',
        emailContent: `<p>Hi {{name}},</p><p>Review contribution margin after fees, shipping, discounts, and expected refunds. Revenue growth without this number can make cash flow worse.</p><p><a href="{{affiliate_url}}">Review the Shopify setup</a></p><p>Bennie Tay</p>`,
        ctaLabel: 'Review Shopify',
        affiliateProgram: 'shopify'
      }
    ]
  },
  {
    id: 'leadpages-nurture',
    name: 'Affiliate Conversion Rate & Landing Sequence',
    associatedAffiliateProgram: 'leadpages',
    isActive: true,
    steps: [
      {
        delayDays: 0,
        stepType: 'lead_magnet_delivery',
        subject: 'Your Affiliate Conversion Blueprint is here',
        emailContent: `<p>Hi {{name}},</p><p>Here is your copy of the <strong>Affiliate Conversion Rate Optimization Blueprint</strong>:</p><p style="margin: 24px 0;"><a href="{{download_url}}" style="display:inline-block;padding:12px 24px;background-color:#4f46e5;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:700;">Download Blueprint (PDF)</a></p><p>Check Section 2 for an above-the-fold wireframe you can adapt to your offer.</p><p>Bennie Tay</p>`,
        ctaLabel: 'Download Blueprint',
        affiliateProgram: 'leadpages'
      },
      {
        delayDays: 2,
        stepType: 'education',
        subject: 'Five Above-the-Fold Elements to Consider',
        emailContent: `<p>Hi {{name}},</p><p>Visitors should be able to understand what a landing page offers and what happens after they submit the form.</p><p>Elements to consider include:</p><ul><li>A clear, outcome-oriented H1 headline</li><li>Three concise benefit points</li><li>A relevant product or service visual</li><li>An email capture form with only necessary fields</li><li>A clear privacy statement</li></ul><p>Leadpages is one option for publishing landing pages. Compare its current features and pricing with your needs:</p><p style="margin: 24px 0;"><a href="{{affiliate_url}}" style="display:inline-block;padding:12px 24px;background-color:#4f46e5;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:700;">View Leadpages Offer</a></p><p>Bennie Tay</p>`,
        ctaLabel: 'Try Leadpages Free',
        affiliateProgram: 'leadpages'
      },
      {
        delayDays: 6,
        stepType: 'case_study',
        subject: 'The conversion leak most landing pages miss',
        emailContent: `<p>Hi {{name}},</p><p>A page can look polished and still lose buyers when its promise, proof, and next step do not match. Audit those three elements before adding more traffic.</p><p>If you want the page rebuilt and tracked for you, see the fixed-scope Landing Page Conversion Sprint.</p><p><a href="/services?service=landing-pages">Review the conversion sprint</a></p><p>Bennie Tay</p>`,
        ctaLabel: 'Review the sprint'
      },
      {
        delayDays: 12,
        stepType: 'service_offer',
        subject: 'Want a focused conversion plan for your offer?',
        emailContent: `<p>Hi {{name}},</p><p>If traffic is arriving but leads or sales are inconsistent, I can map the highest-leverage fixes and implement the page in a fixed-scope sprint.</p><p><a href="/services?service=landing-pages">Apply for a Landing Page Conversion Sprint</a></p><p>Bennie Tay</p>`,
        ctaLabel: 'Apply for a sprint'
      }
    ]
  },
  {
    id: 'website-nurture',
    name: 'Website Infrastructure & Launch Sequence',
    associatedAffiliateProgram: 'bluehost',
    isActive: true,
    steps: [
      { delayDays: 0, stepType: 'lead_magnet_delivery', subject: 'Your Website Stack Blueprint is ready', emailContent: `<p>Hi {{name}},</p><p>Your printable website launch blueprint is ready:</p><p><a href="{{download_url}}">Open the blueprint</a></p><p>Use it to compare total renewal cost, email, backups, analytics, and security—not just the introductory hosting price.</p><p>Bennie Tay</p>`, ctaLabel: 'Open blueprint', affiliateProgram: 'bluehost' },
      { delayDays: 3, stepType: 'education', subject: 'Domain, hosting and email: the clean setup order', emailContent: `<p>Hi {{name}},</p><p>Register the domain, choose hosting for the actual workload, configure DNS, then authenticate business email before launch. This prevents most migration and deliverability problems.</p><p><a href="{{affiliate_url}}">Compare the recommended website stack</a></p><p>Bennie Tay</p>`, ctaLabel: 'Compare the stack', affiliateProgram: 'bluehost' },
      { delayDays: 7, stepType: 'education', subject: 'The five checks to run before publishing', emailContent: `<p>Hi {{name}},</p><p>Before launch, verify mobile speed, analytics events, forms, backups, and search indexing. One missed check can make a good site impossible to measure.</p><p><a href="/services?service=seo-audit">See the SEO & Funnel Audit</a></p><p>Bennie Tay</p>`, ctaLabel: 'Review the audit' },
      { delayDays: 12, stepType: 'service_offer', subject: 'Need the website implemented for you?', emailContent: `<p>Hi {{name}},</p><p>If you want the stack, tracking, and conversion foundation implemented without weeks of setup, apply for a fixed-scope sprint.</p><p><a href="/services?service=ecommerce-setup">Apply for a Store Launch Sprint</a></p><p>Bennie Tay</p>`, ctaLabel: 'Apply for a sprint' }
    ]
  },
  {
    id: 'launch-week-nurture',
    name: '7-Day First-Sale Launch Sprint',
    associatedAffiliateProgram: 'printify',
    isActive: true,
    steps: [
      { delayDays: 0, stepType: 'lead_magnet_delivery', subject: 'Your launch worksheet is ready', emailContent: `<p>Hi {{name}},</p><p>Your launch worksheet is ready. Use it to choose one product, one audience, and one measurable next action.</p><p><a href="{{download_url}}">Open your free worksheet</a></p><p>This seven-day sprint is designed to help you validate the workflow before buying more software. Some links in these emails are affiliate links; I may earn a commission if you purchase through them.</p><p>Bennie Tay</p>`, ctaLabel: 'Open the worksheet', affiliateProgram: 'printify' },
      { delayDays: 1, stepType: 'research', subject: 'Day 1: Validate demand before designing', emailContent: `<p>Start with demand, not a blank canvas. Use EverBee to compare product interest, competition, and listing patterns, then write down one customer problem you can serve.</p><p><a href="{{affiliate_url}}">Review EverBee</a></p>`, ctaLabel: 'Research with EverBee', affiliateProgram: 'everbee' },
      { delayDays: 2, stepType: 'research', subject: 'Day 2: Turn demand into searchable language', emailContent: `<p>Use eRank to shortlist buyer language for your title, tags, and listing copy. Choose a small keyword set you can use consistently rather than stuffing every phrase into one listing.</p><p><a href="{{affiliate_url}}">Review eRank</a></p>`, ctaLabel: 'Review keywords with eRank', affiliateProgram: 'erank' },
      { delayDays: 3, stepType: 'offer', subject: 'Day 3: Create one product with a margin floor', emailContent: `<p>Now create one product and calculate its contribution margin after fulfilment, shipping, platform fees, and a realistic refund allowance. Printify is a practical place to compare provider options without buying inventory upfront.</p><p><a href="{{affiliate_url}}">Explore Printify</a></p>`, ctaLabel: 'Explore Printify', affiliateProgram: 'printify' },
      { delayDays: 4, stepType: 'comparison', subject: 'Day 4: Compare fulfilment before you publish', emailContent: `<p>Order samples or compare product specifications before publishing. Printful is another fulfilment route to evaluate when branding, embroidery, or in-house consistency matters more than the lowest base cost.</p><p><a href="{{affiliate_url}}">Review Printful</a></p>`, ctaLabel: 'Review Printful', affiliateProgram: 'printful' },
      { delayDays: 5, stepType: 'offer', subject: 'Day 5: Publish where your buyers can act', emailContent: `<p>Choose your selling surface. Use a marketplace workflow when you need discovery, or Shopify when you are ready to own the storefront and customer relationship. Keep the first launch narrow enough to measure.</p><p><a href="{{affiliate_url}}">Explore Shopify</a></p>`, ctaLabel: 'Explore Shopify', affiliateProgram: 'shopify' },
      { delayDays: 6, stepType: 'education', subject: 'Day 6: Capture interest instead of losing visitors', emailContent: `<p>Give visitors one useful reason to subscribe: a checklist, calculator, or scorecard. Leadpages can help you publish a focused opt-in page so your early traffic becomes an audience you can follow up with.</p><p><a href="{{affiliate_url}}">Review Leadpages</a></p>`, ctaLabel: 'Review Leadpages', affiliateProgram: 'leadpages' },
      { delayDays: 7, stepType: 'education', subject: 'Day 7: Make the site measurable and maintainable', emailContent: `<p>Finish the week by checking your domain, hosting, forms, analytics, mobile layout, and redirect tracking. Hostinger and Bluehost are two infrastructure options to compare; choose the one that fits your actual workload and renewal budget.</p><p><a href="{{affiliate_url}}">Review Hostinger</a></p> <p><a href="/go/bluehost?pos=email_day_7&campaign=seven-day-launch">Compare Bluehost</a></p>`, ctaLabel: 'Review the hosting options', affiliateProgram: 'hostinger' }
    ]
  }
];


// Fetch legacy timestamp-only records alongside modern server-created entries.
// Firestore orderBy excludes documents without the indexed field.
export async function fetchRecentCommissionSnapshot(db: any, maxDocs: number) {
  const queries = await Promise.allSettled([
    db.collection('commissions').orderBy('createdAt', 'desc').limit(maxDocs).get(),
    db.collection('commissions').orderBy('timestamp', 'desc').limit(maxDocs).get(),
  ]);
  const docs = new Map<string, any>();
  let successes = 0;
  for (const query of queries) {
    if (query.status !== 'fulfilled') continue;
    successes++;
    for (const doc of query.value.docs) docs.set(String(doc.id), doc);
  }
  if (!successes) throw new Error('Unable to retrieve commission records from Firestore.');
  const getTime = (doc: any) => {
    const row = doc.data();
    const raw = row?.createdAt || row?.timestamp || row?.updatedAt || row?.date;
    const date = typeof raw?.toDate === 'function' ? raw.toDate() : new Date(raw || 0);
    return Number.isNaN(date.getTime()) ? 0 : date.getTime();
  };
  // Different legacy document prefixes may represent the same merchant transaction.
  // Prefer signed network evidence over owner-reviewed reports, then newer records.
  const rank = (doc:any) => {
    const row=doc.data() || {};
    if(row.source==='network_webhook' && row.verificationStatus==='merchant_confirmed')return 3;
    if(row.source==='merchant_report_csv' && row.verificationStatus==='merchant_verified')return 2;
    return 1;
  };
  const unique=new Map<string,any>();
  for(const doc of [...docs.values()].sort((a,b)=>rank(b)-rank(a)||getTime(b)-getTime(a))){
    const row=doc.data()||{};
    const transactionId=String(row.transactionId||'').trim();
    const dedupeKey=transactionId?String(row.network||'unknown').toLowerCase()+'|'+transactionId:'doc|'+doc.id;
    if(!unique.has(dedupeKey))unique.set(dedupeKey,doc);
  }
  const selected=[...unique.values()].sort((a,b)=>getTime(b)-getTime(a)).slice(0,maxDocs);
  return {
    docs: selected,
    capped: queries.some(q=>q.status==='rejected'||q.value.docs.length>=maxDocs)||unique.size>maxDocs,
    forEach: (cb: (doc: any) => void) => selected.forEach(cb),
  };
}

class ServerDataStore {
  private data: LocalDataSchema = {
    settings: {
      siteName: 'Bennie Tay Resources',
      siteUrl: 'https://resources.bennietay.com',
      publicUrl: 'https://resources.bennietay.com',
      siteDescription: 'The practical eight-tool launch stack for researching demand, creating products, capturing leads, launching a store, and publishing an online business.',
      authorName: 'Bennie Tay',
      authorRole: 'Digital Builder & Ecommerce Experimenter',
      ga4MeasurementId: '',
      pinterestTagId: '',
      googleSearchConsoleCode: '',
      affiliateDisclosureText: 'Some links on this website may be affiliate links...',
      showStickyDisclosure: true,
      serviceCtaUrl: 'https://bennietay.com',
      serviceBookingUrl: '',
      leadCaptureUrl: '',
      monthlyRevenueTarget: 10000,
      monthlyLeadTarget: 500,
      monthlyAffiliateClickTarget: 300,
      primaryAudience: 'Creators and small businesses building online revenue',
      serviceOffers: DEFAULT_SERVICE_OFFERS,
      targetGeoRegion: 'Global',
      localBusinessSchema: false,
      smtpHost: 'smtp.hostinger.com',
      smtpPort: 465,
      smtpSecure: true,
      smtpUser: 'support@bennietay.com',
      smtpFrom: 'Bennie Tay <support@bennietay.com>',
      emailFromName: 'Bennie Tay',
      adminNotifyEmail: 'bennietayhanhau@gmail.com'
      ,weeklyNewsletterEnabled: true
      ,operatorDigestEnabled: true
    },
    tools: {},
    guides: [],
    leadMagnets: [...DEFAULT_LEAD_MAGNETS],
    sequences: [...DEFAULT_SEQUENCES],
    leads: {},
    contacts: [],
    commissions: {},
    clicks: {},
    pageviews: [],
    suppressions: {},
    decisionSnapshots: [],
    experiments: []
    ,serviceApplications: []
    ,contentQueue: []
  };

  private isLoaded = false;
  private saveTimeout: NodeJS.Timeout | null = null;
  private hasWarnedFirestorePermission = false;

  constructor() {
    this.loadFromDisk();
  }

  private loadFromDisk() {
    try {
      if (fs.existsSync(DATA_FILE_PATH)) {
        const raw = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        this.data = { ...this.data, ...parsed };
      }
      if (!this.data.leadMagnets || this.data.leadMagnets.length === 0) {
        this.data.leadMagnets = [...DEFAULT_LEAD_MAGNETS];
      }
      if (!this.data.sequences || this.data.sequences.length === 0) {
        this.data.sequences = [...DEFAULT_SEQUENCES];
      }
    } catch (e) {
      console.warn('[DataStore] Notice loading local backup:', e);
    }
    this.isLoaded = true;
  }

  private scheduleSave() {
    if (this.saveTimeout) clearTimeout(this.saveTimeout);
    this.saveTimeout = setTimeout(() => {
      try {
        fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
      } catch (e) {
        // Safe write ignore
      }
    }, 1000);
  }

  public warnFirestoreNotice(err: any, context: string) {
    if (!this.hasWarnedFirestorePermission && (err?.code === 7 || String(err).includes('PERMISSION_DENIED'))) {
      this.hasWarnedFirestorePermission = true;
      console.info(`[DataStore] Firestore backend credentials note: ${context}. Using resilient local store with automatic persistence.`);
    }
  }

  // Admin Settings & Metadata
  public async getAdminSettings(db: any): Promise<{ settings: any; tools: any; guides: any[]; leadMagnets: any[]; sequences: any[] }> {
    if (db) {
      try {
        const snap = await db.collection('admin_settings').doc('public').get();
        if (snap.exists) {
          const raw = snap.data() || {};
          if (raw.settings && Object.keys(raw.settings).length > 0) this.data.settings = { ...this.data.settings, ...raw.settings };
          if (raw.tools) this.data.tools = { ...this.data.tools, ...raw.tools };
          if (raw.guides) this.data.guides = raw.guides;
          if (raw.leadMagnets) {
            const defaults = new Map(DEFAULT_LEAD_MAGNETS.map((item) => [item.id, item]));
            raw.leadMagnets.forEach((item: any) => defaults.set(item.id, { ...(defaults.get(item.id) || {}), ...item }));
            this.data.leadMagnets = Array.from(defaults.values());
          }
          if (raw.sequences) {
            const stored = new Map(raw.sequences.map((item: any) => [item.id, item]));
            this.data.sequences = DEFAULT_SEQUENCES.map((fallback: any) => {
              const custom: any = stored.get(fallback.id);
              if (!custom) return fallback;
              return { ...fallback, ...custom, steps: (custom.steps?.length || 0) >= fallback.steps.length ? custom.steps : fallback.steps };
            });
            raw.sequences.filter((item: any) => !DEFAULT_SEQUENCES.some((fallback: any) => fallback.id === item.id)).forEach((item: any) => this.data.sequences.push(item));
          }
        }
      } catch (err: any) {
        this.warnFirestoreNotice(err, 'getAdminSettings');
      }
    }
    return {
      settings: this.data.settings,
      tools: this.data.tools,
      guides: this.data.guides,
      leadMagnets: this.data.leadMagnets,
      sequences: this.data.sequences
    };
  }

  public async saveAdminSettings(db: any, partial: { settings?: any; tools?: any; guides?: any[]; leadMagnets?: any[]; sequences?: any[] }) {
    if (partial.settings && !db && process.env.NODE_ENV === 'production') {
      throw new Error('Persistent storage is unavailable; site settings were not saved.');
    }
    if (partial.settings) this.data.settings = { ...this.data.settings, ...partial.settings };
    if (partial.tools) this.data.tools = { ...this.data.tools, ...partial.tools };
    if (partial.guides) this.data.guides = partial.guides;
    if (partial.leadMagnets) this.data.leadMagnets = partial.leadMagnets;
    if (partial.sequences) this.data.sequences = partial.sequences;
    this.scheduleSave();

    if (db) {
      try {
        await db.collection('admin_settings').doc('public').set(partial, { merge: true });
      } catch (err: any) {
        this.warnFirestoreNotice(err, 'saveAdminSettings');
        if (partial.settings) throw new Error('Site settings could not be persisted. Check the production database connection.');
      }
    }
  }

  // Pageviews
  public async recordPageview(db: any, view: any) {
    const record = {
      id: `pv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      ...view,
      serverTimestamp: new Date().toISOString()
    };
    this.data.pageviews.unshift(record);
    if (this.data.pageviews.length > 5000) {
      this.data.pageviews = this.data.pageviews.slice(0, 5000);
    }
    this.scheduleSave();

    if (db) {
      try {
        await db.collection('tracking_pageviews').add({
          ...view,
          serverTimestamp: new Date()
        });
      } catch (err: any) {
        this.warnFirestoreNotice(err, 'recordPageview');
      }
    }
    return record;
  }

  // Clicks
  public async recordClick(db: any, click: any) {
    const clickId = click.clickId || `clk_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const record = {
      ...click,
      clickId,
      serverTimestamp: new Date().toISOString()
    };
    this.data.clicks[clickId] = record;
    this.scheduleSave();

    if (db) {
      try {
        await db.collection('tracking_clicks').doc(clickId).set(record);
      } catch (err: any) {
        this.warnFirestoreNotice(err, 'recordClick');
      }
    }
    return record;
  }

  // Contacts
  public async recordContact(db: any, contact: any) {
    const id = `cnt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const record = { id, ...contact, createdAt: new Date().toISOString() };
    this.data.contacts.unshift(record);
    this.scheduleSave();

    if (db) {
      try {
        await db.collection('contacts').add(record);
      } catch (err: any) {
        this.warnFirestoreNotice(err, 'recordContact');
      }
    }
    return record;
  }

  public async saveServiceApplication(db: any, application: any) {
    const record = {
      id: `svc_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      ...application,
      status: application.status || 'new',
      estimatedValue: Number(application.estimatedValue) || 0,
      collectedRevenue: Number(application.collectedRevenue) || 0,
      deliveryHours: Number(application.deliveryHours) || 0,
      createdAt: application.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.serviceApplications.unshift(record);
    this.scheduleSave();
    if (db) {
      try { await db.collection('service_applications').doc(record.id).set(record); }
      catch (err: any) { this.warnFirestoreNotice(err, 'saveServiceApplication'); }
    }
    return record;
  }

  public async updateServiceApplication(db: any, id: string, changes: any) {
    const index = this.data.serviceApplications.findIndex((item) => item.id === id);
    const updated = { ...(index >= 0 ? this.data.serviceApplications[index] : { id }), ...changes, updatedAt: new Date().toISOString() };
    if (index >= 0) this.data.serviceApplications[index] = updated;
    else this.data.serviceApplications.unshift(updated);
    this.scheduleSave();
    if (db) {
      try { await db.collection('service_applications').doc(id).set(updated, { merge: true }); }
      catch (err: any) { this.warnFirestoreNotice(err, 'updateServiceApplication'); }
    }
    return updated;
  }

  public async ensureWeeklyContentQueue(db: any) {
    const now = new Date();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    const weekKey = monday.toISOString().slice(0, 10);
    const existing = this.data.contentQueue.filter((item) => item.weekKey === weekKey);
    if (existing.length >= 2) return existing;
    const topics = [
      { channel: 'seo', title: 'Answer one high-intent buyer comparison', objective: 'Rank for a commercial comparison and route readers to the best-fit program.' },
      { channel: 'pinterest', title: 'Publish one visual checklist or calculator lesson', objective: 'Create a saveable asset that drives qualified traffic to a lead magnet.' }
    ];
    const created = topics.slice(existing.length).map((topic, index) => ({ id: `content_${weekKey}_${index + existing.length + 1}`, weekKey, status: 'planned', approvalRequired: true, dueAt: new Date(monday.getTime() + (index + 2) * 86400000).toISOString(), ...topic }));
    this.data.contentQueue.unshift(...created);
    this.scheduleSave();
    if (db) {
      for (const item of created) {
        try { await db.collection('content_queue').doc(item.id).set(item, { merge: true }); }
        catch (err: any) { this.warnFirestoreNotice(err, 'ensureWeeklyContentQueue'); }
      }
    }
    return [...existing, ...created];
  }

  // Leads
  public async getLeadByEmail(db: any, email: string): Promise<any | null> {
    const cleanEmail = email.toLowerCase().trim();
    if (db) {
      try {
        const snap = await db.collection('leads').where('email', '==', cleanEmail).limit(1).get();
        if (!snap.empty) {
          return { id: snap.docs[0].id, ...snap.docs[0].data() };
        }
      } catch (err: any) {
        this.warnFirestoreNotice(err, 'getLeadByEmail');
      }
    }
    return this.data.leads[cleanEmail] || null;
  }

  public async saveLead(db: any, leadData: any) {
    const cleanEmail = leadData.email.toLowerCase().trim();
    const existing = this.data.leads[cleanEmail] || {};
    const updated = {
      ...existing,
      ...leadData,
      id: existing.id || `lead_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      updatedAt: new Date().toISOString()
    };
    this.data.leads[cleanEmail] = updated;
    this.scheduleSave();

    if (db) {
      try {
        const snap = await db.collection('leads').where('email', '==', cleanEmail).limit(1).get();
        if (!snap.empty) {
          await snap.docs[0].ref.update(leadData);
        } else {
          await db.collection('leads').add(updated);
        }
      } catch (err: any) {
        this.warnFirestoreNotice(err, 'saveLead');
      }
    }
    return updated;
  }

  // Suppressions
  public async isSuppressed(db: any, email: string): Promise<boolean> {
    const cleanEmail = email.toLowerCase().trim();
    if (this.data.suppressions[cleanEmail]) return true;
    if (db) {
      try {
        const snap = await db.collection('suppressions').doc(cleanEmail).get();
        if (snap.exists) return true;
      } catch (err: any) {
        this.warnFirestoreNotice(err, 'isSuppressed');
      }
    }
    return false;
  }

  public async suppressEmail(db: any, email: string, reason: string) {
    const cleanEmail = email.toLowerCase().trim();
    this.data.suppressions[cleanEmail] = { email: cleanEmail, reason, suppressedAt: new Date().toISOString() };
    if (this.data.leads[cleanEmail]) {
      this.data.leads[cleanEmail].status = 'suppressed';
      this.data.leads[cleanEmail].suppressedReason = reason;
    }
    this.scheduleSave();

    if (db) {
      try {
        await db.collection('suppressions').doc(cleanEmail).set({ email: cleanEmail, reason, suppressedAt: new Date() });
      } catch (err: any) {
        this.warnFirestoreNotice(err, 'suppressEmail');
      }
    }
  }

  // Commissions / Conversions
  public async recordCommission(db: any, comm: any) {
    const txId = comm.storageId || comm.transactionId || `tx_${Date.now()}`;
    const record = { id: comm.transactionId || txId, ...comm, createdAt: new Date().toISOString() };
    this.data.commissions[txId] = record;
    this.scheduleSave();

    if (db) {
      try {
        await db.collection('commissions').doc(`tx_${txId}`).set(record);
      } catch (err: any) {
        this.warnFirestoreNotice(err, 'recordCommission');
      }
    }
    return record;
  }

  // Full Admin Data Retrieval
  public async getFullAdminData(db: any) {
    const adminSettings = await this.getAdminSettings(db);

    let leadsList = Object.values(this.data.leads);
    let clicksList = Object.values(this.data.clicks);
    let commsList = Object.values(this.data.commissions);
    let viewsList = [...this.data.pageviews];
    let serviceApplications = [...this.data.serviceApplications];
    let contentQueue = [...this.data.contentQueue];
    let emailEvents: any[] = [];
    let automationRuns: any[] = [];

    if (db) {
      try {
        const [leadsSnap, commSnap, clicksSnap, viewsSnap, serviceSnap, contentSnap, emailSnap, automationSnap] = await Promise.allSettled([
          db.collection('leads').orderBy('createdAt', 'desc').limit(100).get(),
          fetchRecentCommissionSnapshot(db, 100),
          db.collection('tracking_clicks').orderBy('serverTimestamp', 'desc').limit(2000).get(),
          db.collection('tracking_pageviews').orderBy('serverTimestamp', 'desc').limit(3000).get(),
          db.collection('service_applications').orderBy('createdAt', 'desc').limit(100).get(),
          db.collection('content_queue').orderBy('dueAt', 'desc').limit(50).get(),
          db.collection('email_events').orderBy('createdAt', 'desc').limit(500).get(),
          db.collection('automation_runs').orderBy('completedAt', 'desc').limit(50).get(),
        ]);

        if (leadsSnap.status === 'fulfilled') {
          const dbLeads: any[] = [];
          leadsSnap.value.forEach((d: any) => dbLeads.push({ id: d.id, ...d.data() }));
          if (dbLeads.length > 0) leadsList = dbLeads;
        }
        if (commSnap.status === 'fulfilled') {
          const dbComms: any[] = [];
          commSnap.value.forEach((d: any) => dbComms.push({ id: d.id, ...d.data() }));
          if (dbComms.length > 0) commsList = dbComms;
        }
        if (clicksSnap.status === 'fulfilled') {
          const dbClicks: any[] = [];
          clicksSnap.value.forEach((d: any) => dbClicks.push({ id: d.id, ...d.data() }));
          if (dbClicks.length > 0) clicksList = dbClicks;
        }
        if (viewsSnap.status === 'fulfilled') {
          const dbViews: any[] = [];
          viewsSnap.value.forEach((d: any) => dbViews.push({ id: d.id, ...d.data() }));
          if (dbViews.length > 0) viewsList = dbViews;
        }
        if (serviceSnap.status === 'fulfilled') serviceApplications = serviceSnap.value.docs.map((d: any) => ({ id: d.id, ...d.data() }));
        if (contentSnap.status === 'fulfilled') contentQueue = contentSnap.value.docs.map((d: any) => ({ id: d.id, ...d.data() }));
        if (emailSnap.status === 'fulfilled') emailEvents = emailSnap.value.docs.map((d: any) => ({ id: d.id, ...d.data() }));
        if (automationSnap.status === 'fulfilled') automationRuns = automationSnap.value.docs.map((d: any) => ({ id: d.id, ...d.data() }));
      } catch (err: any) {
        this.warnFirestoreNotice(err, 'getFullAdminData');
      }
    }

    return {
      settings: adminSettings.settings,
      tools: adminSettings.tools,
      guides: adminSettings.guides,
      leadMagnets: adminSettings.leadMagnets,
      sequences: adminSettings.sequences,
      leads: leadsList,
      commissions: commsList,
      clicks: clicksList,
      pageviews: viewsList,
      serviceApplications,
      contentQueue
      ,emailEvents
      ,automationRuns
    };
  }

  // Decision Engine Dataset
  public async getDecisionEngineData(db: any) {
    let clicks: any[] = Object.values(this.data.clicks);
    let commissions: any[] = Object.values(this.data.commissions);
    let pageviews: any[] = [...this.data.pageviews];
    let leads: any[] = Object.values(this.data.leads);

    if (db) {
      try {
        const [clicksSnap, commSnap, viewsSnap, leadsSnap] = await Promise.allSettled([
          db.collection('tracking_clicks').orderBy('serverTimestamp', 'desc').limit(2000).get(),
          fetchRecentCommissionSnapshot(db, 1000),
          db.collection('tracking_pageviews').orderBy('serverTimestamp', 'desc').limit(3000).get(),
          db.collection('leads').limit(1000).get(),
        ]);

        if (clicksSnap.status === 'fulfilled') {
          const fetched: any[] = [];
          clicksSnap.value.forEach((d: any) => fetched.push(d.data()));
          if (fetched.length > 0) clicks = fetched;
        }
        if (commSnap.status === 'fulfilled') {
          const fetched: any[] = [];
          commSnap.value.forEach((d: any) => fetched.push(d.data()));
          if (fetched.length > 0) commissions = fetched;
        }
        if (viewsSnap.status === 'fulfilled') {
          const fetched: any[] = [];
          viewsSnap.value.forEach((d: any) => fetched.push(d.data()));
          if (fetched.length > 0) pageviews = fetched;
        }
        if (leadsSnap.status === 'fulfilled') {
          const fetched: any[] = [];
          leadsSnap.value.forEach((d: any) => fetched.push(d.data()));
          if (fetched.length > 0) leads = fetched;
        }
      } catch (err: any) {
        this.warnFirestoreNotice(err, 'getDecisionEngineData');
      }
    }

    return { clicks, commissions, pageviews, leads };
  }
}

export const serverDataStore = new ServerDataStore();
