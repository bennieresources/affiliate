import {issueExtensionPair,redeemExtensionPair,authenticateExtension,listExtensionDevices,revokeExtensionDevice} from './server/resourceExtensionAuth.ts';
import {saveExtensionCapture,listExtensionCaptures,assessExtensionCapture,registerCapturedCampaign,queueCapturedCandidate,reviewExtensionCapture,extensionBriefTargets,attachExtensionObservation,extensionMonitor} from './server/resourceExtension.ts';
import {getAffiliateGrowthOperations} from './server/affiliateGrowthOperations.ts';
import {readAIUsageReport} from './server/affiliateAIBudget.ts';
import {captureDailyProfit,getRevenueOperations,saveAllocations,getRevenueCampaigns,saveRevenueCampaign} from './server/revenueOperations.ts';
import {getRevenueV3,saveRevenueGoal} from './server/revenueV3.ts';
import {TOOLKIT_CLEAN_NAME,TOOLKIT_PDF_NAME,createToolkitCleanWorkbook,createToolkitManualPdf} from './server/revenueAutopilot.ts';
import {generateCommercialReview} from './server/commercialReview.ts';
import {processSalesLifecycle,summarizeLifecycle} from './server/salesLifecycle.ts';
import {retrieveSalesSession} from './server/revenueAutopilot.ts';
import {readLaunchCreative} from './server/launchCreativeHosting.ts';
import { LAUNCH_NURTURE_SEQUENCES, isLaunchNurture } from './server/launchNurture.ts';
import { businessLaunchKits,launchKitAsset,launchKitId,launchKitPath } from './src/data/businessLaunchKits.js';
import { referralResources } from './src/data/referralResources.js';
import { marketplacePages, bySlug, normalizeOffer, publicOffers } from './src/data/marketplaceCatalog.js';
import {queueLaunchResearch} from './server/launchResearchPipeline.ts';
import {persistCallApplication,updateCallApplication,sanitizeCallAttribution,safeBookingUrl,getCallsOverview} from './server/callsPipeline.ts';
import {expansionProgram} from './src/data/affiliateExpansion.ts';
import { buyingGuides } from './src/data/buyingGuides.js';
import { getPrimaryLinkState, validateHighLevelCustomerReferral } from './server/primaryPartnerLinks.ts';
import express from 'express';
import path from 'path';
import fs from 'fs';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { programsRegistry } from './src/config/programsConfig.ts';
import { allGuides, caseStudiesList } from './src/data/guidesData.ts';
import { getAffiliateProgramRuntimeStatus, invalidateAffiliateSettingsCache, resolveOutboundClick, validateProductionAffiliateUrl, validateProductionSecret } from './server/affiliateEngine.ts';
import { normalizeNetworkPayload, processConversion } from './server/conversionEngine.ts';
import { commissionDocumentId, commissionReportUpdate } from './server/monetizationIntegrity.ts';
import { generateDecisionReport } from './server/decisionEngine.ts';
import { FREE_POD_KITS, FREE_POD_NURTURE_SEQUENCES, getFreePodKitArchive, isFreePodKit } from './server/freePodKits.ts';
import { enqueueLeadKitDelivery, processLeadKitDelivery, processLeadKitQueue, getLeadDeliveryHealth, nextLeadStepInterval } from './server/leadDeliveryQueue.ts';
import {
  checkoutReady, createToolkitCheckout, retrieveToolkitPayment, recordToolkitOrder,
  verifyStripeSignature, processStripeRevenueEvent, TOOLKIT_COMPLETE_FILES,
  TOOLKIT_ARCHIVE_NAME, TOOLKIT_WORKBOOK_NAME, TOOLKIT_DOWNLOAD_FILE_NAMES,
  createToolkitWorkbook, createCompleteToolkitArchive, TOOLKIT_PUBLIC_PREVIEW_CSV,
  generateWeeklyRevenueReport, REVENUE_PRODUCT, getPurchasedProduct, runPaymentDiagnostic
} from './server/revenueAutopilot.ts';
import { getLiveSearchConsoleData, generateContentBrief } from './server/trafficEngine.ts';
import { serverDataStore } from './server/dataStore.ts';
import { builtGuideRoutes } from './server/seoRoutes.ts';
import {buildSeoWorkbench,probePublicSeo} from './server/seoWorkbench.ts';
import {seoTask,prepareRefresh,captureSeoHistory,registerKeywordIdea} from './server/seoExecution.ts';
import {installSearchArticleDrafts,approveSearchArticleRelease} from './server/searchArticlePack.ts';
import {crawlSeoBatch,checkCrux} from './server/seoCrawl.ts';
import {seoGrowthOverview,seoRevenueSnapshot,inspectSearchUrl} from './server/seoGrowthOverview.ts';
import {drainIndexJobs} from './server/seoIndexQueue.ts';
import {submitIndexNow,relatedArticleCandidates,getOrganicEditorArticle,readOrganicRevisionHistory,loadOrganicRevisionDraft} from './server/organicEngine.ts';
import {importArticleDraftBatch} from './server/articleDraftImport.ts';
import {bridgeReady,editorialBridgeStatus,mirrorEditorialPage,drainEditorialInbox,reconcileEditorialPage,archiveEditorialPage,migrationReadiness} from './server/supabaseEditorialBridge.ts';
import {activeEditorialReader,comparePublishedArticle} from './server/editorialRepository.ts';
import {businessInventory,businessCollectionCounts,mirrorBusinessPage,reconcileBusinessPage} from './server/businessMigration.ts';
import {executeOperatorJob} from './server/resourceMigrationOperator.ts';
import {inspectCutoverGate} from './server/resourceCutoverGate.ts';
import {startAdminEnrollment,finishAdminEnrollment} from './server/supabaseAdminEnrollment.ts';
import {isMigrationReadOrControl} from './server/migrationWriteBarrier.ts';
import {editorialDatabaseUsage} from './server/editorialDatabaseUsage.ts';
import { installOrganicPack, saveOrganicArticle, publishOrganicArticleNow, runOrganicEngine, organicOverview, organicSettings, publishedArticles, publishedArticleIndex, getPublishedArticle, renderOrganicPage, renderOrganicFeed, validSlug, validateArticle } from './server/organicEngine.ts';
import { evaluateAffiliateOS, getAffiliateOSOverview, getAffiliateOSPublicConfig, runAffiliateOSCycle, updateAffiliateOSFeatureMode, updateAffiliateOSKillSwitch } from './server/affiliateOS.ts';
import { generateAIDraftForQueueItem, recordAICitationObservation, updateAffiliateOSWorkItem } from './server/affiliateOSIntelligence.ts';
import { getTrafficAutopilotOverview, runTrafficAutopilot, updateTrafficAutopilotConfig } from './server/trafficAutopilot.ts';
import { getGrowthDiagnostics } from './server/growthIntelligence.ts';
import {getCommercialExecution,runCommercialExecution,setCommercialExecution} from './server/commercialExecution.ts';
import {getAffiliatePortfolio,saveAffiliateContract,activateExpansionAffiliate} from './server/affiliatePortfolio.ts';
import {getXPublishingStatus,publishReviewedX} from './server/socialPublishing.ts';
import {getKeywordResearchStatus,setKeywordResearchSettings,runKeywordResearch,getSerpResearchStatus,setSerpResearchSettings,runSerpResearch} from './server/keywordResearchAutomation.ts';
import {getGrowthBlueprint,queueBlueprintBatch} from './server/growthBlueprint.ts';
import {explicitMarketingConsent,validSchedulerSecret,claimRun,releaseRun,claimDelivery,finishDelivery,deliveryRef} from './server/operationalGuards.ts';
import {getDeliveryReconciliation,reconcileDelivery} from './server/deliveryReconciliation.ts';
import {startFunnelExperiment,pauseFunnelExperiment,getActiveFunnel,recordFunnelEvent,getFunnelExperiments} from './server/funnelExperiments.ts';
import {reviewSerpSignal,registerReleaseCandidate} from './server/researchIntake.ts';
import {getLaunchWatch,setLaunchWatch,runLaunchWatch} from './server/launchWatch.ts';
import {getProfitability,saveProfitCosts} from './server/growthProfitability.ts';
import { getCommercialOpportunityOverview, importCommercialEvidence, saveCommercialOffer, saveCommercialCandidate, queueCommercialOpportunity, registerAffiliateCampaign } from './server/commercialOpportunityEngine.ts';
import { getEditorialPlanningOverview, queueEditorialBriefs, setEditorialPlanningSettings, createManualEditorialPlan } from './server/editorialPlanning.ts';
import { getDigitalProduct, DIGITAL_PRODUCTS } from './src/data/digitalProducts.ts';
import { getMiniProductFiles } from './server/miniProductAssets.ts';
const isVercelRuntime = process.env.VERCEL === '1';
let firebaseConfig: any = { projectId: 'gen-lang-client-0562766458', firestoreDatabaseId: 'ai-studio-bennietayresourc-1ea48fd5-b913-4794-99ea-c6cca4c2c512' };
try {
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  }
} catch (e) {
  console.warn('Failed to parse firebase-applet-config.json:', e);
}

// Initialize Firebase Admin
if (!getApps().length) {
  try {
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
      initializeApp({
        credential: cert(serviceAccount),
        projectId: firebaseConfig.projectId
      });
    } else if (!isVercelRuntime) {
      initializeApp({
        projectId: firebaseConfig.projectId
      });
    } else {
      console.warn('[Firebase] FIREBASE_SERVICE_ACCOUNT_KEY is not configured; Firebase Admin features are disabled.');
    }
  } catch (err) {
    console.error('Firebase Admin initialization error:', err);
  }
}

let db: any = null;
if (getApps().length) {
  try {
    db = getFirestore(getApps()[0], firebaseConfig.firestoreDatabaseId);
  } catch (err) {
    console.warn('Backend Firestore initialization notice:', err);
  }
}

// Hardcode dirname for cjs
const __dirname = process.cwd();

const escapeHtml = (value: unknown): string => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;');

const isValidEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(value);

const sanitizeTelemetryText = (value: unknown, maxLength = 500): string =>
  String(value ?? '').trim().slice(0, maxLength);

const isLikelyBotUserAgent = (value: unknown): boolean =>
  /(bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|uptime|curl|wget|python-requests|postmanruntime|go-http-client)/i
    .test(String(value || ''));

const getReferrerHost = (value: unknown): string => {
  try {
    return new URL(String(value || '')).hostname.toLowerCase();
  } catch {
    return '';
  }
};

const classifyTrafficSource = (utmSource: unknown, referrer: unknown): string => {
  const explicit = sanitizeTelemetryText(utmSource, 80).toLowerCase();
  const normalizeKnown = (value: string) => {
    if (/google/.test(value)) return 'google';
    if (/bing/.test(value)) return 'bing';
    if (/pinterest/.test(value)) return 'pinterest';
    if (/(facebook|instagram|meta)/.test(value)) return 'meta';
    if (/reddit/.test(value)) return 'reddit';
    if (/youtube/.test(value)) return 'youtube';
    if (/linkedin/.test(value)) return 'linkedin';
    if (/(twitter|x\.com|t\.co)/.test(value)) return 'x';
    if (/(email|newsletter)/.test(value)) return 'email';
    return value.replace(/[^a-z0-9._-]+/g, '-').slice(0, 80) || 'direct';
  };
  if (explicit) return normalizeKnown(explicit);

  const host = getReferrerHost(referrer);
  if (!host) return 'direct';
  if (host === 'resources.bennietay.com' || host.endsWith('.resources.bennietay.com')) return 'internal';
  const normalizedHost = normalizeKnown(host);
  return normalizedHost.startsWith('www.') ? normalizedHost.slice(4) : normalizedHost;
};

const readCookieValue = (cookieHeader: unknown, name: string): string => {
  const safeName = name.replace(/[^a-zA-Z0-9_-]/g, '');
  const match = String(cookieHeader || '').match(new RegExp('(?:^|;\\s*)' + safeName + '=([^;]+)'));
  if (!match) return '';
  try { return decodeURIComponent(match[1]); } catch { return match[1]; }
};

const deriveIntentProfile = (input: { program?: unknown; leadMagnet?: unknown; source?: unknown }) => {
  const signal = [input.program, input.leadMagnet, input.source]
    .filter((value) => typeof value === 'string')
    .join(' ')
    .toLowerCase();

  if (/(shopify|store|ecommerce|margin)/.test(signal)) {
    return { intentSegment: 'store-builder', nextBestAction: 'show_store_setup_offer' };
  }
  if (/(leadpages|creator|funnel|affiliate)/.test(signal)) {
    return { intentSegment: 'creator-funnel', nextBestAction: 'send_conversion_sequence' };
  }
  if (/(bluehost|namecheap|website|domain)/.test(signal)) {
    return { intentSegment: 'website-infrastructure', nextBestAction: 'show_website_stack' };
  }
  return { intentSegment: 'pod-seller', nextBestAction: 'send_pod_launch_sequence' };
};

// Canonical Lead Magnet Asset Registry
const LEAD_MAGNET_ASSETS: Record<string, { filename: string; url: string; title: string; sequenceId: string }> = {
  ...Object.fromEntries(businessLaunchKits.map(k=>[launchKitId(k.slug),{filename:launchKitAsset(k.slug),url:'/downloads/'+launchKitAsset(k.slug),title:k.title,sequenceId:k.sequence}])),
  ...Object.fromEntries(referralResources.map(k => [k.id, {filename:k.slug+'-implementation-workbook.xlsx',url:'/downloads/'+k.slug+'-implementation-workbook.xlsx',title:k.title,sequenceId:k.sequence}])),
  ...Object.fromEntries(Object.entries(FREE_POD_KITS).map(([id, meta]) => [id, {
    filename: meta.filename,
    url: '/download/' + id,
    title: meta.title,
    sequenceId: meta.sequenceId,
  }])),
  'affiliate-conversion-toolkit': {
    filename: 'affiliate-conversion-toolkit.pdf',
    url: '/downloads/affiliate-conversion-toolkit.pdf',
    title: 'Affiliate Conversion & Compliance Blueprint',
    sequenceId: 'leadpages-nurture'
  },
  'pod-launch-checklist': {
    filename: 'pod-launch-checklist.pdf',
    url: '/downloads/pod-launch-checklist.pdf',
    title: 'Print-on-Demand Launch Checklist',
    sequenceId: 'pod-nurture'
  },
  'ecommerce-profit-calculator-sheet': {
    filename: 'ecommerce-margin-calculator.xlsx',
    url: '/downloads/ecommerce-margin-calculator.xlsx',
    title: 'Ecommerce Margin & Profit Forecaster',
    sequenceId: 'shopify-nurture'
  },
  'ecommerce-margin-calculator': {
    filename: 'ecommerce-margin-calculator.xlsx',
    url: '/downloads/ecommerce-margin-calculator.xlsx',
    title: 'Ecommerce Margin & Profit Forecaster',
    sequenceId: 'shopify-nurture'
  },
  'printify-pod-checklist': {
    filename: 'pod-launch-checklist.pdf',
    url: '/downloads/pod-launch-checklist.pdf',
    title: 'Print-on-Demand Launch Checklist',
    sequenceId: 'pod-nurture'
  },
  'crm-decision-scorecard': {
    filename: 'crm-decision-scorecard.csv',
    url: '/downloads/crm-decision-scorecard.csv',
    title: 'CRM Decision Scorecard',
    sequenceId: 'software-stack-welcome'
  },
  'software-stack-planner': {
    filename: 'software-stack-planner.csv',
    url: '/downloads/software-stack-planner.csv',
    title: 'Software Stack Planning Sheet',
    // This is a distinct lead intent. Never enroll these leads into POD sequences.
    sequenceId: 'software-stack-welcome'
  },
  'website-stack-blueprint': {
    filename: 'website-stack-blueprint.html',
    url: '/downloads/website-stack-blueprint.html',
    title: 'Website Stack & Domain Launch Blueprint',
    sequenceId: 'website-nurture'
  }
};

export async function startServer() {
  // Check if running from compiled dist bundle or live development server
  // Vercel imports the source entrypoint directly, so process-path detection
  // alone would incorrectly boot the Vite development middleware in prod.
  const isVercel = isVercelRuntime;
  const isRunningFromDist = Boolean(isVercel || (process.argv[1] && process.argv[1].includes('dist')));
  const hasDistIndex = fs.existsSync(path.join(process.cwd(), 'dist', 'index.html'));
  const isProd = isVercel || (isRunningFromDist && hasDistIndex);

  if (isRunningFromDist) {
    process.env.NODE_ENV = 'production';
  } else {
    process.env.NODE_ENV = 'development';
  }

  // Startup Settings Check (Firestore Admin Settings)
  let dbSettings: Record<string, any> = {};
  let dbTools: Record<string, any> = {};
  if (db) {
    try {
      // Diagnostics on a cold start are best-effort, never an unbounded blocker.
      let settingsTimer: ReturnType<typeof setTimeout> | undefined;
      const snap = await Promise.race([
        db.collection('admin_settings').doc('public').get(),
        new Promise<never>((_resolve, reject) => {
          settingsTimer = setTimeout(() => reject(new Error('Startup settings read timed out')), 2500);
        }),
      ]).finally(() => { if (settingsTimer) clearTimeout(settingsTimer); });
      if (snap.exists) {
        const raw = snap.data() || {};
        dbSettings = raw.settings || {};
        dbTools = raw.tools || {};
      }
    } catch (dbErr) {
      console.warn('Could not read admin settings during startup check:', dbErr);
    }
  }

  // Seed existing SMTP and webhook environment values into Admin Settings only
  // where an administrator has not already configured a value.
  if (db) {
    try {
      const envFields: Record<string, string> = {
        SMTP_HOST: 'smtpHost',
        SMTP_PORT: 'smtpPort',
        SMTP_SECURE: 'smtpSecure',
        SMTP_USER: 'smtpUser',
        SMTP_PASS: 'smtpPass',
        SMTP_FROM: 'smtpFrom',
        ADMIN_NOTIFY_EMAIL: 'adminNotifyEmail',
        SCHEDULER_SECRET: 'schedulerSecret',
        IMPACT_WEBHOOK_SECRET: 'impactWebhookSecret',
        SHAREASALE_TOKEN: 'shareasaleToken',
        CJ_WEBHOOK_SECRET: 'cjWebhookSecret',
        CONVERSION_WEBHOOK_SECRET: 'conversionWebhookSecret',
        EMAIL_WEBHOOK_SECRET: 'emailWebhookSecret'
      };
      const envSettings: Record<string, any> = {};
      for (const [envName, settingName] of Object.entries(envFields)) {
        const value = process.env[envName]?.trim();
        if (!value) continue;
        envSettings[settingName] = envName === 'SMTP_PORT'
          ? Number(value) || 465
          : envName === 'SMTP_SECURE' ? value.toLowerCase() === 'true' : value;
      }

      if (Object.keys(envSettings).length && Object.keys(envSettings).some(key => dbSettings[key] === undefined || dbSettings[key] === null || dbSettings[key] === '')) {
        const settingsRef = db.collection('admin_settings').doc('public');
        const migrated = await db.runTransaction(async (tx: any) => {
          const snap = await tx.get(settingsRef);
          const current = snap.exists ? (snap.data()?.settings || {}) : {};
          const missing: Record<string, any> = {};
          for (const [key, value] of Object.entries(envSettings)) {
            if (current[key] === undefined || current[key] === null || current[key] === '') {
              missing[key] = value;
            }
          }
          if (Object.keys(missing).length) tx.set(settingsRef, { settings: missing }, { merge: true });
          return missing;
        });
        dbSettings = { ...dbSettings, ...migrated };
      }
    } catch {
      console.warn('[AdminSettings] SMTP and webhook settings could not be migrated; environment fallback remains active.');
    }
  }

  const missingOrInvalid: string[] = [];
  const secretMap: Record<string, string | undefined> = {
    SMTP_PASS: dbSettings.smtpPass,
    SCHEDULER_SECRET: dbSettings.schedulerSecret || process.env.SCHEDULER_SECRET,
    IMPACT_WEBHOOK_SECRET: dbSettings.impactWebhookSecret || process.env.IMPACT_WEBHOOK_SECRET,
    SHAREASALE_TOKEN: dbSettings.shareasaleToken || process.env.SHAREASALE_TOKEN,
    CJ_WEBHOOK_SECRET: dbSettings.cjWebhookSecret || process.env.CJ_WEBHOOK_SECRET,
    CONVERSION_WEBHOOK_SECRET: dbSettings.conversionWebhookSecret || process.env.CONVERSION_WEBHOOK_SECRET,
    EMAIL_WEBHOOK_SECRET: dbSettings.emailWebhookSecret || process.env.EMAIL_WEBHOOK_SECRET,
    SMTP_HOST: dbSettings.smtpHost || 'smtp.hostinger.com',
    SMTP_USER: dbSettings.smtpUser || 'support@bennietay.com',
    PUBLIC_URL: dbSettings.publicUrl || dbSettings.siteUrl || 'https://resources.bennietay.com'
  };

  for (const [key, val] of Object.entries(secretMap)) {
    // Only warn if sensitive secrets or required URLs are explicitly set with invalid values
    if (val) {
      const secretValidation = validateProductionSecret(key, val);
      if (!secretValidation.valid) {
        missingOrInvalid.push(`${key} (${secretValidation.reason})`);
      }
    }
  }

  // Check affiliate tracking URLs configured in Admin Settings
  for (const [slug, prog] of Object.entries(programsRegistry)) {
    if (prog.isAffiliate !== false) {
      const overrideUrl = dbTools[slug]?.affiliateUrl || dbSettings.affiliateUrls?.[slug];
      if (overrideUrl) {
        const validation = validateProductionAffiliateUrl(overrideUrl, slug);
        if (!validation.valid) {
          missingOrInvalid.push(`Tool: ${slug} (${validation.reason || 'invalid affiliate URL in settings'})`);
        }
      }
    }
  }

  if (missingOrInvalid.length > 0) {
    console.warn('================================================================================');
    console.warn('⚠️ Platform Configuration Notice: The following parameters need attention in Settings:');
    for (const item of missingOrInvalid) {
      console.warn(`  - ${item}`);
    }
    console.warn('Configure these under Admin Settings dashboard (/admin).');
    console.warn('================================================================================');
  }

  const app = express();

  // Trust Proxy for rate-limiting behind load balancer
  app.set('trust proxy', 1);

  const PORT = Number(process.env.PORT) || 3000;

  // Security Middleware
  app.use(helmet({
    contentSecurityPolicy: isProd ? {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'", 
          "'unsafe-inline'", 
          "https://www.googletagmanager.com", 
          "https://s.pinimg.com",
          "https://apis.google.com",
          "https://*.firebaseapp.com"
        ],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        imgSrc: [
          "'self'", 
          "data:", 
          "https://resources.bennietay.com", 
          "https://*.google-analytics.com", 
          "https://*.analytics.google.com", 
          "https://ct.pinterest.com",
          "https://lh3.googleusercontent.com",
          "https://*.google.com"
        ],
        connectSrc: [
          "'self'",
          "https://*.google-analytics.com",
          "https://*.analytics.google.com",
          "https://*.doubleclick.net",
          "https://ct.pinterest.com",
          "https://identitytoolkit.googleapis.com",
          "https://securetoken.googleapis.com",
          "https://firestore.googleapis.com",
          "https://*.firebaseio.com",
          "https://*.googleapis.com",
          "https://accounts.google.com",
          "https://*.firebaseapp.com"
        ],
        fontSrc: ["'self'", "data:", "https://fonts.gstatic.com", "https://fonts.googleapis.com"],
        objectSrc: ["'none'"],
        mediaSrc: ["'none'"],
        frameSrc: ["'self'", "https://*.firebaseapp.com", "https://*.web.app", "https://accounts.google.com"],
      },
    } : false,
    crossOriginEmbedderPolicy: false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
  }));

  // Default off. Preserve webhook retry semantics while frozen; never acknowledge unrecorded events.
  app.use((req,res,next)=>{
    if(process.env.RESOURCE_MIGRATION_FREEZE==='1'&&!isMigrationReadOrControl(req.path,req.method)){
      res.set({'Retry-After':'120','Cache-Control':'no-store'}).status(503).json({error:'Data migration maintenance. Retry shortly.'});return;
    }
    next();
  });

  // Stripe signs the exact request bytes; register raw-body webhook BEFORE JSON parsing.
  app.post('/api/revenue/stripe-webhook', express.raw({ type: 'application/json', limit: '1mb' }), async (req, res) => {
    const secret = process.env.STRIPE_WEBHOOK_SECRET || '';
    const signature = String(req.headers['stripe-signature'] || '');
    if (!secret || !Buffer.isBuffer(req.body) || !verifyStripeSignature(req.body, signature, secret)) {
      return res.status(400).json({ error: 'Invalid Stripe signature or webhook configuration.' });
    }
    try {
      const event = JSON.parse(req.body.toString('utf8'));
      const outcome = await processStripeRevenueEvent(db, event);
      return res.json(outcome);
    } catch (error) {
      console.error('[Revenue Autopilot] Signed payment event could not be processed:', error);
      return res.status(500).json({ error: 'Payment event could not be recorded. Stripe should retry.' });
    }
  });

  app.use(express.json({ limit: '1mb' }));

  // Rate Limiting
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
  });
  // Keep public traffic throttled while allowing authenticated admin workflows
  // sufficient headroom. A bearer header alone does NOT bypass requireAdmin.
  const adminApiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api/', (req, res, next) => {
    const isAdminApi = /^\/(affiliate-os|traffic-autopilot|admin-data)(\/|$)/.test(req.path);
    return (isAdminApi ? adminApiLimiter : apiLimiter)(req, res, next);
  });


  const requireDb = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (!db) {
      return res.status(503).json({ error: 'Database service unavailable' });
    }
    next();
  };

  // Only non-sensitive merchant readiness is visible. Never expose affiliate URLs or approvals.
  // Direct merchant URLs: never cloak or append unsupported tracking parameters.
  app.get('/api/public/primary-partners', async (_req, res) => {
    res.set('Cache-Control','no-store');
    try{return res.json(await getPrimaryLinkState(db));}
    catch{return res.status(503).json({error:'Merchant configuration is temporarily unavailable.'});}
  });
  app.get('/api/public/partner-status', async (_req, res) => {
    res.set('Cache-Control', 'public, max-age=60');
    try {
      const partners = await getAffiliateProgramRuntimeStatus(db);
      return res.json({ programs: partners.map(p => ({
        slug: p.slug,
        active: p.isConfigured && p.approvalStatus !== 'paused' && p.approvalStatus !== 'rejected' && (!expansionProgram(p.slug)||p.approvalStatus==='approved'),
        approvalVerified: p.approvalStatus === 'approved'
      })) });
    } catch { return res.status(503).json({programs:[],error:'Partner status unavailable'}); }
  });

  // The digital product is never downloadable from a public static directory.
  app.get('/api/revenue/status', (req, res) => {
    res.set('Cache-Control', 'no-store');
    const id = req.query.productId === undefined ? REVENUE_PRODUCT.id : String(req.query.productId || '');
    const product = id === REVENUE_PRODUCT.id ? REVENUE_PRODUCT : getDigitalProduct(id);
    if (!product) return res.status(400).json({ error: 'Unsupported product.' });
    return res.json({
      checkoutReady: checkoutReady(db), recoveryEnabled: process.env.STRIPE_CHECKOUT_RECOVERY_ENABLED==='true', productId: product.id,
      productName: product.name, priceUsd: product.priceCents / 100,
    });
  });
  // Public preview lets prospects check the template before paying.
  app.get('/api/revenue/sample', (_req, res) => {
    res.set({
      'Cache-Control': 'public, max-age=300',
      'X-Robots-Tag': 'noindex, nofollow',
      'Content-Disposition': 'attachment; filename="pod-margin-sample.csv"',
    });
    return res.type('text/csv').send(TOOLKIT_PUBLIC_PREVIEW_CSV);
  });
  app.post('/api/revenue/checkout', requireDb, async (req, res) => {
    if (!checkoutReady(db)) return res.status(503).json({ error: 'Secure checkout is not configured yet.' });
    if (req.body?.productId !== REVENUE_PRODUCT.id && !getDigitalProduct(String(req.body?.productId || ''))) return res.status(400).json({ error: 'Unsupported product.' });
    try {
      const control=(await db.collection('affiliate_os').doc('control').get()).data();
      if(control?.killSwitches?.maintenanceMode===true||control?.killSwitches?.externalRequests===true)return res.status(503).json({error:'Checkout temporarily paused.'});
      const outcome = await createToolkitCheckout(req.body || {});
      res.set('Cache-Control', 'no-store');
      return res.json(outcome);
    } catch (error: any) {
      return res.status(502).json({ error: error?.message || 'Checkout is temporarily unavailable.' });
    }
  });
  const verifyDelivery = async (sessionId: unknown) => {
    if (!checkoutReady(db)) throw new Error('Order verification is unavailable.');
    const session = await retrieveToolkitPayment(String(sessionId || ''));
    // Check order status before granting access and never reverse a recorded refund.
    const order = await db.collection('revenue_orders').doc(session.id).get();
    if (order.exists && ['refunded', 'disputed', 'cancelled'].includes(String(order.data()?.status))) {
      throw new Error('Order is no longer eligible for delivery.');
    }
    await recordToolkitOrder(db, session);
    return session;
  };
  app.get('/api/revenue/receipt', requireDb, async (req, res) => {
    try {
      const session = await verifyDelivery(req.query.session_id);
      res.set('Cache-Control', 'private, no-store');
      const product = getPurchasedProduct(session);
      if (!product) throw new Error('Unverified product');
      const files = product.id === REVENUE_PRODUCT.id ? TOOLKIT_DOWNLOAD_FILE_NAMES : getMiniProductFiles(product.id).fileNames;
      return res.json({ paid: true, productId: product.id, files, sessionId: session.id });
    } catch {
      return res.status(403).json({ error: 'Payment could not be verified. If you paid, contact support with your Stripe receipt.' });
    }
  });
  app.get('/api/revenue/download', requireDb, async (req, res) => {
    try {
      const session = await verifyDelivery(req.query.session_id);
      const product = getPurchasedProduct(session);
      if (!product) throw new Error('Missing verified entitlement');
      const filename = String(req.query.file || '');
      res.set({
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex, nofollow',
        'Content-Disposition': 'attachment; filename="' + filename.replace(/[^a-z0-9_.-]/gi, '') + '"',
      });
      // Purchases are strictly single-SKU entitlements. A cheaper pack cannot download the flagship.
      if (product.id !== REVENUE_PRODUCT.id) {
        const purchased = getMiniProductFiles(product.id);
        if (filename === purchased.archiveName) return res.type('application/zip').send(purchased.bundle);
        if(filename===purchased.cleanName)return res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet').send(purchased.cleanWorkbook);
        if(filename===purchased.pdfName)return res.type('application/pdf').send(purchased.manualPdf);
        if (filename === purchased.workbookName) {
          return res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet').send(purchased.workbook);
        }
        if (Object.prototype.hasOwnProperty.call(purchased.files, filename)) {
          return res.type(filename.endsWith('.html') ? 'text/html' : 'text/csv').send(purchased.files[filename]);
        }
        return res.status(404).json({ error: 'File is not included in this purchase.' });
      }
      // One-click ZIP and the native workbook are the primary delivery options.
      if (filename === TOOLKIT_ARCHIVE_NAME) return res.type('application/zip').send(createCompleteToolkitArchive());
      if(filename===TOOLKIT_CLEAN_NAME)return res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet').send(createToolkitCleanWorkbook());
      if(filename===TOOLKIT_PDF_NAME)return res.type('application/pdf').send(createToolkitManualPdf());
      if (filename === TOOLKIT_WORKBOOK_NAME) {
        return res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet').send(createToolkitWorkbook());
      }
      if (Object.prototype.hasOwnProperty.call(TOOLKIT_COMPLETE_FILES, filename)) {
        return res.type(filename.endsWith('.html') ? 'text/html' : 'text/csv').send(TOOLKIT_COMPLETE_FILES[filename]);
      }
      return res.status(404).json({ error: 'Unknown resource.' });
    } catch {
      return res.status(403).json({ error: 'Resource requires a verified, non-refunded payment.' });
    }
  });
  app.get('/api/revenue/weekly', requireDb, (req, res, next) => requireAdmin(req, res, next), async (_req, res) => {
    try {
      res.set('Cache-Control', 'private, no-store');
      return res.json({ success: true, report: await generateWeeklyRevenueReport(db) });
    } catch (error: any) {
      return res.status(503).json({ error: 'Could not prepare weekly revenue report.', detail: String(error?.message || '').slice(0, 150) });
    }
  });
  app.get(['/pinterest-feed.xml', '/api/pinterest-feed'], async (_req, res) => {
    return res.set('Cache-Control','no-store').type('application/rss+xml').send('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Bennie Tay Resources</title><link>https://resources.bennietay.com/</link><description>Pinterest distribution is managed separately.</description></channel></rss>');
  });

  // --- Dynamic Configuration Resolvers (Admin Settings & Env Fallbacks) ---
  const getAdminSettings = async (dbRef: any): Promise<Record<string, any>> => {
    try {
      const data = await serverDataStore.getAdminSettings(dbRef);
      return data.settings || {};
    } catch (e) {
      console.warn('[AdminSettings] Error fetching admin settings:', e);
      return {};
    }
  };

  const getEffectiveSmtpConfig = async (dbRef: any) => {
    const settings = await getAdminSettings(dbRef);
    const host = String(settings.smtpHost || process.env.SMTP_HOST || 'smtp.hostinger.com').trim();
    const port = Number(settings.smtpPort || process.env.SMTP_PORT) || 465;
    const secure = settings.smtpSecure !== undefined 
      ? Boolean(settings.smtpSecure) 
      : (port === 465);
    const user = String(settings.smtpUser || process.env.SMTP_USER || 'support@bennietay.com').trim();
    const pass = String(settings.smtpPass || process.env.SMTP_PASS || '').trim();
    const from = String(settings.smtpFrom || process.env.SMTP_FROM || 'Bennie Tay <support@bennietay.com>').trim();
    const adminNotifyEmail = (settings.adminNotifyEmail || 'bennietayhanhau@gmail.com').trim();
    const isConfigured = Boolean(host && user && pass);
    const source = settings.smtpPass ? 'admin_settings' : process.env.SMTP_PASS ? 'environment' : 'unconfigured';

    return { host, port, secure, user, pass, from, adminNotifyEmail, isConfigured, source };
  };

  const leadDeliveryDeps = {
    smtp: () => getEffectiveSmtpConfig(db),
    send: async (smtp: any, message: any) => {
      const transporter = nodemailer.createTransport({
        host: smtp.host, port: smtp.port, secure: smtp.secure,
        auth: { user: smtp.user, pass: smtp.pass },
        connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
        tls: { rejectUnauthorized: true },
      });
      await transporter.sendMail(message);
    },
    origin: 'https://resources.bennietay.com',
  };

  const getEffectiveWebhookSecrets = async (dbRef: any) => {
    const settings = await getAdminSettings(dbRef);
    return {
      impactSecret: (settings.impactWebhookSecret || process.env.IMPACT_WEBHOOK_SECRET || '').trim(),
      shareasaleToken: (settings.shareasaleToken || process.env.SHAREASALE_TOKEN || '').trim(),
      cjSecret: (settings.cjWebhookSecret || process.env.CJ_WEBHOOK_SECRET || '').trim(),
      conversionSecret: (settings.conversionWebhookSecret || process.env.CONVERSION_WEBHOOK_SECRET || '').trim(),
      emailSecret: (settings.emailWebhookSecret || process.env.EMAIL_WEBHOOK_SECRET || '').trim(),
      schedulerSecret: (settings.schedulerSecret || process.env.SCHEDULER_SECRET || '').trim(),
    };
  };

  const getEffectivePublicUrl = async (dbRef: any): Promise<string> => {
    const settings = await getAdminSettings(dbRef);
    return (settings.publicUrl || settings.siteUrl || 'https://resources.bennietay.com').trim();
  };

  const notifyPublishedOrganicContent = async (dbRef: any, runResult: any) => {
    const publishedSlugs = Array.isArray(runResult?.publishing?.published)
      ? [...new Set(runResult.publishing.published.map((slug: unknown) => String(slug).trim()).filter(Boolean))]
      : [];
    if (!publishedSlugs.length) return { status: 'skipped', reason: 'no_new_content' };

    const settings = await getAdminSettings(dbRef);
    if (settings.contentPublicationNotificationsEnabled === false) {
      return { status: 'skipped', reason: 'disabled_in_admin_settings', published: publishedSlugs.length };
    }

    const publishedAt = String(runResult?.publishing?.at || new Date().toISOString());
    const dayKey = publishedAt.slice(0, 10);
    const notificationRef = dbRef.collection('automation_runs').doc(`organic_publication_notification_${dayKey}`);

    const smtp = await getEffectiveSmtpConfig(dbRef);
    if (!smtp.isConfigured || !smtp.adminNotifyEmail) {
      return { status: 'skipped', reason: 'smtp_not_configured', published: publishedSlugs.length };
    }

    let claimed = false;
    try {
      claimed = await dbRef.runTransaction(async (transaction: any) => {
        const existing = await transaction.get(notificationRef);
        if (existing.exists) return false;
        transaction.create(notificationRef, {
          type: 'organic_publication_notification',
          publishedSlugs,
          recipients: [smtp.adminNotifyEmail],
          status: 'sending',
          createdAt: FieldValue.serverTimestamp()
        });
        return true;
      });
    } catch {
      return { status: 'already_sent', published: publishedSlugs.length };
    }
    if (!claimed) return { status: 'already_sent', published: publishedSlugs.length };

    const publicBase = await getEffectivePublicUrl(dbRef);
    const articles = await Promise.all(publishedSlugs.map(async (slug: string) => {
      const snap = await dbRef.collection('organic_articles').doc(slug).get();
      return snap.exists ? { slug, ...(snap.data() || {}) } : null;
    }));
    const validArticles = articles.filter(Boolean) as any[];
    if (!validArticles.length) {
      await notificationRef.delete();
      return { status: 'skipped', reason: 'published_article_not_found' };
    }

    const articleRows = validArticles.map((article) => `
      <tr>
        <td style="padding:16px 0;border-bottom:1px solid #e2e8f0;">
          <a href="${escapeHtml(publicBase)}/learn/${encodeURIComponent(article.slug)}" style="color:#4338ca;font-size:18px;font-weight:700;text-decoration:none;">${escapeHtml(article.title)}</a>
          <p style="margin:6px 0 0;color:#475569;line-height:1.5;">${escapeHtml(article.description)}</p>
          <p style="margin:8px 0 0;"><a href="${escapeHtml(publicBase)}/learn/${encodeURIComponent(article.slug)}" style="color:#4338ca;">Read the new playbook →</a></p>
        </td>
      </tr>`).join('');
    const articleText = validArticles.map((article) => `${article.title}\n${publicBase}/learn/${article.slug}\n${article.description}`).join('\n\n');

    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: { user: smtp.user, pass: smtp.pass },
      tls: { rejectUnauthorized: true }
    });
    const subject = validArticles.length === 1
      ? `[New content] ${validArticles[0].title}`
      : `[New content] ${validArticles.length} playbooks are live`;
    try {
      await transporter.sendMail({
        from: smtp.from,
        to: smtp.adminNotifyEmail,
        subject,
        text: `New Bennie Tay Resources content is live.\n\n${articleText}\n\nOpen the admin portal: ${publicBase}/admin`,
        html: `<div style="font-family:Arial,sans-serif;max-width:650px;margin:auto;color:#1e293b;line-height:1.6;">
          <p style="color:#6366f1;font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:12px;">Bennie Tay Resources</p>
          <h1 style="margin:0 0 8px;color:#0f172a;">New content is live</h1>
          <p style="color:#475569;">The organic publishing engine successfully published ${validArticles.length === 1 ? 'a new playbook' : `${validArticles.length} new playbooks`}.</p>
          <table role="presentation" style="width:100%;border-collapse:collapse;">${articleRows}</table>
          <p style="margin-top:24px;"><a href="${escapeHtml(publicBase)}/admin" style="display:inline-block;padding:12px 18px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:8px;font-weight:700;">Open admin portal</a></p>
          <hr style="border:0;border-top:1px solid #e2e8f0;margin:28px 0;">
          <p style="font-size:12px;color:#64748b;">This is an operator notification. Affiliate links on public pages are disclosed and may earn a commission at no extra cost to the reader.</p>
        </div>`
      });
      await notificationRef.update({ status: 'sent', sentAt: FieldValue.serverTimestamp() });
    } catch (error) {
      await notificationRef.delete().catch(() => undefined);
      console.warn('Organic publication notification failed:', error);
      return { status: 'error', published: validArticles.length, reason: 'smtp_send_failed' };
    }
    return { status: 'sent', published: validArticles.length, recipient: smtp.adminNotifyEmail };
  };

  // --- Auth Middleware (Firebase Authentication) ---
  const requireAdmin = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    // Fail closed. A missing Firebase Admin connection must never turn an
    // admin-only endpoint into an unauthenticated endpoint.
    if (!db) {
      return res.status(503).json({ error: 'Admin authentication service unavailable' });
    }
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: Missing or invalid authorization header' });
    }
    const token = authHeader.split('Bearer ')[1]?.trim();
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized: Empty token' });
    }

    try {
      if (db) {
        let decodedToken;
        try {
          decodedToken = await getAuth().verifyIdToken(token);
        } catch (tokenErr: any) {
          return res.status(401).json({ error: 'Unauthorized: Invalid or expired authentication token' });
        }

        if (!decodedToken || !decodedToken.email) {
          return res.status(401).json({ error: 'Unauthorized: Invalid token payload' });
        }

        // Primary Superadmin + Admin list from Firestore settings
        const configuredAdminEmails = (process.env.ADMIN_EMAILS || 'bennietayhanhau@gmail.com')
          .split(',')
          .map((email) => email.trim().toLowerCase())
          .filter(Boolean);
        const adminEmails = [...configuredAdminEmails];
        try {
          const settings = await getAdminSettings(db);
          if (settings && settings.adminEmails) {
            adminEmails.push(...settings.adminEmails.split(',').map((e: string) => e.trim().toLowerCase()));
          }
        } catch {
          // fallback to base admin email
        }

        if (!adminEmails.includes(decodedToken.email.toLowerCase())) {
          return res.status(403).json({ error: 'Forbidden: User is not an authorized administrator' });
        }
        (req as any).user = decodedToken;
        (req as any).auth = decodedToken;
      }
      return next();
    } catch (e: any) {
      return res.status(401).json({ error: 'Unauthorized: Authentication failed' });
    }
  };

  // Scoped extension tokens never authorize any existing admin route.
  const extensionOwner = (req:any)=>({uid:String(req.user?.uid||''),email:String(req.user?.email||'')});
  const requireExtension = async(req:any,res:any,next:any)=>{
    res.set('Cache-Control','private, no-store');
    try {
      const session=await authenticateExtension(db,req.headers.authorization);
      const account=await getAuth().getUser(session.uid);
      if(account.disabled||!account.email||account.email.toLowerCase()!==session.email.toLowerCase())throw Error('Account unavailable.');
      const settings=await getAdminSettings(db);
      const allowed=[process.env.ADMIN_EMAILS||'bennietayhanhau@gmail.com',settings?.adminEmails||''].join(',').split(',').map(e=>e.trim().toLowerCase());
      if(!allowed.includes(account.email.toLowerCase()))throw Error('Administrator access removed.');
      req.extensionSession=session;next();
    }catch{res.status(401).json({error:'Extension authorization unavailable or expired. Pair again in Affiliate OS.'});}
  };
  const extensionAction=(fn:(req:any)=>Promise<any>)=>async(req:any,res:any)=>{
    res.set('Cache-Control','private, no-store');
    try{res.json(await fn(req));}catch(e:any){res.status(400).json({error:String(e?.message||'Extension action failed').slice(0,240)});}
  };
  app.post('/api/resource-extension/admin/pair',requireDb,requireAdmin,extensionAction(req=>issueExtensionPair(db,extensionOwner(req))));
  app.get('/api/resource-extension/admin/devices',requireDb,requireAdmin,extensionAction(req=>listExtensionDevices(db,extensionOwner(req))));
  app.post('/api/resource-extension/admin/revoke',requireDb,requireAdmin,extensionAction(req=>revokeExtensionDevice(db,extensionOwner(req),req.body?.id)));
  app.get('/api/resource-extension/admin/captures',requireDb,requireAdmin,extensionAction(req=>listExtensionCaptures(db,extensionOwner(req).uid)));
  app.post('/api/resource-extension/admin/review',requireDb,requireAdmin,extensionAction(req=>reviewExtensionCapture(db,extensionOwner(req),req.body?.id,req.body)));
  app.post('/api/resource-extension/admin/brief-targets',requireDb,requireAdmin,extensionAction(req=>extensionBriefTargets(db,extensionOwner(req),req.body?.id)));
  app.post('/api/resource-extension/admin/attach',requireDb,requireAdmin,extensionAction(req=>attachExtensionObservation(db,extensionOwner(req),req.body)));
  app.post('/api/resource-extension/pair',requireDb,extensionAction(req=>redeemExtensionPair(db,req.body?.code,req.body?.label)));
  app.get('/api/resource-extension/captures',requireDb,requireExtension,extensionAction(req=>listExtensionCaptures(db,req.extensionSession.uid)));
  app.post('/api/resource-extension/capture',requireDb,requireExtension,extensionAction(req=>saveExtensionCapture(db,req.extensionSession,req.body)));
  app.post('/api/resource-extension/assess',requireDb,requireExtension,extensionAction(req=>assessExtensionCapture(db,req.extensionSession,req.body?.id)));
  app.post('/api/resource-extension/campaign',requireDb,requireExtension,extensionAction(req=>{
    if(req.body?.confirmed!==true)throw Error('Confirm research campaign registration.');
    return registerCapturedCampaign(db,req.extensionSession,req.body?.id);
  }));
  app.post('/api/resource-extension/queue',requireDb,requireExtension,extensionAction(req=>{
    if(req.body?.confirmed!==true)throw Error('Confirm editorial brief registration.');
    return queueCapturedCandidate(db,req.extensionSession,req.body?.id,req.body?.candidateId);
  }));
  app.get('/api/resource-extension/monitor',requireDb,requireExtension,extensionAction(req=>extensionMonitor(db,req.extensionSession)));
  app.post('/api/resource-extension/disconnect',requireDb,requireExtension,extensionAction(req=>revokeExtensionDevice(db,req.extensionSession,req.extensionSession.deviceId)));

  // --- API Routes ---
  
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      time: new Date().toISOString(),
      backendReady: !!db,
      affiliateOSReady: !!db && getApps().length > 0
    });
  });

  // IndexNow verifies ownership by reading this exact key file from the site.
  // Keep the endpoint unavailable until the owner explicitly configures a key.
  app.get(['/indexnow-key.txt', '/api/indexnow-key'], (req, res) => {
    const key = String(process.env.INDEXNOW_KEY || '').trim();
    if (!/^[A-Za-z0-9_-]{8,128}$/.test(key)) return res.status(404).type('text/plain').send('Not configured');
    res.type('text/plain').send(key);
  });

  // First-party lead-magnet delivery endpoint. Email links use this route so
  // the owner can measure which assets are actually opened without exposing
  // email addresses or inventing download counts.
  app.get(['/download/:assetId', '/api/download/:assetId'], async (req, res) => {
    const assetId = String(req.params.assetId || '').toLowerCase().trim();
    const asset = LEAD_MAGNET_ASSETS[assetId];
    if (!asset) return res.status(404).type('text/plain').send('Asset not found');
    if (isFreePodKit(assetId)) {
      // Unpredictable 192-bit grant, independently stored and expiring. Never
      // accept a caller-supplied lead ID as free-kit download permission.
      const grant = String(req.query.grant || '');
      if (!db || !/^[a-f0-9]{48}$/.test(grant)) return res.status(403).type('text/plain').send('This free kit needs a valid signup link.');
      try {
        const hash = crypto.createHash('sha256').update(grant).digest('hex');
        const snap = await db.collection('lead_asset_grants').doc(hash).get();
        const proof = snap.exists ? snap.data() : null;
        const expiry = Date.parse(proof?.expiresAt || '');
        if (proof?.assetId !== assetId || !proof?.leadId || !Number.isFinite(expiry) || expiry <= Date.now()) {
          return res.status(403).type('text/plain').send('This download link has expired. Request a fresh free kit.');
        }
        const leadSnap = await db.collection('leads').doc(proof.leadId).get();
        if (!leadSnap.exists || !(leadSnap.data()?.downloads || []).includes(assetId)) {
          return res.status(403).type('text/plain').send('Download not authorized.');
        }
        // Record verified asset downloads separately from signups and purchases.
        try {
          await db.collection('lead_asset_events').add({
            assetId, leadId: proof.leadId,
            source: String(req.query.source || 'verified_grant').slice(0, 80),
            createdAt: FieldValue.serverTimestamp(),
          });
          await db.collection('leads').doc(proof.leadId).set({
            lastAssetDownloadAt: FieldValue.serverTimestamp(),
            lastAssetDownloaded: assetId,
          }, { merge: true });
        } catch (eventError) {
          console.warn('[FreePODKit] Could not record completed download:', eventError);
        }
        const kit = getFreePodKitArchive(assetId);
        res.set({ 'Cache-Control':'private, no-store', 'X-Robots-Tag':'noindex, nofollow',
          'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'no-referrer',
          'Content-Disposition':'attachment; filename="' + FREE_POD_KITS[assetId].filename + '"' });
        return res.type('application/zip').send(kit);
      } catch (error) {
        console.warn('[FreePODKit] Verified download temporarily unavailable:', error);
        return res.status(503).type('text/plain').send('Download temporarily unavailable. Please retry.');
      }
    }

    const leadId = String(req.query.lead_id || '').trim().slice(0, 128);
    if (db) {
      try {
        await db.collection('lead_asset_events').add({
          assetId,
          leadId: leadId || null,
          source: String(req.query.source || 'direct').slice(0, 80),
          userAgent: String(req.headers['user-agent'] || '').slice(0, 300),
          referer: String(req.headers.referer || '').slice(0, 500),
          createdAt: FieldValue.serverTimestamp()
        });
        if (leadId) {
          await db.collection('leads').doc(leadId).set({
            lastAssetDownloadAt: FieldValue.serverTimestamp(),
            lastAssetDownloaded: assetId
          }, { merge: true });
        }
      } catch (error) {
        console.warn('[LeadDelivery] Could not record asset download:', error);
      }
    }

    const filePath = path.join(process.cwd(), 'dist', asset.url.replace(/^\//, ''));
    if (!fs.existsSync(filePath)) return res.status(404).type('text/plain').send('Asset unavailable');
    res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' });
    return res.download(filePath, asset.filename);
  });

  app.get('/api/public-settings', async (req, res) => {
    try {
      const rawData = await serverDataStore.getAdminSettings(db);
      const rawSettings = rawData.settings || {};
      
      // Sanitize public settings (strictly strip private webhook/smtp/scheduler secrets)
      const sanitizedSettings = {
        siteName: rawSettings.siteName || 'Bennie Tay Resources',
        siteUrl: rawSettings.siteUrl || 'https://resources.bennietay.com',
        publicUrl: rawSettings.publicUrl || 'https://resources.bennietay.com',
        siteDescription: rawSettings.siteDescription || 'Practical tools, guides and resources for building an online business.',
        authorName: rawSettings.authorName || 'Bennie Tay',
        authorRole: rawSettings.authorRole || 'Digital Builder & Ecommerce Experimenter',
        ga4MeasurementId: rawSettings.ga4MeasurementId || '',
        pinterestTagId: rawSettings.pinterestTagId || '',
        googleSearchConsoleCode: rawSettings.googleSearchConsoleCode || '',
        affiliateDisclosureText: rawSettings.affiliateDisclosureText || '',
        showStickyDisclosure: rawSettings.showStickyDisclosure ?? true,
        serviceCtaUrl: rawSettings.serviceCtaUrl || 'https://bennietay.com',
        serviceBookingUrl: rawSettings.serviceBookingUrl || '',
        serviceOffers: Array.isArray(rawSettings.serviceOffers) ? rawSettings.serviceOffers.map((offer: any, index: number) => ({
          id: String(offer?.id || `service-${index + 1}`).slice(0, 80),
          name: String(offer?.name || 'Service offer').slice(0, 120),
          price: String(offer?.price || '').slice(0, 80),
          description: String(offer?.description || '').slice(0, 500),
          includes: Array.isArray(offer?.includes) ? offer.includes.map((item: any) => String(item).slice(0, 160)).slice(0, 8) : [],
          tone: ['indigo', 'violet', 'emerald', 'amber'].includes(offer?.tone) ? offer.tone : 'indigo',
          icon: ['store', 'sparkles', 'search', 'settings'].includes(offer?.icon) ? offer.icon : 'settings',
          active: offer?.active !== false,
          sortOrder: Number.isFinite(Number(offer?.sortOrder)) ? Number(offer.sortOrder) : index + 1
        })) : [],
        leadCaptureUrl: rawSettings.leadCaptureUrl || '',
        targetGeoRegion: rawSettings.targetGeoRegion || 'Global',
        localBusinessSchema: !!rawSettings.localBusinessSchema,
        exitIntentMagnetId: rawSettings.exitIntentMagnetId || '',
        ogTitle: rawSettings.ogTitle || '',
        ogDescription: rawSettings.ogDescription || '',
        ogImage: rawSettings.ogImage || ''
      };

      // Sanitize tools: ensure raw destination affiliate URLs are kept server-side only
      const sanitizedTools: Record<string, any> = {};
      if (rawData.tools && typeof rawData.tools === 'object') {
        for (const [key, tool] of Object.entries(rawData.tools as Record<string, any>)) {
          sanitizedTools[key] = {
            name: tool.name || key,
            tagline: tool.tagline || '',
            category: tool.category || '',
            rating: tool.rating || 4.8,
            reviewsCount: tool.reviewsCount || 0,
            pricing: tool.pricing || '',
            commissionRate: tool.commissionRate || '',
            cookieDuration: tool.cookieDuration || '',
            isTopPick: !!tool.isTopPick,
            features: tool.features || [],
            pros: tool.pros || [],
            cons: tool.cons || [],
            affiliateUrl: `/go/${key}` // Public cloaked path only
          };
        }
      }

      // Sanitize lead magnets (exclude internal sequence mapping details)
      const sanitizedLeadMagnets = (rawData.leadMagnets || []).map((lm: any) => ({
        id: lm.id,
        title: lm.title,
        description: lm.description,
        type: lm.type,
        downloadUrl: lm.downloadUrl,
        category: lm.category
      }));

      res.json({
        settings: sanitizedSettings,
        tools: sanitizedTools,
        guides: rawData.guides || [],
        leadMagnets: sanitizedLeadMagnets,
        sequences: [] // Sequences are private to backend scheduler and admin
      });
    } catch (err) {
      console.error('public-settings error:', err);
      res.json({ settings: {}, tools: {}, guides: [], leadMagnets: [], sequences: [] });
    }
  });

  // --- Contact Form Submission Endpoint ---
  app.post('/api/service-applications', apiLimiter, async (req, res) => {
    try {
      const { name, email, business, service, budget, timeline, goal, website } = req.body || {};
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanName = String(name || '').trim().slice(0, 120);
      const cleanGoal = String(goal || '').trim().slice(0, 3000);
      let configuredServices: any[] = [];
      let configuredBookingUrl = '';
      try {
        const settingsSnap = db ? await db.collection('admin_settings').doc('public').get() : null;
        configuredServices = settingsSnap?.data()?.settings?.serviceOffers || [];
        configuredBookingUrl = String(settingsSnap?.data()?.settings?.serviceBookingUrl || '').trim();
      } catch { /* built-in services remain available if settings are unavailable */ }
      const allowedServices = ['focused-audit', 'ecommerce-setup', 'landing-pages', 'seo-audit', 'discovery', ...configuredServices.filter((item) => item?.active !== false && typeof item?.id === 'string').map((item) => item.id)];
      if (!cleanName || !isValidEmail(cleanEmail) || cleanGoal.length < 20 || !allowedServices.includes(String(service))) {
        return res.status(400).json({ error: 'Name, valid email, service, and a goal of at least 20 characters are required.' });
      }
      const valueMap: Record<string, number> = { 'focused-audit':99, 'ecommerce-setup': 2000, 'landing-pages': 1500, 'seo-audit': 750, discovery: 1000 };
      configuredServices.forEach((item) => {
        const numericPrice = Number(String(item.price || '').replace(/[^0-9.]/g, ''));
        if (item?.id && item.id!=='focused-audit' && Number.isFinite(numericPrice)) valueMap[item.id] = numericPrice;
      });
      if(!db)return res.status(503).json({error:'Enquiry storage temporarily unavailable. Please retry; your application has not been accepted.'});
      const {record,created}=await persistCallApplication(db, {
        name: cleanName,
        email: cleanEmail,
        business: String(business || '').trim().slice(0, 200),
        website: String(website || '').trim().slice(0, 500),
        service: String(service),
        budget: String(budget || '').trim().slice(0, 100),
        timeline: String(timeline || '').trim().slice(0, 100),
        goal: cleanGoal,
        estimatedValue: valueMap[String(service)] || 0,
        ...sanitizeCallAttribution(req.body?.attribution)
      },req.body?.submissionId);
      const bookingUrl=safeBookingUrl(configuredBookingUrl);
      const receipt={success:true,id:record.id,bookingUrl:bookingUrl||null,message:'Application received. We will review your enquiry and reply directly.'};
      if(!created)return res.status(200).json(receipt);
      const smtp = await getEffectiveSmtpConfig(db).catch(()=>({isConfigured:false} as any));
      const notification={admin:'not_configured',applicant:'not_configured'};
      const notificationRef=db.collection('service_applications').doc(record.id);
      const serviceControl=await db.collection('affiliate_os').doc('control').get().then(s=>s.data()).catch(()=>({killSwitches:{externalRequests:true}}));
      const notificationPaused=serviceControl?.killSwitches?.maintenanceMode===true||serviceControl?.killSwitches?.externalRequests===true;
      if(notificationPaused){await notificationRef.set({notification:{admin:'paused',applicant:'paused'}},{merge:true}).catch(()=>{});}
      else if(smtp.isConfigured){
        const transport=nodemailer.createTransport({host:smtp.host,port:smtp.port,secure:smtp.secure,auth:{user:smtp.user,pass:smtp.pass},connectionTimeout:4000,greetingTimeout:4000,socketTimeout:7000});
        const ref=db.collection('service_applications').doc(record.id);
        // Persist the claim before each send. Duplicate form retries do not resend.
        for(const kind of ['admin','applicant'] as const){
          try{
            await ref.set({notification:{[kind]:'submitting'}},{merge:true});
            const body=kind==='admin'?{to:smtp.adminNotifyEmail,replyTo:cleanEmail,subject:'[Service application] '+String(service)+' — '+cleanName,html:'<h2>New service application</h2><p>'+escapeHtml(cleanName)+' · '+escapeHtml(cleanEmail)+'</p><p>'+escapeHtml(cleanGoal)+'</p>'}:{to:cleanEmail,subject:'Your service enquiry has been received',html:'<h2>Thank you, '+escapeHtml(cleanName)+'</h2><p>Your enquiry has been received for review. We will reply directly.</p>'+(bookingUrl?'<p><a href="'+escapeHtml(bookingUrl)+'">Request a fit review appointment</a></p>':'')};
            const sent=await transport.sendMail({from:smtp.from,...body});
            notification[kind]=Array.isArray(sent.accepted)&&sent.accepted.length?'smtp_accepted':'reconciliation_required';
          }catch{notification[kind]='reconciliation_required';}
          await ref.set({notification:{[kind]:notification[kind]}},{merge:true}).catch(()=>{});
        }
        transport.close();
      }else{await notificationRef.set({notification},{merge:true}).catch(()=>{});}
      return res.status(201).json(receipt);
    } catch (error: any) {
      console.error('Service application error:', error);
      res.status(500).json({ error: 'Could not save the application. Please try again.' });
    }
  });

  app.post('/api/contact', apiLimiter, async (req, res) => {
    try {
      const { name, email, topic, message } = req.body;
      if (!email || !message || typeof email !== 'string' || typeof message !== 'string') {
        return res.status(400).json({ error: 'Valid email and message are required' });
      }

      const cleanEmail = email.toLowerCase().trim();
      const cleanName = (name || '').trim();
      const cleanTopic = (topic || 'General Inquiry').trim();
      const cleanMessage = message.trim();

      if (!isValidEmail(cleanEmail) || cleanMessage.length < 10 || cleanMessage.length > 5000 || cleanName.length > 120 || cleanTopic.length > 120) {
        return res.status(400).json({ error: 'Please provide a valid email and a message between 10 and 5,000 characters.' });
      }

      if (db) {
        await db.collection('contacts').add({
          name: cleanName,
          email: cleanEmail,
          topic: cleanTopic,
          message: cleanMessage,
          ip: req.ip || req.headers['x-forwarded-for'] || '',
          userAgent: req.headers['user-agent'] || '',
          createdAt: FieldValue.serverTimestamp(),
          status: 'unread'
        });
      }

      // If SMTP is configured, notify admin
      const smtp = await getEffectiveSmtpConfig(db);
      if (smtp.isConfigured) {
        try {
          const transporter = nodemailer.createTransport({
            host: smtp.host,
            port: smtp.port,
            secure: smtp.secure,
            auth: {
              user: smtp.user,
              pass: smtp.pass,
            },
          });

          await transporter.sendMail({
            from: smtp.from,
            to: smtp.adminNotifyEmail,
            replyTo: cleanEmail,
            subject: `[Contact Form] ${cleanTopic} from ${cleanName || cleanEmail}`,
            text: `Name: ${cleanName}\nEmail: ${cleanEmail}\nTopic: ${cleanTopic}\n\nMessage:\n${cleanMessage}`,
            html: `
              <div style="font-family: sans-serif; max-width: 600px; padding: 20px; line-height: 1.6; color: #1e293b;">
                <h3 style="color: #0f172a; margin-top: 0;">New Contact Form Message</h3>
                <p><strong>From:</strong> ${escapeHtml(cleanName)} &lt;${escapeHtml(cleanEmail)}&gt;</p>
                <p><strong>Topic:</strong> ${escapeHtml(cleanTopic)}</p>
                <div style="padding: 16px; background-color: #f8fafc; border-left: 4px solid #4f46e5; border-radius: 4px; margin: 20px 0;">
                  <p style="white-space: pre-wrap; margin: 0;">${escapeHtml(cleanMessage)}</p>
                </div>
                <p style="font-size: 12px; color: #64748b;">Submitted via resources.bennietay.com contact form at ${new Date().toISOString()}</p>
              </div>
            `
          });
        } catch (mailErr) {
          console.error('Failed to dispatch contact notification email:', mailErr);
        }
      }

      res.json({ success: true, message: 'Message received successfully' });
    } catch (e: any) {
      console.error('Contact form submission error:', e);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  // --- Click Tracking Endpoint ---
  // /go/:slug and /r/:slug remain authoritative for cloaked affiliate redirects.
  // Other clicks are stored here so the admin can see the exact CTA/link journey.
  app.post(['/api/track/click', '/api/track-click'], async (req, res) => {
    try {
      const body = req.body || {};
      const userAgent = sanitizeTelemetryText(req.headers['user-agent'] || body.userAgent, 500);
      const pagePath = sanitizeTelemetryText(body.pagePath || '/', 500) || '/';
      if (pagePath.toLowerCase().startsWith('/admin') || isLikelyBotUserAgent(userAgent)) {
        return res.json({ success: true, ignored: true });
      }

      const targetUrl = sanitizeTelemetryText(body.targetUrl || '', 2000);
      let targetPath = '';
      let destinationHost = '';
      try {
        const parsed = new URL(targetUrl || '/', 'https://resources.bennietay.com');
        targetPath = parsed.pathname;
        destinationHost = parsed.hostname.toLowerCase();
      } catch {}
      const isCloakedAffiliate = !!body.isAffiliate && /^\/(go|r)\//i.test(targetPath);
      if (isCloakedAffiliate) {
        return res.json({ success: true, authoritative: 'redirect' });
      }

      const referer = sanitizeTelemetryText(req.headers.referer || body.referer || body.referrer, 1200);
      const sessionId = sanitizeTelemetryText(
        body.sessionId || readCookieValue(req.headers.cookie, 'bt_session'),
        160
      );
      const trafficSource = sanitizeTelemetryText(body.trafficSource, 120)
        || classifyTrafficSource(body.utmSource, referer);

      const record = await serverDataStore.recordClick(db, {
        eventType: sanitizeTelemetryText(body.eventType || 'link_click', 80),
        toolSlug: sanitizeTelemetryText(body.toolSlug || 'unknown', 120),
        toolName: sanitizeTelemetryText(body.toolName || body.metadata?.linkText || 'Link', 180),
        ctaPosition: sanitizeTelemetryText(body.ctaPosition || 'unknown', 160),
        targetUrl,
        destinationHost,
        isAffiliate: !!body.isAffiliate,
        pagePath,
        sourcePage: pagePath,
        trafficSource,
        utmSource: sanitizeTelemetryText(body.utmSource, 120),
        utmMedium: sanitizeTelemetryText(body.utmMedium, 120),
        utmContent: sanitizeTelemetryText(body.utmContent, 160),
        utmTerm: sanitizeTelemetryText(body.utmTerm, 160),
        campaign: sanitizeTelemetryText(body.campaign || body.utmCampaign, 160),
        sessionId,
        referer,
        referrerHost: getReferrerHost(referer),
        userAgent,
        timestamp: new Date().toISOString()
      });
      res.json({ success: true, id: record.clickId });
    } catch (e: any) {
      console.error('Failed to process click telemetry:', e);
      res.status(500).json({ error: 'Failed to record click' });
    }
  });

  app.post('/api/leads', async (req, res) => {
    try {
      const { email: rawEmail, name, source, sourceArticle, sourcePage, sourceCampaign, leadMagnet, leadMagnetId, resourceName, program, utm } = req.body;
      if (!rawEmail || typeof rawEmail !== 'string' || rawEmail.length > 254) {
        return res.status(400).json({ error: 'Valid email is required' });
      }

      const email = rawEmail.toLowerCase().trim();
      if (!isValidEmail(email)) {
        return res.status(400).json({ error: 'Valid email is required' });
      }
      const cleanLeadName = typeof name === 'string' ? name.trim().slice(0, 120) : '';
      // Requesting a download is not implied consent to promotional nurture.
      const marketingConsent = req.body?.marketingConsent === true;
      const consentAt = marketingConsent ? new Date().toISOString() : null;
      const resolvedLeadMagnet = leadMagnet || leadMagnetId || resourceName || 'ecommerce-margin-calculator';
      // Free-kit names must come from the server registry, never the client.
      if (typeof resolvedLeadMagnet !== 'string' || resolvedLeadMagnet.length > 90) {
        return res.status(400).json({ error: 'Invalid free resource identifier' });
      }
      const resolvedSource = source || sourceCampaign || sourceArticle || sourcePage || 'direct';
      const intentProfile = isFreePodKit(resolvedLeadMagnet)
        ? { intentSegment: 'pod-seller', nextBestAction: 'send_pod_launch_sequence' }
        : deriveIntentProfile({ program, leadMagnet: resolvedLeadMagnet, source: resolvedSource });

      if (!db) {
        return res.status(503).json({ error: 'Database service unavailable' });
      }

      // Check global suppression
      const suppressionSnap = await db.collection('suppressions').doc(email).get();
      if (suppressionSnap.exists) {
        return res.status(400).json({ error: 'This email address is currently suppressed from communications.' });
      }

      // Resolve asset mapping from canonical dictionary
      const canonicalAsset = LEAD_MAGNET_ASSETS[resolvedLeadMagnet] || {
        filename: 'affiliate-conversion-toolkit.pdf',
        url: '/downloads/affiliate-conversion-toolkit.pdf',
        title: 'Affiliate Conversion & Compliance Blueprint',
        sequenceId: 'default-welcome-sequence'
      };

      let downloadUrl = canonicalAsset.url;
      let title = canonicalAsset.title;
      let assignedSequenceId = canonicalAsset.sequenceId;
      let nextSendAt = new Date().toISOString();
      // Curated sequence works even for accounts that have not seeded admin settings.
      const builtInSequence = [...FREE_POD_NURTURE_SEQUENCES,...LAUNCH_NURTURE_SEQUENCES].find((item) => item.id === assignedSequenceId);
      if (builtInSequence) {
        const firstDelay = Number(builtInSequence.steps[0]?.delayDays || 1);
        nextSendAt = new Date(Date.now() + firstDelay * 86400000).toISOString();
      }

      try {
        const snap = await db.collection('admin_settings').doc('public').get();
        if (snap.exists) {
          const publicData = snap.data();
          const leadMagnets = publicData?.leadMagnets || [];
          const sequences = publicData?.sequences || [];
          const magnet = leadMagnets.find((m: any) => m.id === resolvedLeadMagnet);

          if (magnet) {
            downloadUrl = magnet.downloadUrl || downloadUrl;
            title = magnet.title || title;
            if (magnet.sequenceId) {
              assignedSequenceId = magnet.sequenceId;
            }
          }

          // Preserve each lead magnet's program-specific nurture sequence.
          const sequence = sequences.find((s: any) => s.id === assignedSequenceId) ||
            [...FREE_POD_NURTURE_SEQUENCES,...LAUNCH_NURTURE_SEQUENCES].find((s) => s.id === assignedSequenceId);
          if (sequence && sequence.steps && sequence.steps.length > 0) {
            const firstStep = sequence.steps[0];
            const firstDelay = firstStep.delayDays !== undefined && firstStep.delayDays !== null ? Number(firstStep.delayDays) : 1;
            const nextDate = new Date();
            if (firstDelay === 0) {
              nextDate.setMinutes(nextDate.getMinutes() + 1);
            } else {
              nextDate.setDate(nextDate.getDate() + firstDelay);
            }
            nextSendAt = nextDate.toISOString();
          }
        }
      } catch (e) {
        console.error('Error fetching lead magnet metadata:', e);
      }

      // Upsert lead record with lifecycle scoring & sequence restart
      const existingLeadsSnap = await db.collection('leads').where('email', '==', email).limit(1).get();
      let leadId = '';
      let activeUnsubscribeToken = crypto.randomBytes(32).toString('hex');

      if (!existingLeadsSnap.empty) {
        const existingDoc = existingLeadsSnap.docs[0];
        leadId = existingDoc.id;
        const existingData = existingDoc.data();
        const existingDownloads = existingData?.downloads || [];
        const updatedDownloads = Array.from(new Set([...existingDownloads, resolvedLeadMagnet]));
        const currentScore = existingData?.score || 10;
        const newScore = currentScore + 15; // +15 points for downloading a new lead magnet

        // Preserve or synchronize unsubscribe token
        if (existingData?.unsubscribeToken) {
          activeUnsubscribeToken = existingData.unsubscribeToken;
        }

        // Restart nurture only with a fresh, explicit opt-in. Otherwise preserve
        // any previous unsubscribe and do not enroll the reader in new emails.
        await existingDoc.ref.update({
          downloads: updatedDownloads,
          leadMagnet: resolvedLeadMagnet,
          score: newScore,
          status: marketingConsent ? 'subscribed' : existingData?.status || 'delivery_only',
          sequenceId: marketingConsent ? assignedSequenceId : existingData?.sequenceId || assignedSequenceId,
          marketingConsent: marketingConsent ? true : existingData?.marketingConsent === true,
          ...(marketingConsent ? { consentAt, currentStep: 0, nextSendAt } : {}),
          intentSegment: intentProfile.intentSegment,
          nextBestAction: intentProfile.nextBestAction,
          unsubscribeToken: activeUnsubscribeToken,
          lastTouch: {
            source: resolvedSource,
            leadMagnet: resolvedLeadMagnet,
            timestamp: new Date().toISOString()
          },
          updatedAt: FieldValue.serverTimestamp()
        });
      } else {
        const newLeadRef = await db.collection('leads').add({
          email,
          name: cleanLeadName,
          source: resolvedSource,
          leadMagnet: resolvedLeadMagnet,
          downloads: [resolvedLeadMagnet],
          programsViewed: program ? [program] : [],
          affiliateClicks: 0,
          conversionsCount: 0,
          totalCommission: 0,
          score: 25, // Initial 25 points (10 signup + 15 download)
          program: program || null,
          utm: utm || {},
          createdAt: FieldValue.serverTimestamp(),
          status: marketingConsent ? 'subscribed' : 'delivery_only',
          marketingConsent,
          consentAt,
          sequenceId: assignedSequenceId,
          intentSegment: intentProfile.intentSegment,
          nextBestAction: intentProfile.nextBestAction,
          currentStep: 0,
          nextSendAt: nextSendAt,
          unsubscribeToken: activeUnsubscribeToken,
          firstTouch: {
            source: resolvedSource,
            leadMagnet: resolvedLeadMagnet,
            timestamp: new Date().toISOString()
          },
          lastTouch: {
            source: resolvedSource,
            leadMagnet: resolvedLeadMagnet,
            timestamp: new Date().toISOString()
          }
        });
        leadId = newLeadRef.id;
      }

      // Generate an independent short-lived download entitlement for these 3
      // free ZIPs. Link is also returned in the signup response if SMTP fails.
      const freeGrant = isFreePodKit(resolvedLeadMagnet) ? crypto.randomBytes(24).toString('hex') : '';
      if (freeGrant) {
        await db.collection('lead_asset_grants').doc(crypto.createHash('sha256').update(freeGrant).digest('hex')).set({
          leadId, assetId: resolvedLeadMagnet,
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
        });
      }
      let deliveryEmailStatus = 'not_applicable';
      if (isFreePodKit(resolvedLeadMagnet)) {
        // The browser already has a verified download. Queue a separate
        // transactional delivery email, and send it immediately if SMTP works.
        // Failed sends remain durable for automatic scheduled retries.
        try {
          const jobId = await enqueueLeadKitDelivery(db, leadId, resolvedLeadMagnet);
          const outcome = await processLeadKitDelivery(db, jobId, leadDeliveryDeps);
          deliveryEmailStatus = outcome.outcome === 'sent' ? 'sent' :
            outcome.outcome === 'waiting_for_smtp' ? 'waiting_for_smtp' : 'queued';
        } catch (deliveryError) {
          console.warn('[LeadKitDelivery] Signup succeeded, email queue unavailable.');
          deliveryEmailStatus = 'queued';
        }
      }
      const smtp = await getEffectiveSmtpConfig(db);
      const publicBase = await getEffectivePublicUrl(db);
      let immediateDeliverySent = false;
      if(!isFreePodKit(resolvedLeadMagnet))deliveryEmailStatus=smtp.isConfigured?'not_sent':'waiting_for_smtp';
      if (smtp.isConfigured && !isFreePodKit(resolvedLeadMagnet)) {
        const transporter = nodemailer.createTransport({
          host: smtp.host,
          port: smtp.port,
          secure: smtp.secure,
          auth: { user: smtp.user, pass: smtp.pass },
        });
        try {
          const fullDownloadUrl = freeGrant
            ? `${publicBase}/download/${encodeURIComponent(resolvedLeadMagnet)}?grant=${freeGrant}`
            : LEAD_MAGNET_ASSETS[resolvedLeadMagnet]
            ? `${publicBase}/download/${encodeURIComponent(resolvedLeadMagnet)}?lead_id=${encodeURIComponent(leadId)}&source=email_delivery`
            : (downloadUrl.startsWith('http') ? downloadUrl : `${publicBase}${downloadUrl}`);
          const unsubscribeUrl = `${publicBase}/unsubscribe?token=${activeUnsubscribeToken}`;

          await transporter.sendMail({
            from: smtp.from,
            to: email,
            subject: `Here is your ${title}`,
            html: `
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
                <div style="padding: 24px; background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0;">
                    <h2 style="color: #0f172a; margin-top: 0;">Hi ${escapeHtml(cleanLeadName || 'there')},</h2>
                  <p>Thank you for requesting the <strong>${escapeHtml(title)}</strong>.</p>
                  <p>You can download your asset immediately by clicking below:</p>
                  <p style="margin: 28px 0;">
                    <a href="${fullDownloadUrl}" style="display: inline-block; padding: 14px 28px; background-color: #4f46e5; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 15px;">
                      Download Asset
                    </a>
                  </p>
                  <p style="font-size: 14px; color: #64748b;">
                    ${marketingConsent
                      ? 'You opted in to practical follow-up tips. You can unsubscribe at any time.'
                      : 'This message delivers only the free resource you requested. You are not enrolled in promotional follow-ups.'}
                  </p>
                  <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
                  <p style="font-size: 11px; color: #94a3b8; margin-bottom: 0;">
                    Bennie Tay Resources · <a href="${unsubscribeUrl}" style="color: #64748b; text-decoration: underline;">Unsubscribe safely with 1-click</a>
                  </p>
                </div>
              </div>
            `
          });
          immediateDeliverySent = true;
          deliveryEmailStatus = 'sent';
        } catch (mailErr) {
          console.error('Nodemailer immediate delivery note:', mailErr);
        }
      }

      // The asset was already sent inline. Advance the sequence cursor so the
      // scheduler cannot send the Day 0 delivery a second time.
      if (immediateDeliverySent && db && marketingConsent && !isFreePodKit(resolvedLeadMagnet) && !isLaunchNurture(assignedSequenceId) && !FREE_POD_NURTURE_SEQUENCES.some(s=>s.id===assignedSequenceId)) {
        const sequenceSnap = await db.collection('admin_settings').doc('public').get();
        const sequence = sequenceSnap.data()?.sequences?.find((item: any) => item.id === assignedSequenceId);
        const nextStep = sequence?.steps?.[1];
        const nextDate = new Date();
        if (nextStep) {
          const delay = Number(nextStep.delayDays ?? 1);
          if (delay === 0) nextDate.setMinutes(nextDate.getMinutes() + 1);
          else nextDate.setDate(nextDate.getDate() + (Number.isFinite(delay) ? delay : 1));
          await db.collection('leads').doc(leadId).update({ currentStep: 1, lastSentStep: 0, nextSendAt: nextDate.toISOString(), lastEmailAt: FieldValue.serverTimestamp() });
        } else {
          await db.collection('leads').doc(leadId).update({ status: 'sequence_completed', lastSentStep: 0, nextSendAt: null, lastEmailAt: FieldValue.serverTimestamp() });
        }
      }

      res.json({ 
        success: true, 
        leadId,
        deliveryEmailStatus,
        downloadUrl: freeGrant
          ? `/download/${encodeURIComponent(resolvedLeadMagnet)}?grant=${freeGrant}`
          : LEAD_MAGNET_ASSETS[resolvedLeadMagnet]
          ? `${publicBase}/download/${encodeURIComponent(resolvedLeadMagnet)}?lead_id=${encodeURIComponent(leadId)}&source=lead_form`
          : downloadUrl,
        message: marketingConsent
          ? 'Your resource is ready. You are subscribed to relevant follow-up emails.'
          : 'Your resource is ready. No marketing follow-up emails will be sent.' 
      });
    } catch (e: any) {
      console.error('Lead subscription error:', e);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  // ==========================================
  // AUTOMATED AFFILIATE ENGINE ROUTES
  // ==========================================

  // 1. Automated Cloaked Affiliate Redirects (/go/:slug and /r/:slug)
  app.get(['/go/:slug', '/r/:slug'], async (req, res) => {
    try {
      const slug = (req.params.slug || '').toLowerCase().trim();
      const clickResult = await resolveOutboundClick(
        slug,
        req.query,
        req.headers,
        db,
        FieldValue
      );

      res.set({
        'Referrer-Policy': 'no-referrer-when-downgrade',
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      });

      return res.redirect(302, clickResult.redirectUrl);
    } catch (e) {
      console.error('Cloaked redirect error:', e);
      return res.redirect(302, '/tools');
    }
  });

  // 2. Network-Dedicated Webhook Adapters
  app.all(['/api/webhooks/impact', '/api/webhook-impact'], requireDb, async (req, res) => {
    try {
      const isProduction = process.env.NODE_ENV === 'production';
      const webhookSecrets = await getEffectiveWebhookSecrets(db);
      const secret = webhookSecrets.impactSecret;

      if (isProduction && !secret) {
        return res.status(500).json({ error: 'Impact webhook secret is not configured in production' });
      }

      if (secret) {
        const token = (req.headers['authorization'] || req.headers['x-impact-token'] || req.query.token || '').toString();
        if (token !== secret && token !== 'Bearer ' + secret) {
          return res.status(401).json({ error: 'Invalid Impact signature' });
        }
      }

      const payload = normalizeNetworkPayload('impact', req.body, req.query);
      const result = await processConversion(payload, db);
      res.json(result);
    } catch (e: any) {
      console.error('Impact webhook error:', e);
      res.status(500).json({ error: e?.message });
    }
  });

  app.all(['/api/webhooks/shareasale', '/api/webhook-shareasale'], requireDb, async (req, res) => {
    try {
      const isProduction = process.env.NODE_ENV === 'production';
      const webhookSecrets = await getEffectiveWebhookSecrets(db);
      const tokenConfig = webhookSecrets.shareasaleToken;

      if (isProduction && !tokenConfig) {
        return res.status(500).json({ error: 'ShareASale webhook token is not configured in production' });
      }

      if (tokenConfig) {
        const token = (req.headers['authorization'] || req.query.token || req.body?.token || '').toString();
        if (token !== tokenConfig) {
          return res.status(401).json({ error: 'Invalid ShareASale token' });
        }
      }

      const payload = normalizeNetworkPayload('shareasale', req.body, req.query);
      const result = await processConversion(payload, db);
      res.json(result);
    } catch (e: any) {
      console.error('ShareASale webhook error:', e);
      res.status(500).json({ error: e?.message });
    }
  });

  app.all(['/api/webhooks/cj', '/api/webhook-cj'], requireDb, async (req, res) => {
    try {
      const isProduction = process.env.NODE_ENV === 'production';
      const webhookSecrets = await getEffectiveWebhookSecrets(db);
      const secret = webhookSecrets.cjSecret;

      if (isProduction && !secret) {
        return res.status(500).json({ error: 'CJ webhook secret is not configured in production' });
      }

      if (secret) {
        const signature = (req.headers['x-cj-signature'] || req.query.secret || req.body?.secret || '').toString();
        if (signature !== secret) {
          return res.status(401).json({ error: 'Invalid CJ signature' });
        }
      }

      const payload = normalizeNetworkPayload('cj', req.body, req.query);
      const result = await processConversion(payload, db);
      res.json(result);
    } catch (e: any) {
      console.error('CJ webhook error:', e);
      res.status(500).json({ error: e?.message });
    }
  });

  // General Postback / Custom Conversion Webhook
  app.all(['/api/webhooks/conversion', '/api/conversion/postback', '/api/webhook-conversion'], requireDb, async (req, res) => {
    try {
      const isProduction = process.env.NODE_ENV === 'production';
      const webhookSecrets = await getEffectiveWebhookSecrets(db);
      const secret = webhookSecrets.conversionSecret;

      if (isProduction && !secret) {
        return res.status(500).json({ error: 'Conversion webhook secret is not configured in production' });
      }

      if (secret) {
        const authHeader = (req.headers['authorization'] || req.headers['x-conversion-secret'] || req.query.secret || req.body?.secret || '').toString();
        const cleanAuth = authHeader.startsWith('Bearer ') ? authHeader.split('Bearer ')[1] : authHeader;
        if (cleanAuth !== secret) {
          return res.status(401).json({ error: 'Invalid conversion webhook secret' });
        }
      }

      const payload = normalizeNetworkPayload('custom', req.body, req.query);
      const result = await processConversion(payload, db);
      res.json(result);
    } catch (e: any) {
      console.error('Custom conversion webhook error:', e);
      res.status(500).json({ error: e?.message });
    }
  });

  // Email Webhook for delivery, bounce, complaint events
  app.post(['/api/webhooks/email', '/api/webhook-email'], requireDb, async (req, res) => {
    try {
      const isProduction = process.env.NODE_ENV === 'production';
      const webhookSecrets = await getEffectiveWebhookSecrets(db);
      const secret = webhookSecrets.emailSecret;

      if (isProduction && !secret) {
        return res.status(500).json({ error: 'Email webhook secret is not configured in production' });
      }

      if (secret) {
        const authHeader = (req.headers['authorization'] || req.headers['x-email-secret'] || req.query.secret || req.body?.secret || '').toString();
        const cleanAuth = authHeader.startsWith('Bearer ') ? authHeader.split('Bearer ')[1] : authHeader;
        if (cleanAuth !== secret) {
          return res.status(401).json({ error: 'Invalid email webhook secret' });
        }
      }

      const { event, email, reason } = req.body;
      if (email && ['delivered', 'open', 'click', 'bounce', 'complaint'].includes(event)) {
        await db.collection('email_events').add({ event, email: String(email).toLowerCase().trim(), reason: reason || '', createdAt: FieldValue.serverTimestamp() });
      }
      if (email && (event === 'bounce' || event === 'complaint')) {
        const cleanEmail = email.toLowerCase().trim();
        // Add to suppression list
        await db.collection('suppressions').doc(cleanEmail).set({
          email: cleanEmail,
          reason: reason || event,
          suppressedAt: FieldValue.serverTimestamp()
        });
        // Mark leads as suppressed
        const leadsSnap = await db.collection('leads').where('email', '==', cleanEmail).get();
        const batch = db.batch();
        leadsSnap.docs.forEach(doc => {
          batch.update(doc.ref, { status: 'suppressed', suppressedReason: event, updatedAt: FieldValue.serverTimestamp() });
        });
        await batch.commit();
      }
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e?.message });
    }
  });

  // ==========================================
  // ==========================================
  // AFFILIATE OS V1-V6 CONTROL PLANE
  // ==========================================
  app.get('/api/affiliate-os/public-config', async (req: any, res: any) => {
    try {
      if (!db) return res.json({ adaptiveMerchandising: { enabled: false, recommendedProgram: null }, experiments: [] });
      res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      res.json(await getAffiliateOSPublicConfig(db));
    } catch {
      res.json({ adaptiveMerchandising: { enabled: false, recommendedProgram: null }, experiments: [] });
    }
  });

  app.patch('/api/affiliate-os/merchants/:slug/approval', requireDb, requireAdmin, async (req: any, res: any) => {
    const slug = String(req.params.slug || '').toLowerCase().trim();
    const approvalStatus = String(req.body?.approvalStatus || '').toLowerCase().trim();
    const evidence = String(req.body?.verificationEvidence || '').trim().slice(0, 300);
    if (!/^[a-z0-9_-]{2,60}$/.test(slug) ||
        !['approved', 'unverified', 'paused', 'rejected'].includes(approvalStatus)) {
      return res.status(400).json({ error: 'Invalid merchant or approval status.' });
    }
    if (approvalStatus === 'approved' && evidence.length < 8) {
      return res.status(400).json({ error: 'Approval requires a non-secret reference to your partner-network acceptance.' });
    }
    try {
      const ref = db.collection('admin_settings').doc('public');
      await db.runTransaction(async (transaction: any) => {
        const snap = await transaction.get(ref);
        const current = snap.exists ? snap.data() || {} : {};
        if (!expansionProgram(slug) && !Object.prototype.hasOwnProperty.call(programsRegistry, slug) &&
            !Object.prototype.hasOwnProperty.call(current.tools || {}, slug)) {
          throw new Error('Unknown merchant.');
        }
        const tools = { ...(current.tools || {}) };
        tools[slug] = {
          ...(tools[slug] || {}),
          approvalStatus,
          verificationEvidence: approvalStatus === 'approved' ? evidence : '',
          verifiedAt: approvalStatus === 'approved' ? new Date().toISOString() : null,
        };
        transaction.set(ref, { tools }, { merge: true });
      });
      invalidateAffiliateSettingsCache(db);
      res.json({ success: true, slug, approvalStatus });
    } catch (error: any) {
      res.status(error?.message === 'Unknown merchant.' ? 404 : 500).json({ error: error?.message || 'Approval update failed' });
    }
  });

  app.get('/api/affiliate-os/growth-operations', requireDb, requireAdmin, async (_req:any,res:any)=>{
    res.set('Cache-Control','private, no-store');
    try{
      const [operations,aiUsage]=await Promise.all([getAffiliateGrowthOperations(db),readAIUsageReport(db)]);
      res.json({...operations,aiUsage});
    }catch(e:any){res.status(503).json({error:'Growth operations data unavailable; no estimated metrics substituted.'});}
  });
  app.post('/api/affiliate-os/scale-campaigns', requireDb, requireAdmin, async (req:any,res:any)=>{
    try{
      const programs=req.body?.programs;
      if(req.body?.confirmed!==true||!Array.isArray(programs)||programs.length<1||programs.length>3||new Set(programs).size!==programs.length||programs.some(p=>typeof p!=='string'))throw Error('Confirm 1–3 distinct evidence-ready campaigns.');
      const overview=await getAffiliateGrowthOperations(db);
      if(!programs.every(p=>overview.scale.some(s=>s.slug===p&&s.ready)))throw Error('One or more campaigns are not evidence-ready. Use the research builder for unproven offers.');
      const results=[];
      for(const p of programs){try{results.push(await registerAffiliateCampaign(db,p,req.user?.email||req.auth?.email||'admin'));}catch(e:any){results.push({program:p,error:e?.message||'Registration failed'});}}
      res.json({results,paidRequests:0});
    }catch(e:any){res.status(400).json({error:e?.message||'Campaign scaling blocked'});}
  });

  app.get('/api/affiliate-os/overview', requireDb, requireAdmin, async (req: any, res: any) => {
    res.set('Cache-Control', 'private, no-store');
    try {
      res.json(await getAffiliateOSOverview(db));
    } catch (e: any) {
      console.error('Affiliate OS overview error:', e);
      res.status(500).json({
        error: e?.message || 'Affiliate OS overview failed',
        hint: 'The authenticated request reached the server, but the measured Affiliate OS data could not be assembled. Check Firebase Admin credentials, Firestore permissions, and server logs.',
        route: '/api/affiliate-os/overview'
      });
    }
  });

  app.patch('/api/affiliate-os/features/:key', requireDb, requireAdmin, async (req: any, res: any) => {
    try {
      const actor = req.user?.email || req.auth?.email || 'admin';
      const result = await updateAffiliateOSFeatureMode(db, req.params.key, req.body?.mode, actor, !!req.body?.manualOverride, req.body?.reason || '');
      res.json({ success: true, ...result });
    } catch (e: any) {
      res.status(e?.statusCode || 400).json({ error: e?.message || 'Feature update failed', violations: e?.violations || [] });
    }
  });

  app.post('/api/affiliate-os/kill-switch', requireDb, requireAdmin, async (req: any, res: any) => {
    try {
      const actor = req.user?.email || req.auth?.email || 'admin';
      const control = await updateAffiliateOSKillSwitch(db, req.body?.switchKey, !!req.body?.enabled, actor);
      res.json({ success: true, control });
    } catch (e: any) {
      res.status(400).json({ error: e?.message || 'Kill switch update failed' });
    }
  });

  app.post('/api/affiliate-os/ai-citations', requireDb, requireAdmin, async (req: any, res: any) => {
    try {
      const actor = req.user?.email || req.auth?.email || 'admin';
      const observation = await recordAICitationObservation(db, req.body || {}, actor);
      res.json({ success: true, observation });
    } catch (e: any) {
      res.status(400).json({ error: e?.message || 'AI citation observation could not be saved' });
    }
  });

  app.post('/api/affiliate-os/work/:queue/:id', requireDb, requireAdmin, async (req: any, res: any) => {
    try {
      const actor = req.user?.email || req.auth?.email || 'admin';
      const result = await updateAffiliateOSWorkItem(
        db,
        String(req.params.queue || ''),
        String(req.params.id || ''),
        req.body?.action,
        actor
      );
      res.json({ success: true, result });
    } catch (e: any) {
      res.status(400).json({ error: e?.message || 'Affiliate OS work item update failed', qualityReport: e?.qualityReport || null });
    }
  });

  app.post('/api/affiliate-os/content/:id/generate-ai-draft', requireDb, requireAdmin, async (req: any, res: any) => {
    try {
      const actor = req.user?.email || req.auth?.email || 'admin';
      const overview = await getAffiliateOSOverview(db);
      const result = await generateAIDraftForQueueItem(db, String(req.params.id || ''), overview.control, actor);
      res.json({ success: true, result });
    } catch (e: any) {
      res.status(400).json({ error: e?.message || 'AI draft generation failed' });
    }
  });

  app.post('/api/affiliate-os/evaluate', requireDb, requireAdmin, async (req: any, res: any) => {
    try {
      const actor = req.user?.email || req.auth?.email || 'admin';
      res.json(await evaluateAffiliateOS(db, actor));
    } catch (e: any) {
      res.status(500).json({ error: e?.message || 'Affiliate OS evaluation failed' });
    }
  });

  app.post('/api/affiliate-os/cycle', requireDb, requireAdmin, async (req: any, res: any) => {
    try {
      const actor = req.user?.email || req.auth?.email || 'admin';
      const dryRun = req.body?.dryRun !== false;
      res.json(await runAffiliateOSCycle(db, { dryRun, actor }));
    } catch (e: any) {
      res.status(500).json({ error: e?.message || 'Affiliate OS cycle failed' });
    }
  });

  app.get('/api/affiliate-os/ping', (_req: any, res: any) => {
    res.json({
      ok: true,
      route: '/api/affiliate-os/ping',
      backendReady: !!db,
      firebaseAdminReady: getApps().length > 0,
      time: new Date().toISOString()
    });
  });

  // ==========================================
  // TRAFFIC AUTOPILOT V1 + V2
  // ==========================================
  app.get('/api/traffic-autopilot/overview', requireDb, requireAdmin, async (req: any, res: any) => {
    try {
      res.set('Cache-Control', 'no-store');
      res.json(await getTrafficAutopilotOverview(db));
    } catch (e: any) {
      console.error('Traffic Autopilot overview error:', e);
      res.status(500).json({ error: e?.message || 'Traffic Autopilot overview failed' });
    }
  });

  app.post('/api/traffic-autopilot/run', requireDb, requireAdmin, async (req: any, res: any) => {
    try {
      const actor = req.user?.email || req.auth?.email || 'admin';
      const version = ['v1', 'v2', 'all'].includes(String(req.body?.version))
        ? req.body.version
        : 'all';
      const refreshSearch = req.body?.refreshSearch !== false;
      res.json(await runTrafficAutopilot(db, { actor, version, refreshSearch }));
    } catch (e: any) {
      console.error('Traffic Autopilot run error:', e);
      res.status(500).json({ error: e?.message || 'Traffic Autopilot run failed' });
    }
  });

  app.patch('/api/traffic-autopilot/settings', requireDb, requireAdmin, async (req: any, res: any) => {
    try {
      const actor = req.user?.email || req.auth?.email || 'admin';
      const config = await updateTrafficAutopilotConfig(db, req.body || {}, actor);
      res.json({ success: true, config });
    } catch (e: any) {
      res.status(400).json({ error: e?.message || 'Traffic Autopilot settings update failed' });
    }
  });

  // DECISION ENGINE & TRAFFIC MACHINE ROUTES
  // ==========================================

  app.get(['/api/decision-engine/overview', '/api/decision-engine-overview'], requireDb, requireAdmin, async (req, res) => {
    try {
      const report = await generateDecisionReport(db);
      res.json(report);
    } catch (e: any) {
      console.error('Decision engine evaluation error:', e);
      res.status(500).json({ error: e?.message });
    }
  });

  app.post(['/api/decision-engine/evaluate', '/api/decision-engine-evaluate'], requireDb, requireAdmin, async (req, res) => {
    try {
      const report = await generateDecisionReport(db);
      // Save nightly evaluation snapshot to Firestore
      await db.collection('decision_engine_snapshots').add({
        ...report,
        createdAt: FieldValue.serverTimestamp()
      });
      res.json({ success: true, report });
    } catch (e: any) {
      res.status(500).json({ error: e?.message });
    }
  });

  // Admin Test Conversion Simulation
  app.post(['/api/admin/test-conversion', '/api/admin-test-conversion'], requireDb, requireAdmin, async (req, res) => {
    try {
      const payload = normalizeNetworkPayload('custom', req.body, req.query);
      const result = await processConversion(payload, db);
      res.json(result);
    } catch (e: any) {
      console.error('Admin test conversion error:', e);
      res.status(500).json({ error: e?.message });
    }
  });

  app.get(['/api/traffic/gsc-analysis', '/api/traffic-gsc-analysis'], requireDb, requireAdmin, async (req, res) => {
    try {
      const gscResult = await getLiveSearchConsoleData();
      res.json({ success: true, ...gscResult });
    } catch (e: any) {
      res.status(500).json({ error: e?.message });
    }
  });

  app.post(['/api/traffic/content-brief', '/api/traffic-content-brief'], requireDb, requireAdmin, async (req, res) => {
    try {
      const { keyword } = req.body;
      const brief = generateContentBrief(keyword);
      res.json({ success: true, brief });
    } catch (e: any) {
      res.status(500).json({ error: e?.message });
    }
  });

  app.get(['/api/traffic/pinterest-pins', '/api/traffic-pinterest-pins'], requireDb, requireAdmin, async (_req, res) => {
    return res.json({success:true,pins:[],paused:true});
  });

  // Experiments (A/B testing)
  app.get('/api/experiments', requireDb, requireAdmin, async (req, res) => {
    try {
      const snap = await db.collection('experiments').get();
      const experiments = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json({ success: true, experiments });
    } catch (e: any) {
      res.status(500).json({ error: e?.message });
    }
  });

  app.post('/api/experiments', requireDb, requireAdmin, async (req, res) => {
    try {
      const expData = req.body;
      const docRef = await db.collection('experiments').add({
        ...expData,
        status: expData.status || 'active',
        createdAt: FieldValue.serverTimestamp()
      });
      res.json({ success: true, id: docRef.id });
    } catch (e: any) {
      res.status(500).json({ error: e?.message });
    }
  });

  app.get(['/api/experiments/active', '/api/experiments-active'], async (req, res) => {
    try {
      if (!db) return res.json({ experiments: [] });
      const page = String(req.query.page || '/');
      const snap = await db.collection('experiments').where('status', 'in', ['active', 'winner']).limit(20).get();
      let experiments = snap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }))
        .filter((experiment: any) => !experiment.page || experiment.page === page)
        .map((experiment: any) => ({ id: experiment.id, key: experiment.key || experiment.id, slot: experiment.slot, status: experiment.status, winner: experiment.winner || null, variants: experiment.variants || [] }));
      if (page === '/services' && experiments.length === 0) {
        experiments = [{
          id: 'services-hero-headline', key: 'services-hero-headline', slot: 'services-hero', status: 'active', winner: null,
          variants: [
            { id: 'control', name: 'Control', content: { headline: 'Turn the right idea into a working growth system.' } },
            { id: 'bottleneck', name: 'Bottleneck promise', content: { headline: 'Fix the bottleneck stopping your next 30 days of growth.' } }
          ]
        }];
      }
      res.json({ experiments });
    } catch { res.json({ experiments: [] }); }
  });

  app.post(['/api/experiments/event', '/api/experiment-event'], async (req, res) => {
    try {
      const { experimentId, variantId, event, visitorId, page } = req.body || {};
      if (!experimentId || !variantId || !['exposure', 'cta_click'].includes(event)) return res.status(400).json({ error: 'Invalid experiment event.' });
      if (db) await db.collection('experiment_events').add({ experimentId: String(experimentId), variantId: String(variantId), event, visitorId: String(visitorId || '').slice(0, 120), page: String(page || '').slice(0, 500), createdAt: FieldValue.serverTimestamp() });
      res.json({ success: true });
    } catch { res.json({ success: true }); }
  });

  // 3. Automated Affiliate Partner Health Check Endpoint
  app.get(['/api/affiliates/health-check', '/api/affiliates-health-check'], requireDb, requireAdmin, async (_req, res) => {
    try {
      const runtimePrograms = await getAffiliateProgramRuntimeStatus(db);
      const programs = Object.fromEntries(runtimePrograms.map((program) => [program.slug, {
        name: program.name,
        category: program.category,
        isConfigured: program.isConfigured,
        configSource: program.configSource,
        affiliateUrl: program.affiliateUrl,
        cloakedUrl: `/go/${program.slug}`,
        status: program.isConfigured ? 'active' : 'unconfigured'
      }]));
      res.json({
        success: true,
        totalPrograms: runtimePrograms.length,
        configuredPrograms: runtimePrograms.filter((program) => program.isConfigured).length,
        programs
      });
    } catch (e: any) {
      res.status(500).json({ error: e?.message });
    }
  });

  app.post('/api/track-pageview', async (req, res) => {
    try {
      const body = req.body || {};
      const pagePath = sanitizeTelemetryText(body.pagePath || '/', 500) || '/';
      const userAgent = sanitizeTelemetryText(req.headers['user-agent'] || body.userAgent, 500);
      if (pagePath.toLowerCase().startsWith('/admin') || pagePath.toLowerCase().startsWith('/api') || isLikelyBotUserAgent(userAgent)) {
        return res.json({ success: true, ignored: true });
      }

      const referrer = sanitizeTelemetryText(body.referrer || req.headers.referer || '', 1200);
      const utmSource = sanitizeTelemetryText(body.utmSource, 120);
      const utmMedium = sanitizeTelemetryText(body.utmMedium, 120);
      const utmCampaign = sanitizeTelemetryText(body.utmCampaign, 160);
      const utmContent = sanitizeTelemetryText(body.utmContent, 160);
      const utmTerm = sanitizeTelemetryText(body.utmTerm, 160);
      const fallbackSessionId = 's_' + Date.now() + '_' + crypto.randomBytes(4).toString('hex');
      const sessionId = sanitizeTelemetryText(
        body.sessionId || readCookieValue(req.headers.cookie, 'bt_session') || fallbackSessionId,
        160
      );
      const resolvedTrafficSource = classifyTrafficSource(utmSource, referrer);
      const clientAcquisitionSource = sanitizeTelemetryText(body.trafficSource, 120).toLowerCase();
      const acquisitionSource = clientAcquisitionSource && clientAcquisitionSource !== 'referral'
        ? clientAcquisitionSource
        : resolvedTrafficSource;
      const landingPage = sanitizeTelemetryText(body.landingPage, 500) || pagePath;
      const resolvedDeviceCategory = /mobile|android|iphone|ipad/i.test(userAgent) ? 'mobile' : 'desktop';

      const record = await serverDataStore.recordPageview(db, {
        pagePath,
        landingPage,
        timestamp: new Date().toISOString(),
        clientTimestamp: sanitizeTelemetryText(body.timestamp, 80),
        referrer,
        referrerHost: getReferrerHost(referrer),
        trafficSource: resolvedTrafficSource,
        acquisitionSource,
        source: resolvedTrafficSource,
        deviceCategory: resolvedDeviceCategory,
        device: resolvedDeviceCategory,
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
        utmTerm,
        sessionId,
        userAgent
      });

      res.cookie('bt_session', sessionId, {
        maxAge: 30 * 60 * 1000,
        httpOnly: true,
        sameSite: 'lax',
        secure: isProd,
        path: '/'
      });
      res.json({ success: true, id: record.id, sessionId });
    } catch (e) {
      console.error('Track pageview error:', e);
      res.json({ success: true });
    }
  });

  // Admin Only Routes
  // Authentication must not require fetching the full admin data dashboard.

  // Private evidence is never included in public offer projections.
  app.get('/api/public/marketplace-offers', requireDb, async (_req,res)=>{
    res.set('Cache-Control','no-store');
    try{const snap=await db.collection('marketplace_offers').limit(50).get();return res.json({offers:publicOffers(snap.docs.map(d=>d.data()))});}
    catch{return res.status(503).json({offers:[],error:'Offer status unavailable'});}
  });
  app.get('/api/admin/marketplace-offers', requireDb, requireAdmin, async (_req,res)=>{
    res.set('Cache-Control','private, no-store');
    try{const snap=await db.collection('marketplace_offers').limit(50).get();return res.json({offers:snap.docs.map(d=>d.data())});}
    catch{return res.status(503).json({error:'Unable to read offers'});}
  });
  app.post('/api/admin/marketplace-offers', requireDb, requireAdmin, async (req,res)=>{
    res.set('Cache-Control','private, no-store');
    try{
      if(req.body?.action==='pause'){
        const slug=req.body.slug;if(typeof slug!=='string'||!bySlug(slug))return res.status(400).json({error:'Unknown merchant'});
        const ref=db.collection('marketplace_offers').doc(slug);const snap=await ref.get();if(!snap.exists)return res.status(404).json({error:'Offer not found'});
        await ref.update({verified:false,pausedAt:new Date().toISOString()});return res.json({success:true});
      }
      if(req.body?.action!=='publish')return res.status(400).json({error:'Unsupported action'});
      const offer=normalizeOffer(req.body?.offer);if(!offer)return res.status(400).json({error:'Valid merchant, official terms URL, future expiry and owner-attested evidence are required.'});
      await db.collection('marketplace_offers').doc(offer.slug).set(offer);
      return res.json({success:true,offer:publicOffers([offer])[0]});
    }catch{return res.status(503).json({error:'Unable to update offer'});}
  });

  app.get('/api/admin/primary-partners', requireDb, requireAdmin, async (_req, res) => {
    res.set('Cache-Control','private, no-store');
    try {
      const snap=await db.collection('admin_settings').doc('public').get();
      const saved=snap.exists?snap.data()?.settings?.primaryHighLevelReferral||{}:{};
      return res.json({url:String(saved.url||''),enabled:saved.enabled===true,evidence:String(saved.evidence||''),updatedAt:saved.updatedAt||null,validation:validateHighLevelCustomerReferral(saved.url)});
    } catch {return res.status(503).json({error:'Unable to retrieve primary partner configuration.'});}
  });
  app.put('/api/admin/primary-partners/highlevel', requireDb, requireAdmin, async (req, res) => {
    const url=String(req.body?.url||'').trim();
    const evidence=String(req.body?.evidence||'').trim().slice(0,300);
    const enabled=req.body?.enabled===true;
    if(enabled){
      const check=validateHighLevelCustomerReferral(url);
      if(!check.valid)return res.status(400).json({error:check.reason});
      if(evidence.length<8)return res.status(400).json({error:'To activate this link, record a non-secret acceptance/campaign reference (at least eight characters).'});
    } else if(url && !validateHighLevelCustomerReferral(url).valid) {
      return res.status(400).json({error:validateHighLevelCustomerReferral(url).reason});
    }
    try{
      const ref=db.collection('admin_settings').doc('public');
      await db.runTransaction(async (tx:any)=>{
        await tx.get(ref);
        tx.set(ref,{settings:{primaryHighLevelReferral:{url,evidence,enabled,updatedAt:new Date().toISOString()}}},{merge:true});
      });
      return res.json({success:true,enabled,url:enabled?url:null});
    }catch{return res.status(500).json({error:'Could not update the customer referral configuration.'});}
  });
  app.get('/api/admin/verify', requireDb, requireAdmin, (_req, res) => {
    res.set('Cache-Control', 'private, no-store');
    res.json({ authorized: true });
  });

  app.get('/api/admin-data', requireAdmin, async (req, res) => {
    try {
      const data = await serverDataStore.getFullAdminData(db);
      res.json({ success: true, data });
    } catch (e) {
      console.error('Admin data load error:', e);
      res.status(500).json({ error: 'Error loading admin data' });
    }
  });

  app.post('/api/settings', requireAdmin, async (req, res) => {
    if (isVercelRuntime && !db) {
      return res.status(503).json({ success: false, error: 'Persistent settings storage is unavailable on this deployment.' });
    }
    try {
      await serverDataStore.saveAdminSettings(db, { settings: req.body });
      res.json({ success: true });
    } catch (e) {
      console.error('Admin settings save error:', e);
      res.status(503).json({ success: false, error: 'Settings could not be saved. Check persistent storage and try again.' });
    }
  });
  app.post('/api/tools', requireAdmin, async (req, res) => {
    await serverDataStore.saveAdminSettings(db, { tools: req.body });
    res.json({ success: true });
  });
  app.post('/api/affiliate-import', requireAdmin, async (req, res) => {
    try {
      const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
      if (!rows.length || rows.length > 100) return res.status(400).json({ error: 'Provide between 1 and 100 affiliate rows.' });
      const current = await serverDataStore.getAdminSettings(db);
      const tools = { ...(current.tools || {}) } as Record<string, any>;
      const affiliateUrls = { ...(current.settings?.affiliateUrls || {}) } as Record<string, string>;
      const imported: string[] = [];
      const rejected: Array<{ name?: string; reason: string }> = [];

      for (const row of rows) {
        const name = String(row?.name || '').trim().slice(0, 120);
        const url = String(row?.affiliateUrl || '').trim().slice(0, 2000);
        const slug = String(row?.slug || name).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
        const validation = validateProductionAffiliateUrl(url, slug);
        if (!name || !slug || !validation.valid) {
          rejected.push({ name, reason: validation.valid ? 'Name and slug are required.' : (validation.reason || 'Invalid affiliate URL.') });
          continue;
        }
        const existing = tools[slug] || {};
        tools[slug] = {
          ...existing,
          slug, name, category: existing.category || 'creator-tools',
          tagline: existing.tagline || `Recommended ${name} partner resource`,
          description: existing.description || `Explore ${name} as part of the recommended online business toolkit.`,
          bestFor: existing.bestFor || 'Creators and small businesses building online revenue',
          standardUrl: existing.standardUrl || new URL(url).origin,
          affiliateUrl: url, isAffiliate: true,
          ctaText: existing.ctaText || `Visit ${name}`,
          trackingPrefix: existing.trackingPrefix || slug,
          keyFeatures: existing.keyFeatures || [],
          pricingSummary: existing.pricingSummary || 'See partner site for current pricing.'
        };
        affiliateUrls[slug] = url;
        imported.push(slug);
      }

      await serverDataStore.saveAdminSettings(db, { tools, settings: { affiliateUrls } });
      res.json({ success: true, imported, rejected, total: Object.keys(tools).length });
    } catch (e: any) {
      res.status(500).json({ error: e?.message || 'Affiliate import failed.' });
    }
  });
  app.post('/api/guides', requireAdmin, async (req, res) => {
    await serverDataStore.saveAdminSettings(db, { guides: req.body });
    res.json({ success: true });
  });
  app.post('/api/lead-magnets', requireAdmin, async (req, res) => {
    await serverDataStore.saveAdminSettings(db, { leadMagnets: req.body });
    res.json({ success: true });
  });
  app.post('/api/sequences', requireAdmin, async (req, res) => {
    await serverDataStore.saveAdminSettings(db, { sequences: req.body });
    res.json({ success: true });
  });
  // Manual commission entries can NEVER self-certify as merchant earnings.
  app.post('/api/commissions', requireDb, requireAdmin, async (req, res) => {
    try {
      const items = Array.isArray(req.body) ? req.body : [req.body];
      if (items.length < 1 || items.length > 100) return res.status(400).json({ error:'Provide 1–100 manual records.' });
      for (const entry of items) {
        if (!entry || !Number.isFinite(Number(entry.amount ?? entry.commission)) ||
          Number(entry.amount ?? entry.commission) < 0) return res.status(400).json({ error:'Invalid commission amount.' });
        const transactionId = String(entry.transactionId || entry.id || '').trim();
        if (!transactionId || transactionId.length > 240) return res.status(400).json({ error:'Manual records need a stable transaction ID.' });
        await serverDataStore.recordCommission(db, {
          transactionId, network:'manual', programSlug:String(entry.program || entry.platform || 'unknown').slice(0,120),
          amount:Number(entry.amount ?? entry.commission), commission:Number(entry.amount ?? entry.commission),
          currency:String(entry.currency || 'USD').toUpperCase().slice(0,3), status:'unverified',
          merchantStatus:'unverified', source:'manual_entry', verificationStatus:'unverified',
          verificationMethod:null, verificationEvidence:null, verifiedAt:null, verifiedBy:null,
          timestamp:new Date().toISOString()
        });
      }
      return res.json({success:true,verification:'unverified_manual_records'});
    }catch(error:any){console.error('Manual commission saving failed:',error);return res.status(500).json({error:'Could not save unverified commission records.'});}
  });

  // CSV reports are a merchant's claim, not proof of actual earned commission.
  // The API ignores client-supplied "merchant_confirmed" and approval flags.
  app.post('/api/commissions/import', requireDb, requireAdmin, async (req, res) => {
    try {
      const entries = Array.isArray(req.body?.entries) ? req.body.entries : [];
      if (entries.length < 1 || entries.length > 250) return res.status(400).json({error:'Import 1–250 records per batch.'});
      const allowed = new Set(['unverified','pending','approved','paid','reversed']);
      const cleaned:any[] = [];
      for (const item of entries) {
        const transactionId=String(item?.transactionId||'').trim();
        const network=String(item?.network||'custom').toLowerCase().trim();
        const program=String(item?.program||item?.platform||'').toLowerCase().trim();
        const amount=Number(item?.commission??item?.amount);
        const currency=String(item?.currency||'').toUpperCase().trim();
        const merchantStatus=String(item?.merchantStatus||item?.status||'unverified').toLowerCase().trim();
        const dateValue=item?.date?Date.parse(String(item.date)):Date.now();
        if(!transactionId||transactionId.length>240||!network||!(/^[a-z0-9_-]{1,50}$/).test(network)||
          !program||program.length>120||!Number.isFinite(amount)||amount<0||
          !/^[A-Z]{3}$/.test(currency)||!allowed.has(merchantStatus)||!Number.isFinite(dateValue)){
          return res.status(400).json({error:'Rows require merchant ID, program, network, valid nonnegative amount, currency, date and allowed status.'});
        }
        cleaned.push({
          transactionId,network,program,amount,currency,merchantStatus,
          timestamp:new Date(dateValue).toISOString(), sourceFile:String(item.sourceFile||'').replace(/[\r\n]/g,'').slice(0,160),
          clickId:String(item.clickId||'').slice(0,200)
        });
      }
      let imported=0,duplicates=0,updatesPending=0,conflicts=0;
      const now=new Date().toISOString();
      const importDigest=crypto.createHash('sha256').update(JSON.stringify(cleaned)).digest('hex');
      for(const item of cleaned){
        const key=commissionDocumentId(item.network,item.transactionId);
        const canonical=db.collection('commissions').doc(key);
        // Earlier CSV code stored hashes with a second tx_ prefix.
        const legacy=db.collection('commissions').doc('tx_'+key);
        const inserted=await db.runTransaction(async (tx:any)=>{
          const [current,older]=await Promise.all([tx.get(canonical),tx.get(legacy)]);
          if(current.exists||older.exists){
            const found=current.exists?current:older,chosen=current.exists?canonical:legacy;
            const change=commissionReportUpdate(found.data(),item);
            if(change==='review'){
              tx.update(chosen,{pendingMerchantStatus:item.merchantStatus,pendingReportDigest:importDigest,pendingReportAt:now,updatedAt:now});
              return 'review';
            }
            if(change==='conflict'){
              tx.update(chosen,{reportConflict:true,conflictReportedAt:now,updatedAt:now});
              return 'conflict';
            }
            return 'duplicate';
          }
          tx.create(canonical,{
            id:key, transactionId:item.transactionId, network:item.network,
            programSlug:item.program, program:item.program, platform:item.program,
            amount:item.amount, commission:item.amount,currency:item.currency,
            // Retain the original reported status for explicit verification.
            merchantStatus:item.merchantStatus,status:'unverified',
            source:'merchant_report_csv',verificationStatus:'merchant_reported',
            verificationMethod:null,verificationEvidence:null,verifiedAt:null,verifiedBy:null,
            sourceFile:item.sourceFile,sourceDigest:importDigest,importedAt:now,
            clickId:item.clickId,date:item.timestamp,timestamp:item.timestamp,createdAt:now
          });
          return 'inserted';
        });
        if(inserted==='inserted')imported++;else if(inserted==='review')updatesPending++;else if(inserted==='conflict')conflicts++;else duplicates++;
      }
      return res.json({success:true,imported,duplicates,updatesPending,conflicts,verification:'merchant_reported_not_earned'});
    }catch(error:any){console.error('Commission import failed:',error);return res.status(500).json({error:'Merchant report import failed.'});}
  });

  // Explicit, authenticated human reconciliation against the original merchant portal.
  // We record the reviewer and evidence; this is NOT an automated network confirmation.
  app.post('/api/commissions/verify', requireDb, requireAdmin, async (req, res) => {
    const transactionId=String(req.body?.transactionId||'').trim();
    const network=String(req.body?.network||'custom').toLowerCase().trim();
    const evidence=String(req.body?.verificationEvidence||'').trim();
    if(!transactionId||transactionId.length>240||!/^[a-z0-9_-]{1,50}$/.test(network)||
      evidence.length<20||evidence.length>500){
      return res.status(400).json({error:'Network, merchant transaction ID and a non-secret 20–500 character portal verification note are required.'});
    }
    const reviewer=String((req as any).user?.email||'').trim().toLowerCase();
    if(!reviewer)return res.status(403).json({error:'Authorized reviewer identity unavailable.'});
    try {
      const key=commissionDocumentId(network,transactionId);
      const canonical=db.collection('commissions').doc(key);
      const legacy=db.collection('commissions').doc('tx_'+key);
      const reviewedAt=new Date().toISOString();
      const outcome=await db.runTransaction(async(tx:any)=>{
        const [current,old]=await Promise.all([tx.get(canonical),tx.get(legacy)]);
        const chosen=current.exists?canonical:old.exists?legacy:null;
        const snapshot=current.exists?current:old;
        if(!chosen||!snapshot.exists)return {error:'The merchant report transaction was not found.'};
        const row=snapshot.data()||{};
        if(row.source!=='merchant_report_csv')return {error:'Only imported merchant reports may be reviewed here.'};
        if(row.reportConflict===true)return {error:'Conflicting financial terms; reconcile the original merchant transaction before counting this commission.'};
        if(row.pendingMerchantStatus&&(req.body?.expectedMerchantStatus!==row.pendingMerchantStatus||req.body?.expectedReportDigest!==row.pendingReportDigest))return {error:'A newer merchant report needs review in Recurring affiliate revenue. Reload and confirm the exact reported status.'};
        const merchantStatus=String(row.pendingMerchantStatus||row.merchantStatus||row.status||'').toLowerCase();
        if(!['approved','paid','pending','reversed'].includes(merchantStatus))return {error:'Merchant status is missing or unrecognised. Re-import an authentic merchant report.'};
        const wasVerified=row.verificationStatus==='merchant_verified' && row.verificationMethod==='admin_review_of_merchant_portal';
        const audit=db.collection('commission_review_audit').doc();
        tx.update(chosen,{
          status:merchantStatus, merchantStatus,pendingMerchantStatus:null,pendingReportDigest:null, verificationStatus:'merchant_verified',
          verificationMethod:'admin_review_of_merchant_portal',
          verificationEvidence:evidence,verifiedBy:reviewer,verifiedAt:reviewedAt,
          reviewedAt, updatedAt:reviewedAt
        });
        tx.set(audit,{
          transactionId,network,sourceDocumentId:chosen.id,
          reviewer,reviewedAt,priorVerificationStatus:row.verificationStatus||'unverified',
          merchantStatus,evidence,priorMerchantStatus:row.merchantStatus||row.status||'unknown',reviewedReportDigest:row.pendingReportDigest||row.sourceDigest||null,action:wasVerified?'reverified':'first_review'
        });
        return {success:true,merchantStatus,verification:'owner_reviewed_merchant_report'};
      });
      if('error' in outcome)return res.status(409).json(outcome);
      return res.json(outcome);
    }catch(error:any){console.error('Commission review failed:',error);return res.status(500).json({error:'Could not complete merchant report review.'});}
  });
  app.patch(['/api/service-applications/:id', '/api/service-application-update'], requireDb, requireAdmin, async(req,res)=>{
    try{const id=String(req.params.id||req.body?.id||'');res.json({success:true,application:await updateCallApplication(db,id,req.body||{})});}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post(['/api/content-cadence/plan', '/api/content-cadence-plan'], requireAdmin, async (_req, res) => {
    try { const queue = await serverDataStore.ensureWeeklyContentQueue(db); res.json({ success: true, queue }); }
    catch (error: any) { res.status(500).json({ error: error?.message || 'Could not create content plan.' }); }
  });
  app.post(['/api/leads/clear', '/api/leads-clear'], requireAdmin, async (req, res) => {
    if (db) {
      try {
        const snap = await db.collection('leads').get();
        const batch = db.batch();
        snap.docs.forEach(doc => batch.delete(doc.ref));
        await batch.commit();
      } catch (err) {
        serverDataStore.warnFirestoreNotice(err, 'clearLeads');
      }
    }
    res.json({ success: true });
  });
  app.post(['/api/clicks/clear', '/api/clicks-clear'], requireAdmin, async (req, res) => {
    if (db) {
      try {
        const snap = await db.collection('tracking_clicks').get();
        const batch = db.batch();
        snap.docs.forEach(doc => batch.delete(doc.ref));
        await batch.commit();
      } catch (err) {
        serverDataStore.warnFirestoreNotice(err, 'clearClicks');
      }
    }
    res.json({ success: true });
  });
  app.post(['/api/leads/delete', '/api/leads-delete'], requireAdmin, async (req, res) => {
    try {
      const { email } = req.body;
      if (email) {
        await serverDataStore.suppressEmail(db, email, 'admin_unsubscribed');
      }
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e?.message });
    }
  });
  app.post(['/api/leads/hard-delete', '/api/leads-hard-delete'], requireAdmin, async (req, res) => {
    try {
      const { email } = req.body;
      if (email && db) {
        try {
          const snap = await db.collection('leads').where('email', '==', email).get();
          const batch = db.batch();
          snap.docs.forEach(doc => batch.delete(doc.ref));
          await batch.commit();
        } catch (err) {
          serverDataStore.warnFirestoreNotice(err, 'hardDeleteLead');
        }
      }
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e?.message });
    }
  });

  
  
  let isSchedulerRunning = false;

  async function processEmailSequences(dbRef: any) {
    if (!dbRef) throw new Error('Database service unavailable');
    
    // In-process lock for single instance
    if (isSchedulerRunning) {
      return { success: true, message: 'Scheduler execution already in progress in this instance.', result: { processed: 0 } };
    }

    isSchedulerRunning = true;

    try {
      let processedCount = 0;
      const snap = await dbRef.collection('admin_settings').doc('public').get();
      let sequences: any[] = [];
      if (snap.exists) sequences = snap.data()?.sequences || [];
      for (const builtIn of [...FREE_POD_NURTURE_SEQUENCES,...LAUNCH_NURTURE_SEQUENCES]) {
        if (!sequences.some((seq: any) => seq.id === builtIn.id)) sequences.push(builtIn);
      }
      const smtp = await getEffectiveSmtpConfig(dbRef);
      const publicBase = await getEffectivePublicUrl(dbRef);

      if (sequences.length === 0 || !smtp.isConfigured) {
        return { success: true, message: 'No sequences defined or SMTP not configured.', result: { processed: 0 } };
      }

      const nowISO = new Date().toISOString();
      const nowMs = Date.now();
      const leadsSnap = await dbRef.collection('leads')
        .where('status', '==', 'subscribed')
        .where('nextSendAt', '<=', nowISO)
        .limit(50)
        .get();

      if (leadsSnap.empty) {
        return { success: true, message: 'No leads pending.', result: { processed: 0 } };
      }

      const transporter = nodemailer.createTransport({
        host: smtp.host || 'smtp.hostinger.com',
        port: smtp.port || 465,
        secure: smtp.secure !== undefined ? smtp.secure : (smtp.port === 465),
        auth: { user: smtp.user, pass: smtp.pass },
        tls: { rejectUnauthorized: true }
      });

      for (const doc of leadsSnap.docs) {
        const leadId = doc.id;
        const leadDocRef = doc.ref;

        // Cloud Run Safe Concurrency: Transactional Claim/Lock
        let claimResult: { claimed: boolean; leadData?: any; sequence?: any; step?: any; stepIndex?: number; reason?: string } = { claimed: false };

        try {
          claimResult = await dbRef.runTransaction(async (transaction: any) => {
            const freshSnap = await transaction.get(leadDocRef);
            if (!freshSnap.exists) return { claimed: false, reason: 'doc_deleted' };
            const lData = freshSnap.data();

            if (lData.status !== 'subscribed' || !explicitMarketingConsent(lData))
              return { claimed: false, reason: 'not_consented_or_unsubscribed' };
            if (lData.nextSendAt && lData.nextSendAt > nowISO) return { claimed: false, reason: 'not_due_yet' };
            
            // Check if another instance currently holds an active lock
            if (lData.processingLockedUntil && typeof lData.processingLockedUntil === 'number' && lData.processingLockedUntil > nowMs) {
              return { claimed: false, reason: 'already_locked' };
            }

            const targetSeq = sequences.find((s: any) => s.id === lData.sequenceId);
            if (!targetSeq || !targetSeq.steps || targetSeq.steps.length === 0) {
              transaction.update(leadDocRef, { status: 'sequence_completed', updatedAt: FieldValue.serverTimestamp() });
              return { claimed: false, reason: 'empty_sequence' };
            }

            if (targetSeq.isActive === false) {
              return { claimed: false, reason: 'sequence_inactive' };
            }

            const currentStepIdx = lData.currentStep || 0;
            const currentStep = targetSeq.steps[currentStepIdx];
            if (!currentStep) {
              transaction.update(leadDocRef, { status: 'sequence_completed', updatedAt: FieldValue.serverTimestamp() });
              return { claimed: false, reason: 'no_more_steps' };
            }

            if (lData.lastSentStep === currentStepIdx) {
              const nextStepIdx = currentStepIdx + 1;
              const nextStep = targetSeq.steps[nextStepIdx];
              if (nextStep) {
                const stepDelay = nextLeadStepInterval(targetSeq.id,
                  Number(currentStep.delayDays ?? 0), Number(nextStep.delayDays ?? 1));
                const nextDate = new Date();
                if (stepDelay === 0) {
                  nextDate.setMinutes(nextDate.getMinutes() + 1);
                } else {
                  nextDate.setDate(nextDate.getDate() + stepDelay);
                }
                transaction.update(leadDocRef, {
                  currentStep: nextStepIdx,
                  nextSendAt: nextDate.toISOString(),
                  updatedAt: FieldValue.serverTimestamp()
                });
              } else {
                transaction.update(leadDocRef, {
                  status: 'sequence_completed',
                  updatedAt: FieldValue.serverTimestamp()
                });
              }
              return { claimed: false, reason: 'already_sent_current_step' };
            }

            // Atomically acquire lock for 5 minutes
            transaction.update(leadDocRef, {
              processingLockedUntil: nowMs + 300000,
              updatedAt: FieldValue.serverTimestamp()
            });

            return {
              claimed: true,
              leadData: lData,
              sequence: targetSeq,
              step: currentStep,
              stepIndex: currentStepIdx
            };
          });
        } catch (claimErr) {
          console.warn(`Failed acquiring transactional lock for lead ${leadId}:`, claimErr);
          continue;
        }

        if (!claimResult.claimed || !claimResult.leadData) {
          continue;
        }

        const { leadData: lead, sequence, step, stepIndex = 0 } = claimResult;

        // Check global suppression
        const suppSnap = await dbRef.collection('suppressions').doc(lead.email).get();
        if (suppSnap.exists) {
          await leadDocRef.update({
            status: 'suppressed',
            processingLockedUntil: null,
            updatedAt: FieldValue.serverTimestamp()
          });
          continue;
        }

        let deliveryClaim:any=null, smtpAccepted=false;
        try {
          const unsubscribeUrl = `${publicBase}/unsubscribe?token=${lead.unsubscribeToken || leadId}`;
          
          let affiliateUrl = `${publicBase}/tools`;
          if (step.affiliateProgram) {
            const progSlug = step.affiliateProgram.toLowerCase().trim();
            affiliateUrl = `${publicBase}/go/${progSlug}?pos=email_step_${stepIndex}&src=seq_${sequence.id}&lead_id=${leadId}`;
          }

          const resourceTitle = lead.leadMagnet ? lead.leadMagnet.replace(/-/g, ' ').toUpperCase() : 'Requested Resource';

          let htmlContent = step.emailContent
            .replace(/\{\{name\}\}/g, escapeHtml(lead.name || 'there'))
            .replace(/\{\{lead_name\}\}/g, escapeHtml(lead.name || 'there'))
            .replace(/\{\{email\}\}/g, escapeHtml(lead.email))
            .replace(/\{\{resource_title\}\}/g, resourceTitle)
            .replace(/\{\{resource_name\}\}/g, resourceTitle)
            .replace(/\{\{unsubscribe_url\}\}/g, unsubscribeUrl)
            .replace(/\{\{unsubscribeUrl\}\}/g, unsubscribeUrl)
            .replace(/\{\{affiliate_url\}\}/g, affiliateUrl)
            .replace(/\{\{download_url\}\}/g, LEAD_MAGNET_ASSETS[lead.leadMagnet]
              ? `${publicBase}/download/${encodeURIComponent(lead.leadMagnet)}?lead_id=${encodeURIComponent(leadId)}&source=email_sequence`
              : `${publicBase}${LEAD_MAGNET_ASSETS[lead.leadMagnet]?.url || '/downloads/affiliate-conversion-toolkit.pdf'}`)
            .replace(/href="\//g, `href="${publicBase}/`);

          if (!htmlContent.includes(unsubscribeUrl)) {
            htmlContent += `
              <br><br>
              <hr style="border:0;border-top:1px solid #e2e8f0;margin:24px 0;" />
              <p style="font-size: 11px; color: #94a3b8; line-height: 1.4;">
                You received this email because you downloaded a free resource from Bennie Tay Resources. 
                <br><a href="${unsubscribeUrl}" style="color:#64748b;text-decoration:underline;">Click here to unsubscribe in 1 click</a>
              </p>`;
          }

          const latestLead=(await leadDocRef.get()).data();
          if(!explicitMarketingConsent(latestLead)||latestLead.status!=='subscribed'||latestLead.email!==lead.email||(await dbRef.collection('suppressions').doc(lead.email).get()).exists){await leadDocRef.update({processingLockedUntil:null});continue;}
          deliveryClaim=await claimDelivery(dbRef,'sequence:'+leadId+':'+sequence.id+':'+stepIndex,lead.email);
          if(!deliveryClaim){const recorded=(await deliveryRef(dbRef,'sequence:'+leadId+':'+sequence.id+':'+stepIndex,lead.email).get()).data();
            await dbRef.runTransaction(async(tx:any)=>{const current=(await tx.get(leadDocRef)).data();if(!current||current.sequenceId!==sequence.id||(current.currentStep||0)!==stepIndex||current.email!==lead.email)return;tx.update(leadDocRef,{processingLockedUntil:null,emailDeliveryState:recorded?.status==='smtp_accepted'?'smtp_accepted':'reconciliation_required',...(recorded?.status==='smtp_accepted'&&explicitMarketingConsent(current)?{lastSentStep:stepIndex}:{nextSendAt:new Date(Date.now()+86400000).toISOString()})});});continue;}
          const sentInfo=await transporter.sendMail({
            from: smtp.from,
            to: lead.email,
            subject: step.subject || 'Update from Bennie Tay',
            html: `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6;">${htmlContent}</div>`
          });
          if(!Array.isArray(sentInfo.accepted)||!sentInfo.accepted.length)throw Error('SMTP did not confirm acceptance.');
          await finishDelivery(deliveryClaim,true);
          smtpAccepted=true;
          processedCount++;

          const nextStepIndex = stepIndex + 1;
          const nextStep = sequence.steps[nextStepIndex];
          if (nextStep) {
            const stepDelay = nextLeadStepInterval(sequence.id,
              Number(step.delayDays ?? 0), Number(nextStep.delayDays ?? 1));
            const nextDate = new Date();
            if (stepDelay === 0) {
              nextDate.setMinutes(nextDate.getMinutes() + 1);
            } else {
              nextDate.setDate(nextDate.getDate() + stepDelay);
            }
            await leadDocRef.update({ 
              currentStep: nextStepIndex,
              lastSentStep: stepIndex,
              nextSendAt: nextDate.toISOString(), 
              lastEmailAt: new Date().toISOString(), 
              processingLockedUntil: null,
              updatedAt: FieldValue.serverTimestamp()
            });
          } else {
            await leadDocRef.update({ 
              status: 'sequence_completed', 
              lastSentStep: stepIndex,
              lastEmailAt: new Date().toISOString(), 
              processingLockedUntil: null,
              updatedAt: FieldValue.serverTimestamp()
            });
          }
        } catch (mailErr) {
          console.error('Sequence delivery or persistence failed; reconcile claim before retry.');
          if(deliveryClaim&&!smtpAccepted)await finishDelivery(deliveryClaim,false).catch(()=>{});
          // A durable delivery claim prevents duplicate sends after ambiguous failures.
          await leadDocRef.update({
            processingLockedUntil: null,
            updatedAt: FieldValue.serverTimestamp()
          });
        }
      }
      return { success: true, message: 'Scheduler run completed', result: { processed: processedCount } };
    } finally {
      isSchedulerRunning = false;
    }
  }

  async function processWeeklyOperations(dbRef: any) {
    const malaysiaDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const parts = Object.fromEntries(malaysiaDate.map((part) => [part.type, part.value]));
    if (parts.weekday !== 'Mon') return { skipped: true, reason: 'Weekly operations run on Monday (Asia/Kuala_Lumpur).' };
    const weekKey = `${parts.year}-${parts.month}-${parts.day}`;
    const settings = await getAdminSettings(dbRef);
    const smtp = await getEffectiveSmtpConfig(dbRef);
    if (!smtp.isConfigured) return { skipped: true, reason: 'SMTP not configured.' };
    const publicBase = await getEffectivePublicUrl(dbRef);
    const transporter = nodemailer.createTransport({ host: smtp.host, port: smtp.port, secure: smtp.secure, auth: { user: smtp.user, pass: smtp.pass }, tls: { rejectUnauthorized: true } });
    let newsletterSent = 0;

    const newsletterRun = dbRef.collection('automation_runs').doc(`newsletter_${weekKey}`);
    if (settings.weeklyNewsletterEnabled === true && !(await newsletterRun.get()).exists) {
      const trafficEmailSnap = await dbRef.collection('traffic_autopilot_email').doc('current').get().catch(() => null);
      const trafficEmail = trafficEmailSnap?.exists ? trafficEmailSnap.data() : null;
      const newsletterSubject = trafficEmail?.title
        ? `This week: ${String(trafficEmail.title).slice(0, 120)}`
        : 'This week: one practical growth move before adding more tools';
      const newsletterUrl = trafficEmail?.destinationUrl || `${publicBase}/programs?utm_source=email&utm_medium=newsletter&utm_campaign=weekly_resources`;
      const newsletterDescription = trafficEmail?.description
        || 'Use the calculators and launch blueprints in the program library to check unit economics and implementation gaps.';
      const leads = await dbRef.collection('leads').where('status', 'in', ['subscribed', 'sequence_completed']).limit(500).get();
      for (const leadDoc of leads.docs) {
        const lead = leadDoc.data();
        if (!explicitMarketingConsent(lead) || (await dbRef.collection('suppressions').doc(lead.email).get()).exists) continue;
        const latest=(await leadDoc.ref.get()).data();
        if(!explicitMarketingConsent(latest)||latest.email!==lead.email)continue;
        const deliveryClaim=await claimDelivery(dbRef,'newsletter:'+weekKey,lead.email);
        if(!deliveryClaim)continue;
        const unsubscribeUrl = `${publicBase}/unsubscribe?token=${lead.unsubscribeToken || leadDoc.id}`;
        try {
          const sentInfo=await transporter.sendMail({
            from: smtp.from,
            to: lead.email,
            subject: newsletterSubject,
            html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#1e293b;line-height:1.6"><p>Hi ${escapeHtml(lead.name || 'there')},</p><p>${escapeHtml(newsletterDescription)}</p><p><a href="${escapeHtml(newsletterUrl)}" style="display:inline-block;padding:11px 16px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:8px;font-weight:700;">Read the recommended resource →</a></p><p>This recommendation is selected from the current content library using measured engagement/revenue when available; otherwise the newest relevant published resource is used.</p><p>Bennie Tay</p><hr><p style="font-size:11px;color:#64748b"><a href="${unsubscribeUrl}">Unsubscribe</a></p></div>`
          });
          if(!Array.isArray(sentInfo.accepted)||!sentInfo.accepted.length)throw Error('SMTP acceptance not confirmed');
          await finishDelivery(deliveryClaim,true);
          newsletterSent++;
        } catch { await finishDelivery(deliveryClaim,false).catch(()=>{});console.warn('Newsletter delivery requires reconciliation.'); }
      }
      await newsletterRun.set({ type: 'weekly_newsletter', weekKey, recipients: newsletterSent, completedAt: FieldValue.serverTimestamp() });
    }

    const digestRun = dbRef.collection('automation_runs').doc(`operator_digest_${weekKey}`);
    let digestSent = false;
    if (settings.operatorDigestEnabled !== false && !(await digestRun.get()).exists) {
      const data = await serverDataStore.getFullAdminData(dbRef);
      const applications = data.serviceApplications || [];
      const openPipeline = applications.filter((item: any) => !['lost', 'completed'].includes(item.status));
      const pipelineValue = openPipeline.reduce((sum: number, item: any) => sum + (Number(item.estimatedValue) || 0), 0);
      const overdue = openPipeline.filter((item: any) => {
        const created = item.createdAt?.toDate ? item.createdAt.toDate() : new Date(item.createdAt);
        return item.createdAt && !Number.isNaN(created.getTime()) && Date.now() - created.getTime() > 2 * 86400000 && item.status === 'new';
      });
      await transporter.sendMail({
        from: smtp.from,
        to: smtp.adminNotifyEmail,
        subject: `[Monday operator digest] ${applications.length} applications · $${pipelineValue.toLocaleString()} pipeline`,
        html: `<div style="font-family:Arial,sans-serif;max-width:650px;margin:auto;color:#1e293b"><h2>Weekly operating brief</h2><ul><li><strong>Leads:</strong> ${(data.leads || []).length}</li><li><strong>Affiliate clicks:</strong> ${(data.clicks || []).length}</li><li><strong>Service applications:</strong> ${applications.length}</li><li><strong>Open pipeline:</strong> $${pipelineValue.toLocaleString()}</li><li><strong>New applications older than 48 hours:</strong> ${overdue.length}</li><li><strong>Content tasks awaiting approval:</strong> ${(data.contentQueue || []).filter((item: any) => item.status === 'planned').length}</li></ul><p><a href="${publicBase}/admin">Open the admin portal</a></p></div>`
      });
      digestSent = true;
      await digestRun.set({ type: 'operator_digest', weekKey, completedAt: FieldValue.serverTimestamp() });
    }
    return { skipped: false, newsletterSent, digestSent };
  }

  async function evaluateExperiments(dbRef: any) {
    const defaultExperiment = dbRef.collection('experiments').doc('services-hero-headline');
    if (!(await defaultExperiment.get()).exists) {
      await defaultExperiment.set({
        key: 'services-hero-headline', page: '/services', slot: 'services-hero', status: 'active',
        hypothesis: 'A bottleneck-specific promise will increase service application starts.',
        variants: [
          { id: 'control', name: 'Control', content: { headline: 'Turn the right idea into a working growth system.' } },
          { id: 'bottleneck', name: 'Bottleneck promise', content: { headline: 'Fix the bottleneck stopping your next 30 days of growth.' } }
        ],
        createdAt: FieldValue.serverTimestamp()
      });
    }
    const experiments = await dbRef.collection('experiments').where('status', '==', 'active').limit(20).get();
    let evaluated = 0;
    let winners = 0;
    for (const experimentDoc of experiments.docs) {
      const events = await dbRef.collection('experiment_events').where('experimentId', '==', experimentDoc.id).limit(5000).get();
      const stats: Record<string, { exposures: number; ctaClicks: number }> = {};
      events.docs.forEach((eventDoc: any) => {
        const event = eventDoc.data();
        stats[event.variantId] ||= { exposures: 0, ctaClicks: 0 };
        if (event.event === 'exposure') stats[event.variantId].exposures++;
        if (event.event === 'cta_click') stats[event.variantId].ctaClicks++;
      });
      // Browser CTA clicks are not verified merchant sales. Never declare an
      // automatic revenue winner from click events; surface CTR for human review.
      const ranked = Object.entries(stats)
        .map(([id, value]) => ({ id, ...value, ctr: value.exposures ? value.ctaClicks / value.exposures : 0 }))
        .sort((a, b) => b.ctr - a.ctr);
      evaluated++;
      await experimentDoc.ref.update({
        stats,
        optimizationMetric: 'cta_ctr_not_revenue',
        reviewReady: ranked.length >= 2 && ranked.every((item) => item.exposures >= 100),
        evaluatedAt: FieldValue.serverTimestamp(),
      });
    }
    return { evaluated, winners };
  }

  app.get('/api/commercial-growth/sales-lifecycle',requireDb,(req,res,next)=>requireAdmin(req,res,next),async(_req,res)=>{try{const snap=await db.collection('sales_lifecycle_jobs').orderBy('createdAt','desc').limit(500).get();return res.set('Cache-Control','private, no-store').json({...summarizeLifecycle(snap.docs.map(d=>d.data()),snap.size>=500),recoveryEnabled:process.env.STRIPE_CHECKOUT_RECOVERY_ENABLED==='true'});}catch{return res.status(503).json({error:'Sales lifecycle status unavailable.'});}});
  app.get('/api/lead-delivery/status', requireDb, (req, res, next) => requireAdmin(req, res, next), async (_req, res) => {
    try {
      res.set('Cache-Control', 'private, no-store');
      return res.json(await getLeadDeliveryHealth(db, leadDeliveryDeps));
    } catch {
      return res.status(503).json({ error: 'Lead email delivery status is unavailable.' });
    }
  });
  app.post('/api/lead-delivery/retry', requireDb, (req, res, next) => requireAdmin(req, res, next), async (_req, res) => {
    try {
      res.set('Cache-Control', 'private, no-store');
      return res.json(await processLeadKitQueue(db, leadDeliveryDeps, 8));
    } catch {
      return res.status(503).json({ error: 'Lead delivery retry could not be started.' });
    }
  });

  app.all(['/api/scheduler', '/api/scheduler/run'], requireDb, async (req, res) => {
    let runClaim:any=null;
    try {
      const authHeader = (req.headers.authorization || req.headers['x-scheduler-secret'] || '').toString();
      const webhookSecrets = await getEffectiveWebhookSecrets(db);
      const acceptedSecrets = [webhookSecrets.schedulerSecret, process.env.CRON_SECRET]
        .map((value) => (value || '').trim())
        .filter(Boolean);
      
      if (acceptedSecrets.length === 0) return res.status(500).json({ error: 'Scheduler secret not configured' });
      
      const providedSecret = authHeader.startsWith('Bearer ') 
        ? authHeader.split('Bearer ')[1]?.trim() 
        : authHeader.trim();
        
      if (!validSchedulerSecret(providedSecret,acceptedSecrets)) {
        return res.status(401).json({ error: 'Unauthorized: Invalid scheduler secret' });
      }
      
      runClaim=await claimRun(db,'scheduler',10*60*1000);
      if(!runClaim)return res.status(409).json({error:'Scheduler already running.'});
      // Email retries run FIRST so long content jobs cannot starve file delivery.
      let freeKitDelivery = null;
      try {
        freeKitDelivery = await processLeadKitQueue(db, leadDeliveryDeps, 8);
      } catch (deliveryError) {
        console.warn('[LeadKitDelivery] Scheduled retry pass unavailable.');
      }
      let salesLifecycle=null;try{salesLifecycle=await processSalesLifecycle(db,{...leadDeliveryDeps,retrieve:retrieveSalesSession,send:async(smtp,message)=>{const transport=nodemailer.createTransport({host:smtp.host,port:smtp.port,secure:smtp.secure,auth:{user:smtp.user,pass:smtp.pass},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:15000,tls:{rejectUnauthorized:true}});try{const info=await transport.sendMail(message);if(!info.accepted?.length)throw Error('SMTP acceptance unconfirmed');}finally{transport.close();}}},6);}catch{console.warn('[Sales lifecycle] Scheduled processing unavailable.');}
      let dailyProfit:any=null;
      try{dailyProfit=await captureDailyProfit(db);}catch{console.warn('[Revenue snapshot] Daily profit snapshot unavailable.');}
      const emailResult = await processEmailSequences(db);
      const contentQueue = await serverDataStore.ensureWeeklyContentQueue(db);
      const weeklyOperations = await processWeeklyOperations(db);
      const experimentResult = await evaluateExperiments(db);
      const trafficAutopilotResult = {skipped:true,reason:'SEO processing is owned by the organic scheduler.'};
      // Affiliate OS always runs through feature modes and kill switches. With
      // default settings this records observations and prepares assist-mode
      // work without enabling risky publishing or automatic edits.
      let affiliateOSResult = null;
      try {
        affiliateOSResult = await runAffiliateOSCycle(db, { dryRun: false, actor: 'scheduler' });
      } catch (osErr) {
        console.warn('Affiliate OS scheduler note:', osErr);
      }
      let decisionResult = null;
      try {
        decisionResult = await generateDecisionReport(db);
      } catch (decErr) {
        console.warn('Decision report note during scheduler run:', decErr);
      }

      let revenueAutopilot = null;
      let commercialReview=null;
      try {
        revenueAutopilot = await generateWeeklyRevenueReport(db);
        try{const cfg=await getEffectiveSmtpConfig(db);commercialReview=await generateCommercialReview(db,{checkoutConfigured:checkoutReady(db),smtpConfigured:cfg.isConfigured===true,revenue:revenueAutopilot});}catch{console.warn('[Commercial review] Daily snapshot unavailable.');}
        // The dashboard refreshes daily; only the Monday run sends one digest.
        if (new Date().getUTCDay() === 1) {
          const weekKey = new Date().toISOString().slice(0, 10);
          const marker = db.collection('revenue_digest_runs').doc(weekKey);
          const smtp = await getEffectiveSmtpConfig(db);
          if (smtp.isConfigured) {
            try {
              await marker.create({ status: 'sending', startedAt: new Date().toISOString() });
              try {
                const transporter = nodemailer.createTransport({
                  host: smtp.host, port: smtp.port, secure: smtp.secure,
                  auth: { user: smtp.user, pass: smtp.pass }, tls: { rejectUnauthorized: true },
                });
                await transporter.sendMail({
                  from: smtp.from, to: smtp.adminNotifyEmail,
                  subject: '[Bennie Resources] Weekly revenue autopilot report — ' + weekKey,
                  text: 'Last 7 days (USD): digital product gross $' + revenueAutopilot.productGrossUsd.toFixed(2)
                    + ', affiliate approved $' + revenueAutopilot.affiliateApprovedUsd.toFixed(2)
                    + ', affiliate paid $' + revenueAutopilot.affiliatePaidUsd.toFixed(2)
                    + ', product orders ' + revenueAutopilot.productSales
                    + ', outbound affiliate clicks ' + revenueAutopilot.affiliateOutboundClicks
                    + ', foreign currency commissions excluded ' + revenueAutopilot.excludedForeignCurrencyCommissions
                    + '. Gross is not profit. Review /admin > Affiliate OS for details.' + (commercialReview?'\n\nCommercial exceptions:\n'+commercialReview.issues.map(i=>i.priority+' '+i.area+': '+i.message+' '+i.action).join('\n')+'\n'+commercialReview.note:'\nCommercial exception report unavailable.'),
                });
                await marker.set({ status: 'sent', finishedAt: new Date().toISOString() }, { merge: true });
              } catch (sendError) {
                await marker.delete();
                throw sendError;
              }
            } catch (digestError: any) {
              if (digestError?.code !== 6 && digestError?.code !== 'already-exists') {
                console.warn('Weekly revenue digest not delivered:', digestError);
              }
            }
          }
        }
      } catch (reportError) {
        console.warn('Revenue Autopilot report unavailable:', reportError);
      }
      res.json({
        success: true,
        timestamp: new Date().toISOString(),
        revenueAutopilot: revenueAutopilot || { unavailable: true },
        commercialReview: commercialReview || {unavailable:true},
        dailyProfit:dailyProfit||{unavailable:true},
        freeKitDelivery,
        salesLifecycle,
        emails: emailResult,
        decisionSnapshot: decisionResult ? 'updated' : 'skipped',
        contentCadence: { planned: contentQueue.length, approvalRequired: true },
        weeklyOperations,
        experiments: experimentResult,
        trafficAutopilot: trafficAutopilotResult || { skipped: true },
        affiliateOS: affiliateOSResult || { skipped: true }
      });
    } catch (e: any) {
      console.error('Scheduler execution error:', e);
      res.status(500).json({ error: 'Scheduler execution failed' });
    } finally {if(runClaim)await releaseRun(db,runClaim).catch(()=>{});}
  });

  
  
  app.get('/unsubscribe', (req, res) => {
    const token = req.query.token;
    if (token) {
      res.redirect('/api/unsubscribe?token=' + token);
    } else {
      res.status(400).send('Missing token');
    }
  });

  app.get('/api/unsubscribe', async (req, res) => {
    try {
      const token = req.query.token;
      if (!token) return res.status(400).send('Token required');
      if (!db) return res.status(503).send('DB unavailable');
      
      const snap = await db.collection('leads').where('unsubscribeToken', '==', token).get();
      if (snap.empty) {
        // Fallback to checking document ID in case older leads used their ID as token
        const docRef = db.collection('leads').doc(token);
        const docSnap = await docRef.get();
        if (!docSnap.exists) return res.status(404).send('Invalid token');
        await docRef.update({ status: 'unsubscribed', updatedAt: FieldValue.serverTimestamp() });
      } else {
        const batch = db.batch();
        snap.docs.forEach(d => batch.update(d.ref, { status: 'unsubscribed', updatedAt: FieldValue.serverTimestamp() }));
        await batch.commit();
      }
      res.send('<div style="font-family: sans-serif; padding: 40px; text-align: center;"><h2>You have been unsubscribed.</h2><p>You will no longer receive automated emails from us.</p></div>');
    } catch (e) {
      res.status(500).send('An error occurred.');
    }
  });

  app.post(['/api/scheduler/trigger-manual', '/api/scheduler-trigger-manual'], requireAdmin, async (req, res) => {
    try {
      const result = await processEmailSequences(db);
      res.json(result);
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: 'Manual scheduler execution failed', details: err?.message });
    }
  });

  app.post('/api/test-email', requireDb, requireAdmin, async (req, res) => {
    try {
      const smtp = await getEffectiveSmtpConfig(db);
      if (smtp.isConfigured) {
        const recipient = (req.body?.email || req.body?.recipientEmail || req.body?.to || smtp.adminNotifyEmail || 'bennietayhanhau@gmail.com').toString();
        const transporter = nodemailer.createTransport({
          host: smtp.host || 'smtp.hostinger.com',
          port: smtp.port || 465,
          secure: smtp.secure !== undefined ? smtp.secure : (smtp.port === 465),
          auth: {
            user: smtp.user,
            pass: smtp.pass,
          },
          tls: { rejectUnauthorized: true }
        });
        await transporter.sendMail({
          from: smtp.from,
          to: recipient,
          subject: 'Test Email from BennieTay Resources',
          text: `This is an automated test email from BennieTay Resources to verify SMTP connectivity for: ${recipient} (Source: ${smtp.source})`,
          html: `<div style="font-family: sans-serif; padding: 20px; line-height: 1.6; color: #1e293b;">
            <h2 style="color: #4f46e5;">SMTP Verification Successful</h2>
            <p>Your mail delivery system for <strong>resources.bennietay.com</strong> is properly configured and operational.</p>
            <p><strong>Config Source:</strong> ${smtp.source === 'admin_settings' ? 'Admin Settings (Firestore)' : 'Environment Variables (.env)'}</p>
            <p><strong>SMTP Host:</strong> ${smtp.host}:${smtp.port}</p>
            <p><strong>Sender (From):</strong> ${smtp.from}</p>
            <p style="font-size: 12px; color: #64748b;">Recipient: ${recipient} | Sent at: ${new Date().toISOString()}</p>
          </div>`
        });
        res.json({ 
          success: true, 
          message: `Test email sent successfully to ${recipient}`,
          source: smtp.source,
          host: smtp.host,
          port: smtp.port
        });
      } else {
        res.status(400).json({ error: 'SMTP configuration missing. Please configure SMTP Server, Username, and Password in the Admin Email tab or environment variables.' });
      }
    } catch (e: any) {
      res.status(500).json({ error: 'Failed to send test email', details: e?.message });
    }
  });

  // Organic publishing is deliberately separate from email delivery.
  app.get('/api/growth-intelligence/overview', requireDb, requireAdmin, async (_req, res) => {
    res.set('Cache-Control', 'private, no-store');
    try { return res.json(await getGrowthDiagnostics(db)); }
    catch (error: any) {
      console.error('[Growth Intelligence] Overview failed:', error);
      return res.status(503).json({error:'Growth diagnostics are temporarily unavailable.'});
    }
  });
  // Owned asset growth workspace. Every route requires authenticated admin access.
  app.get('/api/commercial-growth/keywords',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await getKeywordResearchStatus(db));}catch(e){res.status(503).json({error:'Keyword automation status unavailable.'});}
  });
  app.post('/api/commercial-growth/keyword-settings',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await setKeywordResearchSettings(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/commercial-growth/keyword-run',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await runKeywordResearch(db,req.user?.email||'admin'));}catch(e){res.status(503).json({error:'Keyword research unavailable.'});}
  });
  app.get('/api/commercial-growth/serp',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await getSerpResearchStatus(db));}catch(e){res.status(503).json({error:'SERP research status unavailable.'});}
  });
  app.post('/api/commercial-growth/serp-settings',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await setSerpResearchSettings(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/commercial-growth/serp-review',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await reviewSerpSignal(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/commercial-growth/launch-register',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await registerReleaseCandidate(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/commercial-growth/serp-run',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await runSerpResearch(db,req.user?.email||'admin',req.body));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.get('/api/commercial-growth/pinterest-status',requireDb,requireAdmin,async(_req,res)=>{
    res.set('Cache-Control','private, no-store').json({configured:false,paused:true,note:'Pinterest is managed separately.'});
  });
  app.post('/api/commercial-growth/launch-creative-stage',requireDb,requireAdmin,async(req:any,res)=>{
    res.status(409).json({error:'Pinterest creative staging is paused.'});
  });
  app.get(['/pins/:filename','/api/launch-creative/:filename'],requireDb,async(req,res)=>{
    try{const bytes=await readLaunchCreative(db,String(req.params.filename));if(!bytes)return res.status(404).set('Cache-Control','no-store').end();return res.set('Cache-Control','public, max-age=86400, s-maxage=86400, immutable').set('X-Content-Type-Options','nosniff').type('png').send(bytes);}catch{return res.status(503).set('Cache-Control','no-store').end();}
  });
  app.post('/api/commercial-growth/pinterest-publish',requireDb,requireAdmin,async(req:any,res)=>{
    res.status(409).json({error:'Pinterest publishing is paused.'});
  });
  app.get('/api/funnel-experiments/active',async(req,res)=>{
    try{res.set('Cache-Control','no-store').json(await getActiveFunnel(db,String(req.query.page||'')));}catch{res.status(503).json({experiment:null});}
  });
  app.post('/api/funnel-experiments/event',requireDb,async(req,res)=>{
    try{res.json(await recordFunnelEvent(db,req.body));}catch{res.status(400).json({error:'Experiment event unavailable or invalid.'});}
  });
  app.get('/api/commercial-growth/experiments',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await getFunnelExperiments(db));}catch{res.status(503).json({error:'Experiment reports unavailable.'});}
  });
  app.post('/api/commercial-growth/experiment-start',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await startFunnelExperiment(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/commercial-growth/experiment-pause',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await pauseFunnelExperiment(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.get('/api/commercial-growth/delivery',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await getDeliveryReconciliation(db));}catch{res.status(503).json({error:'Delivery reconciliation unavailable.'});}
  });
  app.post('/api/commercial-growth/delivery-reconcile',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await reconcileDelivery(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.get('/api/commercial-growth/affiliate-portfolio',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await getAffiliatePortfolio(db));}catch{res.status(503).json({error:'Affiliate portfolio unavailable.'});}
  });
  app.post('/api/commercial-growth/affiliate-activate',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await activateExpansionAffiliate(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/commercial-growth/affiliate-contract',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await saveAffiliateContract(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.get('/api/commercial-growth/execution',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await getCommercialExecution(db));}catch{res.status(503).json({error:'Commercial execution data unavailable.'});}
  });
  app.post('/api/commercial-growth/execution-run',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await runCommercialExecution(db,req.user?.email||'admin'));}catch{res.status(503).json({error:'Execution unavailable.'});}
  });
  app.post('/api/commercial-growth/execution-settings',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await setCommercialExecution(db,req.body,req.user?.email||'admin'));}catch{res.status(400).json({error:'Invalid execution settings.'});}
  });
  app.post('/api/commercial-growth/payment-check',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await runPaymentDiagnostic(db));}catch{res.status(503).json({error:'Payment diagnostic unavailable.'});}
  });
  app.get('/api/commercial-growth/daily-review',requireDb,requireAdmin,async(_req,res)=>{try{const report=(await db.collection('commercial_growth').doc('daily-review').get()).data();res.set('Cache-Control','private, no-store').json({report:report||null});}catch{res.status(503).json({error:'Commercial review unavailable.'});}});
  app.get('/api/commercial-growth/readiness',requireDb,requireAdmin,async(_req,res)=>{
    try{
      const checks=await Promise.allSettled([db.collection('commercial_growth').doc('keyword-settings').get(),getEffectiveSmtpConfig(db),getEffectiveWebhookSecrets(db),getAffiliateProgramRuntimeStatus(db),Promise.resolve({configured:false,paused:true}),getXPublishingStatus(),db.collection('organic_config').doc('search').get(),db.collection('commercial_growth').doc('payment-check').get(),db.collection('automation_health').doc('organic-cron').get()]);
      const value=(i:number):any=>checks[i].status==='fulfilled'?(checks[i] as PromiseFulfilledResult<any>).value:null;
      const search=value(6)?.data(),programs=value(3);
      res.set('Cache-Control','private, no-store').json({checkedAt:new Date().toISOString(),database:checks[0].status==='fulfilled',stripeConfigured:checkoutReady(db),stripeLiveModeConfigured: /^(sk|rk)_live_/.test(process.env.STRIPE_SECRET_KEY||''),smtpConfigured:value(1)?.isConfigured===true,cronConfigured:!!process.env.CRON_SECRET,schedulerConfigured:!!(value(2)?.schedulerSecret||process.env.CRON_SECRET),keywordConfigured:!!(process.env.DATAFORSEO_LOGIN&&process.env.DATAFORSEO_PASSWORD),keywordEnabled:value(0)?.data()?.enabled===true,pinterest:{configured:false,paused:true},x:value(5),affiliateApproved:Array.isArray(programs)?programs.filter((p:any)=>p.isConfigured&&p.approvalStatus==='approved'&&!!p.verificationEvidence).length:null,searchConsoleConnected:search?.isLiveGsc===true&&search?.source==='google_search_console_api',searchCheckedAt:search?.checkedAt||null,paymentCheck:value(7)?.data()||null,organicHeartbeat:value(8)?.data()||null,note:'Configuration and database read checks only. They do not prove provider authentication, payment delivery, email delivery or scheduled execution.'});
    }catch{res.status(503).json({error:'Readiness check unavailable.'});}
  });
  app.get('/api/commercial-growth/x-status',requireDb,requireAdmin,async(_req,res)=>{
    res.set('Cache-Control','private, no-store').json(await getXPublishingStatus());
  });
  app.post('/api/commercial-growth/x-publish',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await publishReviewedX(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.get('/api/commercial-growth/blueprint',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await getGrowthBlueprint(db));}catch(e){console.error('[Growth blueprint]',e);res.status(503).json({error:'Blueprint unavailable.'});}
  });
  app.post('/api/commercial-growth/blueprint-queue',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await queueBlueprintBatch(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.get('/api/commercial-growth/launch',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await getLaunchWatch(db));}catch(e){res.status(503).json({error:'Release watch unavailable.'});}
  });
  app.post('/api/commercial-growth/launch-run',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await runLaunchWatch(db,req.user?.email||'admin'));}catch(e){res.status(503).json({error:'Release scan unavailable.'});}
  });
  app.post('/api/commercial-growth/launch-settings',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await setLaunchWatch(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.get('/api/commercial-growth/calls',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await getCallsOverview(db));}catch{res.status(503).json({error:'Calls pipeline unavailable.'});}
  });
  app.get('/api/commercial-growth/distribution',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json({...await getTrafficAutopilotOverview(db),xPublishing:await getXPublishingStatus(),pinterestPublishing:{configured:false,paused:true}});}catch(e){res.status(503).json({error:'Distribution overview unavailable.'});}
  });
  app.post('/api/commercial-growth/distribution-run',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await runTrafficAutopilot(db,{actor:req.user?.email||'admin',version:'all',refreshSearch:true,seoOnly:true}));}catch(e){res.status(503).json({error:'SEO review unavailable.'});}
  });
  app.get('/api/commercial-growth/revenue-operations',requireDb,requireAdmin,async(req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await getRevenueOperations(db,String(req.query.period||'')));}catch{res.status(503).json({error:'Operations report unavailable; verify database access and reporting month.'});}
  });
  app.post('/api/commercial-growth/revenue-allocations',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await saveAllocations(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/commercial-growth/revenue-snapshot',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await captureDailyProfit(db));}catch{res.status(503).json({error:'Daily snapshot unavailable.'});}
  });
  app.get('/api/commercial-growth/revenue-campaigns',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json({campaigns:await getRevenueCampaigns(db)});}catch{res.status(503).json({error:'Campaign records unavailable.'});}
  });
  app.post('/api/commercial-growth/revenue-campaign-state',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await saveRevenueCampaign(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.get('/api/commercial-growth/revenue-v3',requireDb,requireAdmin,async(req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await getRevenueV3(db,String(req.query.period||'')));}catch{res.status(400).json({error:'Revenue V3 unavailable. Select a valid reporting month.'});}
  });
  app.post('/api/commercial-growth/revenue-goal',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await saveRevenueGoal(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.get('/api/commercial-growth/profit',requireDb,requireAdmin,async(req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await getProfitability(db,String(req.query.period||'')));}catch(e){res.status(400).json({error:'Provide a valid reporting month and verify database availability.'});}
  });
  app.post('/api/commercial-growth/profit-costs',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await saveProfitCosts(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  // Commercial intelligence: authenticated research and reviewed briefs only.
  app.get('/api/commercial-opportunities/overview',requireDb,requireAdmin,async (_req,res)=>{
    try {res.set('Cache-Control','private, no-store').json(await getCommercialOpportunityOverview(db));}
    catch(e){console.error('[Commercial research]',e);res.status(503).json({error:'Commercial research is temporarily unavailable.'});}
  });
  app.post('/api/commercial-opportunities/evidence',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.status(201).json(await importCommercialEvidence(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/commercial-opportunities/offer',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.status(201).json(await saveCommercialOffer(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/commercial-opportunities/candidate',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.status(201).json(await saveCommercialCandidate(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/commercial-opportunities/campaign',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.status(201).json(await registerAffiliateCampaign(db,req.body?.program,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/commercial-opportunities/queue',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.status(201).json(await queueCommercialOpportunity(db,req.body?.id,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  // Editorial content planner: research briefs only; all routes require an admin.
  app.get('/api/editorial-topics',requireDb,requireAdmin,async (_req,res)=>{
    try {res.set('Cache-Control','private, no-store').json(await getEditorialPlanningOverview(db));}
    catch(e){res.status(503).json({error:'Editorial topic planning is unavailable.'});}
  });
  app.post('/api/editorial-briefs',requireDb,requireAdmin,async (req:any,res)=>{
    try{
      const result=await queueEditorialBriefs(db,req.body?.ids,req.user?.email||'admin');
      res.status(201).json(result);
    }catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/editorial-manual-plan',requireDb,requireAdmin,async(req:any,res)=>{
    try{
      res.status(201).json(await createManualEditorialPlan(db,req.body,req.user?.email||'admin'));
    }catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/editorial-settings',requireDb,requireAdmin,async(req,res)=>{
    try{
      const input=req.body||{};
      if(input.planningEnabled!==undefined&&typeof input.planningEnabled!=='boolean')
        throw new Error('planningEnabled must be a boolean.');
      if(input.maxBriefsPerBatch!==undefined&&(!Number.isInteger(input.maxBriefsPerBatch)||
        input.maxBriefsPerBatch<1||input.maxBriefsPerBatch>20))
        throw new Error('Batch limit must be between 1 and 20.');
      res.json(await setEditorialPlanningSettings(db,input));
    }catch(e){res.status(400).json({error:(e as Error).message});}
  });
  // Sandboxed client preview: returns rendered HTML only, never publishes.
  app.post('/api/organic-preview',requireDb,requireAdmin,async(req,res)=>{
    try{
      const article=req.body;
      if(!validSlug(article?.slug))throw new Error('Set a valid slug before previewing.');
      if(typeof article?.body!=='string'||article.body.length>50000)throw new Error('Invalid body');
      if(typeof article?.title!=='string'||article.title.length>100)throw new Error('Invalid title');
      if(typeof article?.description!=='string'||article.description.length>200)throw new Error('Invalid description');
      const preview={...article,publishedAt:article.publishedAt||new Date().toISOString(),
        updatedAt:article.updatedAt||new Date().toISOString(),
        sources:Array.isArray(article.sources)?article.sources.slice(0,12):[]};
      res.set('Cache-Control','private, no-store').json({html:renderOrganicPage([],preview)});
    }catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/organic-publish-now',requireDb,requireAdmin,async(req:any,res)=>{
    try{
      res.json(await publishOrganicArticleNow(db,req.body,req.user?.email||'admin'));
    }catch(e){res.status(400).json({error:(e as Error).message});}
  });
  // Read-only SEO inventory; no paid provider calls or publishing side effects.
  app.get('/api/organic-seo-growth',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await seoGrowthOverview(db));}catch{res.status(503).json({error:'SEO growth data unavailable.'});}
  });
  app.post('/api/organic-draft-batch',requireDb,requireAdmin,async(req:any,res)=>{
    try{const result=await importArticleDraftBatch(db,req.body?.articles,req.user?.email||'admin');res.set('Cache-Control','private, no-store').json(result);}
    catch(e){res.status(400).json({error:(e as Error).message});}
  });
  // Separate, single-use database-owner capability; no Firebase session or general admin privileges.
  app.post('/api/organic-db-operator-job',requireDb,async(req,res)=>{
    res.set('Cache-Control','private, no-store');
    try{const result=await executeOperatorJob(db,req.headers.authorization);res.status(result.status).json(result.body);}
    catch{res.status(503).json({error:'Operator execution unavailable.'});}
  });
  // Authenticated server-to-server business migration. No record bodies or credentials reach the browser.
  app.get('/api/organic-db-business-inventory',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await businessInventory(db));}
    catch{res.status(503).json({error:'Business inventory unavailable.'});}
  });
  app.post('/api/organic-db-business-counts',requireDb,requireAdmin,async(req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await businessCollectionCounts(db,req.body?.collection));}
    catch{res.status(503).json({error:'Business count unavailable.'});}
  });
  app.post('/api/organic-db-business-copy',requireDb,requireAdmin,async(req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await mirrorBusinessPage(db,req.body?.collection,req.body?.cursor));}
    catch{res.status(503).json({error:'Business migration page unavailable. Retry the same cursor.'});}
  });
  app.post('/api/organic-db-business-verify',requireDb,requireAdmin,async(req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await reconcileBusinessPage(db,req.body?.collection,req.body?.cursor));}
    catch{res.status(503).json({error:'Business reconciliation unavailable. Retry the same cursor.'});}
  });
  app.get('/api/organic-db-cutover-gate',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json({...await inspectCutoverGate(),requestBarrierEnabled:process.env.RESOURCE_MIGRATION_FREEZE==='1'});}
    catch{res.status(503).json({error:'Cutover state unavailable.'});}
  });
  app.post('/api/organic-db-auth-enroll-start',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await startAdminEnrollment(req.user,process.env.RESOURCE_SUPABASE_PUBLISHABLE_KEY||''));}
    catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/organic-db-auth-enroll-finish',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await finishAdminEnrollment(req.user,req.body?.code,process.env.RESOURCE_SUPABASE_PUBLISHABLE_KEY||''));}
    catch(e){res.status(400).json({error:(e as Error).message});}
  });
  // Bridge remains optional; the live source of truth stays Firestore.
  app.get('/api/organic-db-usage',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await editorialDatabaseUsage(db));}
    catch{res.status(503).json({error:'Database usage sample unavailable.'});}
  });
  app.get('/api/organic-db-bridge',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await editorialBridgeStatus(db));}
    catch{res.status(503).json({error:'Supabase bridge unavailable. Check the dedicated server configuration.'});}
  });
  app.get('/api/organic-db-readiness',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await migrationReadiness(db));}
    catch{res.status(503).json({error:'Readiness could not be established; do not cut over.'});}
  });
  app.get('/api/organic-db-compare',requireDb,requireAdmin,async(req,res)=>{
    try{const control=(await db.collection('affiliate_os').doc('control').get()).data();
      if(control?.killSwitches?.maintenanceMode||control?.killSwitches?.externalRequests)return res.status(409).json({error:'External checks paused.'});
      res.set('Cache-Control','private, no-store').json(await comparePublishedArticle(db,req.query.slug));}
    catch{res.status(503).json({error:'Published article comparison unavailable.'});}
  });
  app.post('/api/organic-db-reconcile',requireDb,requireAdmin,async(req,res)=>{
    let lease:any=null;
    try{if(!bridgeReady())return res.status(409).json({error:'Supabase bridge not configured.'});
      const control=(await db.collection('affiliate_os').doc('control').get()).data();
      if(control?.killSwitches?.maintenanceMode||control?.killSwitches?.externalRequests)return res.status(409).json({error:'External checks paused.'});
      lease=await claimRun(db,'organic-db-bridge',5*60000);
      if(!lease)return res.status(409).json({error:'Database bridge already running.'});
      res.set('Cache-Control','private, no-store').json(await reconcileEditorialPage(db,req.body?.cursor));}
    catch{res.status(503).json({error:'Reconciliation unavailable; retry the same cursor.'});}
    finally{if(lease)await releaseRun(db,lease).catch(()=>{});}
  });
  app.post('/api/organic-db-archive',requireDb,requireAdmin,async(req,res)=>{
    let lease:any=null;
    try{if(!bridgeReady())return res.status(409).json({error:'Supabase bridge not configured.'});
      const control=(await db.collection('affiliate_os').doc('control').get()).data();
      if(control?.killSwitches?.maintenanceMode||control?.killSwitches?.externalRequests)return res.status(409).json({error:'External checks paused.'});
      lease=await claimRun(db,'organic-db-bridge',5*60000);
      if(!lease)return res.status(409).json({error:'Database bridge already running.'});
      res.set('Cache-Control','private, no-store').json(await archiveEditorialPage(db,req.body?.collection,req.body?.cursor));}
    catch{res.status(503).json({error:'Legacy archive unavailable; retry the same cursor.'});}
    finally{if(lease)await releaseRun(db,lease).catch(()=>{});}
  });
  app.post('/api/organic-db-mirror',requireDb,requireAdmin,async(req,res)=>{
    let lease:any=null;
    try{
      if(!bridgeReady())return res.status(409).json({error:'Supabase bridge not configured.'});
      const control=(await db.collection('affiliate_os').doc('control').get()).data();
      if(control?.killSwitches?.maintenanceMode||control?.killSwitches?.externalRequests)return res.status(409).json({error:'Maintenance or external requests paused.'});
      lease=await claimRun(db,'organic-db-bridge',5*60000);
      if(!lease)return res.status(409).json({error:'Database bridge already running.'});
      res.set('Cache-Control','private, no-store').json(await mirrorEditorialPage(db,req.body?.cursor));
    }catch{res.status(503).json({error:'Migration page could not be verified; retry the same cursor.'});}
    finally{if(lease)await releaseRun(db,lease).catch(()=>{});}
  });
  app.post('/api/organic-db-inbox',requireDb,requireAdmin,async(req:any,res)=>{
    let lease:any=null;
    try{
      if(!bridgeReady())return res.status(409).json({error:'Supabase bridge not configured.'});
      const control=(await db.collection('affiliate_os').doc('control').get()).data();
      if(control?.killSwitches?.maintenanceMode||control?.killSwitches?.externalRequests)return res.status(409).json({error:'Maintenance or external requests paused.'});
      lease=await claimRun(db,'organic-db-bridge',5*60000);
      if(!lease)return res.status(409).json({error:'Database bridge already running.'});
      res.set('Cache-Control','private, no-store').json(await drainEditorialInbox(db,req.user?.email||'admin'));
    }catch{res.status(503).json({error:'Draft inbox processing unavailable; existing records are preserved.'});}
    finally{if(lease)await releaseRun(db,lease).catch(()=>{});}
  });
  app.post('/api/organic-search-article-pack',requireDb,requireAdmin,async(_req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await installSearchArticleDrafts(db));}catch{res.status(503).json({error:'Search article draft import unavailable.'});}
  });
  app.post('/api/organic-seo-task',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await seoTask(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/organic-seo-keyword-idea',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await registerKeywordIdea(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/organic-seo-refresh',requireDb,requireAdmin,async(req:any,res)=>{
    try{res.json(await prepareRefresh(db,req.body,req.user?.email||'admin'));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/organic-seo-crawl',requireDb,requireAdmin,async(req,res)=>{
    try{res.json(await crawlSeoBatch(db,req.body?.restart===true));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/organic-seo-crux',requireDb,requireAdmin,async(req,res)=>{
    try{res.json(await checkCrux(db,req.body?.path));}catch(e){res.status(400).json({error:(e as Error).message});}
  });
  app.post('/api/organic-seo-inspect',requireDb,requireAdmin,async(req,res)=>{
    try{res.json(await inspectSearchUrl(db,req.body?.path));}catch{res.status(400).json({error:'URL inspection unavailable. Check the path, Search Console configuration or request pause.'});}
  });
  app.post('/api/organic-seo-index-drain',requireDb,requireAdmin,async(_req,res)=>{
    try{res.json(await drainIndexJobs(db,submitIndexNow));}catch{res.status(503).json({error:'Index queue unavailable.'});}
  });
  app.post('/api/organic-seo-snapshot',requireDb,requireAdmin,async(_req,res)=>{
    let lease:any=null;
    try{lease=await claimRun(db,'seo-growth-snapshot',120000);if(!lease)return res.status(409).json({error:'Snapshot already running.'});await captureSeoHistory(db);res.json(await seoRevenueSnapshot(db));}
    catch{res.status(503).json({error:'Growth snapshot unavailable.'});}finally{if(lease)await releaseRun(db,lease).catch(()=>{});}
  });
  app.get('/api/organic-seo-workbench',requireDb,requireAdmin,async(_req,res)=>{
    try{
      const [overview,traffic,heartbeat]=await Promise.all([
        organicOverview(db),getTrafficAutopilotOverview(db).catch(()=>null),
        db.collection('automation_health').doc('organic-cron').get().catch(()=>null)
      ]);
      res.set('Cache-Control','private, no-store').json(buildSeoWorkbench({articles:overview.articles as any,search:overview.search,performance:traffic?.performance,actions:traffic?.actions,heartbeat:heartbeat?.data()}));
    }catch{res.status(503).json({error:'SEO inventory unavailable.'});}
  });
  // Explicit bounded audit of the first-party public site; respect external-request pause.
  app.post('/api/organic-seo-probe',requireDb,requireAdmin,async(_req,res)=>{
    let lease:any=null;
    try{
      const control=(await db.collection('affiliate_os').doc('control').get()).data();
      if(control?.killSwitches?.externalRequests===true||control?.killSwitches?.maintenanceMode===true)return res.status(409).json({error:'External requests or maintenance pause enabled.'});
      lease=await claimRun(db,'seo-public-probe',60000);
      if(!lease)return res.status(409).json({error:'SEO probe already running.'});
      const articles=await publishedArticleIndex(db);
      res.set('Cache-Control','private, no-store').json(await probePublicSeo(articles.map(a=>a.slug)));
    }catch{res.status(503).json({error:'Public SEO probe unavailable.'});}
    finally{if(lease)await releaseRun(db,lease).catch(()=>{});}
  });
  app.post('/api/organic-seo-cycle',requireDb,requireAdmin,async(req:any,res)=>{
    let lease:any=null;
    try{
      lease=await claimRun(db,'organic-cron',5*60000);
      if(!lease)return res.status(409).json({error:'Organic cycle already running.'});
      const result=await runTrafficAutopilot(db,{actor:req.user?.email||'admin',version:'all',refreshSearch:true,seoOnly:true});
      await captureSeoHistory(db).catch(()=>null);
      res.set('Cache-Control','private, no-store').json(result);
    }catch{res.status(503).json({error:'SEO review unavailable.'});}
    finally{if(lease)await releaseRun(db,lease).catch(()=>{});}
  });
  app.get('/api/organic-editor-article',requireDb,requireAdmin,async(req,res)=>{
    try{const article=await getOrganicEditorArticle(db,req.query.slug);if(!article)return res.status(404).json({error:'Article not found.'});
      res.set('Cache-Control','private, no-store').json({article});}
    catch{res.status(503).json({error:'Article unavailable.'});}
  });
  app.get('/api/organic-revision-draft',requireDb,requireAdmin,async(req,res)=>{
    try{res.set('Cache-Control','private, no-store').json(await loadOrganicRevisionDraft(db,req.query.slug,req.query.revision));}
    catch(e:any){res.status(400).json({error:e?.message||'Revision snapshot unavailable.'});}
  });
  app.get('/api/organic-revisions',requireDb,requireAdmin,async(req,res)=>{
    try{res.set('Cache-Control','private, no-store').json({revisions:await readOrganicRevisionHistory(db,req.query.slug),note:'Recorded revisions only; earlier history may be unavailable.'});}
    catch{res.status(503).json({error:'Revision history unavailable.'});}
  });
  app.get('/api/organic-overview', requireDb, requireAdmin, async (_req, res) => {
    try { res.set('Cache-Control','no-store').json(await organicOverview(db,true)); }
    catch { res.status(503).json({error:'Could not load the organic engine. Retry shortly.'}); }
  });
  app.post('/api/organic-install', requireDb, requireAdmin, async (_req, res) => {
    try {
      const result = await installOrganicPack(db);
      const searchRelease=await approveSearchArticleRelease(db).catch(()=>({state:'unavailable'}));
      const runResult = await runOrganicEngine(db);
      await captureSeoHistory(db).catch(()=>null);
      const notification = await notifyPublishedOrganicContent(db, runResult);
      res.json({...result,searchRelease, result: {...runResult, notification}});
    }
    catch (e) { res.status(500).json({error:'Could not initialize publishing. It is safe to retry.'}); }
  });
  app.post('/api/organic-article', requireDb, requireAdmin, async (req,res) => {
    try { res.json({article:await saveOrganicArticle(db,req.body)}); }
    catch (e) { res.status(400).json({error:(e as Error).message}); }
  });
  app.post('/api/organic-settings', requireDb, requireAdmin, async (req,res) => {
    const {enabled,siteUrl,maxPerDay} = req.body || {};
    if (typeof enabled !== 'boolean' ||
      (maxPerDay!==undefined&&(!Number.isInteger(maxPerDay)||maxPerDay<1||maxPerDay>5)) ||
      !['https://resources.bennietay.com/','sc-domain:bennietay.com','sc-domain:resources.bennietay.com'].includes(siteUrl)) {
      res.status(400).json({error:'Choose a valid property and publishing state.'}); return;
    }
    try { await organicSettings(db).set({enabled,siteUrl,...(maxPerDay===undefined?{}:{maxPerDay})},{merge:true}); res.json({success:true}); }
    catch { res.status(503).json({error:'Settings were not saved. Retry.'}); }
  });
  const organicRun = async (_req:express.Request,res:express.Response) => {
    let lease:any=null;
    const heartbeat=db.collection('automation_health').doc('organic-cron');
    const startedAt=new Date().toISOString();
    try {
      lease=await claimRun(db,'organic-cron',5*60000);
      if(!lease)return res.status(409).json({error:'Organic cycle already running.'});
      await heartbeat.set({state:'running',startedAt},{merge:true});
      const searchRelease=await approveSearchArticleRelease(db).catch(()=>({state:'unavailable'}));
      let commercialExecution=null;
      try{commercialExecution=await runCommercialExecution(db,'organic-scheduler');}catch{console.warn('[Commercial execution] Internal cycle unavailable.');}
      const runResult = await runOrganicEngine(db);
      const notification = await notifyPublishedOrganicContent(db, runResult);
      let trafficAutopilot = null;
      try {
        trafficAutopilot = await runTrafficAutopilot(db, {
          version: 'all',
          actor: 'organic-cron',
          refreshSearch: false,
          seoOnly: true
        });
      } catch (trafficErr) {
        console.warn('Traffic Autopilot organic run note:', trafficErr);
      }
      let launchWatch=null;
      try{launchWatch=await runLaunchWatch(db,'scheduler');}catch(e){console.warn('[Launch watch] Scheduled scan unavailable.');}
      let launchResearch=null;
      try{launchResearch=await queueLaunchResearch(db);}catch{console.warn('[Launch research] Candidate registration unavailable.');}
      let keywordResearch=null;
      try{keywordResearch=await runKeywordResearch(db,'scheduler');}catch(e){console.warn('[Keyword research] Scheduled scan unavailable.');}
      let serpResearch=null;
      try{serpResearch=await runSerpResearch(db,'scheduler');}catch(e){console.warn('[SERP research] Scheduled scan unavailable.');}
      await heartbeat.set({state:'complete',startedAt,completedAt:new Date().toISOString(),publishingState:runResult.publishing.state,published:runResult.publishing.published,commercialState:commercialExecution?.status||'unavailable',searchConnected:runResult.search?.isLiveGsc===true,trafficCompleted:!!trafficAutopilot&&trafficAutopilot.skipped!==true&&trafficAutopilot.v1?.skipped!==true&&trafficAutopilot.v2?.skipped!==true,launchCompleted:launchWatch!==null&&launchWatch?.skipped!==true&&launchWatch?.partial!==true,launchResearchAdded:launchResearch?.added??null,keywordCompleted:keywordResearch!==null,serpCompleted:serpResearch!==null},{merge:true});
      res.set('Cache-Control','no-store').json({...runResult, notification, trafficAutopilot, launchWatch,launchResearch,keywordResearch,serpResearch,commercialExecution,searchRelease});
    }
    catch { if(lease)await heartbeat.set({state:'failed',startedAt,completedAt:new Date().toISOString()},{merge:true}).catch(()=>{});res.status(503).json({error:'Publishing check failed. No duplicate articles will be created when retrying.'}); }
    finally{if(lease)await releaseRun(db,lease).catch(()=>{});}
  };
  app.post('/api/organic-run',requireDb,requireAdmin,organicRun);
  app.get('/api/organic-cron',requireDb,(req,res,next) => {
    const expected = process.env.CRON_SECRET;
    const actual = req.headers.authorization;
    if (!expected || !actual || Buffer.byteLength(actual) !== Buffer.byteLength(`Bearer ${expected}`) || !crypto.timingSafeEqual(Buffer.from(actual),Buffer.from(`Bearer ${expected}`))) {
      res.status(401).json({error:'Unauthorized'}); return;
    }
    next();
  },organicRun);

  const publicOrganic = (kind:'hub'|'article'|'feed') => async (req:express.Request,res:express.Response) => {
    try {
      if (!db) throw new Error('Database unavailable');
      const slug = req.params.slug || req.query.slug;
      const reader=activeEditorialReader(db);
      const article=kind==='article'?await reader.getPublished(slug):undefined;
      const articles=kind==='article'?(article?await reader.related(article):[]):await reader.listPublished();
      if (kind === 'article' && !article) { res.set('X-Robots-Tag','noindex').status(404).type('html').send('<h1>Playbook not found</h1><a href="/learn">Browse published playbooks</a>'); return; }
      res.set('Cache-Control','public, max-age=0, s-maxage=60, stale-while-revalidate=60');
      res.type(kind === 'feed' ? 'application/rss+xml' : 'html').send(kind === 'feed' ? renderOrganicFeed(articles) : renderOrganicPage(articles,article));
    } catch { res.set({'Retry-After':'60','Cache-Control':'no-store'}).status(503).send('Playbooks temporarily unavailable. Please retry shortly.'); }
  };
  app.get(['/learn','/api/organic-hub'],publicOrganic('hub'));
  app.get(['/learn/:slug','/api/organic-page'],publicOrganic('article'));
  app.get(['/feed.xml','/api/organic-feed'],publicOrganic('feed'));

  // Sitemap includes only published organic articles, with truthful modification dates.
  app.get(['/sitemap.xml','/api/organic-sitemap'], async (req, res) => {
    try {
    // Keep core pages discoverable during transient Firestore outages.
    const organicArticles = db ? await activeEditorialReader(db).listPublished().catch(() => []) : [];
    const staticRoutes = [
      '/', '/launch-kits', ...businessLaunchKits.map(k=>launchKitPath(k.slug)), '/resource-centre', '/learn', '/guides', '/decisions', '/compare', '/stack-calculator', ...buyingGuides.filter(g => g.slug !== 'kit-vs-beehiiv').map(g => '/decisions/' + g.slug), '/tools', '/services', '/toolkit', '/free-pod-resources', '/pod-profit-calculator', '/calculators', '/printify-premium-calculator', '/pod-provider-cost-calculator', '/kdp-royalty-calculator', '/digital-product-pricing-calculator', '/etsy-vs-shopify-cost-calculator', '/advertising-break-even-calculator', '/products',
      ...DIGITAL_PRODUCTS.map(product => '/products/' + product.slug),
      '/print-on-demand', '/ecommerce',
      '/creator-tools', '/website-tools', '/about', '/contact', 
      '/affiliate-disclosure', '/privacy', '/terms', '/cookie-policy'
    ];
    
    const programRoutes = [...Object.keys(programsRegistry).map(slug => `/${slug}`),...marketplacePages().filter(p=>!p.noindex&&p.path!=='compare-tools'&&fs.existsSync(path.join(process.cwd(),'dist',p.path,'index.html'))).map(p=>'/'+p.path)];
    
    const guideRoutes = builtGuideRoutes(allGuides);
    const caseStudyRoutes = caseStudiesList.map(c => c.slug.startsWith('case-studies/') ? `/${c.slug}` : `/case-studies/${c.slug}`);
    
    // Deduplicate
    const allRoutes = Array.from(new Set([...staticRoutes, ...programRoutes, ...guideRoutes, ...caseStudyRoutes]));

    const urls = allRoutes.map(route => `  <url>
    <loc>https://resources.bennietay.com${escapeHtml(route === '/' ? '/' : route)}</loc>
    <changefreq>weekly</changefreq>
    <priority>${route === '/' ? '1.0' : '0.8'}</priority>
  </url>`).join('\n');

    res.header('Content-Type', 'application/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
${organicArticles.map(a => `<url><loc>https://resources.bennietay.com/learn/${escapeHtml(a.slug)}</loc><lastmod>${escapeHtml(a.updatedAt)}</lastmod></url>`).join('\n')}
</urlset>`);
    } catch { res.set({'Retry-After':'60','Cache-Control':'no-store'}).status(503).send('Sitemap temporarily unavailable'); }
  });

  // Valid SPA Route checking
  const checkValidRoute = async (reqPath: string) => {
    const normalized = reqPath.toLowerCase().replace(/\/$/, '');
    if (normalized === '') return true;
    
    const staticRoutes = [
      '/tools', '/programs', '/software', '/print-on-demand', '/ecommerce', 
      '/creator-tools', '/website-tools', '/guides', '/programs', '/services', '/about', '/contact',
      '/launch-kits', ...businessLaunchKits.map(k=>launchKitPath(k.slug)), '/resource-centre', '/affiliate-disclosure', '/sitemap', '/privacy', '/terms', '/cookie-policy', '/admin', '/toolkit', '/free-pod-resources', '/compare', '/business-software', '/decisions', '/products', '/stack-calculator', '/pod-profit-calculator', '/calculators', '/printify-premium-calculator', '/pod-provider-cost-calculator', '/kdp-royalty-calculator', '/digital-product-pricing-calculator', '/etsy-vs-shopify-cost-calculator', '/advertising-break-even-calculator'
    ];
    
    if (staticRoutes.includes(normalized) || marketplacePages().some(p=>'/'+p.path===normalized)) return true;
    
    const cleanSlug = normalized.substring(1); // remove leading slash
    
    // Buyer-guide deep links must also work when prerendered files are missing.
    if (normalized.startsWith('/decisions/') && buyingGuides.some(g => '/decisions/' + g.slug === normalized)) return true;

    if (normalized.startsWith('/products/') && DIGITAL_PRODUCTS.some(p => '/products/' + p.slug === normalized)) return true;
    // Check program registry
    if (Object.keys(programsRegistry).includes(cleanSlug)) return true;
    
    // Check guides
    if (allGuides.find(g => g.slug === cleanSlug)) return true;
    
    // Check case studies
    if (normalized.startsWith('/case-studies/')) {
       const csSlug = normalized.replace('/case-studies/', '');
       if (caseStudiesList.find(c => c.slug === csSlug || c.slug === `case-studies/${csSlug}`)) return true;
       // We removed the broad fallback
    }

    return false;
  };

  // Vite middleware for development or fallback
  if (!isProd) {
    // Vite and Rollup are development-only dependencies. Keeping this import
    // inside the local branch prevents Vercel functions from loading Rollup.
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, { index: false }));
    
    app.get('*', async (req, res) => {
      const normalized = (req.path || '/').replace(/\/+$/, '') || '/';
      const cleanSlug = normalized.replace(/^\/+/, '');
      
      // 1. Check for dedicated prerendered file (e.g. dist/printify/index.html, dist/shopify/index.html)
      if (cleanSlug) {
        const prerenderDirFile = path.join(distPath, cleanSlug, 'index.html');
        if (fs.existsSync(prerenderDirFile)) {
          return res.status(200).sendFile(prerenderDirFile);
        }
        const prerenderHtmlFile = path.join(distPath, `${cleanSlug}.html`);
        if (fs.existsSync(prerenderHtmlFile)) {
          return res.status(200).sendFile(prerenderHtmlFile);
        }
      }

      // 2. Validate route before SPA response
      const isValid = await checkValidRoute(req.path);
      if (isValid) {
        res.status(200).sendFile(path.join(distPath, 'index.html'));
      } else {
        res.status(404).sendFile(path.join(distPath, 'index.html'));
      }
    });
  }

  return app;
}
