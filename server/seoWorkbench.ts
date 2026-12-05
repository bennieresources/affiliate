import type {OrganicArticle} from '../src/types/organic.ts';
import {renderOrganicPage,validSlug,ORGANIC_ORIGIN} from './organicEngine.ts';

const normalized=(v:unknown)=>String(v??'').toLowerCase().trim().replace(/\s+/g,' ');
const validDate=(v:unknown)=>typeof v==='string'&&Number.isFinite(Date.parse(v));
const fresh=(v:unknown,now:Date,days:number)=>validDate(v)&&Date.parse(v as string)<=now.getTime()&&now.getTime()-Date.parse(v as string)<=days*86400000;
const amount=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
type Issue={priority:'P0'|'P1'|'P2'|'P3'|'P4'|'P5'|'P7'|'P9';path:string;code:string;detail:string};
export function buildSeoWorkbench(input:{articles:OrganicArticle[];search:any;performance:any;actions?:any[];heartbeat?:any;now?:Date}){
 const now=input.now||new Date();
 const live=input.articles.filter(a=>a.status==='published');
 const valid=live.filter(a=>validSlug(a.slug)&&validDate(a.publishedAt)&&validDate(a.updatedAt));
 const issues:Issue[]=[];
 const add=(priority:Issue['priority'],path:string,code:string,detail:string)=>issues.push({priority,path,code,detail});
 const titles=new Map<string,string>(),keywords=new Map<string,string>(),descriptions=new Map<string,string>();
 for(const a of live){
  const path='/learn/'+a.slug;
  if(!valid.includes(a)){add('P0',path,'publication_metadata','Published article lacks a valid slug or date. Review before indexing.');continue;}
  for(const [key,value,map] of [['title',a.title,titles],['keyword',a.keyword,keywords],['description',a.description,descriptions]] as const){
   const norm=normalized(value);if(!norm){add('P1',path,'missing_'+key,'Add a unique '+key+'.');continue;}
   const other=map.get(norm);
   if(other)add(key==='keyword'?'P3':'P1',path,'duplicate_'+key,'Review overlap with '+other+'; do not automatically consolidate or delete.');
   else map.set(norm,path);
  }
  if(a.title.length>65)add('P1',path,'title_length','Review title length and search-result clarity; this is not a Google limit.');
  if(a.description.length<60||a.description.length>160)add('P1',path,'description_length','Review snippet length and intent alignment.');
  if(!fresh(a.updatedAt,now,180))add('P4',path,'review_age','Last edit is over 180 days old or dated in the future. Review facts and source links.');
  if(!Array.isArray(a.sources)||a.sources.length===0)add('P4',path,'missing_sources','Check source evidence before promoting the page.');
  const words=typeof a.body==='string'?a.body.trim().split(/\s+/).filter(Boolean).length:0;
  if(words<300)add('P3',path,'thin_article','Review whether the article fully answers its search intent.');
 }
 // Limit HTML rendering work; this is generated-template validation, not a crawl.
 const sample=valid.slice().sort((a,b)=>a.slug.localeCompare(b.slug)).slice(0,30);
 const incoming=new Map<string,number>();
 const pages=sample.map(a=>{
  const path='/learn/'+a.slug;
  let html='';
  try{html=renderOrganicPage(valid,a);}catch{add('P0',path,'render_failure','Article template could not render.');}
  if(!html)return {path,bytes:null,related:[],canonical:false,structuredData:false};
  const canonical=html.includes('rel="canonical" href="'+ORGANIC_ORIGIN+path+'"');
  const structuredData=html.includes('application/ld+json')&&html.includes('"@type":"Article"');
  if(!canonical||!structuredData||(html.match(/<h1(?:\s|>)/gi)||[]).length!==1)add('P1',path,'template_metadata','Verify canonical, single H1 and Article structured data.');
  const related=[...new Set([...html.matchAll(/href="\/learn\/([a-z0-9-]+)"/g)].map(m=>m[1]))].filter(s=>s!==a.slug);
  for(const slug of related)incoming.set(slug,(incoming.get(slug)||0)+1);
  if(!related.length&&valid.length>1)add('P5',path,'no_related_links','Review relevant internal linking; avoid unrelated links.');
  const bytes=Buffer.byteLength(html);
  if(bytes>150000)add('P9',path,'html_budget','Generated HTML exceeds 150 KB before compression. Review markup.');
  return {path,bytes,related,canonical,structuredData};
 });
 const search=input.search;
 const searchFresh=search?.isLiveGsc===true&&search?.source==='google_search_console_api'&&fresh(search.checkedAt,now,7);
 const opportunities=searchFresh&&Array.isArray(search.opportunities)?search.opportunities.filter((o:any)=>typeof o.query==='string'&&amount(o.impressions)!==null&&o.impressions>=100&&amount(o.position)!==null&&o.position>0&&o.position<=30&&(o.position>=4||(amount(o.ctr)!==null&&o.ctr<3))).sort((a:any,b:any)=>b.impressions-a.impressions).slice(0,20).map((o:any)=>({query:o.query,page:o.page,impressions:o.impressions,clicks:amount(o.clicks),position:o.position,ctr:amount(o.ctr),action:o.position<=10&&o.ctr<3?'Review title and snippet':'Improve existing intent coverage'})):[];
 const perf=input.performance;
 const performanceFresh=fresh(perf?.generatedAt,now,7);
 const measuredPages=performanceFresh&&Array.isArray(perf.pages)?perf.pages.slice(0,50).map((p:any)=>({page:String(p.page||''),pageviews:amount(p.pageviews),affiliateClicks:amount(p.affiliateClicks),verifiedCommissionUsd:amount(p.revenue),conversions:amount(p.conversions),action:p.action||'observe'})):[];
 const actions=(input.actions||[]).filter(a=>['queued','materialized'].includes(a.status)).slice(0,30);
 return {generatedAt:now.toISOString(),inventory:{published:live.length,valid:valid.length,drafts:input.articles.filter(a=>a.status==='draft').length,approved:input.articles.filter(a=>a.status==='approved').length},issues:issues.sort((a,b)=>a.priority.localeCompare(b.priority)||a.path.localeCompare(b.path)).slice(0,200),issueCount:issues.length,templateSample:{checked:pages.length,total:valid.length,pages},search:{fresh:searchFresh,checkedAt:search?.checkedAt||null,period:searchFresh?search.period||null:null,totals:searchFresh?search.totals||null:null,opportunities},performance:{fresh:performanceFresh,generatedAt:perf?.generatedAt||null,capped:perf?.capped===true,pages:measuredPages},actions,heartbeat:input.heartbeat||null,note:'Template checks are not a production crawl. Search Console data is not sitewide pageviews. Affiliate commission attribution is sampled and not net profit. No missing metrics are replaced with estimates.'};
}

// A bounded first-party probe. Never accept a user-provided URL, follow redirects,
// or interpret unverified lab latency as field Core Web Vitals.
export async function probePublicSeo(slugs:string[],fetcher:typeof fetch=fetch){
 const paths=['/robots.txt','/sitemap.xml','/learn',...slugs.filter(validSlug).slice(0,5).map(s=>'/learn/'+s)];
 const results=await Promise.all(paths.map(async path=>{
  const started=Date.now();
  try{
   const response=await fetcher(ORGANIC_ORIGIN+path,{redirect:'manual',signal:AbortSignal.timeout(6000),headers:{'user-agent':'BennieResourcesSEOAudit/1.0'}});
   const headersMs=Date.now()-started;
   const reader=response.body?.getReader();
   const chunks:Uint8Array[]=[];let bytes=0,truncated=false;
   if(reader){try{while(true){const {done,value}=await reader.read();if(done)break;if(bytes+value.byteLength>512000){truncated=true;await reader.cancel();break;}chunks.push(value);bytes+=value.byteLength;}}finally{reader.releaseLock();}}
   const body=Buffer.concat(chunks).toString('utf8');
   const isHtml=path==='/learn'||path.startsWith('/learn/');
   const canonical=isHtml?body.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)/i)?.[1]||null:null;
   const noindex=isHtml?/\bnoindex\b/i.test(response.headers.get('x-robots-tag')||'')||/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*\bnoindex\b/i.test(body):false;
   const expected=isHtml?ORGANIC_ORIGIN+path:null;
   const checks=path==='/robots.txt'?{sitemapReference:body.includes(ORGANIC_ORIGIN+'/sitemap.xml')}:path==='/sitemap.xml'?{xml:/<urlset\b/i.test(body),sampleMissing:truncated?null:slugs.filter(validSlug).slice(0,5).filter(s=>!body.includes(ORGANIC_ORIGIN+'/learn/'+s+'</loc>'))}:{canonical,canonicalMatches:truncated?null:canonical===expected,noindex,headingCount:truncated?null:(body.match(/<h1(?:\s|>)/gi)||[]).length};
   return {path,status:response.status,headersMs,bytesRead:bytes,truncated,checks,error:null};
  }catch{return {path,status:null,headersMs:null,bytesRead:null,truncated:false,checks:null,error:'Request unavailable or timed out.'};}
 }));
 return {checkedAt:new Date().toISOString(),results,note:'Single server-side request per URL; headers latency is not browser load speed or Core Web Vitals. Sampled live checks only.'};
}
