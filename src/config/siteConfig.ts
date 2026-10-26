import { CategoryInfo } from '../types';
import { adminDataService } from '../services/adminDataService';

export const siteConfig = {
  name: 'Bennie Tay Resources',
  tagline: 'An eight-tool launch stack for researching demand, creating products, capturing leads, and publishing online.',
  domain: 'resources.bennietay.com',
  canonicalBaseUrl: 'https://resources.bennietay.com',
  mainBusinessUrl: 'https://bennietay.com',
  contactEmail: 'support@bennietay.com', // support, collaboration, and partnership enquiries
  author: {
    name: 'Bennie Tay',
    role: 'Digital Builder & Ecommerce Experimenter',
    bio: 'I build and test online business systems, print-on-demand workflows, ecommerce stores, and digital tools. I focus on practical execution, realistic numbers, and transparent case studies rather than hype.',
    mainSiteLabel: 'bennietay.com',
  },
  analytics: {
    get ga4MeasurementId() { return import.meta.env.VITE_GA_MEASUREMENT_ID || ''; },
    get pinterestTagId() { return import.meta.env.VITE_PINTEREST_TAG_ID || ''; },
    get googleSearchConsoleCode() { return import.meta.env.VITE_GSC_ID || ''; },
  },
  disclaimer: {
    short: 'Where a current affiliate relationship is active, I may earn a commission if you use the disclosed link and complete a qualifying action, at no additional cost to you.',
    fullSummary: 'Our guides compare tools for building an online business. See our full Affiliate Disclosure for details about active affiliate relationships.',
  },
};

export const categoriesList: CategoryInfo[] = [
  {
    id: 'print-on-demand',
    name: 'Print on Demand',
    slug: 'print-on-demand',
    description: 'Create and fulfill custom physical products with zero upfront inventory using Printify and modern POD platforms.',
    iconName: 'Printer',
    accentColor: 'indigo',
    topicsCount: 6,
  },
  {
    id: 'ecommerce',
    name: 'Ecommerce',
    slug: 'ecommerce',
    description: 'Etsy store setup, marketplace optimization, pricing calculators, and conversion strategies for online sellers.',
    iconName: 'ShoppingBag',
    accentColor: 'emerald',
    topicsCount: 4,
  },
  {
    id: 'creator-tools',
    name: 'Creator Tools',
    slug: 'creator-tools',
    description: 'Design software, graphic generators, mockup creators, and productivity suites to streamline your creative output.',
    iconName: 'Palette',
    accentColor: 'amber',
    topicsCount: 4,
  },
  {
    id: 'website-tools',
    name: 'Website Tools',
    slug: 'website-tools',
    description: 'Hosting, domain providers, landing page frameworks, and automation tools for running your online assets.',
    iconName: 'Globe',
    accentColor: 'blue',
    topicsCount: 3,
  },
];
