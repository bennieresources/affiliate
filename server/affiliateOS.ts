import { readAIBudget } from './affiliateAIBudget.ts';
import { serverDataStore } from './dataStore.ts';
import { getAffiliateProgramRuntimeStatus } from './affiliateEngine.ts';
import { publishDueArticles, saveOrganicArticle } from './organicEngine.ts';
import { allGuides } from '../src/data/guidesData.ts';
import type { AffiliateOSControl, AffiliateOSMetrics, AffiliateOSMode, AffiliateOSOpportunity, AffiliateOSStage } from '../src/types/affiliateOS.ts';
import { reportableCommission, summarizeCommissionLedger } from './monetizationIntegrity.ts';
import { affiliateOSFeatures, classifyContentType, defaultFeatureModes, defaultKillSwitches, dependencyViolations, isEnabled, modeRank, scoreOpportunity } from './affiliateOSRegistry.ts';
import { buildConversionInsights, buildMerchantEconomics, buildQueryClusters, buildStaleOfferFindings, captureSearchSnapshot, createAutonomousExpansionCandidates, createExperimentCandidates, detectRankingDecay, loadAffiliateOSQueues, promoteValidatedProgrammaticCandidates, runContentQA, scoreArticleQuality } from './affiliateOSIntelligence.ts';

const CONTROL_COLLECTION = 'affiliate_os';
const CONTROL_DOC = 'control';

const nowIso = () => new Date().toISOString();
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 96);

function mergeControl(raw: any): AffiliateOSControl {
  return {
    version: 6,
    features: { ...defaultFeatureModes, ...(raw?.features || {}) },
    killSwitches: { ...defaultKillSwitches, ...(raw?.killSwitches || {}) },
    updatedAt: raw?.updatedAt,
    updatedBy: raw?.updatedBy,
  };
}

async function readControl(db: any): Promise<AffiliateOSControl> {
  const snap = await db.collection(CONTROL_COLLECTION).doc(CONTROL_DOC).get();
  // The GET overview must not write database records.
  return mergeControl(snap.exists ? snap.data() : {});
}

async function writeAudit(db: any, event: Record<string, any>) {
  await db.collection('affiliate_os_audit').add({ ...event, createdAt: nowIso() });
}

function getProgramKey(item: any): string {
  return String(item?.programSlug || item?.program || item?.affiliateProgram || item?.toolSlug || item?.toolName || item?.merchant || 'unknown').toLowerCase();
}

function getPageKey(item: any): string {
  return String(item?.sourcePage || item?.page || item?.pagePath || item?.path || item?.landingPage || 'unknown');
}

function isConfirmedCommission(item: any): boolean {
  return ['approved', 'paid', 'confirmed', 'locked'].includes(String(item?.status || '').toLowerCase());
}

function getAmount(item: any): number {
  return Number(item?.amount || item?.commission || item?.revenue || 0) || 0;
}

function eventDate(item: any): Date | null {
  if (!item) return null;
  const isRecord = typeof item === 'object' && !(item instanceof Date) && typeof item?.toDate !== 'function';
  const raw = isRecord
    ? item?.timestamp || item?.date || item?.createdAt || item?.serverTimestamp || item?.updatedAt || item?.publishedAt
    : item;
  if (!raw) return null;
  const date = typeof raw?.toDate === 'function' ? raw.toDate() : new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isLikelyAutomatedEvent(item: any): boolean {
  const userAgent = String(item?.userAgent || '').toLowerCase();
  return /(bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|uptime|curl|wget|python-requests|postmanruntime|go-http-client)/i.test(userAgent);
}

function isPublicTrafficEvent(item: any): boolean {
  const page = String(item?.pagePath || item?.sourcePage || item?.page || '').toLowerCase();
  return !page.startsWith('/admin') && !page.startsWith('/api') && !isLikelyAutomatedEvent(item);
}

async function countOrganicPublished(db: any): Promise<number> {
  try {
    const snap = await db.collection('organic_articles').limit(500).get();
    return snap.docs.filter((doc: any) => String(doc.data()?.status || 'published') === 'published').length;
  } catch {
    return 0;
  }
}

export async function collectAffiliateOSMetrics(db: any): Promise<AffiliateOSMetrics> {
  const [dataset, admin, organicCount, runtimePrograms] = await Promise.all([
    serverDataStore.getDecisionEngineData(db),
    serverDataStore.getAdminSettings(db),
    countOrganicPublished(db),
    getAffiliateProgramRuntimeStatus(db),
  ]);

  const pageviews = (dataset.pageviews || []).filter(isPublicTrafficEvent);
  const clicks = (dataset.clicks || []).filter((item: any) => !isLikelyAutomatedEvent(item));
  const ledger = summarizeCommissionLedger(dataset.commissions || []);
  const commissions = (dataset.commissions || []).filter(reportableCommission);
  const affiliateClicks = clicks.filter((item: any) => item?.isAffiliate !== false);
  const revenue = commissions.reduce((sum: number, item: any) => sum + getAmount(item), 0);
  const monthStart = new Date();
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);
  const monthRevenue = commissions
    .filter((item: any) => {
      const date = eventDate(item);
      return date ? date >= monthStart : false;
    })
    .reduce((sum: number, item: any) => sum + getAmount(item), 0);

  const configuredPrograms = runtimePrograms.length;
  const activePrograms = runtimePrograms.filter((item) => item.isConfigured).length;

  const programRevenue = new Map<string, number>();
  const pageRevenue = new Map<string, number>();
  for (const item of commissions) {
    const program = getProgramKey(item);
    const page = getPageKey(item);
    programRevenue.set(program, (programRevenue.get(program) || 0) + getAmount(item));
    pageRevenue.set(page, (pageRevenue.get(page) || 0) + getAmount(item));
  }

  const dates = [...pageviews, ...clicks, ...commissions].map(eventDate).filter(Boolean) as Date[];
  const earliest = dates.length ? new Date(Math.min(...dates.map((d) => d.getTime()))) : null;
  const trackedDays = earliest ? Math.max(1, Math.ceil((Date.now() - earliest.getTime()) / 86400000)) : 0;

  const attributed = commissions.filter((item: any) => item?.clickId || item?.subId || item?.sourcePage || item?.landingPage || item?.pagePath).length;
  const attributionCoverage = commissions.length ? attributed / commissions.length : 0;
  const commercialPages = new Set([
    ...(allGuides || []).map((item: any) => item.slug),
    ...((admin.guides || []).map((item: any) => item.slug)),
  ]).size + organicCount;

  let opportunityCount = 0;
  try {
    const snap = await db.collection('affiliate_os_opportunities').limit(500).get();
    opportunityCount = snap.size;
  } catch {}

  let refreshCandidateCount = 0;
  try {
    const snap = await db.collection('affiliate_os_refresh_queue').limit(500).get();
    refreshCandidateCount = snap.docs.filter((doc: any) => !['done', 'dismissed'].includes(String(doc.data()?.status))).length;
  } catch {}

  return {
    pageviews: pageviews.length,
    affiliateClicks: affiliateClicks.length,
    verifiedConversions: commissions.length,
    confirmedRevenue: Number(revenue.toFixed(2)),
    monthRevenue: Number(monthRevenue.toFixed(2)),
    reportingCurrency: 'USD',
    paidRevenue: ledger.paidUsd,
    excludedForeignCommissions: ledger.excludedForeignCurrencyConversions,
    excludedCurrencies: ledger.excludedCurrencies,
    pendingConversions: ledger.pendingConversions,
    reversedConversions: ledger.reversedConversions,
    epc: affiliateClicks.length ? Number((revenue / affiliateClicks.length).toFixed(4)) : 0,
    rpv: pageviews.length ? Number((revenue / pageviews.length).toFixed(4)) : 0,
    conversionRate: affiliateClicks.length ? Number(((commissions.length / affiliateClicks.length) * 100).toFixed(2)) : 0,
    activePrograms,
    configuredPrograms,
    commercialPages,
    profitablePrograms: [...programRevenue.values()].filter((value) => value > 0).length,
    profitablePages: [...pageRevenue.entries()].filter(([key, value]) => key !== 'unknown' && value > 0).length,
    trackedDays,
    attributionCoverage: Number((attributionCoverage * 100).toFixed(1)),
    opportunityCount,
    refreshCandidateCount,
  };
}

function gate(id: string, label: string, passed: boolean, detail: string) {
  return { id, label, passed, detail };
}

export function evaluateStages(metrics: AffiliateOSMetrics): AffiliateOSStage[] {
  const stages: AffiliateOSStage[] = [
    {
      phase: 1,
      name: 'Revenue Foundation',
      readiness: 0,
      recommendedMode: 'active',
      gates: [
        gate('tracking', 'Tracking events exist', metrics.pageviews > 0 || metrics.affiliateClicks > 0, metrics.pageviews + ' pageviews / ' + metrics.affiliateClicks + ' affiliate clicks'),
        gate('programs', 'At least 3 active affiliate programs', metrics.activePrograms >= 3, metrics.activePrograms + ' active programs'),
        gate('attribution', 'Conversion attribution is proving out', metrics.verifiedConversions > 0 && metrics.attributionCoverage >= 50, metrics.verifiedConversions + ' conversions / ' + metrics.attributionCoverage + '% attributable'),
      ],
    },
    {
      phase: 2,
      name: 'Opportunity Intelligence',
      readiness: 0,
      recommendedMode: 'assist',
      gates: [
        gate('opportunities', '20+ commercial opportunities recorded', metrics.opportunityCount >= 20, metrics.opportunityCount + ' opportunities'),
        gate('merchant-depth', '5+ active programs', metrics.activePrograms >= 5, metrics.activePrograms + ' active programs'),
        gate('content-base', '10+ commercial pages', metrics.commercialPages >= 10, metrics.commercialPages + ' commercial pages'),
      ],
    },
    {
      phase: 3,
      name: 'Content Production',
      readiness: 0,
      recommendedMode: 'assist',
      gates: [
        gate('pages', '10+ commercial pages', metrics.commercialPages >= 10, metrics.commercialPages + ' pages'),
        gate('click-sample', '100+ affiliate clicks', metrics.affiliateClicks >= 100, metrics.affiliateClicks + ' clicks'),
        gate('economics', 'Positive EPC', metrics.epc > 0, '$' + metrics.epc.toFixed(2) + ' EPC'),
      ],
    },
    {
      phase: 4,
      name: 'Conversion Optimisation',
      readiness: 0,
      recommendedMode: 'assist',
      gates: [
        gate('sample', '100+ affiliate clicks', metrics.affiliateClicks >= 100, metrics.affiliateClicks + ' clicks'),
        gate('conversions', '10+ verified conversions', metrics.verifiedConversions >= 10, metrics.verifiedConversions + ' conversions'),
        gate('rpv', 'Positive revenue per visitor', metrics.rpv > 0, '$' + metrics.rpv.toFixed(3) + ' RPV'),
      ],
    },
    {
      phase: 5,
      name: 'Optimisation & Refresh',
      readiness: 0,
      recommendedMode: 'observe',
      gates: [
        gate('history', '30+ tracked days', metrics.trackedDays >= 30, metrics.trackedDays + ' days'),
        gate('portfolio', '30+ commercial pages', metrics.commercialPages >= 30, metrics.commercialPages + ' pages'),
        gate('conversion-history', '10+ verified conversions', metrics.verifiedConversions >= 10, metrics.verifiedConversions + ' conversions'),
      ],
    },
    {
      phase: 6,
      name: 'Autonomous Scale',
      readiness: 0,
      recommendedMode: 'off',
      gates: [
        gate('clusters', '3+ profitable programs/clusters', metrics.profitablePrograms >= 3, metrics.profitablePrograms + ' profitable programs'),
        gate('pages', '3+ profitable pages', metrics.profitablePages >= 3, metrics.profitablePages + ' profitable pages'),
        gate('conversion-depth', '20+ verified conversions', metrics.verifiedConversions >= 20, metrics.verifiedConversions + ' conversions'),
        gate('history', '60+ tracked days', metrics.trackedDays >= 60, metrics.trackedDays + ' days'),
        gate('rpv', 'Positive RPV', metrics.rpv > 0, '$' + metrics.rpv.toFixed(3) + ' RPV'),
      ],
    },
  ];
  return stages.map((stage) => ({
    ...stage,
    readiness: Math.round((stage.gates.filter((item) => item.passed).length / stage.gates.length) * 100),
  }));
}

function seedOpportunity(query: string, program: string, economicsScore = 65): AffiliateOSOpportunity {
  const type = classifyContentType(query);
  const commercial = ['comparison', 'review', 'decision', 'alternatives', 'pricing', 'tool'].includes(type) ? 88 : 55;
  const record: AffiliateOSOpportunity = {
    id: slugify(program + '-' + query),
    query,
    program,
    source: 'seed',
    demandScore: 45,
    commercialIntentScore: commercial,
    affiliateEconomicsScore: economicsScore,
    feasibilityScore: 62,
    contentGapScore: 70,
    evidenceScore: type === 'tool' || type === 'decision' ? 82 : 68,
    conversionScore: commercial,
    score: 0,
    contentType: type,
    rationale: 'Seeded from an active affiliate program. Validate demand before increasing automation.',
  };
  record.score = scoreOpportunity(record);
  return record;
}

async function buildOpportunityBoard(db: any): Promise<AffiliateOSOpportunity[]> {
  const active = (await getAffiliateProgramRuntimeStatus(db)).filter((item) => item.isConfigured);
  const opportunities: AffiliateOSOpportunity[] = [];

  try {
    // Reuse the Search Console snapshot already maintained by organicEngine.
    // This avoids duplicate external API calls and keeps the opportunity layer
    // grounded in the exact resources.bennietay.com property.
    const searchSnap = await db.collection('organic_config').doc('search').get();
    const payload = searchSnap.data() || {};
    const queries = Array.isArray(payload?.opportunities) ? payload.opportunities : [];
    for (const item of queries.slice(0, 100)) {
      const query = String(item.query || '').trim();
      if (!query) continue;
      const impressions = Number(item.impressions || 0);
      const position = Number(item.position || 100);
      const type = classifyContentType(query);
      const record: AffiliateOSOpportunity = {
        id: slugify('gsc-' + query),
        query,
        page: item.page || '',
        source: 'gsc',
        impressions,
        clicks: Number(item.clicks || 0),
        position,
        demandScore: Math.min(100, Math.round(Math.log10(Math.max(10, impressions)) * 25)),
        commercialIntentScore: ['comparison', 'review', 'decision', 'alternatives', 'pricing', 'tool'].includes(type) ? 90 : 55,
        affiliateEconomicsScore: 65,
        feasibilityScore: position <= 20 ? 85 : position <= 40 ? 68 : 48,
        contentGapScore: Number(item.clicks || 0) === 0 ? 85 : 60,
        evidenceScore: 70,
        conversionScore: ['comparison', 'decision', 'pricing', 'tool'].includes(type) ? 88 : 62,
        score: 0,
        contentType: type,
        rationale: 'Search Console query scored from measured impressions, clicks and ranking position.',
      };
      record.score = scoreOpportunity(record);
      opportunities.push(record);
    }
  } catch {}

  if (opportunities.length < 20) {
    for (const tool of active.slice(0, 12)) {
      const name = String(tool.name || tool.slug || 'tool');
      const slug = String(tool.slug || name).toLowerCase();
      const economics = tool.commissionRate || tool.commissionAmount ? 78 : 62;
      const queries = [
        name + ' review',
        'is ' + name + ' worth it',
        name + ' pricing',
        name + ' alternatives',
        name + ' vs competitors',
        'best ' + name + ' for beginners',
      ];
      for (const query of queries) opportunities.push(seedOpportunity(query, slug, economics));
    }
  }

  const deduped = new Map<string, AffiliateOSOpportunity>();
  for (const item of opportunities) {
    const key = item.query.toLowerCase();
    const existing = deduped.get(key);
    if (!existing || item.score > existing.score) deduped.set(key, item);
  }
  const sorted = [...deduped.values()].sort((a, b) => b.score - a.score);
  // Candidate persistence is performed only during an explicit execution cycle.
  return sorted;
}

async function buildRefreshQueue(db: any): Promise<any[]> {
  const queue: any[] = [];
  try {
    const snap = await db.collection('organic_articles').limit(300).get();
    const staleCutoff = Date.now() - 180 * 86400000;
    for (const doc of snap.docs) {
      const data = doc.data();
      const updated = eventDate(data?.updatedAt || data?.publishedAt || data?.createdAt);
      const stale = updated ? updated.getTime() < staleCutoff : true;
      if (data.status !== 'published' || !stale) continue;
      queue.push({
        id: 'refresh_' + doc.id,
        slug: data.slug || doc.id,
        title: data.title || doc.id,
        reason: 'Content has not been reviewed in 180+ days.',
        priority: 'medium',
        status: 'queued',
        lastUpdatedAt: updated?.toISOString() || null,
      });
    }
  } catch {}

  // Never reset operator-managed refresh statuses during dashboard reads.
  return queue;
}

function buildRecommendations(metrics: AffiliateOSMetrics, stages: AffiliateOSStage[]): string[] {
  const notes: string[] = [];
  if (metrics.activePrograms < 3) notes.push('Configure at least 3 monetizable affiliate programs before broad content scaling.');
  if (metrics.affiliateClicks < 100) notes.push('Keep autonomous publishing disabled until there is a meaningful affiliate-click sample.');
  if (metrics.verifiedConversions < 10) notes.push('Prioritize attributable conversions over traffic volume; conversion economics are not proven yet.');
  if (metrics.attributionCoverage < 50 && metrics.verifiedConversions > 0) notes.push('Improve click-to-commission attribution before using revenue-based allocation.');
  const v6 = stages.find((stage) => stage.phase === 6);
  if (v6 && v6.readiness < 100) notes.push('V6 autonomous scale should stay OFF/OBSERVE until all profitability and history gates pass.');
  if (!notes.length) notes.push('Economics are sufficiently measured to test selective activation of higher-maturity features.');
  return notes;
}

export async function getAffiliateOSOverview(db: any) {
  const warnings: string[] = [];
  // Bound Firestore reads so an unhealthy dependency returns an honest partial view.
  const safe = async <T>(label: string, operation: () => Promise<T>, fallback: T, timeoutMs = 8000): Promise<T> => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        operation(),
        new Promise<T>((_resolve, reject) => {
          timer = setTimeout(() => reject(new Error('Timed out after ' + timeoutMs + 'ms')), timeoutMs);
        }),
      ]);
    } catch (error: any) {
      warnings.push(label + ': ' + String(error?.message || 'unavailable').slice(0, 180));
      return fallback;
    } finally {
      if (timer) clearTimeout(timer);
    }
  };
  const emptyMetrics: AffiliateOSMetrics = {
    pageviews: 0, affiliateClicks: 0, verifiedConversions: 0, confirmedRevenue: 0, monthRevenue: 0,
    reportingCurrency: 'USD', paidRevenue: 0, excludedForeignCommissions: 0, excludedCurrencies: [],
    pendingConversions: 0, reversedConversions: 0,
    epc: 0, rpv: 0, conversionRate: 0, activePrograms: 0, configuredPrograms: 0, commercialPages: 0,
    profitablePrograms: 0, profitablePages: 0, trackedDays: 0, attributionCoverage: 0, opportunityCount: 0,
    refreshCandidateCount: 0,
  };
  // Independent datasets load concurrently; the initial GET never performs writes.
  const [control, metrics, opportunities, refreshQueue] = await Promise.all([
    safe('Control plane', () => readControl(db), mergeControl({})),
    safe('Measured metrics', () => collectAffiliateOSMetrics(db), emptyMetrics),
    safe('Opportunity board', () => buildOpportunityBoard(db), [] as AffiliateOSOpportunity[]),
    safe('Refresh queue', () => buildRefreshQueue(db), [] as any[]),
  ]);
  metrics.opportunityCount = opportunities.filter((item) => item.source === 'gsc').length;
  metrics.refreshCandidateCount = refreshQueue.length;
  const stages = evaluateStages(metrics);
  if (metrics.excludedForeignCommissions) {
    warnings.push(metrics.excludedForeignCommissions + ' approved commissions excluded from USD reporting: ' +
      metrics.excludedCurrencies.join(', ') + '. Apply verified FX conversion before combining earnings.');
  }
  const [merchantEconomics, merchantReadiness, conversionInsights, staleOffers, rankingDecay, queues, audit] = await Promise.all([
    isEnabled(control.features.merchantEconomics || 'off', 'observe')
      ? safe('Merchant economics', () => buildMerchantEconomics(db), [] as any[], 6000) : Promise.resolve([] as any[]),
    safe('Merchant readiness', async () => {
      const programs = await getAffiliateProgramRuntimeStatus(db);
      return programs.map((program: any) => ({
        slug: program.slug,
        name: program.name,
        network: program.network,
        isConfigured: program.isConfigured,
        configSource: program.configSource,
        approvalStatus: program.approvalStatus || 'unverified',
        verificationEvidence: program.verificationEvidence || '',
        verifiedAt: program.verifiedAt || null,
        readyToPromote: program.isConfigured && program.approvalStatus === 'approved',
      }));
    }, [] as any[], 6000),
    isEnabled(control.features.conversionTracking || 'off', 'observe')
      ? safe('Conversion insights', () => buildConversionInsights(db), [] as any[], 6000) : Promise.resolve([] as any[]),
    isEnabled(control.features.staleOfferDetection || 'off', 'observe')
      ? safe('Stale offer detection', () => buildStaleOfferFindings(db), [] as any[], 6000) : Promise.resolve([] as any[]),
    isEnabled(control.features.rankingDecayDetection || 'off', 'observe')
      ? safe('Ranking decay detection', () => detectRankingDecay(db), [] as any[], 6000) : Promise.resolve([] as any[]),
    safe('Work queues', () => loadAffiliateOSQueues(db), { content: [], programmatic: [], experiments: [], citations: [] }, 6000),
    safe('Audit log', async () => {
      const snap = await db.collection('affiliate_os_audit').orderBy('createdAt', 'desc').limit(25).get();
      return snap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
    }, [] as any[], 6000),
  ]);
  const aiBudget = await safe('AI budget ledger', () => readAIBudget(db), null, 3000);
  return {
    aiBudget,
    control,
    features: affiliateOSFeatures,
    metrics,
    stages,
    opportunities: opportunities.slice(0, 30),
    refreshQueue: refreshQueue.slice(0, 30),
    intelligence: {
      merchantEconomics,
      merchantReadiness,
      queryClusters: isEnabled(control.features.queryClustering || 'off', 'observe') ? buildQueryClusters(opportunities) : [],
      conversionInsights,
      staleOffers,
      rankingDecay,
      queues,
    },
    recommendations: buildRecommendations(metrics, stages),
    audit,
    generatedAt: nowIso(),
    dataStatus: warnings.length ? 'partial' : 'live',
    warnings,
  };
}

export async function getAffiliateOSPublicConfig(db: any) {
  const control = await readControl(db);
  let recommendedProgram: string | null = null;
  if (isEnabled(control.features.adaptiveMerchandising || 'off', 'active')) {
    try {
      const snap = await db.collection('affiliate_os_merchandising').doc('current').get();
      const candidate = String(snap.data()?.recommendedProgram || '');
      if (candidate) {
        const approved = (await getAffiliateProgramRuntimeStatus(db)).find((item) =>
          item.slug === candidate && item.isConfigured && item.approvalStatus === 'approved' &&
          !!item.verificationEvidence
        );
        recommendedProgram = approved ? candidate : null;
      }
    } catch {}
  }

  let experiments: any[] = [];
  if (isEnabled(control.features.abTesting || 'off', 'active')) {
    try {
      const snap = await db.collection('experiments').where('status', 'in', ['active', 'winner']).limit(30).get();
      experiments = snap.docs
        .map((doc: any) => ({ id: doc.id, ...doc.data() }))
        .filter((item: any) => String(item.key || '').startsWith('affiliate-os-') || String(item.source || '') === 'affiliate_os')
        .map((item: any) => ({
          id: item.id,
          key: item.key || item.id,
          page: item.page || null,
          slot: item.slot || null,
          status: item.status,
          winner: item.winner || null,
          variants: Array.isArray(item.variants) ? item.variants.map((variant: any) => ({
            id: String(variant.id || ''),
            name: String(variant.name || variant.label || ''),
            content: {
              buttonText: variant.content?.buttonText || null,
              title: variant.content?.title || null,
              description: variant.content?.description || null,
            },
          })) : [],
        }));
    } catch {}
  }

  return {
    adaptiveMerchandising: {
      enabled: isEnabled(control.features.adaptiveMerchandising || 'off', 'active'),
      recommendedProgram,
    },
    experiments,
    generatedAt: nowIso(),
  };
}

export async function updateAffiliateOSFeatureMode(db: any, featureKey: string, mode: AffiliateOSMode, actor = 'admin', manualOverride = false, reason = '') {
  if (!affiliateOSFeatures.some((feature) => feature.key === featureKey)) throw new Error('Unknown Affiliate OS feature');
  if (!Object.prototype.hasOwnProperty.call(modeRank, mode)) throw new Error('Invalid feature mode');
  const control = await readControl(db);
  const violations = dependencyViolations(featureKey, mode, control.features);
  if (violations.length && !manualOverride) {
    const error: any = new Error('Dependencies are not ready: ' + violations.join('; '));
    error.statusCode = 409;
    error.violations = violations;
    throw error;
  }
  const previous = control.features[featureKey] || 'off';
  control.features[featureKey] = mode;
  control.updatedAt = nowIso();
  control.updatedBy = actor;
  await db.collection(CONTROL_COLLECTION).doc(CONTROL_DOC).set(control, { merge: true });
  await writeAudit(db, { type: 'feature_mode_changed', featureKey, previous, next: mode, actor, manualOverride, reason, violations });
  return { control, violations };
}

export async function updateAffiliateOSKillSwitch(db: any, switchKey: string, enabled: boolean, actor = 'admin') {
  const control = await readControl(db);
  if (!Object.prototype.hasOwnProperty.call(control.killSwitches, switchKey)) throw new Error('Unknown kill switch');
  (control.killSwitches as any)[switchKey] = !!enabled;
  control.updatedAt = nowIso();
  control.updatedBy = actor;
  await db.collection(CONTROL_COLLECTION).doc(CONTROL_DOC).set(control, { merge: true });
  await writeAudit(db, { type: 'kill_switch_changed', switchKey, enabled: !!enabled, actor });
  return control;
}

function briefForOpportunity(item: AffiliateOSOpportunity) {
  const evidence = item.contentType === 'comparison'
    ? ['Current pricing from primary sources', 'Feature differences', 'Who each option is best for', 'Documented limitations']
    : item.contentType === 'decision'
      ? ['Decision criteria', 'Break-even or cost logic where relevant', 'Who should not buy', 'Current offer terms']
      : ['Primary-source pricing/terms', 'Pros and cons', 'Alternatives', 'Affiliate disclosure'];
  return {
    query: item.query,
    suggestedTitle: item.query.replace(/\b\w/g, (char) => char.toUpperCase()),
    contentType: item.contentType,
    primaryProgram: item.program || '',
    evidenceRequired: evidence,
    outline: ['Direct answer', 'Decision criteria', 'Evidence and calculations', 'Best-fit recommendation', 'Alternatives', 'FAQ'],
    monetization: item.program ? { program: item.program, placement: 'decision-context' } : null,
  };
}

async function enqueueContentTasks(db: any, opportunities: AffiliateOSOpportunity[], control: AffiliateOSControl, dryRun: boolean) {
  if (control.killSwitches.contentGeneration) return { planned: 0, created: 0 };
  const mode = control.features.contentBriefs || 'off';
  if (!isEnabled(mode, 'assist')) return { planned: 0, created: 0 };

  const selected = opportunities.slice(0, 5);
  const admin = await serverDataStore.getAdminSettings(db);
  const tools = Object.values(admin.tools || {}) as any[];
  let published: any[] = [];
  if (isEnabled(control.features.internalLinking || 'off', 'assist')) {
    try {
      const snap = await db.collection('organic_articles').where('status', '==', 'published').limit(100).get();
      published = snap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
    } catch {}
  }

  let created = 0;
  if (!dryRun) {
    for (const item of selected) {
      const id = 'content_' + item.id;
      const ref = db.collection('affiliate_os_content_queue').doc(id);
      const existing = await ref.get();
      if (existing.exists) continue;

      const brief = briefForOpportunity(item);
      const program = tools.find((tool: any) => String(tool.slug || '').toLowerCase() === String(item.program || '').toLowerCase()) || null;
      const related = published
        .filter((article: any) => !item.program || String(article.program || '').toLowerCase() === String(item.program).toLowerCase())
        .slice(0, 6)
        .map((article: any) => ({
          title: article.title,
          path: '/learn/' + article.slug,
          reason: 'Same monetization/topic cluster',
        }));

      const researchPack = isEnabled(control.features.contentResearch || 'off', 'assist')
        ? {
            generatedAt: nowIso(),
            query: item.query,
            searchEvidence: item.source === 'gsc'
              ? { impressions: item.impressions || 0, clicks: item.clicks || 0, position: item.position || null, page: item.page || null }
              : null,
            programEvidence: program ? {
              slug: program.slug,
              name: program.name,
              standardUrl: program.standardUrl || null,
              pricingSummary: program.pricingSummary || null,
              bestFor: program.bestFor || null,
            } : null,
            evidencePolicy: 'Treat merchant metadata as a research lead, not a verified current claim. Current pricing, terms and comparative claims require source verification before approval.',
          }
        : null;

      const draftSkeleton = isEnabled(control.features.aiDrafting || 'off', 'assist')
        ? {
            status: 'skeleton',
            note: 'Draft scaffold only. The system intentionally does not invent product evidence or current pricing.',
            sections: brief.outline.map((heading) => ({ heading, evidenceStatus: 'required', copy: '' })),
          }
        : null;

      await ref.set({
        id,
        opportunityId: item.id,
        score: item.score,
        status: 'planned',
        approvalRequired: modeRank[mode] < modeRank.autonomous,
        brief: {
          ...brief,
          internalLinkCandidates: [
            { title: 'Recommended tools', path: '/tools', reason: 'Commercial hub' },
            { title: 'Guides', path: '/guides', reason: 'Supporting content hub' },
            ...related,
          ],
        },
        researchPack,
        draftSkeleton,
        qualityScore: 0,
        createdAt: nowIso(),
      });
      created += 1;
    }
  }
  return { planned: selected.length, created };
}

async function processApprovedPublications(db: any, control: AffiliateOSControl, dryRun: boolean) {
  const mode = control.features.autoPublishing || 'off';
  if (!isEnabled(mode, 'active') || control.killSwitches.autoPublishing || control.killSwitches.automaticEdits) {
    return { eligible: 0, queued: 0, published: 0 };
  }
  let docs: any[] = [];
  try {
    const snap = await db.collection('affiliate_os_content_queue').where('status', '==', 'approved').limit(10).get();
    docs = snap.docs;
  } catch {}
  const eligible = docs.filter((doc: any) => {
    const data = doc.data();
    return !!data.approvedBy && Number(data.qualityScore || 0) >= 85 &&
      scoreArticleQuality(data.article).passed &&
      data.article?.slug &&
      data.article?.title &&
      data.article?.description &&
      data.article?.keyword &&
      data.article?.body &&
      Array.isArray(data.article?.sources) &&
      data.article.sources.length > 0 &&
      data.article?.program;
  });

  if (dryRun) return { eligible: eligible.length, queued: eligible.length, published: 0 };

  let queued = 0;
  const queueBySlug = new Map<string, any>();
  for (const doc of eligible) {
    const data = doc.data();
    const article = data.article;
    try {
      await saveOrganicArticle(db, {
        ...article,
        revision: Number(article.revision || 0),
        status: 'approved',
        publishAt: article.publishAt || new Date(Date.now() - 1000).toISOString(),
        reviewed: true,
      });
      queueBySlug.set(article.slug, doc);
      await doc.ref.set({ status: 'queued_for_publish', queuedAt: nowIso() }, { merge: true });
      queued += 1;
    } catch (error: any) {
      await doc.ref.set({ status: 'blocked', blockReason: error?.message || 'Organic article validation failed', updatedAt: nowIso() }, { merge: true });
    }
  }

  // Delegate the actual transition to "published" to the existing organic
  // scheduler, preserving its approval validation and daily publishing cap.
  const publishing = queued > 0 ? await publishDueArticles(db, new Date()) : { state: 'nothing_due', published: [] as string[] };
  for (const slug of publishing.published || []) {
    const doc = queueBySlug.get(slug);
    if (doc) await doc.ref.set({ status: 'published', publishedAt: nowIso() }, { merge: true });
  }
  return { eligible: eligible.length, queued, published: (publishing.published || []).length, state: publishing.state };
}

async function processApprovedRefreshes(db: any, control: AffiliateOSControl, dryRun: boolean) {
  const mode = control.features.automaticRefresh || 'off';
  if (!isEnabled(mode, 'active') || control.killSwitches.automaticEdits) return { eligible: 0, refreshed: 0 };
  let docs: any[] = [];
  try {
    const snap = await db.collection('affiliate_os_refresh_queue').where('status', '==', 'approved').limit(10).get();
    docs = snap.docs.filter((doc: any) => scoreArticleQuality(doc.data()?.proposedArticle).passed && !!doc.data()?.approvedBy);
  } catch {}
  let refreshed = 0;
  if (!dryRun) {
    for (const doc of docs) {
      const article = doc.data().proposedArticle;
      try {
        const current = await doc.ref.get();
        if (current.data()?.status !== 'approved' || current.data()?.approvedAt !== doc.data()?.approvedAt) continue;
        await saveOrganicArticle(db, { ...article, revision: Number(article.revision || 0), status: 'published', reviewed: true });
        await doc.ref.set({ status: 'done', refreshedAt: nowIso() }, { merge: true });
        refreshed += 1;
      } catch (error:any) {
        await doc.ref.set({status:'blocked',blockReason:String(error?.message||'Refresh failed').slice(0,200),updatedAt:nowIso()},{merge:true});
      }
    }
  }
  return { eligible: docs.length, refreshed };
}

async function createProgrammaticCandidates(db: any, opportunities: AffiliateOSOpportunity[], control: AffiliateOSControl, dryRun: boolean) {
  const mode = control.features.programmaticSEO || 'off';
  if (!isEnabled(mode, 'assist')) return { planned: 0, created: 0 };
  const candidates = opportunities
    .filter((item) => ['comparison', 'alternatives', 'decision', 'pricing'].includes(item.contentType))
    .slice(0, 10)
    .map((item) => ({
      id: 'prog_' + item.id,
      opportunityId: item.id,
      query: item.query,
      program: item.program || '',
      score: item.score,
      status: 'candidate',
      differentiationRequired: true,
      evidenceRequired: true,
      approvalRequired: modeRank[mode] < modeRank.autonomous,
    }));
  let created = 0;
  if (!dryRun) {
    for (const candidate of candidates) {
      const ref=db.collection('affiliate_os_programmatic_candidates').doc(candidate.id);
      const added=await db.runTransaction(async(tx:any)=>{const old=await tx.get(ref);if(old.exists)return false;tx.create(ref,{...candidate,updatedAt:nowIso()});return true;});
      if(added)created += 1;
    }
  }
  return { planned: candidates.length, created };
}

async function storeRevenueAllocation(db: any, metrics: AffiliateOSMetrics, control: AffiliateOSControl, dryRun: boolean) {
  if (!isEnabled(control.features.revenueBasedAllocation || 'off', 'observe')) return null;
  const allocation = {
    generatedAt: nowIso(),
    strategy: metrics.verifiedConversions < 10 ? 'learn' : metrics.profitablePrograms < 3 ? 'concentrate' : 'scale-winners',
    rpv: metrics.rpv,
    epc: metrics.epc,
    note: 'Allocation is descriptive until enough attributable conversions exist. It does not forecast revenue.',
  };
  if (!dryRun) await db.collection('affiliate_os_allocations').add(allocation);
  return allocation;
}


// Candidate persistence is only allowed when the owner explicitly executes a cycle.
// Create refresh records without overwriting approvals, holds, or other manual edits.
async function persistDiscoverySnapshot(db: any, opportunities: AffiliateOSOpportunity[], refreshQueue: any[]) {
  const tasks: Array<() => Promise<void>> = [
    ...opportunities.slice(0, 100).map((item) => async () => {
      await db.collection('affiliate_os_opportunities').doc(item.id).set(
        { ...item, updatedAt: nowIso() }, { merge: true }
      );
    }),
    ...refreshQueue.slice(0, 100).map((item) => async () => {
      try {
        await db.collection('affiliate_os_refresh_queue').doc(item.id).create(
          { ...item, updatedAt: nowIso() }
        );
      } catch (error: any) {
        if (error?.code === 6 || error?.code === 'already-exists' || error?.code === 'ALREADY_EXISTS') return;
        throw error;
      }
    }),
  ];
  let stored = 0;
  let failed = 0;
  for (let i = 0; i < tasks.length; i += 10) {
    const results = await Promise.allSettled(tasks.slice(i, i + 10).map((task) => task()));
    stored += results.filter((result) => result.status === 'fulfilled').length;
    failed += results.filter((result) => result.status === 'rejected').length;
  }
  if (failed) console.warn('[Affiliate OS] Discovery sync failed operations:', failed);
  return { stored, failed };
}

export async function evaluateAffiliateOS(db: any, actor = 'admin') {
  const overview = await getAffiliateOSOverview(db);
  await db.collection('affiliate_os_evaluations').add({
    metrics: overview.metrics,
    stages: overview.stages,
    recommendations: overview.recommendations,
    createdAt: nowIso(),
    actor,
  });
  await writeAudit(db, { type: 'maturity_evaluated', actor, readiness: overview.stages.map((stage: any) => ({ phase: stage.phase, readiness: stage.readiness })) });
  return overview;
}

export async function runAffiliateOSCycle(db: any, options: { dryRun?: boolean; actor?: string } = {}) {
  const dryRun = options.dryRun !== false;
  const actor = options.actor || 'admin';
  const overview = await getAffiliateOSOverview(db);
  if (overview.dataStatus !== 'live') return {dryRun,skipped:true,reason:'Incomplete Affiliate OS data; no writes or publication authorized.',generatedAt:nowIso()};
  if (overview.control.killSwitches.maintenanceMode) {
    return { dryRun, skipped: true, reason: 'maintenanceMode', generatedAt: nowIso() };
  }
  const discoverySync = dryRun
    ? { stored: 0, failed: 0 }
    : await persistDiscoverySnapshot(db, overview.opportunities, overview.refreshQueue);
  const searchSnapshot = isEnabled(overview.control.features.rankingDecayDetection || 'off', 'observe')
    ? await captureSearchSnapshot(db, dryRun)
    : null;
  const content = await enqueueContentTasks(db, overview.opportunities, overview.control, dryRun);
  const qa = await runContentQA(db, overview.control.features.contentQA || 'off', dryRun);
  const experiments = await createExperimentCandidates(db, overview.control, dryRun);
  const programmatic = await createProgrammaticCandidates(db, overview.opportunities, overview.control, dryRun);
  const expansion = await createAutonomousExpansionCandidates(
    db,
    overview.control,
    overview.intelligence.merchantEconomics,
    dryRun
  );
  const validatedTemplates = await promoteValidatedProgrammaticCandidates(db, overview.control, dryRun);
  const publishing = await processApprovedPublications(db, overview.control, dryRun);
  const refresh = await processApprovedRefreshes(db, overview.control, dryRun);
  const allocation = await storeRevenueAllocation(db, overview.metrics, overview.control, dryRun);

  if (!dryRun && isEnabled(overview.control.features.adaptiveMerchandising || 'off', 'observe')) {
    const approvedSlugs = new Set((overview.intelligence.merchantReadiness || [])
      .filter((item: any) => item.readyToPromote && item.verificationEvidence)
      .map((item: any) => item.slug));
    const winner = overview.intelligence.merchantEconomics.find((item: any) =>
      approvedSlugs.has(item.program) && item.conversions >= 5 && item.revenue > 0 &&
      overview.metrics.excludedForeignCommissions === 0
    ) || null;
    await db.collection('affiliate_os_merchandising').doc('current').set({
      recommendedProgram: winner?.program || null,
      evidence: winner ? { conversions: winner.conversions, revenue: winner.revenue, epc: winner.epc } : null,
      mode: overview.control.features.adaptiveMerchandising,
      note: 'Recommendation only until Adaptive Merchandising is ACTIVE. No public ranking is changed from this document by default.',
      updatedAt: nowIso(),
    }, { merge: true });
  }

  if (!dryRun && isEnabled(overview.control.features.rankingDecayDetection || 'off', 'observe')) {
    for (const item of overview.intelligence.rankingDecay.slice(0, 25)) {
      const id = 'rank_' + slugify(String(item.query || '') + '-' + String(item.page || ''));
      const ref=db.collection('affiliate_os_refresh_queue').doc(id);
      await db.runTransaction(async(tx:any)=>{
        const previous=await tx.get(ref);
        if(previous.exists)return;
        tx.create(ref,{id,type:'ranking_decay',...item,status:'queued',reason:'Search visibility declined between stored Search Console snapshots.',updatedAt:nowIso()});
      });
    }
  }

  if (!dryRun && isEnabled(overview.control.features.staleOfferDetection || 'off', 'observe')) {
    for (const item of overview.intelligence.staleOffers.slice(0, 50)) {
      const id = 'offer_' + slugify(String(item.program || item.name || 'unknown'));
      await db.collection('affiliate_os_offer_findings').doc(id).set({ ...item, id, updatedAt: nowIso() }, { merge: true });
    }
  }

  const result = {
    dryRun,
    discoverySync,
    searchSnapshot,
    content,
    qa,
    experiments,
    programmatic,
    expansion,
    validatedTemplates,
    publishing,
    refresh,
    allocation,
    generatedAt: nowIso(),
  };
  if (!dryRun) {
    await db.collection('automation_runs').add({ type: 'affiliate_os_cycle', ...result, completedAt: nowIso() });
    await writeAudit(db, { type: 'cycle_executed', actor, result });
  }
  return result;
}
