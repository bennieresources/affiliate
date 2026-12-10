import {validateLongFormArticle} from '../src/config/longFormArticlePolicy.ts';
import {expansionSlugs} from '../src/data/affiliateExpansion.ts';
import crypto from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';
import type { OrganicArticle } from '../src/types/organic.ts';
import {enqueueIndexJob,drainIndexJobs} from './seoIndexQueue.ts';
import { organicSeeds } from './organicSeeds.ts';
import { getLiveSearchConsoleData } from './trafficEngine.ts';

export const ORGANIC_ORIGIN = 'https://resources.bennietay.com';
export const organicSettings = (db: Firestore) => db.collection('organic_config').doc('settings');
export const articlesRef = (db: Firestore) => db.collection('organic_articles');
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
  const uniqueUrls = [...new Set(urls.filter((url) => url.startsWith(ORGANIC_ORIGIN+'/learn/')&&validSlug(url.slice((ORGANIC_ORIGIN+'/learn/').length))))].slice(0, 10000);
  if (!key || !uniqueUrls.length) {
    return { status: 'not_configured' as const, submitted: 0, urls: uniqueUrls };
  }

  const host = new URL(ORGANIC_ORIGIN).hostname;
  const keyLocation = String(process.env.INDEXNOW_KEY_LOCATION || `${ORGANIC_ORIGIN}/${key}.txt`).trim();
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',signal:AbortSignal.timeout(8000),redirect:'error',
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
  if (!['printify', 'printful', 'shopify', 'leadpages', 'hostinger', 'bluehost', 'everbee', 'erank', 'owned-kdp', 'owned-digital','highlevel','systeme-io',...expansionSlugs].includes(a.program)) throw new Error('Choose a supported resource.');
  if (!Array.isArray(a.sources) || a.sources.length > 12 || a.sources.some(s => !s || typeof s.label !== 'string' || !s.label.trim() || s.label.length > 200 || typeof s.url !== 'string' || s.url.length > 2048 || !/^https:\/\/[^\s]+$/.test(s.url))) throw new Error('Sources need labels and HTTPS URLs.');
  for (const s of a.sources) { const url = new URL(s.url); if (url.username || url.password) throw new Error('Source URLs cannot contain credentials.'); }
  if (!Number.isFinite(Date.parse(a.publishAt))) throw new Error('Choose a valid publication date.');
  if (a.status !== 'draft') {
    validateLongFormArticle(a);
    if (a.body.trim().split(/\s+/).length < 300 || (a.body.match(/^## /gm) || []).length < 3) throw new Error('Before approval, provide at least 300 words and three section headings. Length alone does not establish quality.');
    if (!a.sources.length || /\b(TODO|lorem ipsum|insert affiliate|placeholder)\b|\[VERIFY:/i.test(a.body)) throw new Error('Before approval, add sources and remove placeholders.');
  }
}

export async function installOrganicPack(db: Firestore, now = new Date()) {
  return db.runTransaction(async tx => {
    const settings = await tx.get(organicSettings(db));
    const existingSnapshot = await tx.get(articlesRef(db).select('publishAt'));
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

// Record both sides of a new editorial change. Older unrecorded revisions are
// not invented. A historical revision is immutable after first capture.
export async function readOrganicRevisionHistory(db:Firestore,slug:unknown){
 if(!validSlug(slug))throw Error('Invalid article slug.');
 const rows=await db.collection('organic_article_revisions').where('slug','==',slug).select('slug','revision','status','updatedAt','recordedAt').get();
 return rows.docs.map(d=>d.data()).sort((a,b)=>b.revision-a.revision).slice(0,50);
}
/** Load a prior snapshot into the editor only; saving still requires current
 * revision, explicit review, validation and an immutable new history record. */
export async function loadOrganicRevisionDraft(db:Firestore,slug:unknown,revision:unknown){
 if(!validSlug(slug)||typeof revision!=='string'||!/^\d{1,9}$/.test(revision)||Number(revision)<1)throw Error('Choose a recorded revision.');
 const [current,history]=await Promise.all([articlesRef(db).doc(slug).get(),db.collection('organic_article_revisions').doc(slug+'-'+revision).get()]);
 const latest=current.data() as OrganicArticle|undefined,old=history.data()?.snapshot as OrganicArticle|undefined;
 if(!latest||!old||old.slug!==slug||old.revision!==Number(revision))throw Error('Revision snapshot unavailable.');
 if(old.revision>=latest.revision)throw Error('Choose a revision older than the current version.');
 const article:OrganicArticle={...old,revision:latest.revision,status:latest.status==='published'?'published':'draft',publishAt:latest.publishAt,updatedAt:latest.updatedAt,coverImage:old.coverImage||''};
 if(latest.publishedAt)article.publishedAt=latest.publishedAt;else delete article.publishedAt;
 return {article,restoredFrom:old.revision,note:'Editor preview only. Nothing has been saved or published.'};
}
const revisionRef=(db:Firestore,a:OrganicArticle)=>db.collection('organic_article_revisions').doc(a.slug+'-'+a.revision);
async function readRevisionBeforeWrite(tx:FirebaseFirestore.Transaction,db:Firestore,a:OrganicArticle|undefined){
 if(!a||!Number.isInteger(a.revision)||a.revision<1)return null;
 const ref=revisionRef(db,a),snap=await tx.get(ref);
 return snap.exists?null:{ref,article:a};
}
function writeRevision(tx:FirebaseFirestore.Transaction,db:Firestore,a:OrganicArticle){
 tx.create(revisionRef(db,a),{slug:a.slug,revision:a.revision,status:a.status,updatedAt:a.updatedAt,recordedAt:new Date().toISOString(),snapshot:a});
}
export function prepareOrganicArticleSave(input:any,previous:OrganicArticle|undefined,now=new Date()):OrganicArticle {
  if (!validSlug(input?.slug)) throw new Error('Invalid article slug.');
  if (Number(input.revision || 0) !== (previous?.revision || 0)) throw new Error('This article changed. Reload before saving.');
    // A live page stays live; editing it requires the same explicit editorial review as approval.
    const status = previous?.status === 'published' ? 'published' : input.status;
    if (status === 'published' && !previous?.publishedAt) throw new Error('Publish through the scheduler, not by changing status.');
    if (status !== 'draft' && input.reviewed !== true) throw new Error('Confirm you reviewed accuracy, rights, and usefulness before approving.');
    // A missing cover must not block editorial publication or reach Firestore as undefined.
    // Omission preserves an existing cover; an explicitly blank string removes it.
    if (input.coverImage !== undefined && typeof input.coverImage !== 'string') throw new Error('Cover image must be a string.');
    const coverImage = input.coverImage === undefined ? previous?.coverImage : input.coverImage.trim();
    const article: OrganicArticle = {
      slug: input.slug, title: input.title, description: input.description, keyword: input.keyword,
      ...(coverImage ? {coverImage} : {}),
      ...(previous?.longFormRequired === true ? {longFormRequired:true} : {}),
      body: input.body, program: input.program, sources: Array.isArray(input.sources) ? input.sources.map((s:any)=>s&&typeof s==='object'?{label:s.label,url:s.url}:s) : input.sources, status,
      publishAt: input.publishAt, updatedAt: now.toISOString(), revision: (previous?.revision || 0) + 1,
      ...(previous?.publishedAt ? {publishedAt: previous.publishedAt} : {})
    };
    validateArticle(article);
    return article;
}

export async function saveOrganicArticle(db: Firestore, input: any) {
  if (!validSlug(input?.slug)) throw new Error('Invalid article slug.');
  const ref = articlesRef(db).doc(input.slug);
  return db.runTransaction(async tx => {
    const old = await tx.get(ref);
    const previous = old.data() as OrganicArticle | undefined;
    if (Number(input.revision || 0) !== (previous?.revision || 0)) throw new Error('This article changed. Reload before saving.');
    const article=prepareOrganicArticleSave(input,previous);
    const historic=await readRevisionBeforeWrite(tx,db,previous);
    if(historic)writeRevision(tx,db,historic.article);
    writeRevision(tx,db,article);
    tx.set(ref, article);
    if(article.status==='published')enqueueIndexJob(tx,db,article.slug,article.revision,article.updatedAt);
    return article;
  });
}

/**
 * Manual Publish Now is a distinct, explicit administrator action. It does not
 * bypass editorial review, a revision conflict, or an operator's article data.
 * It does not change the automated scheduler cap or an admin pause state.
 */
export async function publishOrganicArticleNow(db:Firestore,input:any,actor:string) {
  if(!validSlug(input?.slug)||input?.reviewed!==true)
    throw new Error('Choose a valid article and confirm its editorial review.');
  const ref=articlesRef(db).doc(input.slug);
  return db.runTransaction(async tx=>{
    const snap=await tx.get(ref);
    if(!snap.exists)throw new Error('Save the article before publishing.');
    const article=snap.data() as OrganicArticle;
    if(article.status==='published')throw new Error('This article is already published.');
    if(Number(input.revision)!==article.revision)
      throw new Error('Article was edited after you loaded it. Reload before publishing.');
    validateArticle({...article,status:'approved'});
    const at=new Date().toISOString();
    const historic=await readRevisionBeforeWrite(tx,db,article);
    if(historic)writeRevision(tx,db,historic.article);
    const changes={status:'published' as const,publishedAt:at,updatedAt:at,revision:article.revision+1,publishedBy:actor};
    writeRevision(tx,db,{...article,...changes});
    tx.update(ref,changes);
    enqueueIndexJob(tx,db,article.slug,article.revision+1,at);
    return {slug:article.slug,publishedAt:at,revision:article.revision+1,
      url:ORGANIC_ORIGIN+'/learn/'+article.slug};
  });
}

export async function publishDueArticles(db: Firestore, now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  const runRef = db.collection('organic_runs').doc(day);
  // Selection, approval recheck, publishing and daily cap commit atomically.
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
    const histories=await Promise.all(selected.map(a=>readRevisionBeforeWrite(tx,db,a)));
    const published: string[] = [];
    for(const historic of histories)if(historic)writeRevision(tx,db,historic.article);
    for (const a of selected) {
      writeRevision(tx,db,{...a,status:'published',publishedAt:now.toISOString(),updatedAt:now.toISOString(),revision:a.revision+1});
      tx.update(articlesRef(db).doc(a.slug), {status:'published', publishedAt: now.toISOString(), updatedAt: now.toISOString(), revision: a.revision + 1});
      enqueueIndexJob(tx,db,a.slug,a.revision+1,now.toISOString());
      published.push(a.slug);
    }
    const result = {state: published.length ? 'published' : 'nothing_due', published, rejected, at: now.toISOString()};
    tx.set(runRef, result);
    return result;
  });
}

export async function syncOrganicSearch(db: Firestore) {
  const config = (await organicSettings(db).get()).data();
  const control=(await db.collection('affiliate_os').doc('control').get()).data();
  if(control?.killSwitches?.externalRequests||control?.killSwitches?.maintenanceMode)return {isLiveGsc:false,message:'External requests paused'};
  const report = await getLiveSearchConsoleData(config?.siteUrl);
  const checkedAt = new Date().toISOString();
  const batch = db.batch();
  batch.set(db.collection('organic_config').doc('search'), {...report, checkedAt});
  for (const o of report.opportunities.filter(o => o.impressions >= 100 && (o.position >= 4 || o.ctr < 3)).slice(0,20)) {
    const id = crypto.createHash('sha256').update(`${o.query}\n${o.page}`).digest('hex').slice(0,32);
    batch.set(db.collection('organic_opportunities').doc(id), {...o, id, checkedAt, action:'Review the existing landing page before creating another page for this query.'}, {merge:true});
  }
  await batch.commit();
  return report;
}

export async function runOrganicEngine(db: Firestore) {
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
    discovery = await drainIndexJobs(db,submitIndexNow) as any;
  } catch (error: any) {
    discovery = { status: 'error', submitted: 0, urls: [], message: error?.message || 'IndexNow request failed.' };
  }
  return {pack, publishing, search, discovery};
}

// Admin lists need metadata only; editor opens the full document by slug.
export type OrganicQueueItem=Omit<OrganicArticle,'body'|'sources'>;
const queueFields=['slug','title','description','keyword','program','status','publishAt','publishedAt','updatedAt','revision','coverImage','longFormRequired'];
export async function getOrganicEditorArticle(db:Firestore,slug:unknown):Promise<OrganicArticle|undefined>{
 if(!validSlug(slug))return undefined;
 const snap=await articlesRef(db).doc(slug).get();
 const article=snap.data() as OrganicArticle|undefined;
 return article?.slug===slug?article:undefined;
}
export async function organicOverview(db: Firestore,metadataOnly=false) {
  const [config, search, articles, runs, opportunities] = await Promise.all([
    organicSettings(db).get(), db.collection('organic_config').doc('search').get(),
    (metadataOnly?articlesRef(db).orderBy('publishAt','asc').select(...queueFields):articlesRef(db).orderBy('publishAt','asc')).get(), db.collection('organic_runs').orderBy('at','desc').limit(20).get(),
    db.collection('organic_opportunities').orderBy('checkedAt','desc').limit(20).get()
  ]);
  const data = (snapshot: FirebaseFirestore.QuerySnapshot) => snapshot.docs.map(d => d.data());
  return {config:config.data() || {enabled:false}, search:search.data() || null, articles:data(articles), runs:data(runs), opportunities:data(opportunities), distribution:[]};
}

export async function publishedArticles(db: Firestore) {
  const snapshot = await articlesRef(db).where('status','==','published').get();
  return snapshot.docs.map(d => d.data() as OrganicArticle).filter(a => a.publishedAt).sort((a,b) => b.publishedAt!.localeCompare(a.publishedAt!));
}

// The public listing, sitemap and related links only require metadata. Do not
// load the complete article body for every public page request.
export type OrganicArticleSummary=Pick<OrganicArticle,'slug'|'title'|'description'|'keyword'|'program'|'publishedAt'|'updatedAt'>;
export async function publishedArticleIndex(db:Firestore):Promise<OrganicArticleSummary[]>{
 const snapshot=await articlesRef(db).where('status','==','published').select('slug','title','description','keyword','program','publishedAt','updatedAt').get();
 return snapshot.docs.map(d=>d.data() as OrganicArticleSummary).filter(a=>validSlug(a.slug)&&a.publishedAt).sort((a,b)=>b.publishedAt!.localeCompare(a.publishedAt!));
}
export async function relatedArticleCandidates(db:Firestore,article:OrganicArticle):Promise<OrganicArticleSummary[]> {
 const base=articlesRef(db).where('status','==','published');
 const fields=['slug','title','description','keyword','program','publishedAt','updatedAt'];
 // Equality-only indexes avoid requiring a new composite index on production.
 // Candidate pool stays bounded even as the library grows.
 const same=await base.where('program','==',article.program).select(...fields).limit(12).get().catch(()=>null);
 const map=new Map<string,OrganicArticleSummary>();
 for(const doc of same?.docs||[]){const a=doc.data() as OrganicArticleSummary;if(a.slug!==article.slug&&validSlug(a.slug)&&a.publishedAt)map.set(a.slug,a);}
 if(map.size<5){const fallback=await base.select(...fields).limit(12).get();for(const doc of fallback.docs){const a=doc.data() as OrganicArticleSummary;if(a.slug!==article.slug&&validSlug(a.slug)&&a.publishedAt)map.set(a.slug,a);}}
 return [...map.values()];
}
export async function getPublishedArticle(db:Firestore,slug:unknown):Promise<OrganicArticle|undefined>{
 if(!validSlug(slug))return undefined;
 const snap=await articlesRef(db).doc(slug).get();
 const a=snap.data() as OrganicArticle|undefined;
 return a?.status==='published'&&a.publishedAt&&a.slug===slug?a:undefined;
}

// Render reviewed contextual first-party article links; arbitrary Markdown URLs remain escaped.
function renderInline(value:string){
 const pattern=/\[([^\]\r\n]{1,150})\]\((\/learn\/[a-z0-9]+(?:-[a-z0-9]+)*)\)/g;
 let out='',offset=0;for(const m of value.matchAll(pattern)){const start=m.index!;out+=escape(value.slice(offset,start))+'<a href="'+escape(m[2])+'">'+escape(m[1])+'</a>';offset=start+m[0].length;}return out+escape(value.slice(offset));
}
export function renderBody(body: string, anchors=false) {
  const html: string[] = [];
  let paragraph: string[] = [];
  let sectionIndex=0;
  let list: string[] = [];
  const flushParagraph = () => {if (paragraph.length) html.push(`<p>${paragraph.map(renderInline).join('<br>')}</p>`); paragraph = [];};
  const flushList = () => {if (list.length) html.push(`<ul>${list.map(item => `<li>${renderInline(item)}</li>`).join('')}</ul>`); list = [];};
  for (const line of body.replace(/\r\n/g,'\n').split('\n')) {
    if (line.startsWith('## ')) {flushParagraph();flushList();sectionIndex++;html.push(`<h2${anchors?` id="section-${sectionIndex}"`:''}>${escape(line.slice(3))}</h2>`);}
    else if (line.startsWith('### ')) {flushParagraph();flushList();html.push(`<h3>${escape(line.slice(4))}</h3>`);}
    else if (line.startsWith('- ')) {flushParagraph();list.push(line.slice(2));}
    else if (!line.trim()) {flushParagraph();flushList();}
    else {flushList();paragraph.push(line);}
  }
  flushParagraph();flushList();
  return html.join('\n');
}
const articleLink = (a: OrganicArticleSummary) => `<li><a href="/learn/${escape(a.slug)}">${escape(a.title)}</a><p>${escape(a.description)}</p></li>`;
const relatedTokens = (value: string) => new Set(value.toLowerCase().split(/[^a-z0-9]+/).filter(token => token.length >= 4 && !['with','from','that','this','your','best','guide','review'].includes(token)));
const relatedArticles = (article: OrganicArticle, articles: OrganicArticleSummary[]) => {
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
        .filter(row => row.score > 0)
    .sort((a,b) => b.score - a.score || String(b.candidate.publishedAt || '').localeCompare(String(a.candidate.publishedAt || '')))
    .slice(0,4)
    .map(row => row.candidate);
};
const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g,'\\u003c');
export function renderOrganicPage(articles: OrganicArticleSummary[], article?: OrganicArticle) {
  const title = article?.title || 'Online Business Playbooks';
  const description = article?.description || 'Practical worksheets for demand research, Etsy SEO, fulfilment, storefronts, lead capture, and website infrastructure.';
  const url = `${ORGANIC_ORIGIN}/learn${article ? `/${article.slug}` : ''}`;
  const usesPODMarginCalculator = article && /^(printify|printful)$/.test(article.program);
  const isShopifyArticle = article?.program === 'shopify';
  const ownedKdp=article?.program==='owned-kdp',ownedDigital=article?.program==='owned-digital';
  const toolHref = ownedKdp?'/kdp-royalty-calculator':ownedDigital?'/digital-product-pricing-calculator':usesPODMarginCalculator ? '/pod-profit-calculator' : '/stack-calculator';
  const toolLabel = ownedKdp?'Calculate print royalties':ownedDigital?'Calculate your selling price':usesPODMarginCalculator
    ? 'Calculate your actual product margin'
    : isShopifyArticle ? 'Compare store subscription costs' : 'Compare your software stack costs';
  const calculatorTitle = ownedKdp||ownedDigital?'Check your economics':isShopifyArticle ? 'Compare recurring store costs' : 'Calculate before you subscribe';
  const calculatorDescription = isShopifyArticle
    ? 'Estimate recurring platform, domain, and app subscriptions. Add Shopify transaction fees, gateway processing, fulfilment, and shipping separately using current provider rates.'
    : 'Use a free decision tool first. Compare the actual cost for your situation, then evaluate the provider.';
  const primaryDecision=article?.program==='highlevel'?'/decisions/highlevel-pricing-total-cost':article?.program==='systeme-io'?'/decisions/systeme-io-free-vs-paid':null;
  const partnerHref = primaryDecision?primaryDecision+'?utm_source=playbook&amp;utm_medium=internal&amp;utm_campaign='+escape(article?.slug):ownedKdp?'/products/kdp-publishing-planner?utm_source=playbook&amp;utm_campaign='+escape(article?.slug)+'':ownedDigital?'/products/digital-product-launch-planner?utm_source=playbook&amp;utm_campaign='+escape(article?.slug)+'':article?.program === 'hostinger'
    ? '/hostinger'
    : article ? `/go/${escape(article.program)}?pos=organic_playbook&amp;utm_medium=internal&amp;utm_content=${escape(article.slug)}` : '';
  const partnerLabel = primaryDecision?(article?.program==='highlevel'?'Compare HighLevel costs and workflow requirements':'Compare Systeme.io free and paid plans'):ownedKdp?'Explore the KDP publishing planner':ownedDigital?'Explore the digital product launch planner':article?.program === 'hostinger' ? 'Compare Hostinger hosting plans' : `Explore ${escape(article?.program || '')}`;
  const ownedPod=article&&usesPODMarginCalculator?{path:'/products/etsy-pod-pricing',label:'Explore the $29 Etsy & POD Pricing Decision Pack'}:null;
  const extraOffers:Record<string,{path:string;label:string}[]> = {
    'mailerlite-vs-emailoctopus-newsletter-migration':[{path:'/go/emailoctopus',label:'Check EmailOctopus for your newsletter migration'}],
    'thinkific-vs-teachable-course-presell':[{path:'/go/teachable',label:'Compare Teachable for your course pre-sale'}],
    'printify-order-routing-cost-quality':[{path:'/products/pod-launch-qa',label:'Explore the First Product POD Launch & QA System'}],
    'printful-embroidery-digitization-file-checklist':[{path:'/products/pod-launch-qa',label:'Explore the First Product POD Launch & QA System'}],
    'leadpages-ab-test-low-traffic':[{path:'/products/pod-pinterest-system',label:'Compare the optional POD Content & Conversion System for campaign measurement'}]
  };
  const toc=article?article.body.replace(/\r\n/g,'\n').split('\n').filter(line=>line.startsWith('## ')).map((line,i)=>'<li><a href="#section-'+(i+1)+'">'+escape(line.slice(3))+'</a></li>'):[];
  const additionalOffers=article?(extraOffers[article.slug]||[]).map(o=>'<p><a '+(o.path.startsWith('/go/')?'rel="sponsored" ':'')+'href="'+escape(o.path)+'?utm_source=playbook&amp;utm_medium=internal&amp;utm_campaign='+escape(article.slug)+'">'+escape(o.label)+' →</a></p>').join(''):'';
  const body = article ? `<p class="eyebrow">LAUNCH PLAYBOOK · BENNIE TAY RESOURCES</p><h1>${escape(title)}</h1><p class="intro">${escape(description)}</p><p class="meta">By Bennie Tay Resources editorial · Published ${escape(article.publishedAt?.slice(0,10))} · Updated ${escape(article.updatedAt.slice(0,10))}</p>
    <aside>Some linked resources contain affiliate links. We may earn a commission if you buy through them, at no extra cost to you. These worksheets are educational; they do not imply firsthand product testing. <a href="/affiliate-disclosure">Full disclosure</a>.</aside>
    ${toc.length>=6?`<nav class="article-toc" aria-label="Article contents"><h2>In this guide</h2><ol>${toc.join('')}</ol></nav>`:''}<article>${renderBody(article.body,toc.length>=6)}</article><h2>Sources and further reading</h2><ul>${article.sources.map(s => `<li><a href="${escape(s.url)}" rel="noopener noreferrer">${escape(s.label)}</a></li>`).join('')}</ul>
    <section class="cta"><h2>${escape(calculatorTitle)}</h2><p>${escape(calculatorDescription)}</p><a href="${toolHref}?utm_source=playbook&amp;utm_medium=internal&amp;utm_content=${escape(article.slug)}">${escape(toolLabel)} →</a></section>
    <section class="cta"><h2>Turn the worksheet into a next step</h2><p>Compare the resource, review current terms, and check whether it fits your needs before signing up.</p><a ${partnerHref.startsWith('/go/')?'rel="sponsored"':''} href="${partnerHref}">${partnerLabel} →</a></section>
    ${additionalOffers?`<section class="cta"><h2>Other relevant resources</h2>${additionalOffers}</section>`:'' }
    ${ownedPod?`<section class="cta"><h2>Put the numbers into an editable workbook</h2><p>Use the free calculator first. If you need a repeatable planning workbook with editable scenarios and source evidence, see what the paid pack includes.</p><a href="${ownedPod.path}?utm_source=playbook&amp;utm_medium=internal&amp;utm_campaign=${escape(article.slug)}">${ownedPod.label} →</a></section>`:'' }
    <section class="cta"><h2>Prefer done-for-you execution?</h2><p>Get a fixed-scope website, landing-page, ecommerce, or SEO implementation sprint from Bennie Tay.</p><a href="/services?utm_source=organic_playbook&amp;utm_medium=internal&amp;utm_content=${escape(article.slug)}">Work with Bennie →</a></section>
    <h2>Continue your launch plan</h2><ul class="cards">${relatedArticles(article, articles).map(articleLink).join('')}</ul>`
    : `<p class="eyebrow">THE PRACTICAL LAUNCH LIBRARY</p><h1>${escape(title)}</h1><p class="intro">Research demand. Make the numbers work. Choose the right tool for the job. Launch with fewer surprises.</p><p>Original decision worksheets for creators and small businesses building an online business. Use the library to choose a focused next action, then measure what happens.</p><ul class="cards">${articles.map(articleLink).join('')}</ul>${!articles.length ? '<p>The first playbooks are being prepared. Visit our <a href="/tools">recommended tools</a> in the meantime.</p>' : ''}`;
  const schema = article ? {'@context':'https://schema.org','@type':'Article',headline:title,description,datePublished:article.publishedAt,dateModified:article.updatedAt,mainEntityOfPage:url,author:{'@type':'Organization',name:'Bennie Tay Resources',url:ORGANIC_ORIGIN}} : {'@context':'https://schema.org','@type':'CollectionPage',name:title,url,description};
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)} | Bennie Tay</title><meta name="description" content="${escape(description)}"><link rel="canonical" href="${escape(url)}"><link rel="alternate" type="application/rss+xml" title="Bennie Tay Playbooks" href="/feed.xml"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${escape(url)}"><meta property="og:type" content="${article ? 'article' : 'website'}"><script type="application/ld+json">${jsonLd(schema)}</script><script type="application/ld+json">${jsonLd({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:ORGANIC_ORIGIN},{'@type':'ListItem',position:2,name:'Playbooks',item:ORGANIC_ORIGIN+'/learn'},...(article ? [{'@type':'ListItem',position:3,name:title,item:url}] : [])]})}</script><link rel="stylesheet" href="/organic.css"></head><body><header><a class="brand" href="/">Bennie Tay<span>RESOURCES</span></a><nav aria-label="Main navigation"><a href="/learn">Playbooks</a><a href="/tools">Launch tools</a><a href="/guides">Guides</a><a href="/about">About</a></nav></header><main>${body}</main><footer><a href="/learn">All playbooks</a> · <a href="/feed.xml">RSS feed</a> · <a href="/privacy">Privacy</a> · <a href="/contact">Contact</a><p>Useful decisions before subscriptions. No guaranteed earnings or results.</p></footer><script defer src="/organic-tracking.js"></script></body></html>`;
}
export function renderOrganicFeed(articles: OrganicArticleSummary[]) {
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Bennie Tay Online Business Playbooks</title><link>${ORGANIC_ORIGIN}/learn</link><description>Practical launch worksheets for creators and small businesses</description>${articles.slice(0,50).map(a => `<item><title>${escape(a.title)}</title><link>${ORGANIC_ORIGIN}/learn/${escape(a.slug)}</link><guid>${ORGANIC_ORIGIN}/learn/${escape(a.slug)}</guid><description>${escape(a.description)}</description><pubDate>${new Date(a.publishedAt!).toUTCString()}</pubDate></item>`).join('')}</channel></rss>`;
}
