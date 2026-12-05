import type {Firestore} from 'firebase-admin/firestore';
import type {OrganicArticle} from '../src/types/organic.ts';
import {getPublishedArticle,publishedArticleIndex,relatedArticleCandidates,validSlug,validateArticle,type OrganicArticleSummary} from './organicEngine.ts';
import {supabaseClient,sourceDigest} from './supabaseEditorialBridge.ts';

export interface EditorialReader {
 readonly provider:'firestore'|'supabase';
 getPublished(slug:unknown):Promise<OrganicArticle|undefined>;
 listPublished():Promise<OrganicArticleSummary[]>;
 related(article:OrganicArticle):Promise<OrganicArticleSummary[]>;
}
export function firestoreEditorialReader(db:Firestore):EditorialReader{
 return {provider:'firestore',getPublished:slug=>getPublishedArticle(db,slug),listPublished:()=>publishedArticleIndex(db),related:article=>relatedArticleCandidates(db,article)};
}
const summaryFields='slug,title,description,keyword,program,published_at,updated_at';
function summary(row:any):OrganicArticleSummary{
 if(!validSlug(row.slug)||!row.published_at||!Number.isFinite(Date.parse(row.published_at))||!Number.isFinite(Date.parse(row.updated_at)))throw Error('Invalid published metadata.');
 return {slug:row.slug,title:row.title,description:row.description,keyword:row.keyword,program:row.program,publishedAt:new Date(row.published_at).toISOString(),updatedAt:new Date(row.updated_at).toISOString()};
}
export function supabaseEditorialReader(remote=supabaseClient()):EditorialReader{
 const base='/organic_articles?status=eq.published&select='+summaryFields;
 return {provider:'supabase',async getPublished(slug){
  if(!validSlug(slug))return undefined;
  // Snapshot supplies the original content and all legacy metadata. A
  // consistent manifest must agree with the current normalized rows.
  const rows=await remote('/organic_articles?select=slug,revision&status=eq.published&slug=eq.'+encodeURIComponent(slug)+'&limit=1');
  if(!rows.length)return undefined;
  const revisions=await remote('/organic_article_revisions?select=snapshot&slug=eq.'+encodeURIComponent(slug)+'&revision=eq.'+Number(rows[0].revision)+'&limit=1');
  const article=revisions[0]?.snapshot as OrganicArticle|undefined;
  if(!article||article.slug!==slug||article.status!=='published'||!article.publishedAt||article.revision!==rows[0].revision)throw Error('Inconsistent published article.');
  validateArticle(article);return article;
 },async listPublished(){
  const all:OrganicArticleSummary[]=[];let after='';
  for(let page=0;page<100;page++){
   const rows=await remote(base+'&order=slug.asc&limit=100'+(after?'&slug=gt.'+encodeURIComponent(after):''));
   all.push(...rows.map(summary));
   if(rows.length<100)return all.sort((a,b)=>b.publishedAt!.localeCompare(a.publishedAt!)||a.slug.localeCompare(b.slug));
   const next=rows[rows.length-1].slug;if(!validSlug(next)||next<=after)throw Error('Invalid pagination cursor.');after=next;
  }
  throw Error('Inventory exceeds bounded reconciliation limit; no partial list returned.');
 },async related(article){
  const same=await remote(base+'&program=eq.'+encodeURIComponent(article.program)+'&slug=neq.'+encodeURIComponent(article.slug)+'&order=published_at.desc,slug.asc&limit=12');
  const bySlug=new Map<string,OrganicArticleSummary>(same.map((r:any)=>[r.slug,summary(r)]));
  if(bySlug.size<5){const more=await remote(base+'&slug=neq.'+encodeURIComponent(article.slug)+'&order=published_at.desc,slug.asc&limit=12');for(const r of more)bySlug.set(r.slug,summary(r));}
  return [...bySlug.values()];
 }};
}
// Production deliberately stays on the original provider until every legacy
// writer, scheduler, index queue, and rollback path is migrated and reconciled.
export const activeEditorialReader=firestoreEditorialReader;
export async function comparePublishedArticle(db:Firestore,slug:unknown){
 if(!validSlug(slug))throw Error('Invalid article slug.');
 const [source,target]=await Promise.all([firestoreEditorialReader(db).getPublished(slug),supabaseEditorialReader().getPublished(slug)]);
 return {slug,sourceExists:!!source,targetExists:!!target,sourceRevision:source?.revision??null,targetRevision:target?.revision??null,matched:!!source&&!!target&&sourceDigest(source)===sourceDigest(target),note:'Published article snapshot comparison only; not a global cutover authorization.'};
}
