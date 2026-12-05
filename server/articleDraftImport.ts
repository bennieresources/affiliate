import type {Firestore} from 'firebase-admin/firestore';
import type {OrganicArticle} from '../src/types/organic.ts';
import {articlesRef,validateArticle} from './organicEngine.ts';
import {countArticleWords,MIN_SEARCH_ARTICLE_WORDS} from '../src/config/longFormArticlePolicy.ts';

export const DRAFT_IMPORT_LIMIT=20;
export function parseDraftBatch(input:unknown,now=new Date()):OrganicArticle[]{
 if(!Array.isArray(input)||input.length<1||input.length>DRAFT_IMPORT_LIMIT)throw Error('Provide 1–20 complete article objects.');
 const slugs=new Set<string>(),keywords=new Set<string>();
 return input.map((raw:any,i)=>{
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid draft object.');
  if(raw.status!==undefined&&raw.status!=='draft')throw Error('Bulk import only accepts drafts.');
  const a:OrganicArticle={slug:raw.slug,title:raw.title,description:raw.description,keyword:raw.keyword,program:raw.program,body:raw.body,sources:Array.isArray(raw.sources)?raw.sources.map((s:any)=>({label:s?.label,url:s?.url})):raw.sources,status:'draft',revision:1,updatedAt:now.toISOString(),publishAt:new Date(now.getTime()+(1+Math.floor(i/5))*86400000).toISOString(),...(typeof raw.coverImage==='string'&&raw.coverImage?{coverImage:raw.coverImage}:{})};
  validateArticle({...a,status:'approved'});
  if(countArticleWords(a.body)<MIN_SEARCH_ARTICLE_WORDS||a.title.length>65||a.description.length>160||a.sources.length<2||(a.body.match(/^## /gm)||[]).length<8||(a.body.match(/^### /gm)||[]).length<3)throw Error('Draft '+a.slug+' does not satisfy the long-form SEO standard.');
  const key=a.keyword.trim().toLowerCase().replace(/\s+/g,' ');
  if(slugs.has(a.slug)||keywords.has(key))throw Error('Duplicate slug or keyword in batch.');
  slugs.add(a.slug);keywords.add(key);return a;
 });
}
export async function importArticleDraftBatch(db:Firestore,input:unknown,actor:string,now=new Date()){
 const articles=parseDraftBatch(input,now);
 return db.runTransaction(async tx=>{
  const control=(await tx.get(db.collection('affiliate_os').doc('control'))).data();
  if(control?.killSwitches?.maintenanceMode===true||control?.killSwitches?.contentGeneration===true)return {state:'paused',added:[],existing:[],conflicts:[]};
  const refs=articles.map(a=>articlesRef(db).doc(a.slug));
  const current=await Promise.all(refs.map(ref=>tx.get(ref)));
  const matches=await Promise.all(articles.map(a=>tx.get(articlesRef(db).where('keyword','==',a.keyword).limit(2))));
  const added:string[]=[],existing:string[]=[],conflicts:string[]=[];
  for(let i=0;i<articles.length;i++){
   const a=articles[i],prior=current[i].data();
   if(current[i].exists){existing.push(a.slug);continue;}
   if(matches[i].docs.some(d=>d.id!==a.slug)){conflicts.push(a.slug);continue;}
   tx.create(refs[i],{...a,longFormRequired:true,importedBy:actor});
   added.push(a.slug);
  }
  return {state:'complete',added,existing,conflicts};
 });
}
