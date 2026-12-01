import {productEdition} from './productEdition.js';
import {commercialV2Products} from './commercialV2Products.js';
export type DigitalProduct = {
  id: string; slug: string; name: string; priceCents: number; tagline: string;
  description: string; audience: string; sheets: number; bullets: string[];
};
const BASE_DIGITAL_PRODUCTS: readonly DigitalProduct[] = [
  {
    id: 'etsy-pod-pricing-pack', slug: 'etsy-pod-pricing', name: 'Etsy & POD Pricing Decision Pack',
    priceCents: 2900, tagline: 'Price a product from actual costs, not wishful margins.',
    description: 'Seven editable financial decision sheets: order contribution, configurable marketplace fees, discount scenarios, ads break-even, product prioritization, shipping zones and source verification, with an action guide.',
    audience: 'Etsy and print-on-demand sellers choosing realistic selling prices.',
    sheets: 7,
    bullets: ['7-sheet Excel workbook with formulas', 'Marketplace fees are editable and location-dependent', 'Discount and advertising break-even scenarios', 'Supplier and fee evidence register'],
  },
  {
    id: 'pod-pinterest-conversion-pack', slug: 'pod-pinterest-system', name: 'POD Pinterest Content & Conversion System',
    priceCents: 3900, tagline: 'Plan Pin campaigns around useful product decisions.',
    description: 'A seven-sheet editorial and analytics system with 24 distinct Pin concepts, 30-day scheduling planner, conversion metrics, creative QA, landing-page checks, attribution and a practical publishing manual.',
    audience: 'Creators who have products to sell and need measurable Pinterest workflows.',
    sheets: 7,
    bullets: ['24 distinct buyer-intent Pin briefs', '30-day publishing and testing calendar', 'CTR and purchase-conversion formula trackers', 'Creative QA and destination checklist'],
  },
  {
    id: 'pod-first-launch-qa-pack', slug: 'pod-launch-qa', name: 'First Product POD Launch & QA System',
    priceCents: 4900, tagline: 'Launch one product with evidence, checks and clear ownership.',
    description: 'An eight-sheet product readiness and supplier assurance system: buyer evidence, sample tests, legal/design checks, listing QA, production operations, service scenarios and a 30-day decision tracker.',
    audience: 'First-time sellers preparing to launch a POD product responsibly.',
    sheets: 8,
    bullets: ['8-sheet Excel execution workbook', '35-point launch quality checklist', 'Supplier sample acceptance scorecard', 'Customer support and risk response templates'],
  },
  {id:'kdp-publishing-planner',slug:'kdp-publishing-planner',name:'KDP Publishing Economics Planner',priceCents:1900,tagline:'Plan a book around real printing costs and royalty assumptions.',description:'Six editable worksheets for royalty scenarios, book budget, break-even volume, marketplace evidence, release readiness and monthly performance.',audience:'Independent authors planning paperback and hardcover releases.',sheets:6,bullets:['Six-sheet Excel workbook','Royalty and break-even formulas','Marketplace-specific evidence register','Release checklist and performance tracking']},
  {id:'digital-product-launch-planner',slug:'digital-product-launch-planner',name:'Digital Product Launch Planner',priceCents:1900,tagline:'Validate a digital product before spending on launch.',description:'Six editable worksheets covering buyer evidence, product economics, price scenarios, launch tasks, funnel metrics and decision reviews.',audience:'Independent creators preparing their first downloadable product.',sheets:6,bullets:['Six-sheet Excel workbook','Price and contribution scenarios','Buyer evidence and launch checklist','Funnel metrics with formulas']},
  ...commercialV2Products,
] as const;
export const DIGITAL_PRODUCTS:readonly DigitalProduct[]=BASE_DIGITAL_PRODUCTS.map(p=>{const e=productEdition[p.id as keyof typeof productEdition];return {...p,sheets:e.sheets,tagline:e.headline,description:e.headline+'. '+e.features.join('. ')+'. Includes the original supporting worksheets, an example Excel workbook, a clean-input Excel edition and a PDF operating guide.',bullets:[...e.features,'Example workbook, clean-input edition and PDF guide']};});
export const getDigitalProduct = (id: string) => DIGITAL_PRODUCTS.find(p => p.id === id);
export const getDigitalProductBySlug = (slug: string) => DIGITAL_PRODUCTS.find(p => p.slug === slug);
