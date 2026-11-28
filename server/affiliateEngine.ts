import {expansionPrograms,expansionProgram,expandedReferralValid} from '../src/data/affiliateExpansion.ts';
import crypto from 'crypto';
import { programsRegistry } from '../src/config/programsConfig.ts';
import { serverDataStore } from './dataStore.ts';
import { resolveHostingerLink, type HostingerReferralOverride } from '../src/config/hostingerLink.ts';

type AffiliateSettingsSnapshot = {
  expiresAt: number;
  tools: Record<string, any>;
  affiliateUrls: Record<string, string>;
  hostingerReferral?: HostingerReferralOverride;
};

// Cache per Firestore client. Never reuse another database's affiliate destinations.
const affiliateSettingsCache = new WeakMap<object, AffiliateSettingsSnapshot>();
export function invalidateAffiliateSettingsCache(db: object): void { affiliateSettingsCache.delete(db); }

async function getAffiliateSettingsSnapshot(db: any): Promise<AffiliateSettingsSnapshot | null> {
  if (!db) return null;
  const cached = affiliateSettingsCache.get(db);
  if (cached && cached.expiresAt > Date.now()) return cached;
  try {
    const snap = await db.collection('admin_settings').doc('public').get();
    const publicData = snap.exists ? (snap.data() || {}) : {};
    const snapshot: AffiliateSettingsSnapshot = {
      expiresAt: Date.now() + 60_000,
      tools: publicData.tools || {},
      affiliateUrls: publicData.settings?.affiliateUrls || {},
      hostingerReferral: publicData.settings?.primaryHostingerReferral,
    };
    affiliateSettingsCache.set(db, snapshot);
    return snapshot;
  } catch (dbErr) {
    console.warn('[AffiliateEngine] Could not load tool settings from DB:', dbErr);
    return null;
  }
}

export interface OutboundClickResult {
  clickId: string;
  redirectUrl: string;
  isAffiliate: boolean;
  toolSlug: string;
  toolName: string;
  network: string;
  trackingParam: string;
}

/**
 * Validates whether a production secret or configuration value is safe and present.
 * Rejects missing/empty values and obvious placeholders containing forbidden patterns.
 * Never logs or returns the secret value itself.
 */
export function validateProductionSecret(
  keyName: string,
  value: string | undefined | null
): { valid: boolean; reason?: string } {
  if (!value || value.trim() === '') {
    return { valid: false, reason: 'Value is missing or empty' };
  }

  const trimmed = value.trim();
  const lower = trimmed.toLowerCase();

  const placeholderPatterns = [
    'your_',
    'my_',
    'replace_me',
    'replaceme',
    'changeme',
    'example',
    'dummy',
    'test',
    'placeholder',
    'insert_',
    'todo',
    'sample'
  ];

  for (const pattern of placeholderPatterns) {
    if (lower.includes(pattern)) {
      return { valid: false, reason: `Contains forbidden placeholder pattern: "${pattern}"` };
    }
  }

  return { valid: true };
}

/**
 * Validates whether a configured affiliate URL is a genuine tracking link
 * and not a placeholder, test domain, or raw naked merchant homepage.
 */
export function validateProductionAffiliateUrl(
  url: string | undefined | null,
  slug: string
): { valid: boolean; reason?: string } {
  if (!url || url.trim() === '') {
    return { valid: false, reason: 'URL is missing or empty' };
  }

  const trimmed = url.trim();
  if(expansionProgram(slug)&&!expandedReferralValid(slug,trimmed))return {valid:false,reason:'Use an eligible HTTPS merchant or recognised network customer referral URL.'};

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(trimmed);
  } catch {
    return { valid: false, reason: `Invalid URL format: "${trimmed}"` };
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return { valid: false, reason: `Protocol must be http: or https:, got: "${parsedUrl.protocol}"` };
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  const fullHref = parsedUrl.href.toLowerCase();

  // 1. Blocked dummy / test hosts
  const blockedHosts = [
    'localhost',
    '127.0.0.1',
    'example.com',
    'www.example.com',
    'test.com',
    'www.test.com',
    'mysite.com',
    'www.mysite.com',
    'yoursite.com',
    'www.yoursite.com',
    'domain.com',
    'mywebsite.com'
  ];

  if (blockedHosts.includes(hostname)) {
    return { valid: false, reason: `Forbidden test/placeholder hostname: "${hostname}"` };
  }

  // 2. Reject obvious placeholder tokens anywhere in the URL
  const placeholderPatterns = [
    'replace_me',
    'replaceme',
    'your_',
    'my_',
    'insert_',
    'changeme',
    'todo',
    'sample',
    'dummy',
    'test',
    'placeholder',
    'example'
  ];

  for (const pattern of placeholderPatterns) {
    if (fullHref.includes(pattern)) {
      return { valid: false, reason: `Contains forbidden placeholder pattern: "${pattern}"` };
    }
  }

  // 3. Reject ordinary/naked merchant homepages without tracking parameters
  const nakedMerchantDomains: Record<string, string[]> = {
    printify: ['printify.com', 'www.printify.com'],
    shopify: ['shopify.com', 'www.shopify.com'],
    leadpages: ['leadpages.com', 'www.leadpages.com'],
    printful: ['printful.com', 'www.printful.com'],
    bluehost: ['bluehost.com', 'www.bluehost.com'],
    namecheap: ['namecheap.com', 'www.namecheap.com'],
  };

  const allMerchantHosts = Object.values(nakedMerchantDomains).flat();
  const isMerchantHost = allMerchantHosts.includes(hostname);
  const isNakedRoot = (parsedUrl.pathname === '/' || parsedUrl.pathname === '') && !parsedUrl.search;

  if (isMerchantHost && isNakedRoot) {
    return {
      valid: false,
      reason: `Raw merchant homepage URL without tracking/affiliate parameters is forbidden in production: "${trimmed}"`
    };
  }

  if (isNakedRoot) {
    return {
      valid: false,
      reason: `Naked root URL without tracking/affiliate parameters is forbidden in production: "${trimmed}"`
    };
  }

  return { valid: true };
}

export interface AffiliateProgramRuntimeStatus {
  slug: string;
  name: string;
  category: string;
  isAffiliate: boolean;
  isConfigured: boolean;
  affiliateUrl: string | null;
  configSource: 'firestore' | 'environment' | 'none';
  approvalStatus: 'unverified' | 'approved' | 'paused' | 'rejected';
  verificationEvidence?: string;
  verifiedAt?: string;
  network: string;
  trackingParam: string;
  commissionRate?: number;
  commissionAmount?: number;
  bestFor?: string;
  pricingSummary?: string;
}

export async function getAffiliateProgramRuntimeStatus(db: any): Promise<AffiliateProgramRuntimeStatus[]> {
  const snapshot = db ? await getAffiliateSettingsSnapshot(db) : null;
  if(db&&!snapshot)throw Error('Affiliate configuration unavailable.');
  const customTools = snapshot?.tools || {};
  const affiliateUrls = snapshot?.affiliateUrls || {};
  const slugs = new Set([...Object.keys(programsRegistry), ...Object.keys(customTools),...expansionPrograms.map(p=>p.slug)]);
  const result: AffiliateProgramRuntimeStatus[] = [];

  for (const rawSlug of slugs) {
    const slug = String(rawSlug || '').toLowerCase().trim();
    if (!slug) continue;
    const expansion=expansionProgram(slug);
    const builtIn: any = programsRegistry[slug]||(expansion?{slug,name:expansion.name,category:expansion.category,categorySlug:'creator-tools',isAffiliate:true,standardUrl:expansion.standardUrl,bestFor:expansion.brief,network:'custom'}:undefined);
    const override: any = customTools[slug] || {};
    const merged: any = { ...(builtIn || {}), ...override };
    if (slug === 'hostinger' && builtIn) {
      const link = resolveHostingerLink(snapshot?.hostingerReferral, snapshot ? process.env.VITE_HOSTINGER_REFERRAL_URL : '');
      result.push({
        slug, name: builtIn.name, category: builtIn.categorySlug,
        isAffiliate: true, isConfigured: link.ready,
        affiliateUrl: link.ready ? link.url : null, configSource: link.source,
        approvalStatus: link.paused ? 'paused' : 'unverified',
        network: 'custom', trackingParam: '',
        bestFor: builtIn.bestFor, pricingSummary: builtIn.pricingSummary,
      });
      continue;
    }
    if (merged.isAffiliate === false) continue;

    let affiliateUrl: string | null = null;
    let configSource: AffiliateProgramRuntimeStatus['configSource'] = 'none';
    const firestoreCandidates = [override.affiliateUrl, affiliateUrls[slug]]
      .map((value) => String(value || '').trim())
      .filter(Boolean);

    for (const candidate of firestoreCandidates) {
      if (validateProductionAffiliateUrl(candidate, slug).valid) {
        affiliateUrl = candidate;
        configSource = 'firestore';
        break;
      }
    }

    if (!affiliateUrl) {
      const envCandidate = String(process.env[`AFFILIATE_${slug.toUpperCase()}`] || '').trim();
      if (validateProductionAffiliateUrl(envCandidate, slug).valid) {
        affiliateUrl = envCandidate;
        configSource = 'environment';
      }
    }

    result.push({
      slug,
      name: String(merged.name || slug),
      category: String(merged.categorySlug || merged.category || 'creator-tools'),
      isAffiliate: true,
      isConfigured: !!affiliateUrl,
      affiliateUrl,
      configSource,
      // Owner-attested approval is separate from the presence of a redirect URL.
      approvalStatus: ['approved', 'paused', 'rejected'].includes(String(override.approvalStatus)) &&
        (override.approvalStatus !== 'approved' || String(override.verificationEvidence || '').trim())
        ? override.approvalStatus : 'unverified',
      verificationEvidence: String(override.verificationEvidence || '').slice(0, 300),
      verifiedAt: String(override.verifiedAt || ''),
      network: String(merged.network || 'custom'),
      trackingParam: String(merged.trackingParam || 'subid'),
      commissionRate: Number.isFinite(Number(merged.commissionRate)) ? Number(merged.commissionRate) : undefined,
      commissionAmount: Number.isFinite(Number(merged.commissionAmount)) ? Number(merged.commissionAmount) : undefined,
      bestFor: merged.bestFor ? String(merged.bestFor) : undefined,
      pricingSummary: merged.pricingSummary ? String(merged.pricingSummary) : undefined,
    });
  }

  return result.sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Resolves the outbound affiliate URL with network-specific attribution parameters.
 * Public web visitors never access raw affiliate links directly.
 * Unknown programs or unconfigured affiliate destinations safely fallback to /tools.
 */
export async function resolveOutboundClick(
  slug: string,
  query: Record<string, any>,
  headers: Record<string, any>,
  db: any,
  FieldValue: any
): Promise<OutboundClickResult> {
  const cleanSlug = (slug || '').toLowerCase().trim();
  // Give legacy links a useful destination without proxying the direct referral.
  if (cleanSlug === 'hostinger') {
    return { clickId: '', redirectUrl: '/hostinger', isAffiliate: false, toolSlug: cleanSlug,
      toolName: 'Hostinger', network: 'custom', trackingParam: '' };
  }
  const expansion=expansionProgram(cleanSlug);
  const prog = programsRegistry[cleanSlug]||(expansion?{name:expansion.name,network:'custom',trackingParam:''}:undefined);
  let storedTool: any = null;

  // Resolve built-in and admin-created partner tools from the same server-side store.
  let destinationUrl = '';

  if (db) {
    const snapshot = await getAffiliateSettingsSnapshot(db);
    if(!snapshot)return {clickId:'',redirectUrl:expansion?.standardUrl||'/tools',isAffiliate:false,toolSlug:cleanSlug,toolName:prog?.name||cleanSlug,network:'custom',trackingParam:''};
    if (snapshot) {
      const toolOverride = snapshot.tools[cleanSlug];
      storedTool = toolOverride || null;
      // Explicit owner rejection/pausing must stop redirects and revenue leakage.
      if (toolOverride?.approvalStatus === 'paused' || toolOverride?.approvalStatus === 'rejected') {
        return { clickId: '', redirectUrl: '/tools', isAffiliate: false, toolSlug: cleanSlug,
          toolName: prog?.name || toolOverride?.name || cleanSlug,
          network: prog?.network || 'custom', trackingParam: prog?.trackingParam || 'subid' };
      }
      const settingsUrl = snapshot.affiliateUrls[cleanSlug];
      for (const rawSettingsUrl of [toolOverride?.affiliateUrl,settingsUrl].map(v=>String(v||'').trim()).filter(Boolean)) {
        const validation = validateProductionAffiliateUrl(rawSettingsUrl, cleanSlug);
        if (validation.valid) {
          destinationUrl = rawSettingsUrl;
          break;
        } else {
          console.warn(
            `[AffiliateEngine] Settings affiliate URL for "${cleanSlug}" rejected: ${validation.reason}.`
          );
        }
      }
    }
  }

  // Unknown slugs are accepted only when an admin-created tool exists in Firestore.
  if (!prog && !storedTool) {
    console.warn(`[AffiliateEngine] Rejecting unknown program slug "${cleanSlug}". Redirecting to safe internal fallback /tools.`);
    return { clickId: '', redirectUrl: '/tools', isAffiliate: false, toolSlug: cleanSlug,
      toolName: cleanSlug, network: 'custom', trackingParam: 'subid' };
  }

  // Fallback to legacy environment variable if defined
  if (!destinationUrl) {
    const envVarKey = `AFFILIATE_${cleanSlug.toUpperCase()}`;
    const rawEnvUrl = (process.env[envVarKey] || '').trim();
    if (rawEnvUrl) {
      const envValidation = validateProductionAffiliateUrl(rawEnvUrl, cleanSlug);
      if (envValidation.valid) {
        destinationUrl = rawEnvUrl;
      }
    }
  }

  // Expansion offers require a valid configured destination.
  if(expansion&&!destinationUrl){
    return {clickId:'',redirectUrl:expansion.standardUrl,isAffiliate:false,toolSlug:cleanSlug,toolName:expansion.name,network:'custom',trackingParam:''};
  }
  // 3. If neither settings nor config is valid, fail safely and redirect internally to /tools
  if (!destinationUrl) {
    console.warn(
      `[AffiliateEngine] Missing or unconfigured affiliate destination URL for program "${cleanSlug}". ` +
      `Configure it under Admin Settings (/admin). Redirecting to safe internal fallback /tools.`
    );
    return {
      clickId: '',
      redirectUrl: '/tools',
      isAffiliate: false,
      toolSlug: cleanSlug,
      toolName: prog?.name || storedTool?.name || cleanSlug,
      network: prog?.network || storedTool?.network || 'custom',
      trackingParam: prog?.trackingParam || storedTool?.trackingParam || 'subid'
    };
  }

  // 5. Generate unique immutable click ID for valid affiliate redirection
  const clickId = `clk_${cleanSlug}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  
  // Extract contextual attribution metadata. The first-party session cookie
  // connects the outbound click back to the acquisition page/source.
  const placement = (query.pos || query.placement || 'general').toString().slice(0, 120);
  const referer = (headers.referer || headers.referrer || '').toString().slice(0, 1200);
  let refererPath = '';
  let refererHost = '';
  try {
    const parsedReferer = new URL(referer);
    refererPath = parsedReferer.pathname || '/';
    refererHost = parsedReferer.hostname.toLowerCase();
  } catch {}
  const cookieHeader = (headers.cookie || '').toString();
  const cookieSessionMatch = cookieHeader.match(/(?:^|;\s*)bt_session=([^;]+)/);
  const cookieSessionId = cookieSessionMatch ? decodeURIComponent(cookieSessionMatch[1]) : '';
  const sourceArticle = (query.src || query.article || refererPath || '').toString().slice(0, 500);
  const campaign = (query.campaign || query.utm_campaign || '').toString().slice(0, 160);
  const utmMedium = (query.utm_medium || '').toString().slice(0, 120);
  const utmContent = (query.utm_content || '').toString().slice(0, 160);
  const utmTerm = (query.utm_term || '').toString().slice(0, 160);
  const sessionId = (query.sid || query.session || cookieSessionId || '').toString().slice(0, 160);
  const leadId = (query.lead_id || query.leadId || query.lid || '').toString().slice(0, 160);
  const trafficSource = (query.utm_source || query.traffic_source || '').toString().slice(0, 120);

  // Determine network and network-specific tracking parameter
  let network = prog?.network || storedTool?.network || 'custom';
  let trackingParam = prog?.trackingParam || storedTool?.trackingParam || 'subid';

  if (network === 'impact') {
    trackingParam = 'subId1';
  } else if (network === 'shareasale') {
    trackingParam = 'afftrack';
  } else if (network === 'cj') {
    trackingParam = 'sid';
  }

  // Build the network-attributed final destination URL
  const separator = destinationUrl.includes('?') ? '&' : '?';
  // Do not modify new partner tracking URLs without documented network parameter support.
  if(expansion){trackingParam='';network='custom';}
  const finalDestinationUrl = expansion?destinationUrl:`${destinationUrl}${separator}${trackingParam}=${encodeURIComponent(clickId)}`;

  // Record click event to Firestore
  try {
    const ip = (headers['x-forwarded-for'] || headers['x-real-ip'] || '127.0.0.1').toString().split(',')[0].trim();
    const ipHash = crypto.createHash('sha256').update(ip).digest('hex').substring(0, 16);

    let destinationHost = '';
    try { destinationHost = new URL(finalDestinationUrl).hostname.toLowerCase(); } catch {}
    const clickRecord = {
      clickId,
      subid: clickId,
      eventType: 'cloaked_redirect',
      toolSlug: cleanSlug,
      toolName: prog?.name || storedTool?.name || cleanSlug,
      ctaPosition: placement,
      sourceArticle,
      sourcePage: sourceArticle,
      trafficSource,
      campaign,
      utmSource: trafficSource,
      utmMedium,
      utmContent,
      utmTerm,
      sessionId,
      leadId,
      network,
      trackingParam,
      targetUrl: finalDestinationUrl,
      destinationHost,
      isAffiliate: true,
      converted: false,
      commissionAmount: 0,
      ipHash,
      referer,
      referrerHost: refererHost,
      userAgent: (headers['user-agent'] || '').toString().slice(0, 500),
      timestamp: new Date().toISOString()
    };

    // Resilient recording with automatic fallback
    // Do not make a visitor wait for Firestore analytics before leaving for
    // the merchant. The destination is already validated; click logging is
    // best-effort and can finish after the redirect response is prepared.
    void serverDataStore.recordClick(db, clickRecord).catch((logErr: unknown) => {
      console.warn('Notice in logging click:', logErr);
    });
  } catch (logErr) {
    console.warn('Notice in logging click:', logErr);
  }

  return {
    clickId,
    redirectUrl: finalDestinationUrl,
    isAffiliate: true,
    toolSlug: cleanSlug,
    toolName: prog?.name || storedTool?.name || cleanSlug,
    network,
    trackingParam
  };
}
