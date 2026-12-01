export const referralResources = [
  {
    "slug": "printify",
    "name": "Printify",
    "id": "printify-first-product-kit",
    "title": "Printify First Product Setup Kit",
    "summary": "Choose a provider, check your margin and prepare a listing before placing the first sample order.",
    "sequence": "pod-nurture",
    "guide": "/decisions/pod-provider-order-cost",
    "calculator": "/pod-provider-cost-calculator",
    "page": "/printify"
  },
  {
    "slug": "printful",
    "name": "Printful",
    "id": "printful-sample-qa-kit",
    "title": "Printful Sample & Fulfilment QA Kit",
    "summary": "Document sample quality, fulfilment expectations, replacement risk and delivered order costs.",
    "sequence": "pod-nurture",
    "guide": "/decisions/pod-provider-order-cost",
    "calculator": "/pod-profit-calculator",
    "page": "/reviews/printful"
  },
  {
    "slug": "shopify",
    "name": "Shopify",
    "id": "shopify-first-store-kit",
    "title": "Shopify First Store Launch Kit",
    "summary": "Build a lean store budget, verify checkout, delivery, policies and first-order readiness.",
    "sequence": "shopify-nurture",
    "guide": "/decisions/etsy-listing-conversion-audit",
    "calculator": "/etsy-vs-shopify-cost-calculator",
    "page": "/shopify"
  },
  {
    "slug": "hostinger",
    "name": "Hostinger",
    "id": "hosting-three-year-budget-kit",
    "title": "Hosting 36-Month Budget & Launch Kit",
    "summary": "Compare the real prepaid and renewal cost, domain, email, backups and website launch tasks.",
    "sequence": "website-nurture",
    "guide": "/decisions/hosting-renewal-budget",
    "calculator": "/stack-calculator",
    "page": "/hostinger"
  },
  {
    "slug": "highlevel",
    "name": "HighLevel",
    "id": "highlevel-crm-readiness-kit",
    "title": "HighLevel CRM Readiness & Workflow Kit",
    "summary": "Map enquiry ownership, pipeline stages, follow-up, permissions and software costs before committing.",
    "sequence": "software-stack-welcome",
    "guide": "/decisions/crm-follow-up-economics",
    "calculator": "/stack-calculator",
    "page": "/compare?pair=highlevel-systeme"
  },
  {
    "slug": "systeme-io",
    "name": "Systeme.io",
    "id": "systeme-first-funnel-kit",
    "title": "Systeme.io First Funnel & Email Kit",
    "summary": "Plan one offer, opt-in page, consent-aware email sequence, delivery and a test purchase.",
    "sequence": "software-stack-welcome",
    "guide": "/decisions/systeme-io-free-vs-paid",
    "calculator": "/stack-calculator",
    "page": "/compare?pair=highlevel-systeme"
  }
];
export const getReferralResource = slug => referralResources.find(k => k.slug === slug);
