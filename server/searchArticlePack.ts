import type {Firestore} from 'firebase-admin/firestore';
import type {OrganicArticle} from '../src/types/organic.ts';
import {validateArticle,articlesRef,organicSettings} from './organicEngine.ts';
import {commerceSeeds} from './searchContent/commerce.ts';
import {operationsSeeds} from './searchContent/operations.ts';
import {audienceSeeds} from './searchContent/audience.ts';
import {publishingSeeds} from './searchContent/publishing.ts';

export const searchArticleSeeds=[...commerceSeeds,...operationsSeeds,...audienceSeeds,...publishingSeeds];

// New material always enters the editorial queue as drafts. Do not overwrite
// existing copy, reset a reviewed revision, or publish without owner review.
export async function installSearchArticleDrafts(db:Firestore,now=new Date()){
 return db.runTransaction(async tx=>{
  const control=(await tx.get(db.collection('affiliate_os').doc('control'))).data();
  if(control?.killSwitches?.maintenanceMode===true||control?.killSwitches?.contentGeneration===true)return {added:0,existing:0,paused:true};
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
