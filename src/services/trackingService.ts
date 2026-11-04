import { ClickTrackingEvent } from '../types';
import { adminDataService } from './adminDataService';

declare global {
  interface Window {
    GA_MEASUREMENT_ID?: string;
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
    pintrk?: any;
  }
}

class TrackingService {
  private linkAttributionInitialized = false;

  private initAffiliateLinkAttribution(): void {
    if (this.linkAttributionInitialized || typeof window === 'undefined' || typeof document === 'undefined') return;
    this.linkAttributionInitialized = true;
    document.addEventListener('click', (event) => {
      try {
        const element = event.target instanceof Element ? event.target : null;
        const anchor = element?.closest('a[href]') as HTMLAnchorElement | null;
        if (!anchor) return;
        const url = new URL(anchor.href, window.location.origin);
        if (url.origin !== window.location.origin || !/^\/(go|r)\//i.test(url.pathname)) return;

        let sessionId = '';
        let trafficSource = '';
        try {
          sessionId = sessionStorage.getItem('session_id') || '';
          trafficSource = sessionStorage.getItem('traffic_source') || '';
        } catch {}
        if (sessionId && !url.searchParams.has('sid')) url.searchParams.set('sid', sessionId);
        if (!url.searchParams.has('src')) url.searchParams.set('src', window.location.pathname || '/');
        if (trafficSource && !url.searchParams.has('traffic_source')) url.searchParams.set('traffic_source', trafficSource);
        anchor.href = url.pathname + url.search + url.hash;
      } catch {
        // Navigation must never be blocked by attribution.
      }
    }, true);
  }

  /**
   * Primary GA4 initialization
   */
  public initAnalytics(): void {
    if (typeof window === 'undefined') return;
    this.initAffiliateLinkAttribution();
    let consent: string | null = null;
    try { consent = localStorage.getItem('cookie-consent'); } catch { return; }
    if (consent !== 'accepted') return; // Do not load if not accepted

    // Consolidate analytics config
    const settings = adminDataService.getSettings();
    const gaId = settings.ga4MeasurementId || window.GA_MEASUREMENT_ID || import.meta.env.VITE_GA_MEASUREMENT_ID;
    if (gaId && !window.gtag) {
      // Inject GA4 script
      const script = document.createElement('script');
      script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
      script.async = true;
      document.head.appendChild(script);

      window.dataLayer = window.dataLayer || [];
      window.gtag = function() { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', gaId, { page_path: window.location.pathname, send_page_view: false });
    }
    if (gaId && window.gtag) window.gtag('consent', 'update', {
      analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
    });
    // Initialize Pinterest if configured
    const pintagId = settings.pinterestTagId || import.meta.env.VITE_PINTEREST_TAG_ID;
    if (pintagId && !window.pintrk) {
      const pScript = document.createElement('script');
      pScript.async = true;
      pScript.src = 'https://s.pinimg.com/ct/core.js';
      document.head.appendChild(pScript);
      window.pintrk = function() { window.pintrk.queue.push(Array.prototype.slice.call(arguments)); };
      window.pintrk.queue = [];
      window.pintrk.version = '3.0';
      window.pintrk('load', pintagId);
      window.pintrk('page');
    }
  }

  public initGA4(): void {
    this.initAnalytics();
  }

  public revokeOptionalAnalytics(): void {
    if (typeof window === 'undefined') return;
    try {
      if (typeof window.gtag === 'function') window.gtag('consent', 'update', {
        analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
      });
      document.querySelectorAll('script[src*="s.pinimg.com/ct/core.js"]').forEach(script => script.remove());
      window.pintrk = undefined;
      sessionStorage.removeItem('session_id');
      sessionStorage.removeItem('traffic_source');
      sessionStorage.removeItem('landing_page');
      void fetch('/api/privacy/revoke-analytics', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    } catch {}
  }

  /**
   * Track Page Views
   */
  public trackPageView(pagePath: string): void {
    try {
      if (!pagePath || pagePath.toLowerCase().startsWith('/admin')) return;
      const consent = typeof window !== 'undefined' ? localStorage.getItem('cookie-consent') : null;
      if (typeof window !== 'undefined' && typeof window.gtag === 'function' && consent === 'accepted') {
        const settings = adminDataService.getSettings();
        const gaId = settings.ga4MeasurementId || window.GA_MEASUREMENT_ID || import.meta.env.VITE_GA_MEASUREMENT_ID;
        if (gaId) {
          window.gtag('event', 'page_view', {
            page_path: pagePath,
            page_location: window.location.href,
            page_title: document.title,
          });
        }
      }
      adminDataService.recordPageView(pagePath);
    } catch (e) {
      // Non-blocking
    }
  }

  /** Send a consent-gated GA4 event without storing it as a click record. */
  public trackMeasurementEvent(eventName: string, properties: Record<string, unknown>): void {
    if (!eventName || typeof window === 'undefined' || window.location.pathname.toLowerCase().startsWith('/admin')) return;
    this.sendToGA4(eventName, {
      ...properties,
      page_path: window.location.pathname,
      page_location: window.location.href,
      device_category: window.innerWidth < 768 ? 'mobile' : 'desktop',
    });
  }

  public hasAnalyticsConsent(): boolean {
    try { return typeof window !== 'undefined' && localStorage.getItem('cookie-consent') === 'accepted'; } catch { return false; }
  }

  /**
   * UNIFIED TRACKING EVENT HANDLER
   */
  public trackEvent(event: Partial<ClickTrackingEvent>): void {
    const pagePath = event.pagePath || (typeof window !== 'undefined' ? window.location.pathname : '/');
    const source = event.source || (typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'desktop');
    
    const fullEvent: ClickTrackingEvent = {
      eventType: event.eventType || 'affiliate_click',
      toolSlug: event.toolSlug || 'unknown',
      toolName: event.toolName || 'unknown',
      ctaPosition: event.ctaPosition || 'unknown',
      targetUrl: event.targetUrl || '#',
      isAffiliate: event.isAffiliate || false,
      pagePath: pagePath,
      timestamp: event.timestamp || new Date().toISOString(),
      source: source,
      metadata: event.metadata,
    };

    try {
      const consent = typeof window !== 'undefined' ? localStorage.getItem('cookie-consent') : null;
      // The /go redirect remains the source of truth for an affiliate referral.
      // Optional browser click telemetry follows the visitor's analytics choice.
      if (consent === 'accepted') adminDataService.recordClick(fullEvent);
      
      // 2. Send to Google Analytics 4 if available
      this.sendToGA4(fullEvent.eventType!, {
        tool_slug: fullEvent.toolSlug,
        tool_name: fullEvent.toolName,
        page_path: fullEvent.pagePath,
        cta_position: fullEvent.ctaPosition,
        target_url: fullEvent.targetUrl,
        is_affiliate: fullEvent.isAffiliate,
        ...fullEvent.metadata
      });
      
      if (import.meta.env.DEV && typeof console !== 'undefined') {
        console.log(`[Tracking] ${fullEvent.eventType}:`, fullEvent);
      }
    } catch (e) {
      // Non-blocking
    }
  }

  public trackAffiliateClick(params: {
    toolSlug: string;
    toolName: string;
    ctaPosition: string;
    targetUrl: string;
    isAffiliate: boolean;
    pagePath?: string;
  }): void {
    this.trackEvent({
      eventType: 'affiliate_click',
      ...params
    });
  }

  public trackServiceClick(params: {
    servicePrompt: string;
    targetUrl: string;
    ctaPosition: string;
    pagePath?: string;
  }): void {
    this.trackEvent({
      eventType: 'service_click',
      toolSlug: 'bennietay-service',
      toolName: 'Bennie Tay Agency Services',
      ctaPosition: params.ctaPosition,
      targetUrl: params.targetUrl,
      isAffiliate: false,
      pagePath: params.pagePath,
      metadata: {
        servicePrompt: params.servicePrompt,
      }
    });
  }

  public trackClick(params: { targetUrl: string; linkText: string; context?: string; placement?: string }): void {
    try {
      if (typeof window === 'undefined' || localStorage.getItem('cookie-consent') !== 'accepted') return;
      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'click', {
          event_category: 'outbound',
          event_label: params.targetUrl,
          value: params.linkText
        });
      }
    } catch(e) {}
  }

  public trackLeadSubmit(params: {
    resourceId: string;
    resourceName: string;
    email: string;
    name?: string;
    pagePath?: string;
  }): void {
    const pagePath = params.pagePath || (typeof window !== 'undefined' ? window.location.pathname : '/');
    this.trackEvent({
      eventType: 'lead_submit',
      toolSlug: params.resourceId,
      toolName: params.resourceName,
      ctaPosition: 'lead-magnet-form',
      targetUrl: '#lead-captured',
      isAffiliate: false,
      pagePath: pagePath,
      metadata: {
        // Never forward contact details into analytics or click telemetry.
        resourceId: params.resourceId,
      }
    });
  }

  public trackLeadDownload(params: {
    resourceId: string;
    resourceName: string;
    format: string;
    pagePath?: string;
  }): void {
    this.trackEvent({
      eventType: 'lead_download',
      toolSlug: params.resourceId,
      toolName: params.resourceName,
      ctaPosition: 'lead-download-action',
      targetUrl: `#download-${params.format}`,
      isAffiliate: false,
      pagePath: params.pagePath,
      metadata: {
        format: params.format,
      }
    });
  }

  public trackArticleToProgram(params: {
    articleSlug: string;
    programSlug: string;
    ctaPosition: string;
  }): void {
    this.trackEvent({
      eventType: 'article_to_program_click',
      toolSlug: params.programSlug,
      toolName: params.programSlug.toUpperCase(),
      ctaPosition: params.ctaPosition,
      targetUrl: `/${params.programSlug}`,
      isAffiliate: false,
      pagePath: typeof window !== 'undefined' ? window.location.pathname : `/${params.articleSlug}`,
      metadata: {
        fromArticle: params.articleSlug,
        toProgram: params.programSlug,
      }
    });
  }

  public trackProgramToProgram(params: {
    fromProgram: string;
    toProgram: string;
    ctaPosition: string;
  }): void {
    this.trackEvent({
      eventType: 'program_to_program_click',
      toolSlug: params.toProgram,
      toolName: params.toProgram.toUpperCase(),
      ctaPosition: params.ctaPosition,
      targetUrl: `/${params.toProgram}`,
      isAffiliate: false,
      pagePath: typeof window !== 'undefined' ? window.location.pathname : `/${params.fromProgram}`,
      metadata: {
        fromProgram: params.fromProgram,
        toProgram: params.toProgram,
      }
    });
  }

  public trackProgramToArticle(params: {
    programSlug: string;
    articleSlug: string;
    ctaPosition: string;
  }): void {
    this.trackEvent({
      eventType: 'program_to_article_click',
      toolSlug: params.programSlug,
      toolName: params.programSlug.toUpperCase(),
      ctaPosition: params.ctaPosition,
      targetUrl: `/${params.articleSlug}`,
      isAffiliate: false,
      pagePath: typeof window !== 'undefined' ? window.location.pathname : `/${params.programSlug}`,
      metadata: {
        fromProgram: params.programSlug,
        toArticle: params.articleSlug,
      }
    });
  }

  /**
   * Helper to dispatch to gtag safely
   */
  private sendToGA4(eventName: string, params: Record<string, any>): void {
    try {
      const consent = typeof window !== 'undefined' ? localStorage.getItem('cookie-consent') : null;
      if (consent !== 'accepted') return; // Strict privacy gate
      if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        window.gtag('event', eventName, params);
      }
    } catch (e) {
      // Non-blocking
    }
  }
}

export const trackingService = new TrackingService();
