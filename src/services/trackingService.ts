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
  /**
   * Stripe return URLs contain a session_id that grants access to downloads.
   * No third-party tracking scripts may load on those sensitive URLs.
   */
  private isPrivateDeliveryPage(): boolean {
    if (typeof window === 'undefined') return false;
    const query = new URLSearchParams(window.location.search);
    return query.has('session_id') || query.has('grant');
  }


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
    if (this.isPrivateDeliveryPage()) return;
    const consent = localStorage.getItem('cookie-consent');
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
      window.gtag('config', gaId, { page_path: window.location.pathname });
    }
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

  /**
   * Consent-aware conversion events. Do not include names, email addresses,
   * download tokens or other personal data in analytics payloads.
   * Checkout starts are not sales. Purchases fire only after a verified receipt.
   */
  public trackConversion(
    eventName: 'lead_submitted' | 'free_resource_download' | 'begin_checkout' | 'purchase' | 'service_enquiry_submitted' | 'calculator_completed',
    params: Record<string, string | number | boolean> = {},
    dedupeKey?: string
  ): void {
    if (typeof window === 'undefined') return;
    const consent = localStorage.getItem('cookie-consent');
    if (consent !== 'accepted' || typeof window.gtag !== 'function') return;
    if (this.isPrivateDeliveryPage()) return;
    const permitted = Object.fromEntries(
      Object.entries(params).filter(([key, value]) =>
        /^[a-z][a-z0-9_]*$/i.test(key) &&
        !/(email|name|address|phone|token|secret|session_id|transaction_id)/i.test(key) &&
        ['string', 'number', 'boolean'].includes(typeof value)
      )
    );
    if (dedupeKey) {
      try {
        // Do not persist a Stripe session ID verbatim in browser storage.
        let fingerprint = 2166136261;
        for (const char of dedupeKey) fingerprint = Math.imul(fingerprint ^ char.charCodeAt(0), 16777619);
        const key = 'bt_converted_' + eventName + '_' + (fingerprint >>> 0).toString(36);
        if (sessionStorage.getItem(key)) return;
        this.sendToGA4(eventName, permitted);
        sessionStorage.setItem(key, '1');
        return;
      } catch {
        // Storage may be unavailable; do not block tracking.
      }
    }
    this.sendToGA4(eventName, permitted);
  }


  /**
   * Track Page Views
   */
  public trackPageView(pagePath: string): void {
    try {
      if (this.isPrivateDeliveryPage()) return;
      if (!pagePath || pagePath.toLowerCase().startsWith('/admin')) return;
      const consent = typeof window !== 'undefined' ? localStorage.getItem('cookie-consent') : null;
      if (typeof window !== 'undefined' && typeof window.gtag === 'function' && consent === 'accepted') {
        const settings = adminDataService.getSettings();
        const gaId = settings.ga4MeasurementId || window.GA_MEASUREMENT_ID || import.meta.env.VITE_GA_MEASUREMENT_ID;
        if (gaId) {
          window.gtag('config', gaId, {
            page_path: pagePath,
          });
        }
      }
      adminDataService.recordPageView(pagePath);
    } catch (e) {
      // Non-blocking
    }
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
      // 1. Save locally to admin telemetry
      adminDataService.recordClick(fullEvent);
      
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
        emailMasked: params.email.replace(/(.{2})(.*)(?=@)/, (_gp1, h, r) => h + '*'.repeat(r.length)),
        name: params.name || '',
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
