import { ClickTrackingEvent } from '../types';
import { getToolConfig, getEffectiveToolUrl } from '../config/affiliateConfig';
import { adminDataService } from '../services/adminDataService';

// In-memory log of recent clicks (for debugging / analytics verification)
const clickEventsHistory: ClickTrackingEvent[] = [];

/**
 * Dispatches an affiliate or outbound click tracking event
 */
export function trackAffiliateClick(
  toolSlug: string,
  ctaPosition: string,
  sourceParam?: string,
  verifiedAffiliate?: boolean
): ClickTrackingEvent | null {
  const tool = getToolConfig(toolSlug);
  if (!tool) {
    console.warn(`[Tracking] Unknown tool slug: ${toolSlug}`);
    return null;
  }

  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
  const targetUrl = getEffectiveToolUrl(toolSlug, ctaPosition);

  const eventData: ClickTrackingEvent = {
    eventType: (verifiedAffiliate ?? (tool.isAffiliate && Boolean(tool.affiliateUrl))) ? 'affiliate_click' : 'outbound_click',
    toolSlug,
    toolName: tool.name,
    ctaPosition,
    targetUrl,
    isAffiliate: verifiedAffiliate ?? (tool.isAffiliate && Boolean(tool.affiliateUrl)),
    pagePath: currentPath,
    timestamp: new Date().toISOString(),
    source: sourceParam || (typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'desktop'),
  };

  clickEventsHistory.unshift(eventData);
  if (clickEventsHistory.length > 50) {
    clickEventsHistory.pop();
  }

  let consent: string | null = null;
  try { consent = typeof window !== 'undefined' ? localStorage.getItem('cookie-consent') : null; } catch {}
  // The /go redirect is authoritative for affiliate attribution; optional
  // browser telemetry is collected only after the visitor accepts analytics.
  if (consent === 'accepted') {
    try { adminDataService.recordClick(eventData); } catch (e) { console.error('Failed to log click to admin data service', e); }
  }

  // 1. Google Analytics 4 integration (if gtag exists)
  if (consent === 'accepted' && typeof window !== 'undefined' && (window as unknown as { gtag?: Function }).gtag) {
    try {
      (window as unknown as { gtag: Function }).gtag('event', eventData.isAffiliate ? 'affiliate_click' : 'outbound_click', {
        tool_name: tool.name,
        tool_slug: toolSlug,
        cta_position: ctaPosition,
        destination_url: targetUrl,
        is_affiliate: eventData.isAffiliate,
        page_location: window.location.href,
        page_path: currentPath,
      });
    } catch (e) {
      console.warn('[Tracking] GA4 dispatch failed', e);
    }
  }

  // 2. Custom window event for component observers/analytics tester
  if (typeof window !== 'undefined' && consent === 'accepted') {
    const customEvent = new CustomEvent(eventData.isAffiliate ? 'affiliate_click_recorded' : 'outbound_click_recorded', {
      detail: eventData,
    });
    window.dispatchEvent(customEvent);
  }

  // 3. Structured console log for verification
  if (import.meta.env.DEV) {
    console.info(`[Affiliate Click Tracked] -> ${tool.name} (${ctaPosition})`, eventData);
  }

  return eventData;
}

export function getRecentClickHistory(): ClickTrackingEvent[] {
  return [...clickEventsHistory];
}
