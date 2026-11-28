import {affiliatePromotionReady} from './affiliateReadiness.ts';
import { fetchRecentCommissionSnapshot } from './dataStore.ts';
import { getAffiliateProgramRuntimeStatus } from './affiliateEngine.ts';
import { reportableCommission, approvedUsdAmount, isLiveCheckoutOrder, validGrossCents } from './monetizationIntegrity.ts';
import { checkoutReady } from './revenueAutopilot.ts';

const nowMs = (v: Date) => v.getTime();
const num = (v: unknown) => Number.isFinite(Number(v)) ? Number(v) : 0;
const cash = (v: number) => Number(v.toFixed(2));
const lower = (v: unknown) => String(v ?? '').toLowerCase().trim();
const dateMs = (v: any): number => {
  const raw = v?.serverTimestamp || v?.timestamp || v?.createdAt || v?.date || v?.updatedAt;
  if (!raw) return 0;
  const d = typeof raw.toDate === 'function' ? raw.toDate() : raw._seconds
    ? new Date(raw._seconds * 1000) : new Date(raw);
  return Number.isFinite(d.getTime()) ? d.getTime() : 0;
};
const cleanPath = (v: unknown) => {
  try { return new URL(String(v || '/'), 'https://resources.bennietay.com').pathname; }
  catch { return '/'; }
};
const isBot = (v: any) => /bot|crawl|spider|headless|lighthouse|pagespeed|monitor|curl|wget|postman/i.test(lower(v?.userAgent));
const isSearch = (v: any) => {
  const medium = lower(v?.utmMedium);
  if (/paid|cpc|ppc|display|sponsored/.test(medium)) return false;
  if (medium === 'organic' || medium === 'seo') return true;
  return /^(google|bing|yahoo|duckduckgo|ecosia|brave|organic|organic-search)$/.test(
    lower(v?.trafficSource || v?.acquisitionSource || v?.source));
};

export function buildGrowthDiagnostics(arg: {
  search?: any; pageviews?: any[]; clicks?: any[]; commissions?: any[];
  orders?: any[]; programs?: any[]; checkoutConfigured?: boolean; now?: Date;
}) {
  const now = arg.now || new Date(), from = nowMs(now) - 28 * 86400000;
  const recent = (v: any) => dateMs(v) >= from && dateMs(v) <= nowMs(now);
  const views = (arg.pageviews || []).filter(v => recent(v) && !isBot(v) &&
    !/^\/(admin|api)(\/|$)/.test(cleanPath(v.pagePath || v.page)));
  const organic = views.filter(isSearch);
  const clicks = (arg.clicks || []).filter(v => recent(v) && !isBot(v) && v.isAffiliate !== false);
  const approved = (arg.commissions || []).filter(v => recent(v) && reportableCommission(v));
  const paidOrders = (arg.orders || []).filter(v => recent(v) &&
    lower(v.status) === 'paid' && isLiveCheckoutOrder(v) && lower(v.currency) === 'usd' &&
    validGrossCents(v.grossAmountCents));
  const approvedUsd = cash(approved.reduce((a,v) => a + approvedUsdAmount(v),0));
  const paidUsd = cash(approved.filter(v => lower(v.status) === 'paid')
    .reduce((a,v) => a + approvedUsdAmount(v),0));
  const grossUsd = cash(paidOrders.reduce((a,v) => a + num(v.grossAmountCents)/100,0));
  const programs = arg.programs || [];
  const configuredPrograms = programs.filter(p=>p.isConfigured).length;
  const activePrograms = programs.filter(affiliatePromotionReady).length;
  const provenPrograms = programs.filter(p=>p.isConfigured &&
    lower(p.approvalStatus)==='approved' && !!String(p.verificationEvidence||'').trim()).length;
  const search = arg.search || null, connected = search?.isLiveGsc === true &&
    search?.source === 'google_search_console_api';
  const stale = !search?.checkedAt || !Number.isFinite(Date.parse(search.checkedAt)) ||
    Date.parse(search.checkedAt)>nowMs(now) || nowMs(now)-Date.parse(search.checkedAt) > 7 * 86400000;

  const top = new Map<string,{path:string;pageviews:number;organicPageviews:number;affiliateClicks:number}>();
  const row = (path:string) => {
    if(!top.has(path)) top.set(path,{path,pageviews:0,organicPageviews:0,affiliateClicks:0});
    return top.get(path)!;
  };
  views.forEach(v => {const r=row(cleanPath(v.pagePath || v.page)); r.pageviews++; if(isSearch(v))r.organicPageviews++;});
  clicks.forEach(v => {row(cleanPath(v.pagePath || v.sourcePage || v.sourceArticle)).affiliateClicks++;});
  const topPages = [...top.values()].sort((a,b) =>
    b.organicPageviews-a.organicPageviews || b.affiliateClicks-a.affiliateClicks || b.pageviews-a.pageviews).slice(0,12);

  const blockers: {severity:string;label:string;evidence:string;action:string}[] = [];
  if(!connected) blockers.push({severity:'critical',label:'Search Console baseline unavailable',
    evidence:String(search?.message || 'No connected first-party search snapshot'),
    action:'Grant Search Console access to the configured service account and run the existing organic search check.'});
  else if(stale) blockers.push({severity:'high',label:'Search Console baseline is stale',
    evidence:'Last checked '+String(search?.checkedAt||'never'),action:'Refresh the search check before selecting topics.'});
  if(activePrograms===0) blockers.push({severity:'high',label:'No active affiliate destinations',evidence:String(configuredPrograms)+' configured destinations; none active.',action:'Configure a valid customer referral URL or resume a paused programme.'});
  if(arg.checkoutConfigured===false) blockers.push({severity:'critical',label:'Digital-product checkout unavailable',
    evidence:'Checkout configuration check failed',action:'Verify Stripe checkout and signed payment webhooks.'});
  if(clicks.length<20) blockers.push({severity:'high',label:'Too few recorded affiliate clicks to infer conversion rate',
    evidence:String(clicks.length)+' observed clicks in the 28-day sample',
    action:'Improve high-intent page discovery and CTA relevance before making commission-rate decisions.'});
  if(approved.length===0&&paidOrders.length===0) blockers.push({severity:'high',label:'No verified revenue in the sampled period',
    evidence:'No approved or paid USD affiliate commission or paid USD digital order among sampled records.',
    action:'Validate tracking and payment reconciliation end to end; do not create synthetic orders.'});

  return {
    generatedAt:now.toISOString(),period:{start:new Date(from).toISOString(),end:now.toISOString(),days:28},
    search:{connected,stale,checkedAt:search?.checkedAt||null,siteUrl:search?.siteUrl||null,
      message:search?.message||null,period:search?.period||null,
      totals:connected&&search.totals?search.totals:null,
      pages:connected&&Array.isArray(search.pages)?search.pages.slice(0,12):[],
      opportunities:connected&&Array.isArray(search.opportunities)?
        search.opportunities.filter((o:any)=>num(o.impressions)>=50 &&
          (num(o.position)>=4 || num(o.ctr)<3)).slice(0,15):[]},
    goal:{monthlyOrganicPageviewsTarget:100000,observedOrganicPageviews28d:organic.length,
      verifiedSitewideOrganicPageviews28d:null, milestones:[10000,25000,50000,100000],
      note:'Observed first-party search-attributed pageviews are a consent-dependent lower bound, NOT a verified sitewide organic-pageview count.'},
    measurement:{publicPageviews:views.length,organicAttributedPageviews:organic.length,
      observedSessions:new Set(views.map(v=>String(v.sessionId||'')).filter(Boolean)).size,
      affiliateClicks:clicks.length,commissionRows:approved.length,
      approvedCommissionUsd:approvedUsd,paidCommissionUsd:paidUsd,
      paidProductOrders:paidOrders.length,productGrossUsd:grossUsd,
      combinedGrossUsd:cash(approvedUsd+grossUsd),
      epcUsd:clicks.length?cash(approvedUsd/clicks.length):null,
      sampledPageviewsCapped:(arg.pageviews||[]).length>=3000,
      sampledClicksCapped:(arg.clicks||[]).length>=2000,
      warning:'First-party events are sampled and consent dependent. GSC search clicks are not sessions or pageviews. Gross amounts exclude costs and fees.'},
    merchantReadiness:{configured:configuredPrograms,active:activePrograms,approvalEvidenced:provenPrograms,total:programs.length},
    checkoutReady:arg.checkoutConfigured===true,topPages,blockers
  };
}

export async function getGrowthDiagnostics(db: any) {
  const [searchResult,dataResult,ordersResult,programsResult] = await Promise.allSettled([
    db.collection('organic_config').doc('search').get(),
    Promise.all([db.collection('tracking_pageviews').orderBy('serverTimestamp','desc').limit(3000).get(),db.collection('tracking_clicks').orderBy('serverTimestamp','desc').limit(2000).get(),fetchRecentCommissionSnapshot(db,1000)]).then(([p,c,m])=>({pageviews:p.docs.map((d:any)=>d.data()),clicks:c.docs.map((d:any)=>d.data()),commissions:m.docs.map((d:any)=>d.data()),commissionSampleCapped:m.capped})),
    db.collection('revenue_orders').limit(500).get(),
    getAffiliateProgramRuntimeStatus(db)
  ]);
  const search = searchResult.status==='fulfilled' && searchResult.value.exists ? searchResult.value.data():null;
  const data = dataResult.status==='fulfilled' ? dataResult.value : {pageviews:[],clicks:[],commissions:[]};
  const orders = ordersResult.status==='fulfilled'?ordersResult.value.docs.map((d:any)=>({...d.data(),id:d.id})):[];
  const programs = programsResult.status==='fulfilled'?programsResult.value:[];
  return {
    ...buildGrowthDiagnostics({search,pageviews:data.pageviews,clicks:data.clicks,commissions:data.commissions,
      orders,programs,checkoutConfigured:checkoutReady(db)}),
    commissionSampleCapped:dataResult.status==='fulfilled'?dataResult.value.commissionSampleCapped:true,
    availability:{searchSnapshot:searchResult.status==='fulfilled',eventData:dataResult.status==='fulfilled',
      orders:ordersResult.status==='fulfilled',merchantConfig:programsResult.status==='fulfilled'}
  };
}
