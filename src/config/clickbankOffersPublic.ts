/**
 * ClickBank marketplace picks surfaced in the tools directory.
 * Marketplace metrics are a snapshot from 2026-11-04, not a revenue forecast.
 */
export interface ClickBankOfferCard {
  slug: string;
  name: string;
  category: string;
  description: string;
  bestFor: string;
  marketplaceStats?: {
    avgPerConversion?: string;
    conversionRate?: string;
    epc?: string;
    gravity?: string;
  };
  listingNote?: string;
}

export const clickBankOfferCards: ClickBankOfferCard[] = [
  {
    slug: 'clickbank-listimo-ai',
    name: 'Listimo AI',
    category: 'Ecommerce listing tool',
    description: 'Turns one product photo into listing copy and creative for Amazon marketplaces.',
    bestFor: 'Amazon sellers who need listing assets. The marketplace listing showed a $229 one-time credit pack and up to 30% commission; verify terms on the sales page.',
    listingNote: 'New listing with no marketplace performance history shown.'
  },
  {
    slug: 'clickbank-online-seller-profit-series',
    name: 'Online Seller Profit Series',
    category: 'Seller education',
    description: 'A 10-book digital collection about seller fees, shipping, pricing, returns, and marketplace costs.',
    bestFor: 'Online sellers looking for practical reference material.',
    listingNote: 'New listing with no marketplace performance history shown.'
  },
  {
    slug: 'clickbank-amazon-arbitrage-system',
    name: 'Amazon Online Arbitrage Complete System',
    category: 'Seller education',
    description: 'An Amazon online-arbitrage course with a playbook and implementation tools.',
    bestFor: 'Amazon arbitrage sellers; this is a different business model from print on demand.',
    listingNote: 'New listing with no marketplace performance history shown.'
  },
  {
    slug: 'clickbank-vidrankr',
    name: 'VidRankr',
    category: 'Creator tools',
    description: 'A browser-based set of video discovery, thumbnail, social-insights, and scheduling tools.',
    bestFor: 'Creators who need to plan and publish across video and social channels.',
    listingNote: 'New listing with no marketplace performance history shown.'
  },
  {
    slug: 'clickbank-systeme-guide',
    name: 'Systeme Funnel & Email Course',
    category: 'Marketing education',
    description: 'A ClickBank listing about funnels, email marketing, and online courses. It is a marketplace seller offer, not the official Systeme.io partner program.',
    bestFor: 'Creators learning basic funnels and email capture.',
    listingNote: 'No marketplace performance history shown. Confirm exactly what the seller delivers before promoting.'
  },
  {
    slug: 'clickbank-launch90',
    name: 'Launch90',
    category: 'Creator tools',
    description: 'A monthly AI workspace listing for ebooks, websites, funnels, email, and launch content.',
    bestFor: 'Digital-product creators who want a guided content workspace.',
    listingNote: 'The listing describes a monthly membership, but no rebill or performance data was shown.'
  },
  {
    slug: 'clickbank-salehoo',
    name: 'SaleHoo Wholesale & Dropship Directory',
    category: 'Sourcing directory',
    description: 'A directory for researching wholesalers and dropshipping suppliers.',
    bestFor: 'Sellers sourcing stocked products; this is not a POD fulfillment provider.',
    marketplaceStats: { avgPerConversion: '$34.43', conversionRate: '0.62%', epc: '$0.27', gravity: '1.4' }
  },
  {
    slug: 'clickbank-brandbox',
    name: 'BrandBox',
    category: 'Store setup education',
    description: 'A course about creating and operating a Shopify storefront.',
    bestFor: 'New sellers who want guidance setting up a branded storefront.',
    marketplaceStats: { avgPerConversion: '$35.21', conversionRate: '1.85%', epc: '$0.65', gravity: '0.5' },
    listingNote: 'Marketplace listing describes training, not a Shopify software subscription.'
  },
  {
    slug: 'clickbank-instad-doodle',
    name: 'InstaDoodle',
    category: 'Video creation',
    description: 'A whiteboard-animation video creation tool for making short promotional videos.',
    bestFor: 'Creators testing explainer or educational video formats.',
    marketplaceStats: { avgPerConversion: '$42.56', conversionRate: '2.62%', epc: '$1.07', gravity: '14.9' }
  },
  {
    slug: 'clickbank-ai-video-bundle',
    name: 'AI Video Bundle',
    category: 'Video creation',
    description: 'An AI-assisted video and user-generated-content production offer.',
    bestFor: 'Marketers who need promotional video assets and can assess the offer against their workflow.',
    marketplaceStats: { avgPerConversion: '$143.99', conversionRate: '1.66%', epc: '$3.38', gravity: '4.5' },
    listingNote: 'The vendor cites higher EPCs on its affiliate page; the current marketplace display showed $3.38 EPC.'
  }
];

export const clickBankOfferCardsBySlug = Object.fromEntries(clickBankOfferCards.map((offer) => [offer.slug, offer]));
