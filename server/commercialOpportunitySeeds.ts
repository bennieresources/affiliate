import type {Candidate,Offer} from './commercialOpportunityModel.ts';
// Public provider pages were discovered 2026-11-27. Account eligibility/commission is not asserted.
export const offerSeeds:Offer[]=[
 {slug:'printify',name:'Printify',url:'https://printify.com/affiliate/',category:'POD',observedAt:'2026-11-27',notes:'Official affiliate program page. Check current terms and account approval.'},
 {slug:'shopify',name:'Shopify',url:'https://www.shopify.com/my/affiliates',category:'Ecommerce',observedAt:'2026-11-27',notes:'Official Malaysian affiliate page. Confirm acceptance and qualifying referrals.'},
 {slug:'semrush',name:'Semrush',url:'https://www.semrush.com/lp/affiliate-program/en/',category:'SEO',observedAt:'2026-11-27',notes:'Official affiliate program page. Verify eligibility and payout conditions.'},
 {slug:'beehiiv',name:'beehiiv',url:'https://www.beehiiv.com/partners/affiliate',category:'Email publishing',observedAt:'2026-11-27',notes:'Official partner page. Review the current contract before promotion.'}
];
export const commercialSeeds:Candidate[]=[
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
