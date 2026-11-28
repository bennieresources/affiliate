import {generateAIDraftForQueueItem} from './affiliateOSIntelligence.ts';
import {defaultFeatureModes,defaultKillSwitches,isEnabled} from './affiliateOSRegistry.ts';
import type {AffiliateOSControl} from '../src/types/affiliateOS.ts';
const settingsRef=(db:any)=>db.collection('commercial_growth').doc('scheduled-draft-settings');
const lastRef=(db:any)=>db.collection('commercial_growth').doc('scheduled-draft-last');
export function eligibleDraft(row:any,now=new Date()){
 if(row?.status!=='planned'||row.article||row.autoDraftAttemptAt||!row.brief?.slug||!row.brief?.query)return false;
 const evidence=row.researchPack?.commercialEvidence;
 if(!Array.isArray(evidence)||!Array.isArray(row.researchPack?.officialSources)||row.researchPack.officialSources.length<2)return false;
 const fresh=evidence.filter((e:any)=>{const age=now.getTime()-Date.parse(e.observedAt);return Number.isFinite(age)&&age>=0&&age<=90*86400000;});
 return fresh.some((e:any)=>typeof e.volume==='number'&&e.volume>0&&fresh.some((c:any)=>c.market===e.market&&Array.isArray(c.competitors)&&c.competitors.length>0));
}
export async function getScheduledEditorialStatus(db:any){
 const [settings,last]=await Promise.all([settingsRef(db).get(),lastRef(db).get()]);
 return {enabled:settings.data()?.enabled===true,configured:!!process.env.GEMINI_API_KEY,last:last.data()||null,dailyLimit:1,note:'Opt-in provider calls may incur charges. At most one evidence-backed draft attempt per UTC day. Drafts require editorial review; no automatic approval or publication.'};
}
export async function setScheduledEditorial(db:any,input:any,actor:string){
 if(typeof input?.enabled!=='boolean')throw Error('Specify scheduled drafting status.');
 if(input.enabled&&(!process.env.GEMINI_API_KEY||input.acceptProviderCharges!==true))throw Error('Configure GEMINI_API_KEY and explicitly accept potential provider charges.');
 await settingsRef(db).set({enabled:input.enabled,updatedAt:new Date().toISOString(),updatedBy:actor});
 return {enabled:input.enabled};
}
export async function runScheduledEditorial(db:any,now=new Date(),generator=generateAIDraftForQueueItem){
 const [settings,controlSnap]=await Promise.all([settingsRef(db).get(),db.collection('affiliate_os').doc('control').get()]);
 const raw=controlSnap.data()||{};
 const control={...raw,features:{...defaultFeatureModes,...raw.features},killSwitches:{...defaultKillSwitches,...raw.killSwitches}} as AffiliateOSControl;
 if(settings.data()?.enabled!==true||!process.env.GEMINI_API_KEY||!isEnabled(control.features.aiDrafting,'assist')||control.killSwitches.maintenanceMode||control.killSwitches.contentGeneration||control.killSwitches.externalRequests)return {skipped:true,reason:'Draft automation disabled, unconfigured or paused.'};
 const queue=await db.collection('affiliate_os_content_queue').where('status','==','planned').limit(100).get();
 const candidates=queue.docs.filter((d:any)=>eligibleDraft(d.data(),now)).sort((a:any,b:any)=>Number(b.data().researchPack.commercialScore||0)-Number(a.data().researchPack.commercialScore||0)||a.id.localeCompare(b.id));
 const candidate=candidates[0];if(!candidate)return {skipped:true,reason:'No fresh evidence-backed brief with two official sources.'};
 const day=now.toISOString().slice(0,10),attempt=now.toISOString(),last=lastRef(db);
 const claimed=await db.runTransaction(async(tx:any)=>{
  const [prior,fresh,liveSettings,liveControl]=await Promise.all([tx.get(last),tx.get(candidate.ref),tx.get(settingsRef(db)),tx.get(db.collection('affiliate_os').doc('control'))]);
  const switches=liveControl.data()?.killSwitches||{};
  if(prior.data()?.day===day||!eligibleDraft(fresh.data(),now)||liveSettings.data()?.enabled!==true||switches.maintenanceMode||switches.contentGeneration||switches.externalRequests)return false;
  tx.set(last,{day,status:'running',id:candidate.id,attemptedAt:attempt});
  tx.set(candidate.ref,{autoDraftAttemptAt:attempt},{merge:true});return true;
 });
 if(!claimed)return {skipped:true,reason:'Daily drafting allowance used or brief changed.'};
 try{
  const result=await generator(db,candidate.id,control,'scheduled-editorial',attempt);
  const state={day,status:'complete',id:candidate.id,attemptedAt:attempt,completedAt:new Date().toISOString(),requiresVerification:result.requiresVerification,organicDraftSaved:result.organicDraftSaved,added:1};
  await last.set(state);return state;
 }catch{const state={day,status:'failed',id:candidate.id,attemptedAt:attempt,completedAt:new Date().toISOString(),added:0,reason:'Draft request or storage failed; no automatic retry.'};await last.set(state);return state;}
}
