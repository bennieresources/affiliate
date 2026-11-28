import {assertDistributionDestination} from './acquisitionPipeline.ts';
import {publishReviewedX,validateXCopy,xPublishingConfigured} from './socialPublishing.ts';
import {publishReviewedPin,validatePin,pinterestConfigured} from './pinterestPublishing.ts';
const queue=(db:any)=>db.collection('commercial_social_schedule');
const validId=(id:unknown)=>/^dist_[a-f0-9]{24}$/.test(String(id||''));
const lastRef=(db:any)=>db.collection('commercial_growth').doc('social-schedule-last');
export function socialPayload(input:any,draft:any){
 if(input?.reviewed!==true||!validId(input?.id)||input.expectedDestination!==draft?.destinationUrl||draft?.status!=='ready'||draft.channel!==input.channel)throw Error('Review the exact draft, account and destination.');
 if(input.channel==='x'){
  if(!xPublishingConfigured()||input.account!==process.env.X_PUBLISH_ACCOUNT||draft.xPublication?.status)throw Error('X account is not configured or post already submitted.');
  validateXCopy(input.copy,draft.destinationUrl);
  return {id:input.id,channel:'x',copy:input.copy.trim(),account:input.account,reviewed:true,expectedDestination:draft.destinationUrl};
 }
 if(input.channel==='pinterest'){
  if(!pinterestConfigured()||input.account!==process.env.PINTEREST_ACCOUNT||input.boardId!==process.env.PINTEREST_BOARD_ID||draft.pinPublication?.status)throw Error('Pinterest board/account is not configured or Pin already submitted.');
  const pin=validatePin(input,draft);
  return {id:input.id,channel:'pinterest',title:pin.title,description:pin.description,altText:pin.alt_text,imageUrl:pin.media_source.url,account:input.account,boardId:input.boardId,reviewed:true,expectedDestination:draft.destinationUrl};
 }
 throw Error('Only individually reviewed X and Pinterest drafts may be scheduled.');
}
export async function scheduleSocial(db:any,input:any,actor:string,now=new Date()){
 if(!validId(input?.id))throw Error('Select a valid distribution draft.');
 const ref=queue(db).doc(input.id);
 return db.runTransaction(async(tx:any)=>{
  const [existing,draft,control]=await Promise.all([tx.get(ref),tx.get(db.collection('traffic_autopilot_distribution').doc(input.id)),tx.get(db.collection('affiliate_os').doc('control'))]);
  if(control.data()?.killSwitches?.maintenanceMode||control.data()?.killSwitches?.externalRequests)throw Error('External requests paused.');
  if(existing.exists&&existing.data()?.state!=='cancelled')throw Error('This draft has already been scheduled or submitted.');
  const payload=socialPayload(input,draft.data());await assertDistributionDestination(tx,db,draft.data());
  const record={id:input.id,channel:input.channel,state:'queued',payload,reviewedBy:actor,queuedAt:now.toISOString()};
  tx.set(ref,record);return {id:record.id,state:record.state};
 });
}
export async function cancelScheduledSocial(db:any,id:unknown,actor:string){
 if(!validId(id))throw Error('Select a valid scheduled draft.');
 const ref=queue(db).doc(id);
 return db.runTransaction(async(tx:any)=>{
  const snap=await tx.get(ref);if(snap.data()?.state!=='queued')throw Error('Only an unclaimed queued post can be cancelled.');
  tx.set(ref,{state:'cancelled',cancelledBy:actor,cancelledAt:new Date().toISOString()},{merge:true});return {state:'cancelled'};
 });
}
export async function getScheduledSocial(db:any){
 const snap=await queue(db).orderBy('queuedAt','desc').limit(40).get();
 return snap.docs.map((d:any)=>{const r=d.data();return {id:d.id,channel:r.channel,state:r.state,queuedAt:r.queuedAt,completedAt:r.completedAt||null,destination:r.payload?.expectedDestination||null};});
}
export async function runScheduledSocial(db:any,now=new Date(),publishX=publishReviewedX,publishPin=publishReviewedPin){
 const control=(await db.collection('affiliate_os').doc('control').get()).data();
 if(control?.killSwitches?.maintenanceMode||control?.killSwitches?.externalRequests)return {skipped:true,reason:'External requests paused.'};
 const snap=await queue(db).where('state','==','queued').limit(50).get();
 const candidate=snap.docs.sort((a:any,b:any)=>String(a.data().queuedAt).localeCompare(String(b.data().queuedAt))||a.id.localeCompare(b.id))[0];
 if(!candidate)return {skipped:true,reason:'No individually authorised post awaiting publication.'};
 const day=now.toISOString().slice(0,10),last=lastRef(db);
 const record=await db.runTransaction(async(tx:any)=>{
  const [prior,fresh,liveControl]=await Promise.all([tx.get(last),tx.get(candidate.ref),tx.get(db.collection('affiliate_os').doc('control'))]);
  if(prior.data()?.day===day||fresh.data()?.state!=='queued'||liveControl.data()?.killSwitches?.maintenanceMode||liveControl.data()?.killSwitches?.externalRequests)return null;
  const r=fresh.data();tx.set(last,{day,id:candidate.id,attemptedAt:now.toISOString()});tx.set(candidate.ref,{state:'submitting',attemptedAt:now.toISOString()},{merge:true});return r;
 });
 if(!record)return {skipped:true,reason:'Daily publication limit or draft state changed.'};
 try{
  const publish=record.channel==='x'?publishX:publishPin;
  const result=await publish(db,record.payload,record.reviewedBy);
  const state=result.status==='published'?'published':'reconciliation_required';
  await candidate.ref.set({state,completedAt:new Date().toISOString()},{merge:true});
  return {status:state==='published'?'complete':'failed',sent:state==='published'?1:0};
 }catch{
  await candidate.ref.set({state:'reconciliation_required',completedAt:new Date().toISOString()},{merge:true});
  return {status:'failed',sent:0};
 }
}
