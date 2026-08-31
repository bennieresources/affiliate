export interface OrganicArticle {
  slug: string;
  title: string;
  description: string;
  keyword: string;
  body: string;
  program: 'printify' | 'printful' | 'shopify';
  sources: { label: string; url: string }[];
  status: 'draft' | 'approved' | 'published';
  publishAt: string;
  publishedAt?: string;
  updatedAt: string;
  revision: number;
}
