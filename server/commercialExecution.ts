import {affiliatePromotionReady} from './affiliateReadiness.ts';
import {revenueLaunchContent,affiliateLaunchContent} from './revenueLaunchContent.ts';
import {organicSettings,articlesRef,validateArticle} from './organicEngine.ts';
import {getCommercialOpportunityOverview,queueCommercialOpportunity} from './commercialOpportunityEngine.ts';
import {getGrowthDiagnostics} from './growthIntelligence.ts';
import {claimRun,releaseRun} from './operationalGuards.ts';
import {checkoutReady} from './revenueAutopilot.ts';
import {getPrimaryCommercialPrograms} from './affiliatePortfolio.ts';
export function selectRevenueWork(rows:any[],coverageCapped:boolean,checkout:boolean,recurringPrograms:ReadonlySet<string>=new Set()){
 if(coverageCapped)return [];
 const ready=rows.filter(r=>r.status==='ready_for_brief');
 const owned=ready.filter(r=>String(r.program).startsWith('owned-')&&checkout).sort((a,b)=>b.score-a.score||String(a.id).localeCompare(String(b.id)));
 const affiliate=ready.filter(r=>!String(r.program).startsWith('owned-')).sort((a,b)=>Number(recurringPrograms.has(b.program))-Number(recurringPrograms.has(a.program))||b.score-a.score||String(a.id).localeCompare(String(b.id)));
 // Reserve one slot for each revenue stream when both are eligible. Never promote an unverified offer.
 return [affiliate[0],owned[0],...affiliate.slice(1),...owned.slice(1)].filter(Boolean).slice(0,2);
}
export async function installRevenueLaunchContent(db:any,now=new Date()){
 const primary=await getPrimaryCommercialPrograms(db);
 const eligible=[...(checkoutReady(db)?revenueLaunchContent:[]),...affiliateLaunchContent.filter(s=>primary.some(p=>p.slug===s.program&&affiliatePromotionReady(p)))];
 return db.runTransaction(async(tx:any)=>{
  const settings=(await tx.get(organicSettings(db))).data();
  const control=(await tx.get(db.collection('affiliate_os').doc('control'))).data();
  if(settings?.enabled!==true||control?.killSwitches?.maintenanceMode===true||control?.killSwitches?.autoPublishing===true||control?.killSwitches?.contentGeneration===true)return {added:0,reason:'Publishing paused or not enabled.'};
  if(!eligible.length)return {added:0,reason:'No launch articles eligible: configure payment or a valid affiliate referral.'};
  const existing=await Promise.all(eligible.map(s=>tx.get(articlesRef(db).doc(s.slug))));
  const queue=await Promise.all(eligible.map(s=>tx.get(db.collection('affiliate_os_content_queue').doc('manual_'+s.slug))));
  const at=now.toISOString();let added=0;
  for(let i=0;i<eligible.length;i++){
   if(existing[i].exists||queue[i].exists)continue;
   const seed=eligible[i];const article={...seed,status:'approved' as const,publishAt:at,updatedAt:at,revision:1};validateArticle(article);
   tx.create(articlesRef(db).doc(seed.slug),article);added++;
  }
  return {added,reason:added?'Source-reviewed editorial articles queued through existing publication limits.':'Already installed or covered by existing editorial work.'};
 });
}
export async function runCommercialExecution(db:any,actor:string,now=new Date()){
 const day=now.toISOString().slice(0,10),ref=db.collection('commercial_execution_runs').doc(day);
 const lease=await claimRun(db,'commercial-execution',10*60000,now.getTime());if(!lease)return {status:'skipped',reason:'Another execution cycle holds the lease.'};
 try{
  const prior=(await ref.get()).data();if(prior)return {status:'skipped',reason:'Daily execution already attempted.'};
  const control=(await db.collection('affiliate_os').doc('control').get()).data();
  const settings=(await db.collection('commercial_growth').doc('execution-settings').get()).data();
  if(settings?.enabled===false||control?.killSwitches?.maintenanceMode===true)return {status:'skipped',reason:'Commercial execution paused.'};
  await ref.create({status:'running',startedAt:now.toISOString(),actor});
  const launch=await installRevenueLaunchContent(db,now);
  const overview=await getCommercialOpportunityOverview(db);
  const contracts=await db.collection('affiliate_contract_terms').limit(100).get();
  const recurring=new Set<string>(contracts.docs.filter((d:any)=>d.data()?.confirmed===true&&['subscription_recurring','usage_recurring'].includes(d.data()?.model)).map((d:any)=>d.id==='systeme'?'systeme-io':String(d.id)));
  const candidates=control?.killSwitches?.contentGeneration===true?[]:selectRevenueWork(overview.rows,overview.limits.coverageCapped,checkoutReady(db),recurring);
  const actions=[];
  for(const row of candidates){try{await queueCommercialOpportunity(db,row.id,actor);actions.push({id:row.id,title:row.title,status:'queued'});}catch{actions.push({id:row.id,title:row.title,status:'blocked',reason:'Evidence or duplicate coverage changed; review the opportunity.'});}}
  const result={status:'complete',startedAt:now.toISOString(),completedAt:new Date().toISOString(),actor,launch,actions,summary:overview.summary,note:'No additional paid provider calls, automatic affiliate approval, public social posting or unreviewed AI publication.'};
  await ref.set(result);return result;
 }catch{await ref.set({status:'failed',startedAt:now.toISOString(),completedAt:new Date().toISOString(),reason:'Execution interrupted; inspect existing records before the next daily cycle.'},{merge:true});return {status:'failed',reason:'Commercial execution interrupted.'};}
 finally{await releaseRun(db,lease).catch(()=>{});}
}
export async function getCommercialExecution(db:any){
 const [diagnostics,overview,runs,settings,organic]=await Promise.all([getGrowthDiagnostics(db),getCommercialOpportunityOverview(db),db.collection('commercial_execution_runs').orderBy('startedAt','desc').limit(7).get(),db.collection('commercial_growth').doc('execution-settings').get(),organicSettings(db).get()]);
 return {enabled:settings.data()?.enabled!==false,organicEnabled:organic.data()?.enabled===true,diagnostics,summary:overview.summary,limits:overview.limits,priorities:overview.rows.slice(0,12).map(r=>({id:r.id,title:r.title,status:r.status,score:r.score,reasons:r.reasons})),runs:runs.docs.map((d:any)=>({id:d.id,...d.data()})),note:'Dual revenue execution: one bounded cycle daily, maximum two validated briefs; recurring affiliate and owned products share priority. Observed data are sampled; unavailable sources remain unknown. No new paid provider calls or external publishing.'};
}
export async function setCommercialExecution(db:any,input:any,actor:string){if(typeof input?.enabled!=='boolean')throw Error('Specify execution status.');await db.collection('commercial_growth').doc('execution-settings').set({enabled:input.enabled,updatedAt:new Date().toISOString(),updatedBy:actor},{merge:true});return {enabled:input.enabled};}
