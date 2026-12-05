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
import {MIN_SEARCH_ARTICLE_WORDS,countArticleWords,validateLongFormArticle} from '../src/config/longFormArticlePolicy.ts';
export {MIN_SEARCH_ARTICLE_WORDS,countArticleWords};
export function validateLongFormPack(seeds:typeof searchArticleSeeds){const incomplete=seeds.filter(s=>countArticleWords(s.body)<MIN_SEARCH_ARTICLE_WORDS);if(incomplete.length)throw Error('Long-form pack incomplete: '+incomplete.map(s=>s.slug+' ('+countArticleWords(s.body)+' words)').join(', '));for(const seed of seeds)validateLongFormArticle(seed);}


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

// Fixed, owner-authorized release of the already-reviewed pack in PR #74.
// This is a data migration, not a general-purpose automatic approval feature.
// Run only from the existing authenticated admin/cron execution path.
export const SEARCH_RELEASE_ID='search-articles-20261205-pr74';
export async function approveSearchArticleRelease(db:Firestore,now=new Date()){
 validateLongFormPack(searchArticleSeeds);
 return db.runTransaction(async tx=>{
  const releaseRef=db.collection('organic_content_releases').doc(SEARCH_RELEASE_ID);
  const release=await tx.get(releaseRef);
  if(release.exists)return {state:'already_applied',...release.data()};
  const control=(await tx.get(db.collection('affiliate_os').doc('control'))).data();
  const settings=(await tx.get(organicSettings(db))).data();
  if(settings?.enabled!==true||control?.killSwitches?.maintenanceMode===true||control?.killSwitches?.contentGeneration===true||control?.killSwitches?.autoPublishing===true)return {state:'paused'};
  const refs=searchArticleSeeds.map(seed=>articlesRef(db).doc(seed.slug));
  const current=await Promise.all(refs.map(ref=>tx.get(ref)));
  const maxPerDay=Math.max(1,Math.min(5,Math.floor(Number(settings?.maxPerDay)||2)));
  const at=now.toISOString(),approved:string[]=[],preserved:string[]=[],conflicts:string[]=[];
  for(let i=0;i<searchArticleSeeds.length;i++){
   const seed=searchArticleSeeds[i],previous=current[i].data() as OrganicArticle|undefined;
   const publishAt=new Date(now.getTime()+Math.floor(i/maxPerDay)*86400000).toISOString();
   if(previous){
    if(previous.status==='approved'||previous.status==='published'){preserved.push(seed.slug);continue;}
    // Never overwrite or approve a manually revised/imported-but-modified draft.
    const identical=previous.status==='draft'&&previous.revision===1&&!previous.coverImage&&
     previous.slug===seed.slug&&previous.title===seed.title&&previous.description===seed.description&&
     previous.keyword===seed.keyword&&previous.program===seed.program&&previous.body===seed.body&&
     Array.isArray(previous.sources)&&previous.sources.length===seed.sources.length&&previous.sources.every((source,j)=>source.label===seed.sources[j].label&&source.url===seed.sources[j].url);
    if(!identical){conflicts.push(seed.slug);continue;}
    const next:OrganicArticle={...previous,status:'approved',updatedAt:at,revision:previous.revision+1};
    validateArticle(next);
    tx.update(refs[i],{status:next.status,updatedAt:at,revision:next.revision});
   }else{
    const article:OrganicArticle={...seed,status:'approved',publishAt,updatedAt:at,revision:1};
    validateArticle(article);
    tx.create(refs[i],article);
   }
   approved.push(seed.slug);
  }
  const result={releaseId:SEARCH_RELEASE_ID,approvedAt:at,authorization:'owner-requested release of PR #74',sourceCommit:'5bcd36734349543bf93373db8f62756a70a10719',approved,preserved,conflicts,total:searchArticleSeeds.length};
  tx.create(releaseRef,result);
  return {state:'applied',...result};
 });
}
