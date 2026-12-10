import {expansionPrograms} from '../src/data/affiliateExpansion.ts';
import type {Candidate,Offer,KeywordEvidence} from './commercialOpportunityModel.ts';
// Public provider pages were discovered 2026-11-27. Account eligibility/commission is not asserted.
export const offerSeeds:Offer[]=[
 {slug:'clickfunnels',name:'ClickFunnels',url:'https://affiliates-app.clickfunnels.com/affiliate-agreement',category:'Sales funnels',observedAt:'2026-12-10',notes:'Onboarding available; not approved by discovery alone. Affiliate tiers, approved promotional offers and advertising restrictions must be confirmed from the owner account before configuring referral links.'},
 ...expansionPrograms.filter(p=>p.slug!=='kit'&&p.slug!=='beehiiv'&&p.slug!=='clickfunnels').map(p=>({slug:p.slug,name:p.name,url:p.source,category:p.category,observedAt:'2026-11-28',notes:p.publicTerms+' Confirm actual agreement.'})),
 {slug:'highlevel',name:'HighLevel',url:'https://affiliate.gohighlevel.com/',category:'CRM',observedAt:'2026-11-27',notes:'Public 40% recurring offer; actual campaign terms and customer attribution must be verified.'},
 {slug:'systeme',name:'Systeme.io',url:'https://systeme.io/affiliate-program',category:'Funnels and email',observedAt:'2026-11-27',notes:'Public lifetime recurring programme; advertised rates vary across official pages. Review actual account contract.'},
 {slug:'kit',name:'Kit',url:'https://kit.com/affiliate',category:'Email marketing',observedAt:'2026-11-27',notes:'Public 50% first 12 months and conditional ongoing commission; verify eligibility.'},
 {slug:'leadpages',name:'Leadpages',url:'https://leadpages.com/affiliates',category:'Landing pages',observedAt:'2026-11-27',notes:'Recurring offer discovery; verify actual tier and duration.'},

 {slug:'printify',name:'Printify',url:'https://printify.com/affiliate/',category:'POD',observedAt:'2026-11-27',notes:'Official affiliate program page. Check current terms and account approval.'},
 {slug:'shopify',name:'Shopify',url:'https://www.shopify.com/my/affiliates',category:'Ecommerce',observedAt:'2026-11-27',notes:'Official Malaysian affiliate page. Confirm acceptance and qualifying referrals.'},
 {slug:'semrush',name:'Semrush',url:'https://www.semrush.com/lp/affiliate-program/en/',category:'SEO',observedAt:'2026-11-27',notes:'Official affiliate program page. Verify eligibility and payout conditions.'},
 {slug:'beehiiv',name:'beehiiv',url:'https://www.beehiiv.com/partners/affiliate',category:'Email publishing',observedAt:'2026-11-27',notes:'Official partner page. Review the current contract before promotion.'}
];
export const commercialSeeds:Candidate[]=[
 ...expansionPrograms.map(p=>({id:'expansion-'+p.slug,slug:p.topicSlug,title:p.topicTitle,query:p.query,program:p.slug,intent:'commercial' as const,format:'decision guide',effort:2 as const,destination:'/learn/'+p.topicSlug})),
 {id:'crm-missed-lead-economics',slug:'missed-lead-cost-before-buying-crm',title:'Estimate the cost of missed enquiries before buying a CRM',query:'missed lead cost calculator',program:'highlevel',intent:'commercial',format:'decision guide',effort:2,destination:'/decisions/highlevel-pricing-total-cost'},
 {id:'digital-delivery-funnel',slug:'first-paid-download-funnel-qa',title:'Test a first paid digital download funnel before launch',query:'digital product funnel test purchase checklist',program:'systeme-io',intent:'commercial',format:'decision guide',effort:2,destination:'/decisions/systeme-io-free-vs-paid'},
 {id:'kdp-budget',slug:'book-publishing-break-even-budget',title:'Book publishing break-even budget: calculate your fixed costs',query:'book publishing break even calculator',program:'owned-kdp',intent:'commercial',format:'decision guide',effort:2,destination:'/products/kdp-publishing-planner'},
 {id:'digital-validation',slug:'digital-product-demand-validation',title:'How to validate demand before creating a digital product',query:'how to validate digital product demand',program:'owned-digital',intent:'commercial',format:'decision guide',effort:2,destination:'/products/digital-product-launch-planner'},
 {id:'kdp-royalty',slug:'kdp-royalty-calculator',title:'KDP print royalty calculator',query:'kdp royalty calculator',program:'owned-kdp',intent:'informational',format:'calculator',effort:1,destination:'/kdp-royalty-calculator',covered:true},
 {id:'digital-pricing',slug:'digital-product-pricing-calculator',title:'Digital product pricing calculator',query:'digital product pricing calculator',program:'owned-digital',intent:'commercial',format:'calculator',effort:1,destination:'/digital-product-pricing-calculator',covered:true},
 {id:'premium-plan',slug:'printify-premium-calculator',title:'Printify Premium break-even calculator',query:'printify premium worth it',program:'printify',intent:'commercial',format:'calculator',effort:1,destination:'/printify-premium-calculator',covered:true},
 {id:'provider-compare',slug:'pod-provider-cost-calculator',title:'POD provider cost comparison',query:'print on demand cost comparison',program:'printify',intent:'commercial',format:'calculator',effort:1,destination:'/pod-provider-cost-calculator',covered:true},
 {id:'pod-profit',slug:'pod-profit-calculator',title:'POD and Etsy profit calculator',query:'print on demand profit calculator',program:'printify',intent:'commercial',format:'calculator',effort:1,destination:'/pod-profit-calculator',covered:true},
 {id:'store-fees',slug:'etsy-vs-shopify-cost-calculator',title:'Etsy vs Shopify cost calculator',query:'etsy vs shopify fees calculator',program:'shopify',intent:'commercial',format:'calculator',effort:1,destination:'/etsy-vs-shopify-cost-calculator',covered:true},
 {id:'sample-order-cost',slug:'pod-sample-order-budget',title:'How to budget for print-on-demand sample orders',query:'print on demand sample order cost',program:'printify',intent:'commercial',format:'decision guide',effort:2,destination:'/printify'},
 {id:'store-fee-audit',slug:'shopify-fees-seller-checklist',title:'Shopify seller fees: check your actual monthly costs',query:'shopify seller fees calculator',program:'shopify',intent:'commercial',format:'decision guide',effort:2,destination:'/shopify'},
 {id:'print-replacement',slug:'printful-replacement-cost-audit',title:'Printful replacement and return cost audit for sellers',query:'printful replacement cost',program:'printful',intent:'commercial',format:'decision guide',effort:2,destination:'/printful'},
 {id:'landing-page-budget',slug:'leadpages-budget-audit',title:'Leadpages subscription cost versus lead value',query:'leadpages worth it for small business',program:'leadpages',intent:'commercial',format:'decision guide',effort:2,destination:'/leadpages'}
];
export const competitorSeeds=[
 {query:'print on demand profit calculator',url:'https://podbenchmark.com/tools/profit-calculator',observedAt:'2026-11-27',note:'Provider and Etsy fee comparisons are already offered; differentiate with transparent editable assumptions and evidence-backed scenarios.'},
 {query:'print on demand profit calculator',url:'https://www.sellculate.com/print-on-demand-calculator/',observedAt:'2026-11-27',note:'Multiple marketplace presets and editable fields exist; do not assume the calculator niche is uncontested.'},
 {query:'etsy fee calculator',url:'https://soldmath.com/',observedAt:'2026-11-27',note:'Country-specific Etsy calculators and POD use cases exist; examine regional data and exports before claiming a gap.'},
 {query:'kdp royalty calculator',url:'https://sellkithub.com/',observedAt:'2026-11-27',note:'A multi-marketplace calculator directory includes KDP; validate actual buyer needs instead of duplicating generic tools.'}
];

const sourceUrl='https://app.openseo.so/p/2bb8c577-4a39-4feb-bb38-7434f3638b41/keywords';
// OpenSEO returned five rows from 27 requested US keywords on 2026-11-27.
// Missing rows/fields remain unknown, not zero. Metrics are provider estimates.
export const keywordSeeds:KeywordEvidence[]=[
 ['kdp royalty calculator',880,1,null],
 ['print on demand profit calculator',20,0,1.38],
 ['digital product pricing calculator',10,null,null],
 ['print on demand cost comparison',10,null,null],
 ['printify premium worth it',10,34,null]
].map(([query,volume,difficulty,cpcUsd])=>({query:String(query),volume:volume as number,difficulty:difficulty as number|null,cpcUsd:cpcUsd as number|null,source:'OpenSEO keyword metrics',sourceUrl,market:'US',observedAt:'2026-11-27',competitors:[],notes:'US national estimate; not observed website traffic.'}));
