import type {ExpansionSlug} from '../data/affiliateExpansion.ts';
export interface OrganicArticle {
  slug: string;
  title: string;
  description: string;
  keyword: string;
  /** Owner-reviewed, first-party cover image for page previews and Pinterest RSS. */
  coverImage?: string;
  body: string;
  program: 'printify' | 'printful' | 'shopify' | 'leadpages' | 'hostinger' | 'bluehost' | 'everbee' | 'erank' | 'owned-kdp' | 'owned-digital' | 'highlevel' | 'systeme-io' | ExpansionSlug;
  sources: { label: string; url: string }[];
  status: 'draft' | 'approved' | 'published';
  publishAt: string;
  publishedAt?: string;
  updatedAt: string;
  revision: number;
  longFormRequired?: boolean;
}
