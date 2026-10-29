export interface OrganicArticle {
  slug: string;
  title: string;
  description: string;
  keyword: string;
  /** Owner-reviewed, first-party cover image for page previews and Pinterest RSS. */
  coverImage?: string;
  body: string;
  program: string;
  sources: { label: string; url: string }[];
  status: 'draft' | 'approved' | 'published';
  publishAt: string;
  publishedAt?: string;
  updatedAt: string;
  revision: number;
  editorialQualityReviewed?: boolean;
}
