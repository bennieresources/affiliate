import {getPrimaryCommercialPrograms} from './affiliatePortfolio.ts';
import {buildStaticDistribution,createNewDistribution,dedupeMeasuredClicks,suggestedPinImage} from './acquisitionPipeline.ts';
import crypto from 'node:crypto';
import { reportableCommission, approvedUsdAmount } from './monetizationIntegrity.ts';
import { generateContentBrief, getLiveSearchConsoleData } from './trafficEngine.ts';
import { getAffiliateProgramRuntimeStatus } from './affiliateEngine.ts';
import { fetchRecentCommissionSnapshot } from './dataStore.ts';
import { publishedArticles } from './organicEngine.ts';

type TrafficAutopilotConfig = {
  enabled: boolean;
  v1Enabled: boolean;
  v2Enabled: boolean;
  minImpressions: number;
  maxSeoActionsPerRun: number;
  maxDistributionAssetsPerRun: number;
  autoCreateContentBriefs: boolean;
  autoQueueRefreshes: boolean;
  autoCreateDistributionDrafts: boolean;
  autoSelectNewsletterContent: boolean;
};

const DEFAULT_CONFIG: TrafficAutopilotConfig = {
  enabled: true,
  v1Enabled: true,
  v2Enabled: true,
  minImpressions: 50,
  maxSeoActionsPerRun: 25,
  maxDistributionAssetsPerRun: 30,
  autoCreateContentBriefs: true,
  autoQueueRefreshes: true,
  autoCreateDistributionDrafts: true,
  autoSelectNewsletterContent: true,
};

const nowIso = () => new Date().toISOString();
const hash = (value: string) => crypto.createHash('sha256').update(value).digest('hex').slice(0, 24);
const clamp = (value: number, min = 0, max = 100) => Math.max(min, Math.min(max, value));
const normalize = (value: unknown) => String(value || '').trim().toLowerCase();
const cleanPath = (value: unknown) => {
  const raw = String(value || '').trim();
  if (!raw) return '/';
  try {
    const parsed = new URL(raw, 'https://resources.bennietay.com');
    return parsed.pathname || '/';
  } catch {
    return raw.startsWith('/') ? raw : '/' + raw.replace(/^\/+/, '');
  }
};

function commercialIntentScore(query: string) {
  const q = normalize(query);
  let score = 30;
  if (/\b(vs|versus|alternative|alternatives|review|reviews|pricing|price|cost|worth it|best|compare|comparison)\b/.test(q)) score += 45;
  if (/\b(tool|software|platform|hosting|print on demand|ecommerce|etsy|shopify|website|landing page)\b/.test(q)) score += 15;
  if (/\b(free|tutorial|how to|what is)\b/.test(q)) score -= 10;
  return clamp(score);
}

function sourceProgramForQuery(query: string, programs: any[]) {
  const q = normalize(query);
  const exact = programs.find((program) => {
    const slug = normalize(program.slug);
    const name = normalize(program.name);
    // "make" is also a common verb; require explicit automation context.
    if(slug==='make')return /\bmake(?:\.com| automation| workflow| pricing| credits| scenarios)\b/.test(q);
    if(slug==='systeme-io')return /\bsysteme(?:\.io|[ -]io)?\b/.test(q);
    const words=q.split(/[^a-z0-9]+/);
    return Boolean((slug&&words.includes(slug))||(name&&name.includes(' ')&&q.includes(name))||(name&&words.includes(name)));
  });
  if (exact) return exact;

  const topicRules: Array<[RegExp, string]> = [
    [/\b(printify|print on demand|pod)\b/, 'printify'],
    [/\bprintful\b/, 'printful'],
    [/\b(shopify|ecommerce store|online store)\b/, 'shopify'],
    [/\b(leadpages|landing page|sales funnel)\b/, 'leadpages'],
    [/\bhostinger\b/, 'hostinger'],
    [/\b(bluehost|wordpress hosting)\b/, 'bluehost'],
    [/\b(everbee|etsy research|product research)\b/, 'everbee'],
    [/\b(erank|etsy seo|etsy keyword)\b/, 'erank'],
    [/\bnamecheap\b/, 'namecheap'],
  ];
  const matched = topicRules.find(([pattern]) => pattern.test(q));
  if (!matched) return null;
  return programs.find((program) => normalize(program.slug) === matched[1]) || null;
}

function classifySeoAction(item: any) {
  const impressions = Number(item.impressions || 0);
  const ctr = Number(item.ctr || 0);
  const position = Number(item.position || 100);
  const commercial = commercialIntentScore(item.query || '');

  if (impressions >= 1000 && ctr < 3 && position <= 20) return 'ctr_optimization';
  if (position >= 4 && position <= 20 && impressions >= 100) return 'refresh_existing';
  if (position <= 3 && impressions >= 100) return 'protect_winner';
  if (position > 20 && commercial >= 65 && impressions >= 50) return 'content_expansion';
  return 'monitor';
}

function seoPriority(item: any, actionType: string) {
  const impressions = Number(item.impressions || 0);
  const clicks = Number(item.clicks || 0);
  const ctr = Number(item.ctr || 0);
  const position = Number(item.position || 100);
  const commercial = commercialIntentScore(item.query || '');

  const demand = clamp(Math.log10(Math.max(10, impressions)) * 24);
  const rankOpportunity = position <= 3 ? 35 : position <= 10 ? 80 : position <= 20 ? 70 : position <= 40 ? 50 : 25;
  const ctrGap = impressions >= 300 ? clamp((4 - Math.min(4, ctr)) * 12.5) : 10;
  const clickGap = impressions > 0 ? clamp((1 - Math.min(1, clicks / Math.max(1, impressions * 0.03))) * 20) : 0;
  const actionBonus = actionType === 'ctr_optimization' || actionType === 'refresh_existing' ? 10 : actionType === 'content_expansion' ? 8 : 0;
  return Math.round(clamp(demand * 0.25 + rankOpportunity * 0.25 + commercial * 0.3 + ctrGap * 0.1 + clickGap * 0.1 + actionBonus));
}

async function readConfig(db: any): Promise<TrafficAutopilotConfig> {
  try {
    const snap = await db.collection('traffic_autopilot').doc('config').get();
    return { ...DEFAULT_CONFIG, ...(snap.exists ? snap.data() : {}) };
  } catch {
    return { ...DEFAULT_CONFIG, enabled:false };
  }
}

export async function updateTrafficAutopilotConfig(db: any, input: any, actor = 'admin') {
  const current = await readConfig(db);
  const next: TrafficAutopilotConfig = {
    enabled: input?.enabled === undefined ? current.enabled : !!input.enabled,
    v1Enabled: input?.v1Enabled === undefined ? current.v1Enabled : !!input.v1Enabled,
    v2Enabled: input?.v2Enabled === undefined ? current.v2Enabled : !!input.v2Enabled,
    minImpressions: clamp(Number(input?.minImpressions ?? current.minImpressions), 10, 10000),
    maxSeoActionsPerRun: clamp(Number(input?.maxSeoActionsPerRun ?? current.maxSeoActionsPerRun), 1, 100),
    maxDistributionAssetsPerRun: clamp(Number(input?.maxDistributionAssetsPerRun ?? current.maxDistributionAssetsPerRun), 1, 100),
    autoCreateContentBriefs: input?.autoCreateContentBriefs === undefined ? current.autoCreateContentBriefs : !!input.autoCreateContentBriefs,
    autoQueueRefreshes: input?.autoQueueRefreshes === undefined ? current.autoQueueRefreshes : !!input.autoQueueRefreshes,
    autoCreateDistributionDrafts: input?.autoCreateDistributionDrafts === undefined ? current.autoCreateDistributionDrafts : !!input.autoCreateDistributionDrafts,
    autoSelectNewsletterContent: input?.autoSelectNewsletterContent === undefined ? current.autoSelectNewsletterContent : !!input.autoSelectNewsletterContent,
  };
  await db.collection('traffic_autopilot').doc('config').set({ ...next, updatedAt: nowIso(), updatedBy: actor }, { merge: true });
  return next;
}

async function loadSearchReport(db: any, refreshSearch: boolean) {
  let stored: any = null;
  try {
    const snap = await db.collection('organic_config').doc('search').get();
    stored = snap.exists ? snap.data() : null;
  } catch {}

  if (!refreshSearch) return stored || {isLiveGsc:false,source:'not_connected',opportunities:[],message:'Stored snapshot unavailable; external refresh disabled.'};

  let siteUrl = 'https://resources.bennietay.com/';
  try {
    const settings = await db.collection('organic_config').doc('settings').get();
    siteUrl = settings.data()?.siteUrl || siteUrl;
  } catch {}

  const report = await getLiveSearchConsoleData(siteUrl);
  try {
    await db.collection('organic_config').doc('search').set({ ...report, checkedAt: nowIso() });
  } catch {}
  return { ...report, checkedAt: nowIso() };
}

async function upsertSeoAction(db: any, action: any) {
  const ref = db.collection('traffic_autopilot_actions').doc(action.id);
  await db.runTransaction(async(tx:any)=>{
  const existing = await tx.get(ref);
  const previous = existing.exists ? existing.data() : null;
  tx.set(ref,{
    ...action,
    status: previous?.status || 'queued',
    createdAt: previous?.createdAt || action.createdAt || nowIso(),
    lastSeenAt: nowIso(),
    updatedAt: nowIso(),
  }, { merge: true });
  });
}

async function createContentBriefFromAction(db: any, action: any, program: any) {
  const id = 'traffic_' + action.id;
  const ref = db.collection('affiliate_os_content_queue').doc(id);
  const existing = await ref.get();
  if (existing.exists) return false;

  const generated = generateContentBrief(action.query);
  await ref.set({
    id,
    opportunityId: action.id,
    score: action.priorityScore,
    status: 'planned',
    approvalRequired: true,
    source: 'traffic_autopilot_v1',
    brief: {
      query: action.query,
      suggestedTitle: generated.suggestedTitle,
      contentType: action.commercialIntent >= 75 ? 'decision' : 'supporting',
      primaryProgram: program.slug,
      evidenceRequired: generated.firstHandTestingRequirements || [
        'Current primary-source product information',
        'Buyer decision criteria',
        'Trade-offs and alternatives',
      ],
      outline: (generated.outline || []).map((item: any) => item.heading),
      monetization: { program: program.slug, placement: 'decision-context' },
    },
    researchPack: {
      generatedAt: nowIso(),
      query: action.query,
      searchEvidence: {
        impressions: action.impressions,
        clicks: action.clicks,
        ctr: action.ctr,
        position: action.position,
        page: action.page,
      },
      programEvidence: {
        slug: program.slug,
        name: program.name,
        affiliateConfigured: program.isConfigured,
        configSource: program.configSource,
      },
      evidencePolicy: 'Use measured search demand to choose the topic. Product-specific or time-sensitive claims still require primary-source verification before approval.',
    },
    qualityScore: 0,
    trafficAutopilot: { version: 1, actionId: action.id },
    createdAt: nowIso(),
  });
  await db.collection('traffic_autopilot_actions').doc(action.id).set({ contentQueueId: id, status: 'materialized' }, { merge: true });
  return true;
}

async function createRefreshTaskFromAction(db: any, action: any) {
  const id = 'traffic_' + action.id;
  const ref = db.collection('affiliate_os_refresh_queue').doc(id);
  const existing = await ref.get();
  if (existing.exists) return false;
  await ref.set({
    id,
    type: action.actionType === 'ctr_optimization' ? 'search_ctr' : 'search_refresh',
    query: action.query,
    page: action.page,
    currentPosition: action.position,
    clicks: action.clicks,
    impressions: action.impressions,
    ctr: action.ctr,
    priority: action.priorityScore >= 80 ? 'high' : action.priorityScore >= 60 ? 'medium' : 'low',
    status: 'queued',
    reason: action.reason,
    source: 'traffic_autopilot_v1',
    trafficActionId: action.id,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  });
  await db.collection('traffic_autopilot_actions').doc(action.id).set({ refreshQueueId: id, status: 'materialized' }, { merge: true });
  return true;
}

export async function runTrafficAutopilotV1(db: any, options: { actor?: string; refreshSearch?: boolean } = {}) {
  const config = await readConfig(db);
  const actor = options.actor || 'system';
  if (!config.enabled || !config.v1Enabled) {
    return { version: 1, skipped: true, reason: 'Traffic Autopilot V1 is disabled.', generatedAt: nowIso() };
  }

  const [search, basePrograms, articles,primaryPrograms] = await Promise.all([
    loadSearchReport(db, options.refreshSearch !== false),
    getAffiliateProgramRuntimeStatus(db),
    publishedArticles(db),
    getPrimaryCommercialPrograms(db).catch(()=>[]),
  ]);
  const runtimePrograms=[...basePrograms,...primaryPrograms.map(p=>({...p,name:p.slug==='highlevel'?'HighLevel':'Systeme.io',standardUrl:p.slug==='highlevel'?'https://www.gohighlevel.com/':'https://systeme.io/'}))];
  const activePrograms = runtimePrograms.filter((item) => item.isConfigured && item.approvalStatus==='approved' && !!String(item.verificationEvidence||'').trim());
  const checkedAt=Date.parse(search?.checkedAt||'');
  const validSearch=search?.isLiveGsc===true&&search?.source==='google_search_console_api'&&Number.isFinite(checkedAt)&&Date.now()>=checkedAt&&Date.now()-checkedAt<=7*86400000;
  const actions: any[] = [];

  for (const item of validSearch && Array.isArray(search?.opportunities) ? search.opportunities : []) {
    const impressions = Number(item.impressions || 0);
    if (impressions < config.minImpressions) continue;
    const suggestedAction = classifySeoAction(item);
    const actionType = suggestedAction==='content_expansion' && item.page ? 'refresh_existing' : suggestedAction;
    if (actionType === 'monitor' && impressions < config.minImpressions * 4) continue;
    const priorityScore = seoPriority(item, actionType);
    const page = cleanPath(item.page);
    const commercialIntent = commercialIntentScore(item.query || '');
    const program = sourceProgramForQuery(item.query || '', activePrograms);
    const reason =
      actionType === 'ctr_optimization'
        ? 'High measured impressions with weak CTR. Improve title/meta promise before creating duplicate content.'
        : actionType === 'refresh_existing'
          ? 'Measured query is within striking distance. Strengthen the existing page and decision coverage.'
          : actionType === 'protect_winner'
            ? 'Measured query already ranks strongly. Keep claims, pricing references, links and freshness current.'
            : actionType === 'content_expansion'
              ? 'Commercial query has measured demand but weak visibility. Expand the topic cluster without duplicating the existing page.'
              : 'Measured query retained for monitoring.';

    actions.push({
      id: 'seo_' + hash(String(item.query) + '|' + page + '|' + actionType),
      version: 1,
      source: 'gsc',
      query: String(item.query || ''),
      page,
      program: program?.slug || null,
      actionType,
      priorityScore,
      commercialIntent,
      impressions,
      clicks: Number(item.clicks || 0),
      ctr: Number(item.ctr || 0),
      position: Number(item.position || 0),
      reason,
      sourceCheckedAt: search?.checkedAt || nowIso(),
      createdAt: nowIso(),
    });
  }

  const articleText = articles.map((article: any) => normalize(article.slug + ' ' + article.title + ' ' + article.keyword + ' ' + article.program)).join('\n');
  for (const program of activePrograms) {
    const programKey = normalize(program.slug || program.name);
    if (!programKey || articleText.includes(programKey)) continue;
    const query = program.name + ' review';
    actions.push({
      id: 'seo_' + hash(query + '|commercial-gap|' + program.slug),
      version: 1,
      source: 'affiliate_program',
      query,
      page: '',
      program: program.slug,
      actionType: 'commercial_gap',
      priorityScore: 72,
      commercialIntent: 90,
      impressions: 0,
      clicks: 0,
      ctr: 0,
      position: 0,
      reason: 'A commission-capable affiliate program has no matching published commercial playbook yet.',
      sourceCheckedAt: nowIso(),
      createdAt: nowIso(),
    });
  }

  const selected = actions
    .sort((a, b) => b.priorityScore - a.priorityScore || b.impressions - a.impressions)
    .slice(0, config.maxSeoActionsPerRun);

  let materializedContent = 0;
  let materializedRefresh = 0;
  for (const action of selected) {
    await upsertSeoAction(db, action);
    const program = action.program ? activePrograms.find((item) => normalize(item.slug) === normalize(action.program)) : null;
    if (
      config.autoCreateContentBriefs &&
      program &&
      action.source==='gsc' && validSearch &&
      action.actionType==='content_expansion'
    ) {
      if (await createContentBriefFromAction(db, action, program)) materializedContent++;
    } else if (
      config.autoQueueRefreshes &&
      action.page &&
      ['ctr_optimization', 'refresh_existing', 'protect_winner'].includes(action.actionType)
    ) {
      if (await createRefreshTaskFromAction(db, action)) materializedRefresh++;
    }
  }

  const result = {
    version: 1,
    skipped: false,
    actor,
    gscConnected: validSearch,
    searchSource: search?.source || 'unknown',
    measuredQueries: validSearch && Array.isArray(search?.opportunities) ? search.opportunities.length : 0,
    actionsQueued: selected.length,
    contentBriefsCreated: materializedContent,
    refreshTasksCreated: materializedRefresh,
    activeAffiliatePrograms: activePrograms.length,
    generatedAt: nowIso(),
  };
  await db.collection('traffic_autopilot_runs').add({ type: 'v1', ...result, completedAt: nowIso() });
  return result;
}

function eventDate(item: any) {
  const raw = item?.timestamp || item?.createdAt || item?.serverTimestamp || item?.date;
  if (!raw) return null;
  const value = typeof raw?.toDate === 'function' ? raw.toDate() : new Date(raw);
  return Number.isNaN(value.getTime()) ? null : value;
}

function confirmedCommission(item: any) {
  return reportableCommission(item);
}

function amount(item: any) {
  return approvedUsdAmount(item);
}

function pageKey(item: any) {
  return cleanPath(item?.sourcePage || item?.sourceArticle || item?.pagePath || item?.landingPage || item?.page || '/');
}

function sourceKey(item: any) {
  return normalize(item?.trafficSource || item?.acquisitionSource || item?.source || item?.referrerHost || 'direct') || 'direct';
}

function meaningfulTokens(value: string) {
  return new Set(
    normalize(value)
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length >= 4 && !['with', 'from', 'that', 'this', 'your', 'best', 'guide', 'review'].includes(token))
  );
}

function overlapScore(a: string, b: string) {
  const aa = meaningfulTokens(a);
  const bb = meaningfulTokens(b);
  let score = 0;
  aa.forEach((token) => { if (bb.has(token)) score++; });
  return score;
}

async function createDistributionAssets(db: any, articles: any[], pagePerformance: Map<string, any>, config: TrafficAutopilotConfig) {
  if (!config.autoCreateDistributionDrafts) return { created: 0, considered: 0 };

  const ranked = [...articles]
    .map((article: any) => {
      const path = '/learn/' + article.slug;
      const perf = pagePerformance.get(path) || { clicks: 0, conversions: 0, revenue: 0 };
      const publishedAt = article.publishedAt ? Date.parse(article.publishedAt) : 0;
      const recency = publishedAt ? Math.max(0, 30 - Math.floor((Date.now() - publishedAt) / 86400000)) : 0;
      const score = perf.revenue * 20 + perf.conversions * 10 + (perf.affiliateClicks || 0) * 2 + recency;
      return { article, path, perf, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 100);

  const candidates: any[] = [];
  for (const row of ranked) {
    const article = row.article;
    const base = 'https://resources.bennietay.com/learn/' + article.slug;
    const keyword = String(article.keyword || article.title || '').trim();
    const variants = [
      {
        channel: 'pinterest',
        variant: 'decision',
        title: 'Before you choose: ' + article.title,
        copy: 'Use this practical decision guide to compare the important trade-offs, costs and next steps. Review the evidence and choose what fits your situation.',
        assetStatus: 'needs_image',
      },
      {
        channel: 'pinterest',
        variant: 'checklist',
        title: keyword + ' checklist',
        copy: 'A practical checklist for evaluating ' + keyword + ' without relying on hype or earnings promises.',
        assetStatus: 'needs_image',
      },
      {
        channel: 'pinterest',
        variant: 'comparison',
        title: 'Compare your options for ' + keyword,
        copy: 'Compare the decision criteria, limitations and alternatives before you pay for another tool.',
        assetStatus: 'needs_image',
      },
      {
        channel: 'x',
        variant: 'decision',
        title: article.title,
        copy: 'Choosing ' + keyword + '? Start with the decision criteria, trade-offs and current source links instead of another generic recommendation.',
        assetStatus: 'copy_ready',
      },
      {
        channel: 'email',
        variant: 'recirculation',
        title: article.title,
        copy: article.description,
        assetStatus: 'copy_ready',
      },
    ];

    for (const variant of variants.filter(v=>v.channel!=='pinterest')) {
      const id = 'dist_' + hash(article.slug + '|' + variant.channel + '|' + variant.variant);
      const destinationUrl = base
        + '?utm_source=' + encodeURIComponent(variant.channel)
        + '&utm_medium=' + encodeURIComponent(variant.channel === 'email' ? 'newsletter' : 'organic_social')
        + '&utm_campaign=' + encodeURIComponent('traffic_autopilot_v2')
        + '&utm_content=' + encodeURIComponent(article.slug + '_' + variant.variant);
      candidates.push({
        id,
        version: 2,
        articleSlug: article.slug,
        program: article.program || null,
        channel: variant.channel,
        variant: variant.variant,
        title: variant.title.slice(0, 180),
        copy: String(variant.copy || '').slice(0, 1000),
        destinationUrl,
        assetStatus: variant.channel==='pinterest'&&suggestedPinImage(article.coverImage)?'image_ready_for_review':variant.assetStatus,
        suggestedImage:variant.channel==='pinterest'?suggestedPinImage(article.coverImage):null,
        status: 'ready',
        sourcePagePerformance: row.perf,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      });
    }
  }

  const staticDrafts=buildStaticDistribution().filter(d=>d.channel!=='pinterest');
  // Round-robin the two queues. Cap only new writes, not the first already-existing rows.
  const combined:any[]=[];for(let i=0;i<Math.max(staticDrafts.length,candidates.length);i++){if(staticDrafts[i])combined.push(staticDrafts[i]);if(candidates[i])combined.push(candidates[i]);}
  return createNewDistribution(db,combined,config.maxDistributionAssetsPerRun);
}

async function writeInternalLinkRecommendations(db: any, articles: any[]) {
  let written = 0;
  for (const article of articles.slice(0, 100)) {
    const related = articles
      .filter((candidate: any) => candidate.slug !== article.slug)
      .map((candidate: any) => ({
        slug: candidate.slug,
        title: candidate.title,
        program: candidate.program,
        score:
          (candidate.program && candidate.program === article.program ? 5 : 0)
          + overlapScore(String(article.keyword || article.title || ''), String(candidate.keyword || candidate.title || '')),
      }))
      .filter((candidate: any) => candidate.score > 0)
      .sort((a: any, b: any) => b.score - a.score)
      .slice(0, 4);
    if (!related.length) continue;
    await db.collection('traffic_autopilot_internal_links').doc(article.slug).set({
      articleSlug: article.slug,
      related,
      updatedAt: nowIso(),
    }, { merge: true });
    written++;
  }
  return written;
}

export async function runTrafficAutopilotV2(db: any, options: { actor?: string; seoOnly?: boolean } = {}) {
  const config = await readConfig(db);
  const actor = options.actor || 'system';
  if (!config.enabled || !config.v2Enabled) {
    return { version: 2, skipped: true, reason: 'Traffic Autopilot V2 is disabled.', generatedAt: nowIso() };
  }

  // Do not substitute local development data for unavailable Firestore metrics.
  const [clicksSnap,commSnap,viewsSnap,articles] = await Promise.all([
    db.collection('tracking_clicks').orderBy('serverTimestamp','desc').limit(2000).get(),
    fetchRecentCommissionSnapshot(db,1000),
    db.collection('tracking_pageviews').orderBy('serverTimestamp','desc').limit(3000).get(),
    publishedArticles(db),
  ]);
  const dataset={clicks:clicksSnap.docs.map((d:any)=>d.data()),commissions:commSnap.docs.map((d:any)=>d.data()),pageviews:viewsSnap.docs.map((d:any)=>d.data())};
  const capped=clicksSnap.size>=2000||viewsSnap.size>=3000||commSnap.capped;

  const from=Date.now()-28*86400000;
  const recent=(item:any)=>{const d=eventDate(item);return !!d&&d.getTime()>=from&&d.getTime()<=Date.now();};
  const human=(item:any)=>!/bot|crawl|spider|headless|lighthouse|pagespeed|monitor|curl|wget|postman/i.test(String(item?.userAgent||''));
  const clicks = dedupeMeasuredClicks((dataset.clicks || []).filter((item: any) => item?.isAffiliate !== false && recent(item) && human(item)));
  const commissions = (dataset.commissions || []).filter((item:any)=>confirmedCommission(item)&&recent(item));
  const pageviews = (dataset.pageviews || []).filter((item:any)=>recent(item)&&human(item)&&!/^\/(admin|api)(\/|$)/.test(pageKey(item)));
  const commissionByClick = new Map<string, number>();
  for (const item of commissions) {
    const key = String(item?.clickId || item?.subId || item?.subid || '');
    if (key) commissionByClick.set(key, (commissionByClick.get(key) || 0) + amount(item));
  }

  const pageStats = new Map<string, any>();
  const sourceStats = new Map<string, any>();
  const ensurePage = (key: string) => {
    if (!pageStats.has(key)) pageStats.set(key, { page: key, pageviews: 0, affiliateClicks: 0, conversions: 0, revenue: 0 });
    return pageStats.get(key);
  };
  const ensureSource = (key: string) => {
    if (!sourceStats.has(key)) sourceStats.set(key, { source: key, pageviews: 0, sessions: new Set<string>(), affiliateClicks: 0, conversions: 0, revenue: 0 });
    return sourceStats.get(key);
  };

  for (const view of pageviews) {
    const page = pageKey(view);
    const source = sourceKey(view);
    ensurePage(page).pageviews++;
    const sourceRow = ensureSource(source);
    sourceRow.pageviews++;
    if (view?.sessionId) sourceRow.sessions.add(String(view.sessionId));
  }

  for (const click of clicks) {
    const page = pageKey(click);
    const source = sourceKey(click);
    const clickId = String(click?.clickId || click?.subId || click?.subid || '');
    const revenue = clickId ? commissionByClick.get(clickId) || 0 : 0;
    const pageRow = ensurePage(page);
    pageRow.affiliateClicks++;
    if (revenue > 0) {
      pageRow.conversions++;
      pageRow.revenue += revenue;
    }
    const sourceRow = ensureSource(source);
    sourceRow.affiliateClicks++;
    if (revenue > 0) {
      sourceRow.conversions++;
      sourceRow.revenue += revenue;
    }
  }

  const pages = [...pageStats.values()].map((row: any) => ({
    ...row,
    revenue: Number(row.revenue.toFixed(2)),
    epc: row.affiliateClicks ? Number((row.revenue / row.affiliateClicks).toFixed(4)) : 0,
    rpv: row.pageviews ? Number((row.revenue / row.pageviews).toFixed(4)) : 0,
    action:
      !capped && row.conversions >= 3 && row.revenue > 0 ? 'review_scale_candidate'
      : row.affiliateClicks >= 30 && row.conversions === 0 ? 'fix_conversion'
      : row.affiliateClicks >= 10 ? 'learn'
      : 'observe',
  })).sort((a, b) => b.revenue - a.revenue || b.affiliateClicks - a.affiliateClicks);

  const sources = [...sourceStats.values()].map((row: any) => ({
    source: row.source,
    pageviews: row.pageviews,
    sessions: row.sessions.size,
    affiliateClicks: row.affiliateClicks,
    conversions: row.conversions,
    revenue: Number(row.revenue.toFixed(2)),
    epc: row.affiliateClicks ? Number((row.revenue / row.affiliateClicks).toFixed(4)) : 0,
    rpv: row.pageviews ? Number((row.revenue / row.pageviews).toFixed(4)) : 0,
    action:
      !capped && row.conversions >= 3 && row.revenue > 0 ? 'review_scale_candidate'
      : row.affiliateClicks >= 30 && row.conversions === 0 ? 'fix_conversion'
      : row.affiliateClicks >= 10 ? 'learn'
      : 'observe',
  })).sort((a, b) => b.revenue - a.revenue || b.affiliateClicks - a.affiliateClicks);

  const performancePayload = {
    generatedAt: nowIso(),
    capped,
    methodology: 'Sampled 28-day first-party pageviews and affiliate clicks joined only to verified USD commissions by click/sub ID. Scale candidates require profitability and owner review. No revenue forecast is generated.',
    pages: pages.slice(0, 50),
    sources: sources.slice(0, 30),
  };
  await db.collection('traffic_autopilot').doc('performance').set(performancePayload, { merge: true });

  const distribution = options.seoOnly ? {created:0,considered:0} : await createDistributionAssets(db, articles, pageStats, config);
  const internalLinks = await writeInternalLinkRecommendations(db, articles);

  let emailCandidate: any = null;
  if (!options.seoOnly && config.autoSelectNewsletterContent && articles.length) {
    const rankedArticles = [...articles].map((article: any) => {
      const page = '/learn/' + article.slug;
      const perf = pageStats.get(page) || { pageviews: 0, affiliateClicks: 0, conversions: 0, revenue: 0 };
      const publishedAt = article.publishedAt ? Date.parse(article.publishedAt) : 0;
      const recency = publishedAt ? Math.max(0, 21 - Math.floor((Date.now() - publishedAt) / 86400000)) : 0;
      return { article, perf, score: perf.revenue * 20 + perf.conversions * 10 + perf.affiliateClicks * 2 + recency };
    }).sort((a, b) => b.score - a.score);
    const winner = rankedArticles[0];
    if (winner) {
      emailCandidate = {
        articleSlug: winner.article.slug,
        title: winner.article.title,
        description: winner.article.description,
        program: winner.article.program || null,
        destinationUrl: 'https://resources.bennietay.com/learn/' + winner.article.slug + '?utm_source=email&utm_medium=newsletter&utm_campaign=traffic_autopilot_v2&utm_content=weekly_recirculation',
        evidence: {
          pageviews: winner.perf.pageviews || 0,
          affiliateClicks: winner.perf.affiliateClicks || 0,
          conversions: winner.perf.conversions || 0,
          revenue: Number((winner.perf.revenue || 0).toFixed(2)),
        },
        selectionRule: winner.perf.revenue > 0 ? 'measured_revenue' : winner.perf.affiliateClicks > 0 ? 'measured_affiliate_clicks' : 'recent_published_content',
        updatedAt: nowIso(),
      };
      await db.collection('traffic_autopilot_email').doc('current').set(emailCandidate, { merge: true });
    }
  }

  const result = {
    version: 2,
    skipped: false,
    actor,
    capped,
    measuredPages: pages.length,
    measuredSources: sources.length,
    distributionAssetsCreated: distribution.created,
    distributionAssetsConsidered: distribution.considered,
    internalLinkSetsUpdated: internalLinks,
    newsletterCandidateSelected: !!emailCandidate,
    topSource: sources[0] || null,
    topPage: pages[0] || null,
    generatedAt: nowIso(),
  };
  await db.collection('traffic_autopilot_runs').add({ type: 'v2', ...result, completedAt: nowIso() });
  return result;
}

export async function runTrafficAutopilot(
  db: any,
  options: { actor?: string; version?: 'v1' | 'v2' | 'all'; refreshSearch?: boolean; seoOnly?: boolean } = {}
) {
  const version = options.version || 'all';
  const control=(await db.collection('affiliate_os').doc('control').get()).data();
  if(control?.killSwitches?.maintenanceMode===true)return {version,skipped:true,reason:'Maintenance paused.'};
  if(control?.killSwitches?.externalRequests===true)options={...options,refreshSearch:false};
  const output: any = { generatedAt: nowIso(), version };
  if (version === 'v1' || version === 'all') {
    try{output.v1 = await runTrafficAutopilotV1(db, { actor: options.actor, refreshSearch: options.refreshSearch });}catch{output.v1={skipped:true,reason:'SEO research unavailable; distribution remains independent.'};}
  }
  if (version === 'v2' || version === 'all') {
    try{output.v2 = await runTrafficAutopilotV2(db, { actor: options.actor, seoOnly: options.seoOnly });}catch{output.v2={skipped:true,reason:'Traffic evidence or distribution storage unavailable.'};}
  }
  return output;
}

export async function getTrafficAutopilotOverview(db: any) {
  const [config, actionsSnap, distributionSnap, runsSnap, performanceSnap, emailSnap, searchSnap] = await Promise.all([
    readConfig(db),
    db.collection('traffic_autopilot_actions').orderBy('priorityScore', 'desc').limit(30).get().catch(() => null),
    db.collection('traffic_autopilot_distribution').orderBy('updatedAt', 'desc').limit(40).get().catch(() => null),
    db.collection('traffic_autopilot_runs').orderBy('completedAt', 'desc').limit(20).get().catch(() => null),
    db.collection('traffic_autopilot').doc('performance').get().catch(() => null),
    db.collection('traffic_autopilot_email').doc('current').get().catch(() => null),
    db.collection('organic_config').doc('search').get().catch(() => null),
  ]);

  const actions = actionsSnap?.docs?.map((doc: any) => ({ id: doc.id, ...doc.data() })) || [];
  const distribution = (distributionSnap?.docs?.map((doc: any) => ({ id: doc.id, ...doc.data() })) || []).filter((item:any)=>item.channel!=='pinterest');
  const runs = runsSnap?.docs?.map((doc: any) => ({ id: doc.id, ...doc.data() })) || [];
  return {
    config,
    search: searchSnap?.exists ? searchSnap.data() : null,
    actions,
    distribution,
    runs,
    performance: performanceSnap?.exists ? performanceSnap.data() : { pages: [], sources: [] },
    emailCandidate: emailSnap?.exists ? emailSnap.data() : null,
    summary: {
      queuedActions: actions.filter((item: any) => ['queued', 'materialized'].includes(String(item.status))).length,
      contentActions: actions.filter((item: any) => ['content_expansion', 'commercial_gap'].includes(String(item.actionType))).length,
      refreshActions: actions.filter((item: any) => ['ctr_optimization', 'refresh_existing', 'protect_winner'].includes(String(item.actionType))).length,
      distributionReady: distribution.filter((item: any) => item.status === 'ready').length,
      socialAssetsNeedingImages: distribution.filter((item: any) => item.assetStatus === 'needs_image').length,
    },
  };
}
