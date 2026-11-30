export type CategoryId = 'print-on-demand' | 'ecommerce' | 'creator-tools' | 'website-tools';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  accentColor: string;
  topicsCount: number;
}

export interface BenefitItem {
  title: string;
  description: string;
  problem?: string;
  benefit?: string;
  outcome?: string;
  icon?: string;
}

export interface FeatureItem {
  title: string;
  description: string;
  highlight?: string;
  icon?: string;
}

export interface AudienceItem {
  title: string;
  description: string;
  tag: string;
  icon?: string;
}

export interface WorkflowStep {
  step: number;
  title: string;
  description: string;
  detail?: string;
}

export interface UseCaseItem {
  title: string;
  scenario: string;
  outcome: string;
  icon?: string;
}

export type NetworkType = 'impact' | 'shareasale' | 'cj' | 'custom';
export type TrackingParamType = 'subId1' | 'afftrack' | 'sid' | 'aff_sub' | 'subid';
export type CommissionStatus = 'pending' | 'approved' | 'reversed' | 'paid' | 'unverified';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ProgramConfig {
  slug: string;
  name: string;
  category: string;
  categorySlug: CategoryId;
  tagline: string;
  description: string;
  bestFor: string;
  standardUrl: string;
  affiliateUrl?: string;
  isAffiliate: boolean;
  network?: NetworkType;
  trackingParam?: TrackingParamType;
  pricingSummary: string;
  badge?: string;
  headline: string;
  heroSubhead: string;
  primaryCtaText: string;
  secondaryCtaText: string;
  secondaryCtaPath: string;
  benefits: BenefitItem[];
  audience: AudienceItem[];
  workflowSteps: WorkflowStep[];
  features: FeatureItem[];
  useCases: UseCaseItem[];
  recommendation: {
    whyRecommended: string;
    whoShouldUse: string[];
    whoMayNotNeed: string[];
    workflowFit: string;
  };
  comparison?: {
    competitorName: string;
    ourStrengths: string[];
    theirStrengths: string[];
    summary: string;
  };
  relatedPrograms: string[];
  crossSellExplanation?: string;
  relatedArticles: string[];
  leadMagnet?: {
    title: string;
    subtitle: string;
  };
  faqs: FaqItem[];
  seo: {
    title: string;
    metaDescription: string;
    h1: string;
    keywords: string[];
  };
  finalCta: {
    title: string;
    description: string;
    buttonText: string;
  };
}

export interface ToolConfig {
  slug: string;
  name: string;
  category: CategoryId;
  tagline: string;
  description: string;
  bestFor: string;
  standardUrl: string;
  affiliateUrl?: string;
  isAffiliate: boolean;
  network?: NetworkType;
  trackingParam?: TrackingParamType;
  ctaText: string;
  trackingPrefix: string;
  logoText?: string;
  keyFeatures: string[];
  pricingSummary: string;
  badge?: string;
}

export interface TableOfContentsItem {
  id: string;
  title: string;
  level: 2 | 3;
}

export interface GuideArticle {
  id: string;
  slug: string;
  category: CategoryId;
  title: string;
  seoTitle: string;
  metaDescription: string;
  excerpt: string;
  publishedDate: string;
  updatedDate: string;
  readTimeMinutes: number;
  featured?: boolean;
  coverImage?: string;
  coverAlt?: string;
  author: {
    name: string;
    role: string;
    avatarUrl?: string;
  };
  tableOfContents?: TableOfContentsItem[];
  primaryToolSlug?: string;
  tags: string[];
  isCaseStudy?: boolean;
}

export interface CaseStudyData {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  publishedDate: string;
  updatedDate: string;
  productType: string;
  platform: string;
  primaryTool: string;
  status: 'In Progress' | 'Completed' | 'Iterating';
  readTimeMinutes: number;
  excerpt: string;
  metrics: {
    label: string;
    value: string;
    isPlaceholder?: boolean;
    note?: string;
  }[];
  overview: string;
}

export interface SearchResult {
  id: string;
  title: string;
  snippet: string;
  slug: string;
  category: string;
  type: 'guide' | 'tool' | 'case-study' | 'pillar' | 'program';
}

export interface ClickTrackingEvent {
  eventType?: 'affiliate_click' | 'outbound_click' | 'service_click' | 'lead_submit' | 'lead_download' | 'article_to_program_click' | 'program_to_program_click' | 'program_to_article_click' | 'cloaked_redirect';
  clickId?: string;
  subid?: string;
  toolSlug: string;
  toolName: string;
  ctaPosition: string;
  targetUrl: string;
  isAffiliate: boolean;
  pagePath: string;
  timestamp: string;
  source?: string;
  trafficSource?: string;
  sourceArticle?: string;
  sourcePage?: string;
  referer?: string;
  referrer?: string;
  referrerHost?: string;
  destinationHost?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  campaign?: string;
  utmContent?: string;
  utmTerm?: string;
  sessionId?: string;
  leadId?: string;
  deviceCategory?: string;
  userAgent?: string;
  network?: NetworkType;
  trackingParam?: string;
  converted?: boolean;
  commissionAmount?: number;
  commissionId?: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface LeadMagnetItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  badge: string;
  format: string;
  pages: number;
  features: string[];
  isPrimary?: boolean;
  downloadUrl?: string;
  associatedAffiliateProgram?: string;
  sequenceId?: string;
  status?: 'active' | 'inactive';
}

export interface ServiceOffer {
  id: string;
  name: string;
  price: string;
  description: string;
  includes: string[];
  tone?: 'indigo' | 'violet' | 'emerald' | 'amber';
  icon?: 'store' | 'sparkles' | 'search' | 'settings';
  active: boolean;
  sortOrder: number;
}

export interface SequenceStep {
  delayDays: number; // e.g. 0 for immediate, 1 for day 1
  subject: string;
  emailContent: string; // HTML or text with placeholders
  ctaLabel?: string;
  affiliateProgram?: string;
  associatedAffiliateProgram?: string; // slug of the program to resolve URL dynamically
  stepType?: 'lead_magnet_delivery' | 'education' | 'comparison' | 'case_study' | 'offer' | 'click_followup' | 'reengagement';
}

export interface Sequence {
  id: string;
  name: string;
  associatedAffiliateProgram?: string;
  isActive: boolean;
  steps: SequenceStep[];
}

export interface LeadTouch {
  source: string;
  medium?: string;
  campaign?: string;
  pagePath: string;
  timestamp: string;
}

export interface Lead {
  id: string;
  email: string;
  name?: string;
  score: number;
  interests: string[];
  programsViewed: string[];
  conversionsCount: number;
  totalCommission: number;
  firstTouch?: LeadTouch;
  lastTouch?: LeadTouch;
  downloads?: { magnetId: string; timestamp: string }[];
  affiliateClicks: number;
  createdAt: string;
  updatedAt: string;
  leadMagnetId: string;
  affiliateProgram?: string;
  sourceArticle?: string;
  sourcePage?: string;
  sourceCampaign?: string;
  sequenceId?: string;
  currentStep: number;
  nextSendAt?: string;
  lastEmailAt?: string;
  status: 'subscribed' | 'unsubscribed' | 'bounced' | 'suppressed' | 'sequence_completed' | 'processing' | 'failed' | 'pending_magnet';
  unsubscribeToken?: string;
  retryCount?: number;
  processingId?: string;
  processingUntil?: string;
}

export interface LeadSubscriber {
  email: string;
  resourceId: string;
  resourceTitle: string;
  timestamp: string;
  sourcePath?: string;
}

export interface CommissionEntry {
  id: string;
  date: string;
  amount: number;
  currency?: string;
  platform: string;
  program: string;
  network?: NetworkType | string;
  subid?: string;
  clickId?: string;
  transactionId: string;
  status: CommissionStatus;
  leadId?: string;
  reconciledAt?: string;
  source?: string;
  verificationStatus?: 'unverified' | 'merchant_reported' | 'merchant_confirmed' | 'merchant_verified' | 'manual_projection';
  merchantStatus?: CommissionStatus;
  verificationMethod?: string | null;
  verificationEvidence?: string | null;
  verifiedBy?: string | null;
  verifiedAt?: string | null;
  sourceFile?: string;
  sourceDigest?: string;
  rawPayload?: any;
  timestamp?: any;
}

export interface TelemetryEvent {
  id?: string;
  type: string;
  timestamp: string;
  leadId?: string;
  email?: string;
  leadMagnetId?: string;
  sequenceId?: string;
  step?: number;
  toolSlug?: string;
  toolName?: string;
  targetUrl?: string;
  isAffiliate?: boolean;
  pagePath?: string;
  affiliateProgram?: string;
  error?: string;
  retryCount?: number;
  [key: string]: any;
}

export interface SchedulerHealth {
  lastRunAt: string | null;
  status: 'healthy' | 'warning' | 'idle' | 'failed';
  processedCount: number;
  successCount: number;
  failureCount: number;
  completedCount?: number;
  durationMs: number;
  error?: string | null;
}

export type DecisionLabel = 'SCALE' | 'OPTIMIZE' | 'WATCH' | 'KILL';

export interface PageDecision {
  pagePath: string;
  pageTitle: string;
  impressions: number;
  clicks: number;
  ctr: number;
  leads: number;
  revenue: number;
  epc: number;
  label: DecisionLabel;
  recommendation: string;
  actionTrigger: string;
}

export interface OfferDecision {
  programSlug: string;
  programName: string;
  network: string;
  clicks: number;
  leads: number;
  conversions: number;
  conversionRate: number;
  revenue: number;
  epc: number;
  label: DecisionLabel;
  recommendation: string;
  actionTrigger: string;
}

export interface CampaignDecision {
  campaignName: string;
  source: string;
  clicks: number;
  leads: number;
  conversions: number;
  revenue: number;
  epc: number;
  label: DecisionLabel;
  recommendation: string;
}

export interface LeadMagnetDecision {
  magnetId: string;
  title: string;
  downloads: number;
  leads: number;
  affiliateClicks: number;
  conversions: number;
  revenue: number;
  revenuePerLead: number;
  label: DecisionLabel;
  recommendation: string;
}

export interface SequenceDecision {
  sequenceId: string;
  name: string;
  leadsEnrolled: number;
  activeLeads: number;
  completedLeads: number;
  clicksGenerated: number;
  conversions: number;
  revenue: number;
  revenuePerLead: number;
  label: DecisionLabel;
  recommendation: string;
}

export interface ActionableTask {
  id: string;
  priority: 'high' | 'medium' | 'low';
  category: 'Offer' | 'Page' | 'Traffic' | 'Email' | 'LeadMagnet';
  title: string;
  description: string;
  target: string;
  expectedImpact: string;
}

export interface DecisionEngineReport {
  timestamp: string;
  metrics: {
    totalRevenue: number;
    totalClicks: number;
    totalLeads: number;
    totalConversions: number;
    overallEPC: number;
    overallCTR: number;
    visitorToLeadRate: number;
    leadToClickRate: number;
    clickToSaleRate: number;
    revenuePerLead: number;
    activeProgramsCount: number;
  };
  dataQuality?: {
    source: string;
    measuredOnly: boolean;
    note: string;
  };
  offerDecisions: OfferDecision[];
  pageDecisions: PageDecision[];
  campaignDecisions?: CampaignDecision[];
  leadMagnetDecisions?: LeadMagnetDecision[];
  sequenceDecisions?: SequenceDecision[];
  actionableTasks: ActionableTask[];
}

export interface ExperimentVariant {
  id: string;
  label: string;
  value: string;
  impressions: number;
  conversions: number;
  conversionRate: number;
  isWinner?: boolean;
}

export interface Experiment {
  id: string;
  name: string;
  type: 'hero_cta' | 'sticky_placement' | 'lead_magnet' | 'subject_line';
  programSlug?: string;
  status: 'running' | 'completed';
  variants: ExperimentVariant[];
  confidence: number;
  minSampleSize: number;
  winnerVariantId?: string;
  createdAt: string;
}

export interface TrafficOpportunity {
  query: string;
  page: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  opportunity: string; // e.g. 'HIGH_INTENT_STRIKING_DISTANCE' | 'FIRST_PAGE_WINNER' | 'LOW_CTR_HIGH_IMP' | 'NARROW_INTENT'
  opportunityType: string;
  potentialUpside: string;
  recommendation: string;
}

export interface GscQueryItem extends TrafficOpportunity {}

export interface ContentBriefOutlineSection {
  heading: string;
  subtopics: string[];
  evidenceRequired: string;
}

export interface ContentBrief {
  id: string;
  targetKeyword: string;
  h1: string;
  suggestedTitle: string;
  pageUrl?: string;
  recommendedSlug: string;
  searchIntent: 'commercial' | 'informational' | 'transactional';
  targetAffiliate: string;
  primaryAffiliateProgram: string;
  targetWordCount: number;
  recommendedLeadMagnet: string;
  metaDescription: string;
  estimatedSearchVolume: string;
  firstHandTestingRequirements: string[];
  ftcComplianceChecklist: string[];
  googleComplianceChecklist: string[];
  outline: ContentBriefOutlineSection[];
  outlineSections?: {
    heading: string;
    keyTalkingPoints: string[];
    originalTestingPrompt: string;
  }[];
  createdAt: string;
}

export interface PinterestPin {
  id: string;
  title: string;
  pinTitle: string;
  description: string;
  pinDescription: string;
  format: string; // 'BENTO_GRID' | 'SPLIT_COMPARISON' | 'CHECKLIST_CARD' | 'STAT_CALLOUT'
  target: string;
  boardCategory: string;
  boardName: string;
  destinationUrl: string;
  overlayText: string;
  visualHook: string;
  colorPalette: string[];
  tags: string[];
  aspectRatio: string;
  articleSlug?: string;
  pinDesignIdea?: string;
  status?: 'draft' | 'scheduled' | 'published';
  createdAt: string;
}

export interface SiteSettings {
  primaryHostingerReferral?: { enabled: boolean; url: string };
  // Identity & SEO
  siteName: string;
  siteUrl: string;
  publicUrl?: string;
  siteDescription: string;
  authorName: string;
  authorRole: string;
  targetGeoRegion?: string;
  localBusinessSchema?: boolean;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;

  // Analytics & Tracking Tags
  ga4MeasurementId: string;
  pinterestTagId: string;
  googleSearchConsoleCode: string;

  // FTC Compliance
  affiliateDisclosureText: string;
  showStickyDisclosure: boolean;

  // Primary External / Service URLs
  serviceCtaUrl: string;
  serviceBookingUrl?: string;
  leadCaptureUrl: string;
  exitIntentMagnetId?: string;

  // Revenue operating targets (used by the admin pacing dashboard)
  monthlyRevenueTarget?: number;
  monthlyLeadTarget?: number;
  monthlyAffiliateClickTarget?: number;
  primaryAudience?: string;

  // SMTP Mail Server Configuration (Env Var Equivalents: SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM, ADMIN_NOTIFY_EMAIL)
  smtpHost?: string;
  smtpPort?: number | string;
  smtpSecure?: boolean;
  smtpUser?: string;
  smtpPass?: string;
  smtpFrom?: string;
  emailFromName?: string;
  adminNotifyEmail?: string;
  testEmailTo?: string;

  // Webhook & Automation Secrets (Env Var Equivalents: SCHEDULER_SECRET, IMPACT_WEBHOOK_SECRET, SHAREASALE_TOKEN, CJ_WEBHOOK_SECRET, CONVERSION_WEBHOOK_SECRET, EMAIL_WEBHOOK_SECRET)
  schedulerSecret?: string;
  impactWebhookSecret?: string;
  shareasaleToken?: string;
  cjWebhookSecret?: string;
  conversionWebhookSecret?: string;
  emailWebhookSecret?: string;

  // Access & Admins (Env Var Equivalents: ADMIN_EMAILS, VITE_ENABLE_ADMIN)
  adminEmails?: string;
  enableAdmin?: boolean;

  // Affiliate URL Direct Overrides (Env Var Equivalents: AFFILIATE_PRINTIFY, AFFILIATE_SHOPIFY, etc.)
  affiliateLinks?: Record<string, string>;
  serviceOffers?: ServiceOffer[];
}
