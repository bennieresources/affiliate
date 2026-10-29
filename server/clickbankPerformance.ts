import { serverDataStore } from './dataStore.ts';
import { reportableCommission } from './monetizationIntegrity.ts';

const statusOf = (value: any) => String(value || '').toLowerCase();
const asDate = (value: any) => {
  const date = value?.toDate?.() || new Date(value || 0);
  return Number.isFinite(date.getTime()) ? date : null;
};

/** A 90-day ClickBank funnel snapshot joined to first-party click IDs. */
export async function getClickBankPerformance(db: any, now = new Date()) {
  const since = new Date(now.getTime() - 90 * 86400000);
  const [dataset, campaignsSnap, articlesSnap, ledgerSnap, auditSnap] = await Promise.all([
    serverDataStore.getDecisionEngineData(db),
    db.collection('promotion_campaigns').get().catch(() => null),
    db.collection('organic_articles').limit(500).get().catch(() => null),
    db.collection('commissions').orderBy('createdAt', 'desc').limit(1000).get().catch(() => null),
    db.collection('clickbank_reconciliation_audit').orderBy('createdAt', 'desc').limit(20).get().catch(() => null),
  ]);
  const allClickById = new Map<string, any>();
  for (const row of dataset.clicks || []) if (String(row.network || '').toLowerCase() === 'clickbank' && row.clickId) allClickById.set(String(row.clickId), row);
  const clicks = (dataset.clicks || []).filter((row: any) => {
    const date = asDate(row.timestamp || row.serverTimestamp || row.createdAt);
    return String(row.network || '').toLowerCase() === 'clickbank' && row.isAffiliate !== false && !!date && date.getTime() >= since.getTime();
  });
  const commissions = (dataset.commissions || []).filter((row: any) => {
    const state = statusOf(row.status);
    const date = asDate(state === 'pending' ? row.createdAt || row.timestamp : row.updatedAt || row.createdAt || row.timestamp);
    return String(row.network || '').toLowerCase() === 'clickbank' && !!date && date.getTime() >= since.getTime();
  });
  let unmatchedConfirmedCommissions = 0;
  let pendingCommissions = 0;
  let reversedCommissions = 0;
  for (const commission of commissions) {
    const state = statusOf(commission.status);
    const clickId = String(commission.clickId || commission.subId || commission.subid || '');
    if (state === 'pending') pendingCommissions++;
    if (state === 'reversed') reversedCommissions++;
    if (reportableCommission(commission) && (!clickId || !allClickById.has(clickId))) unmatchedConfirmedCommissions++;
  }

  const campaignById = new Map<string, any>();
  for (const doc of campaignsSnap?.docs || []) campaignById.set(String(doc.id), doc.data());
  const articleBySlug = new Map<string, any>();
  for (const doc of articlesSnap?.docs || []) articleBySlug.set(String(doc.id), doc.data());
  const pendingItems = (ledgerSnap?.docs || [])
    .map((doc: any) => ({ id: String(doc.id), ...doc.data() }))
    .filter((row: any) => statusOf(row.status) === 'pending' && String(row.network || '').toLowerCase() === 'clickbank' && !!asDate(row.createdAt || row.timestamp) && asDate(row.createdAt || row.timestamp)!.getTime() >= since.getTime())
    .slice(0, 50)
    .map((row: any) => ({
      id: String(row.id || ''),
      transactionId: String(row.transactionId || ''),
      program: String(row.program || row.platform || 'ClickBank offer'),
      amount: Number(row.amount || 0),
      currency: String(row.currency || 'USD'),
      status: 'pending',
      clickId: String(row.clickId || ''),
      createdAt: row.createdAt?.toDate?.()?.toISOString?.() || row.createdAt || row.timestamp || '',
    }));
  const reconciliationHistory = (auditSnap?.docs || []).map((doc: any) => ({ id: doc.id, ...doc.data() }));
  const groups = { offers: new Map<string, any>(), articles: new Map<string, any>(), campaigns: new Map<string, any>() };
  const getRow = (map: Map<string, any>, key: string, label: string) => {
    if (!map.has(key)) map.set(key, { key, label: label || key || 'Unassigned', clicks: 0, pending: 0, approved: 0, reversed: 0, approvedRevenueUsd: 0, paidRevenueUsd: 0 });
    return map.get(key);
  };
  const articleLabel = (page: string) => {
    const slug = page.match(/^\/?learn\/([^/?#]+)/)?.[1] || page.replace(/^\//, '');
    return articleBySlug.get(slug)?.title || page;
  };
  for (const click of clicks) {
    const slug = String(click.toolSlug || 'unknown');
    const page = String(click.sourceArticle || click.sourcePage || 'unknown');
    const campaign = String(click.campaign || 'uncampaigned');
    getRow(groups.offers, slug, String(click.toolName || slug)).clicks++;
    getRow(groups.articles, page, articleLabel(page)).clicks++;
    getRow(groups.campaigns, campaign, campaignById.get(campaign)?.title || campaign).clicks++;
  }
  for (const commission of commissions) {
    const clickId = String(commission.clickId || commission.subId || commission.subid || '');
    const click = allClickById.get(clickId);
    const slug = String(click?.toolSlug || commission.program || commission.platform || 'unmatched');
    const offerRow = getRow(groups.offers, slug, String(click?.toolName || slug));
    const rows = [offerRow];
    if (clickId) {
      const page = String(click?.sourceArticle || click?.sourcePage || 'unknown');
      const campaign = String(click?.campaign || 'uncampaigned');
      rows.push(getRow(groups.articles, page, articleLabel(page)));
      rows.push(getRow(groups.campaigns, campaign, campaignById.get(campaign)?.title || campaign));
    }
    const state = statusOf(commission.status);
    const amount = reportableCommission(commission) ? Number(commission.amount ?? commission.commission ?? 0) : 0;
    for (const row of rows) {
      if (state === 'pending') row.pending++;
      if (state === 'reversed') row.reversed++;
      if (reportableCommission(commission)) {
        row.approved++;
        row.approvedRevenueUsd += amount;
        if (state === 'paid') row.paidRevenueUsd += amount;
      }
    }
  }
  const finish = (map: Map<string, any>) => [...map.values()].map((row) => ({
    ...row,
    approvedRevenueUsd: Number(row.approvedRevenueUsd.toFixed(2)),
    paidRevenueUsd: Number(row.paidRevenueUsd.toFixed(2)),
    epcUsd: row.clicks ? Number((row.approvedRevenueUsd / row.clicks).toFixed(4)) : 0,
  })).sort((a, b) => b.approvedRevenueUsd - a.approvedRevenueUsd || b.clicks - a.clicks);
  return {
    windowDays: 90,
    since: since.toISOString(),
    generatedAt: now.toISOString(),
    totals: {
      clicks: clicks.length,
      pendingCommissions,
      approvedConversions: commissions.filter((row: any) => reportableCommission(row)).length,
      approvedRevenueUsd: Number(commissions.filter(reportableCommission).reduce((sum: number, row: any) => sum + Number(row.amount ?? row.commission ?? 0), 0).toFixed(2)),
      paidRevenueUsd: Number(commissions.filter((row: any) => statusOf(row.status) === 'paid' && reportableCommission(row)).reduce((sum: number, row: any) => sum + Number(row.amount ?? row.commission ?? 0), 0).toFixed(2)),
      reversedCommissions,
      unmatchedConfirmedCommissions,
      untrackedClickBankEvents: commissions.filter((row: any) => !String(row.clickId || row.subId || row.subid || '')).length,
    },
    pendingItems,
    reconciliationHistory,
    offers: finish(groups.offers),
    articles: finish(groups.articles),
    campaigns: finish(groups.campaigns),
  };
}
