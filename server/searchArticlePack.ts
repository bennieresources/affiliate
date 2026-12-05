import type {Firestore} from 'firebase-admin/firestore';
import type {OrganicArticle} from '../src/types/organic.ts';
import {validateArticle,articlesRef,organicSettings} from './organicEngine.ts';
import {commerceSeeds} from './searchContent/commerce.ts';
import {operationsSeeds} from './searchContent/operations.ts';
import {audienceSeeds} from './searchContent/audience.ts';
import {publishingSeeds} from './searchContent/publishing.ts';
import {commerceDepth} from './searchContent/commerceDepth.ts';
import {operationsDepth} from './searchContent/operationsDepth.ts';
import {audienceDepth} from './searchContent/audienceDepth.ts';
import {publishingDepth} from './searchContent/publishingDepth.ts';
const articleDepth={...commerceDepth,...operationsDepth,...audienceDepth,...publishingDepth};
export const MIN_SEARCH_ARTICLE_WORDS=2000;
export const countArticleWords=(body:string)=>((body.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/^#{1,6}\s+/gm,'').replace(/^-\s+/gm,'').trim()).match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)||[]).length;
export function validateLongFormPack(seeds:typeof searchArticleSeeds){const incomplete=seeds.filter(s=>countArticleWords(s.body)<MIN_SEARCH_ARTICLE_WORDS);if(incomplete.length)throw Error('Long-form pack incomplete: '+incomplete.map(s=>s.slug+' ('+countArticleWords(s.body)+' words)').join(', '));}


export const searchArticleSeeds=[...commerceSeeds,...operationsSeeds,...audienceSeeds,...publishingSeeds].map(seed=>({...seed,body:[seed.body,articleDepth[seed.slug]].filter(Boolean).join('\n\n')}));

// New material always enters the editorial queue as drafts. Do not overwrite
// existing copy, reset a reviewed revision, or publish without owner review.
export async function installSearchArticleDrafts(db:Firestore,now=new Date()){
 return db.runTransaction(async tx=>{
  const control=(await tx.get(db.collection('affiliate_os').doc('control'))).data();
  if(control?.killSwitches?.maintenanceMode===true||control?.killSwitches?.contentGeneration===true)return {added:0,existing:0,paused:true};
  validateLongFormPack(searchArticleSeeds);
  const refs=searchArticleSeeds.map(seed=>articlesRef(db).doc(seed.slug));
  const current=await Promise.all(refs.map(ref=>tx.get(ref)));
  const settings=(await tx.get(organicSettings(db))).data();
  const maxPerDay=Math.max(1,Math.min(5,Number(settings?.maxPerDay)||2));
  let added=0,existing=0;
  for(let i=0;i<searchArticleSeeds.length;i++){
   if(current[i].exists){existing++;continue;}
   const seed=searchArticleSeeds[i];
   const article:OrganicArticle={...seed,status:'draft',publishAt:new Date(now.getTime()+(1+Math.floor(i/maxPerDay))*86400000).toISOString(),updatedAt:now.toISOString(),revision:1};
   // Check content against the approval requirements, without approving it.
   validateArticle({...article,status:'approved'});
   tx.create(refs[i],article);added++;
  }
  return {added,existing,paused:false,total:searchArticleSeeds.length};
 });
}
