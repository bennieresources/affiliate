import crypto from 'node:crypto';
import type { OrganicArticle } from '../src/types/organic.ts';

// Pure, evidence-first growth diagnostics. These do not publish or change content.
export type GrowthIssue = {
  id: string;
  articleSlug: string;
  kind: 'missing_social_image' | 'content_refresh' | 'topic_overlap' | 'low_search_ctr';
  priority: 'low' | 'medium' | 'high';
  reason: string;
  suggestedAction: string;
  reviewRequired: true;
};

const issueId = (kind: string, slug: string) => 'growth_' + crypto.createHash('sha256').update(kind + ':' + slug).digest('hex').slice(0, 22);

export function assessOrganicGrowth(articles: OrganicArticle[], search: any, now = new Date()) {
  const published = articles.filter(article => article.status === 'published');
  const approved = articles.filter(article => article.status === 'approved');
  const draft = articles.filter(article => article.status === 'draft');
  const issueList: GrowthIssue[] = [];
  const keywordIndex = new Map<string, OrganicArticle[]>();

  for (const article of published) {
    const key = article.keyword.trim().toLowerCase();
    keywordIndex.set(key, [...(keywordIndex.get(key) || []), article]);
    if (!article.coverImage) issueList.push({
      id: issueId('missing_social_image', article.slug), articleSlug: article.slug,
      kind: 'missing_social_image', priority: 'medium',
      reason: 'This published article has no owner-reviewed, first-party cover image for visual discovery.',
      suggestedAction: 'Create an original, rights-cleared image relevant to the article, then add it in Organic Traffic.',
      reviewRequired: true,
    });
    const updated = Date.parse(article.updatedAt);
    if (Number.isFinite(updated) && now.getTime() - updated > 120 * 86400000) issueList.push({
      id: issueId('content_refresh', article.slug), articleSlug: article.slug,
      kind: 'content_refresh', priority: 'medium',
      reason: 'Article last updated over 120 days ago; claims and source links may warrant review.',
      suggestedAction: 'Recheck official sources, pricing, examples and links. Revise only if a substantive change is needed.',
      reviewRequired: true,
    });
  }

  for (const duplicates of keywordIndex.values()) {
    if (duplicates.length < 2) continue;
    for (const article of duplicates.slice(1)) issueList.push({
      id: issueId('topic_overlap', article.slug), articleSlug: article.slug,
      kind: 'topic_overlap', priority: 'high',
      reason: 'Another published article targets the identical primary query.',
      suggestedAction: 'Compare search intent and decide whether to consolidate or distinguish this article without changing URLs automatically.',
      reviewRequired: true,
    });
  }

  const observations = Array.isArray(search?.opportunities) ? search.opportunities : [];
  for (const observation of observations) {
    const impressions = Math.max(0, Number(observation.impressions) || 0);
    const ctr = Math.max(0, Number(observation.ctr) || 0); // GSC adapter stores percentage.
    if (impressions < 100 || ctr >= 2 || !String(observation.page || '').startsWith('https://resources.bennietay.com/learn/')) continue;
    const slug = String(observation.page).split('/').pop()?.split('?')[0] || '';
    if (!published.some(article => article.slug === slug)) continue;
    if (issueList.some(issue => issue.kind === 'low_search_ctr' && issue.articleSlug === slug)) continue;
    issueList.push({
      id: issueId('low_search_ctr', slug), articleSlug: slug,
      kind: 'low_search_ctr', priority: 'high',
      reason: 'At least 100 measured Search Console impressions and under 2% CTR for this published article.',
      suggestedAction: 'Review title, description and search-intent alignment before changing the indexed page. Measure the next comparable period.',
      reviewRequired: true,
    });
  }

  issueList.sort((a,b) => ({high:0,medium:1,low:2}[a.priority] - {high:0,medium:1,low:2}[b.priority]) || a.articleSlug.localeCompare(b.articleSlug));

  const nextScheduledAt = approved.map(a => a.publishAt).filter(Boolean).sort()[0] || null;
  const trend = search?.trend && typeof search.trend === 'object' ? search.trend : null;
  return {
    checkedAt: now.toISOString(),
    publishedCount: published.length,
    approvedCount: approved.length,
    draftCount: draft.length,
    nextScheduledAt,
    gscConnected: search?.isLiveGsc === true,
    gscQueryPageRows: observations.length,
    searchTrend: trend,
    issueCount: issueList.length,
    issues: issueList.slice(0, 30),
    methodology: 'Automated checks of stored articles and real Search Console observations only. Image/source tasks and CTR opportunities require editorial review; these are not confirmed crawling errors or ranking forecasts.',
  };
}

export async function recordOrganicGrowthHealth(db: any, articles: OrganicArticle[], search: any, now = new Date()) {
  const health = assessOrganicGrowth(articles, search, now);
  await db.collection('organic_growth_health').doc('current').set(health);
  let tasksCreated = 0;
  for (const issue of health.issues.slice(0, 12)) {
    const ref = db.collection('organic_growth_reviews').doc(issue.id);
    const snap = await ref.get();
    if (snap.exists) {
      // Respect operator statuses such as done/dismissed; never reopen on a daily check.
      await ref.set({lastSeenAt:health.checkedAt,reason:issue.reason}, {merge:true});
      continue;
    }
    await ref.set({...issue,status:'queued',createdAt:health.checkedAt,lastSeenAt:health.checkedAt});
    tasksCreated++;
  }
  return {...health,reviewTasksCreated:tasksCreated};
}
