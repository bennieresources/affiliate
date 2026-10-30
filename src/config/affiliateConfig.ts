import { ToolConfig, ClickTrackingEvent } from '../types';
import { adminDataService } from '../services/adminDataService';

// Allow override from environment variables if present


import { programsRegistry } from './programsConfig';

export const toolsRegistry: Record<string, ToolConfig> = Object.values(programsRegistry).reduce((acc, p) => {
  acc[p.slug] = {
    slug: p.slug,
    name: p.name,
    category: p.categorySlug || 'creator-tools',
    description: p.description,
    bestFor: p.bestFor,
    standardUrl: p.standardUrl,
    affiliateUrl: p.affiliateUrl,
    isAffiliate: p.isAffiliate,
    ctaText: p.primaryCtaText,
    trackingPrefix: p.slug,
    logoText: p.name,
    pricingSummary: p.pricingSummary,
    badge: p.badge || '',
    keyFeatures: p.features.map(f => f.title)
  };
  return acc;
}, {} as Record<string, ToolConfig>);

/**
 * Get tool configuration by slug safely with dynamic admin overrides
 */
export function getToolConfig(slug: string): ToolConfig | undefined {
  if (typeof window !== 'undefined') {
    const liveTools = adminDataService.getTools();
    if (liveTools && liveTools[slug.toLowerCase()]) {
      return liveTools[slug.toLowerCase()];
    }
  }
  return toolsRegistry[slug.toLowerCase()];
}

/**
 * Get all available tools from local store
 */
export function getAllTools(): Record<string, ToolConfig> {
  if (typeof window !== 'undefined') {
    return adminDataService.getTools();
  }
  return toolsRegistry;
}

/**
 * Get the cloaked redirect URL for a tool/program with attribution context.
 * Public pages NEVER receive raw affiliate URLs directly.
 */
export function getEffectiveToolUrl(
  slug: string, 
  trackingOrOptions?: string | { placement?: string; article?: string; campaign?: string; session?: string }
): string {
  const cleanSlug = slug.toLowerCase().trim();
  const tool = getToolConfig(cleanSlug);
  // Keep custom admin-created partners on the same cloaked path even while
  // public settings are still loading or a browser has a stale cache.
  if (!tool) return `/go/${cleanSlug}`;

  let placement = 'general';
  let article = '';
  let campaign = '';
  let session = '';

  if (typeof trackingOrOptions === 'string') {
    placement = trackingOrOptions;
  } else if (trackingOrOptions && typeof trackingOrOptions === 'object') {
    placement = trackingOrOptions.placement || 'general';
    article = trackingOrOptions.article || '';
    campaign = trackingOrOptions.campaign || '';
    session = trackingOrOptions.session || '';
  }

  // Get current page path as default article/source if in browser
  if (!article && typeof window !== 'undefined' && window.location) {
    article = window.location.pathname;
  }

  // Build secure internal cloaked link (/go/:slug)
  const params = new URLSearchParams();
  if (placement) params.set('pos', placement);
  if (article) params.set('src', article);
  if (campaign) params.set('campaign', campaign);
  if (session) params.set('sid', session);

  // Preserve first-touch acquisition context in links opened in a new tab.
  // This is only attribution metadata; the server remains the source of truth.
  if (typeof window !== 'undefined') {
    try {
      const acquisition = sessionStorage.getItem('traffic_source') || '';
      const storedSession = sessionStorage.getItem('session_id') || '';
      const campaignFromPage = new URLSearchParams(window.location.search).get('utm_campaign') || '';
      if (acquisition && !params.has('traffic_source')) params.set('traffic_source', acquisition.slice(0, 100));
      if (storedSession && !params.has('sid')) params.set('sid', storedSession.slice(0, 160));
      if (campaignFromPage && !params.has('campaign')) params.set('campaign', campaignFromPage.slice(0, 160));
    } catch { /* Attribution must never block navigation. */ }
  }

  const queryString = params.toString();
  return `/go/${cleanSlug}${queryString ? `?${queryString}` : ''}`;
}

/**
 * Convenience helper for program detail pages & CTAs
 */
export function getProgramOutboundUrl(
  slug: string,
  context?: { placement?: string; article?: string; campaign?: string; session?: string }
): string {
  return getEffectiveToolUrl(slug, context);
}

/**
 * Track an outbound tool or affiliate link click
 */
export function trackAffiliateClick(event: Omit<ClickTrackingEvent, 'timestamp'>): void {
  try {
    adminDataService.recordClick({ timestamp: new Date().toISOString(), ...event } as any);
    
    // Log to console in dev mode
    if (typeof console !== 'undefined' && console.log) {
      console.log(`[Affiliate Click Tracked] ${event.toolName} via ${event.ctaPosition}`, event);
    }
  } catch (err) {
    console.error('Failed to log affiliate click', err);
  }
}
