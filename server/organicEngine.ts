import crypto from 'node:crypto';
import type { NeonQuerySnapshot, NeonStore } from './neonStore.ts';
import type { OrganicArticle } from '../src/types/organic.ts';
import { programsRegistry } from '../src/config/programsConfig.ts';
import { organicSeeds } from './organicSeeds.ts';
import { getLiveSearchConsoleData } from './trafficEngine.ts';
import { selectSearchReviewOpportunities } from './searchOpportunity.ts';
import { recordOrganicGrowthHealth } from './growthIntelligence.ts';

export const ORGANIC_ORIGIN = 'https://resources.bennietay.com';
export const organicSettings = (db: NeonStore) => db.collection('organic_config').doc('settings');
export const articlesRef = (db: NeonStore) => db.collection('organic_articles');
export const validSlug = (slug: unknown): slug is string => typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 100;
export const escape = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
// Only default to active during first-time installation. Existing operator
// choices (especially an explicit pause) must survive routine cron syncs.
export const organicPublishingEnabled = (settings: { enabled?: unknown } | undefined) =>
  settings === undefined ? true : settings.enabled === true;

/**
 * Submit newly published URLs to IndexNow when the owner has configured a key.
 * This is a discovery hint, not an indexing guarantee. Missing configuration
 * is reported explicitly so the admin never sees synthetic traffic claims.
 */
export async function submitIndexNow(urls: string[]) {
  const key = String(process.env.INDEXNOW_KEY || '').trim();
  const uniqueUrls = [...new Set(urls.filter((url) => /^https:\/\//.test(url)))].slice(0, 10000);
  if (!key || !uniqueUrls.length) {
    return { status: 'not_configured' as const, submitted: 0, urls: uniqueUrls };
  }

  const host = new URL(ORGANIC_ORIGIN).hostname;
  const keyLocation = String(process.env.INDEXNOW_KEY_LOCATION || `${ORGANIC_ORIGIN}/${key}.txt`).trim();
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key, keyLocation, urlList: uniqueUrls })
  });

  return {
    status: response.ok || response.status === 202 ? 'submitted' as const : 'rejected' as const,
    submitted: response.ok || response.status === 202 ? uniqueUrls.length : 0,
    httpStatus: response.status,
    urls: uniqueUrls
  };
}
export function validateArticle(a: OrganicArticle) {
  if (!validSlug(a.slug)) throw new Error('Use a lowercase hyphenated slug (up to 100 characters).');
  if (typeof a.title !== 'string' || a.title.trim().length < 15 || a.title.length > 100) throw new Error('Title must be 15–100 characters.');
  if (typeof a.description !== 'string' || a.description.length < 60 || a.description.length > 200) throw new Error('Description must be 60–200 characters.');
  if (typeof a.keyword !== 'string' || !a.keyword.trim() || a.keyword.length > 150) throw new Error('Add a focused keyword (up to 150 characters).');
  if (a.coverImage && !/^\/(?:images\/[a-z0-9/_-]+\.(?:png|jpg|jpeg|webp)|og-[a-z0-9-]+\.png)$/i.test(a.coverImage)) throw new Error('Cover image must be an approved first-party asset under /images/ or /og-*.png.');
  if (typeof a.body !== 'string' || a.body.length > 50000) throw new Error('Article body is missing or too long.');
  if (!['draft', 'approved', 'published'].includes(a.status)) throw new Error('Invalid publication status.');
  if (!validSlug(a.program) || a.program.length > 80) throw new Error('Select a valid offer slug.');
  if (!Array.isArray(a.sources) || a.sources.length > 12 || a.sources.some(s => !s || typeof s.label !== 'string' || !s.label.trim() || s.label.length > 200 || typeof s.url !== 'string' || s.url.length > 2048 || !/^https:\/\/[^\s]+$/.test(s.url))) throw new Error('Sources need labels and HTTPS URLs.');
  for (const s of a.sources) { const url = new URL(s.url); if (url.username || url.password) throw new Error('Source URLs cannot contain credentials.'); }
  if (!Number.isFinite(Date.parse(a.publishAt))) throw new Error('Choose a valid publication date.');
  if (a.status !== 'draft') {
    const wordCount = a.body.trim().split(/\s+/).filter(Boolean).length;
    const headingCount = (a.body.match(/^## /gm) || []).length;
    const uniqueSourceCount = new Set(a.sources.map(source => source.url.trim().toLowerCase())).size;
    const balanced = /\b(downside|limitation|not for|alternative|however|trade[- ]off|risk|constraint)\b/i.test(a.body);
    if (a.editorialQualityReviewed && (wordCount < 600 || headingCount < 4)) throw new Error('Before approval, provide at least 600 words and four section headings, with enough detail to answer the reader’s decision question.');
    if (a.editorialQualityReviewed && uniqueSourceCount < 2) throw new Error('Before approval, cite at least two distinct primary or authoritative sources.');
    if (a.editorialQualityReviewed && !balanced) throw new Error('Before approval, explain a meaningful limitation, trade-off, risk, or alternative.');
    if (/\b(TODO|lorem ipsum|insert affiliate|placeholder|TBD)\b|\[VERIFY:/i.test(a.body)) throw new Error('Before approval, remove placeholders and unresolved claims.');
  }
}

export async function installOrganicPack(db: NeonStore, now = new Date()) {
  return db.runTransaction(async tx => {
    const settings = await tx.get(organicSettings(db));
    const existingSnapshot = await tx.get(articlesRef(db));
    const existingSlugs = new Set(existingSnapshot.docs.map(d => d.id));
    const latestPublishAt = existingSnapshot.docs.map(d => Date.parse(String(d.data()?.publishAt || ''))).filter(Number.isFinite).sort((a,b) => b-a)[0] || now.getTime() - 86400000;
    let added = 0;
    organicSeeds.forEach((seed, i) => {
      if (existingSlugs.has(seed.slug)) return;
      const article: OrganicArticle = { ...seed, status: 'approved', publishAt: new Date(Math.max(now.getTime(), latestPublishAt) + added * 86400000).toISOString(), updatedAt: now.toISOString(), revision: 1 };
      validateArticle(article);
      tx.create(articlesRef(db).doc(seed.slug), article);
      added += 1;
    });
    const currentSettings = settings.data();
    const configuredMax = Number(currentSettings?.maxPerDay);
    tx.set(organicSettings(db), {
      enabled: organicPublishingEnabled(currentSettings),
      installedAt: currentSettings?.installedAt || now.toISOString(),
      siteUrl: currentSettings?.siteUrl || `${ORGANIC_ORIGIN}/`,
      maxPerDay: Number.isFinite(configuredMax) && configuredMax > 0 ? configuredMax : 2
    }, {merge:true});
    return { installed: added > 0, added, message: added ? `${added} new educational articles added to the publishing queue.` : 'Already installed; existing work was preserved.' };
  });
}

export async function saveOrganicArticle(db: NeonStore, input: any) {
  if (!validSlug(input?.slug)) throw new Error('Invalid article slug.');
  const ref = articlesRef(db).doc(input.slug);
  return db.runTransaction(async tx => {
    const old = await tx.get(ref);
    const previous = old.data() as OrganicArticle | undefined;
    if (Number(input.revision || 0) !== (previous?.revision || 0)) throw new Error('This article changed. Reload before saving.');
    // A live page stays live; editing it requires the same explicit editorial review as approval.
    const status = previous?.status === 'published' ? 'published' : input.status;
    if (status === 'published' && !previous?.publishedAt) throw new Error('Publish through the scheduler, not by changing status.');
    if (status !== 'draft' && input.reviewed !== true) throw new Error('Confirm you reviewed accuracy, rights, and usefulness before approving.');
    const article: OrganicArticle = {
      slug: input.slug, title: input.title, description: input.description, keyword: input.keyword,
      coverImage: input.coverImage || previous?.coverImage || undefined,
      body: input.body, program: input.program, sources: input.sources, status,
      publishAt: input.publishAt, updatedAt: new Date().toISOString(), revision: (previous?.revision || 0) + 1,
      editorialQualityReviewed: status !== 'draft',
      ...(previous?.publishedAt ? {publishedAt: previous.publishedAt} : {})
    };
    validateArticle(article);
    tx.set(ref, article);
    return article;
  });
}

export async function publishDueArticles(db: NeonStore, now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  const runRef = db.collection('organic_runs').doc(day);
  // Selection, approval recheck, publishing, distribution draft, and daily cap commit atomically.
  return db.runTransaction(async tx => {
    const config = await tx.get(organicSettings(db));
    const prior = await tx.get(runRef);
    const settings = config.data();
    if (!settings?.enabled) return {state:'paused', published: [] as string[]};
    if (prior.data()?.published?.length) return {state:'daily_limit', published: prior.data()!.published as string[]};
    const pending = await tx.get(articlesRef(db).where('status', '==', 'approved'));
    const due = pending.docs.map(d => d.data() as OrganicArticle)
      .filter(a => Date.parse(a.publishAt) <= now.getTime()).sort((a,b) => a.publishAt.localeCompare(b.publishAt) || a.slug.localeCompare(b.slug));
    const maxPerDay = Math.max(1, Math.min(5, Number(settings?.maxPerDay) || 2));
    const selected: OrganicArticle[] = [];
    const rejected: {slug:string; reason:string}[] = [];
    for (const article of due) {
      if (selected.length >= maxPerDay) break;
      try { validateArticle(article); selected.push(article); }
      catch (e) { rejected.push({slug: article.slug, reason: (e as Error).message}); }
    }
    const published: string[] = [];
    for (const a of selected) {
      tx.update(articlesRef(db).doc(a.slug), {status:'published', publishedAt: now.toISOString(), updatedAt: now.toISOString(), revision: a.revision + 1});
      // Drafts only: no undisclosed posting to social accounts, no automatic email sends.
      tx.set(db.collection('organic_distribution').doc(a.slug), {
        title:a.title, caption: `${a.description} Read the worksheet: ${ORGANIC_ORIGIN}/learn/${a.slug}?utm_source=pinterest&utm_medium=organic_social&utm_campaign=pod_playbooks`,
        status:'draft', createdAt: now.toISOString(), articleSlug:a.slug
      });
      published.push(a.slug);
    }
    const result = {state: published.length ? 'published' : 'nothing_due', published, rejected, at: now.toISOString()};
    tx.set(runRef, result);
    return result;
  });
}

export async function syncOrganicSearch(db: NeonStore) {
  const config = (await organicSettings(db).get()).data();
  const report = await getLiveSearchConsoleData(config?.siteUrl);
  const checkedAt = new Date().toISOString();
  const scored = selectSearchReviewOpportunities(report.opportunities, config);
  const searchReport = { ...report, checkedAt, observationMode: scored.mode, minimumImpressions: scored.minimumImpressions, opportunities: scored.annotated };
  const batch = db.batch();
  batch.set(db.collection('organic_config').doc('search'), searchReport);
  for (const o of scored.eligible.filter(o => o.position >= 4 || o.ctr < 3).slice(0,20)) {
    const id = crypto.createHash('sha256').update(`${o.query}\n${o.page}`).digest('hex').slice(0,32);
    batch.set(db.collection('organic_opportunities').doc(id), {...o, id, checkedAt, action:'Review the existing landing page before creating another page for this query. This observation does not authorize a content rewrite or publish.'}, {merge:true});
  }
  await batch.commit();
  return searchReport;
}

export async function runOrganicEngine(db: NeonStore) {
  // Keep an installed engine current as new, reviewed seed content is deployed.
  // The installer is migration-safe and preserves any editorial changes.
  const pack = await installOrganicPack(db);
  const publishing = await publishDueArticles(db);
  // Search reporting is independent of publishing: a missing GSC permission never blocks a due article.
  let search: any;
  try { search = await syncOrganicSearch(db); }
  catch { search = {isLiveGsc:false, message:'Search sync could not be saved. Publishing result is unaffected.'}; }
  let discovery: any = { status: 'not_configured', submitted: 0, urls: [] };
  try {
    discovery = await submitIndexNow((publishing.published || []).map((slug: string) => `${ORGANIC_ORIGIN}/learn/${slug}`));
  } catch (error: any) {
    discovery = { status: 'error', submitted: 0, urls: [], message: error?.message || 'IndexNow request failed.' };
  }
  let growthHealth: any = null;
  try {
    const all = await articlesRef(db).get();
    const currentSearch = search?.isLiveGsc === true ? search : (await db.collection('organic_config').doc('search').get()).data();
    growthHealth = await recordOrganicGrowthHealth(db, all.docs.map(d => d.data() as OrganicArticle), currentSearch);
  } catch (error) {
    console.warn('[Organic Growth] Health snapshot was unavailable; publication state is unchanged.');
  }
  return {pack, publishing, search, discovery, growthHealth};
}

export async function organicOverview(db: NeonStore) {
  const [config, search, articles, runs, opportunities, distribution, health, growthReviews] = await Promise.all([
    organicSettings(db).get(), db.collection('organic_config').doc('search').get(),
    articlesRef(db).orderBy('publishAt','asc').get(), db.collection('organic_runs').orderBy('at','desc').limit(20).get(),
    db.collection('organic_opportunities').orderBy('checkedAt','desc').limit(20).get(),
    db.collection('organic_distribution').orderBy('createdAt','desc').limit(30).get(),
    db.collection('organic_growth_health').doc('current').get(),
    db.collection('organic_growth_reviews').orderBy('lastSeenAt','desc').limit(30).get()
  ]);
  const data = (snapshot: NeonQuerySnapshot) => snapshot.docs.map(d => d.data());
  return {config:config.data() || {enabled:false}, search:search.data() || null, articles:data(articles), runs:data(runs), opportunities:data(opportunities), distribution:data(distribution), growthHealth:health.data() || null, growthReviews:data(growthReviews)};
}

export async function publishedArticles(db: NeonStore) {
  const snapshot = await articlesRef(db).where('status','==','published').get();
  return snapshot.docs.map(d => d.data() as OrganicArticle).filter(a => a.publishedAt).sort((a,b) => b.publishedAt!.localeCompare(a.publishedAt!));
}

export function renderBody(body: string) {
  const html: string[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  const flushParagraph = () => {if (paragraph.length) html.push(`<p>${paragraph.map(escape).join('<br>')}</p>`); paragraph = [];};
  const flushList = () => {if (list.length) html.push(`<ul>${list.map(item => `<li>${escape(item)}</li>`).join('')}</ul>`); list = [];};
  for (const line of body.replace(/\r\n/g,'\n').split('\n')) {
    if (line.startsWith('## ')) {flushParagraph();flushList();html.push(`<h2>${escape(line.slice(3))}</h2>`);}
    else if (line.startsWith('- ')) {flushParagraph();list.push(line.slice(2));}
    else if (!line.trim()) {flushParagraph();flushList();}
    else {flushList();paragraph.push(line);}
  }
  flushParagraph();flushList();
  return html.join('\n');
}
const articleLink = (a: OrganicArticle) => `<li><a href="/learn/${escape(a.slug)}">${escape(a.title)}</a><p>${escape(a.description)}</p></li>`;
const relatedTokens = (value: string) => new Set(value.toLowerCase().split(/[^a-z0-9]+/).filter(token => token.length >= 4 && !['with','from','that','this','your','best','guide','review'].includes(token)));
const relatedArticles = (article: OrganicArticle, articles: OrganicArticle[]) => {
  const sourceTokens = relatedTokens(String(article.keyword || article.title || ''));
  return articles
    .filter(candidate => candidate.slug !== article.slug)
    .map(candidate => {
      const candidateTokens = relatedTokens(String(candidate.keyword || candidate.title || ''));
      let overlap = 0;
      sourceTokens.forEach(token => { if (candidateTokens.has(token)) overlap += 1; });
      const sameProgram = candidate.program === article.program ? 5 : 0;
      return { candidate, score: sameProgram + overlap };
    })
    .sort((a,b) => b.score - a.score || String(b.candidate.publishedAt || '').localeCompare(String(a.candidate.publishedAt || '')))
    .slice(0,4)
    .map(row => row.candidate);
};
// Evergreen, topic-matched owned-product CTA; no fabricated urgency or discount.
export function organicProductRecommendation(article: Pick<OrganicArticle,'title'|'keyword'>) {
  const intent = (article.title + ' ' + article.keyword).toLowerCase();
  if (/pinterest|pin |social media|content calendar|traffic planning/.test(intent)) return {
    name: 'POD Pinterest Content & Conversion System', price: '$39', path: '/products/pod-pinterest-system',
    benefit: 'Organize original Pin ideas, a 30-day calendar and a measurable conversion plan.',
  };
  if (/launch|sample order|supplier|first product|quality|fulfilment|fulfillment|checklist/.test(intent)) return {
    name: 'First Product POD Launch & QA System', price: '$49', path: '/products/pod-launch-qa',
    benefit: 'Use an editable supplier, sample-order and launch-readiness checklist.',
  };
  if (/pricing|price|margin|profit|etsy fee|cost|shipping|discount|break-even/.test(intent)) return {
    name: 'Etsy & POD Pricing Decision Pack', price: '$29', path: '/products/etsy-pod-pricing',
    benefit: 'Model editable product costs, fees, discounts and advertising break-even.',
  };
  return {
    name: 'POD Launch & Profit Operating Kit', price: '$79', path: '/toolkit',
    benefit: 'Work through an integrated launch and contribution-margin system.',
  };
}
const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g,'\\u003c');
export function renderOrganicPage(articles: OrganicArticle[], article?: OrganicArticle) {
  const title = article?.title || 'Online Business Playbooks & Free Worksheets';
  const description = article?.description || 'Practical worksheets for demand research, Etsy SEO, fulfilment, storefronts, lead capture, and website infrastructure.';
  const url = `${ORGANIC_ORIGIN}/learn${article ? `/${article.slug}` : ''}`;
  const product = article ? organicProductRecommendation(article) : null;
  const programPage = article ? (programsRegistry[article.program] ? '/' + article.program : '/offers/' + article.program) : '/tools';
  const productSection = article && product ? `<section class="cta"><h2>Use an editable worksheet for this decision</h2><p>${escape(product.benefit)}</p><a href="${escape(product.path)}">Explore ${escape(product.name)} · ${escape(product.price)} once</a><p>See the full contents and preview before purchasing. No sale or income outcome is promised. Start free with the <a href="/pod-profit-calculator">POD profit calculator</a>.</p></section>` : '';
  const body = article ? `<p class="eyebrow">LAUNCH PLAYBOOK · BENNIE TAY RESOURCES</p><h1>${escape(title)}</h1><p class="intro">${escape(description)}</p><p class="meta">By Bennie Tay Resources editorial · Published ${escape(article.publishedAt?.slice(0,10))} · Updated ${escape(article.updatedAt.slice(0,10))}</p>
    <aside>Some linked resources contain affiliate links. We may earn a commission if you buy through them, at no extra cost to you. These worksheets are educational; they do not imply firsthand product testing. <a href="/affiliate-disclosure">Full disclosure</a>.</aside>
    <article>${renderBody(article.body)}</article><p><a href="${escape(programPage)}">Read the curated offer overview</a></p><h2>Sources and further reading</h2><ul>${article.sources.map(s => `<li><a href="${escape(s.url)}" rel="noopener noreferrer">${escape(s.label)}</a></li>`).join('')}</ul>
    ${productSection}
    <section class="cta"><h2>Turn the worksheet into a next step</h2><p>Compare the resource, review current terms, and check whether it fits your needs before signing up.</p><p class="affiliate-disclosure">This is an affiliate link. I may earn a commission if you buy through it, at no additional cost to you.</p><a rel="sponsored nofollow" href="/go/${escape(article.program)}?pos=organic_playbook&amp;utm_medium=internal&amp;utm_content=${escape(article.slug)}">Explore ${escape(article.program)} →</a></section>
    <section class="cta"><h2>Prefer done-for-you execution?</h2><p>Get a fixed-scope website, landing-page, ecommerce, or SEO implementation sprint from Bennie Tay.</p><a href="/services">Work with Bennie →</a></section>
    <h2>Continue your launch plan</h2><ul class="cards">${relatedArticles(article, articles).map(articleLink).join('')}</ul>`
    : `<p class="eyebrow">THE PRACTICAL LAUNCH LIBRARY</p><h1>${escape(title)}</h1><p class="intro">Research demand. Make the numbers work. Choose the right tool for the job. Launch with fewer surprises.</p><p>Original decision worksheets for creators and small businesses building an online business. Use the library to choose a focused next action, then measure what happens.</p><ul class="cards">${articles.map(articleLink).join('')}</ul>${!articles.length ? '<p>The first playbooks are being prepared. Visit our <a href="/tools">recommended tools</a> in the meantime.</p>' : ''}`;
  const schema = article ? {'@context':'https://schema.org','@type':'Article',headline:title,description,datePublished:article.publishedAt,dateModified:article.updatedAt,mainEntityOfPage:url,author:{'@type':'Organization',name:'Bennie Tay Resources',url:ORGANIC_ORIGIN}} : {'@context':'https://schema.org','@type':'CollectionPage',name:title,url,description};
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)} | Bennie Tay</title><meta name="description" content="${escape(description)}"><link rel="canonical" href="${escape(url)}"><link rel="alternate" type="application/rss+xml" title="Bennie Tay Playbooks" href="/feed.xml"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${escape(url)}"><meta property="og:type" content="${article ? 'article' : 'website'}"><meta property="og:image" content="${ORGANIC_ORIGIN}/og-image.png"><meta property="og:image:alt" content="Bennie Tay Resources playbooks"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${ORGANIC_ORIGIN}/og-image.png"><script type="application/ld+json">${jsonLd(schema)}</script><script type="application/ld+json">${jsonLd({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:ORGANIC_ORIGIN},{'@type':'ListItem',position:2,name:'Playbooks',item:ORGANIC_ORIGIN+'/learn'},...(article ? [{'@type':'ListItem',position:3,name:title,item:url}] : [])]})}</script><link rel="stylesheet" href="/organic.css"></head><body><header><a class="brand" href="/">Bennie Tay<span>RESOURCES</span></a><nav aria-label="Main navigation"><a href="/learn">Playbooks</a><a href="/tools">Launch tools</a><a href="/guides">Guides</a><a href="/about">About</a></nav></header><main>${body}</main><footer><a href="/learn">All playbooks</a> · <a href="/feed.xml">RSS feed</a> · <a href="/privacy">Privacy</a> · <a href="/contact">Contact</a><p>Useful decisions before subscriptions. No guaranteed earnings or results.</p></footer></body></html>`;
}
export function renderOrganicFeed(articles: OrganicArticle[]) {
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Bennie Tay Online Business Playbooks</title><link>${ORGANIC_ORIGIN}/learn</link><description>Practical launch worksheets for creators and small businesses</description>${articles.slice(0,50).map(a => `<item><title>${escape(a.title)}</title><link>${ORGANIC_ORIGIN}/learn/${escape(a.slug)}</link><guid>${ORGANIC_ORIGIN}/learn/${escape(a.slug)}</guid><description>${escape(a.description)}</description><pubDate>${new Date(a.publishedAt!).toUTCString()}</pubDate></item>`).join('')}</channel></rss>`;
}
