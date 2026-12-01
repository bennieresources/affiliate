import crypto from 'node:crypto';
import {explicitMarketingConsent,claimDelivery,finishDelivery,deliveryRef} from './operationalGuards.ts';
import {getDigitalProduct} from '../src/data/digitalProducts.ts';
const origin='https://resources.bennietay.com';
const liveId=(id:unknown)=>typeof id==='string'&&/^cs_live_[a-zA-Z0-9_]{12,200}$/.test(id);
const emailOf=(session:any)=>String(session?.customer_details?.email||session?.customer_email||'').trim().toLowerCase();
const validEmail=(s:string)=>s.length<=254&&/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(s);
const safe=(s:unknown)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export const buyerKey=(session:any)=>validEmail(emailOf(session))?crypto.createHash('sha256').update(emailOf(session)).digest('hex'):null;
export const knownProduct=(id:unknown)=>id==='pod-operating-kit'?{id:'pod-operating-kit',name:'POD Launch & Profit Operating Kit',slug:null,priceCents:7900}:getDigitalProduct(String(id||''));
export const productPath=(id:unknown)=>{const p=knownProduct(id);return p?(p.slug?'/products/'+p.slug:'/toolkit'):null;};
export function eligiblePaidDelivery(s:any){const p=knownProduct(s?.metadata?.productId);return !!p&&liveId(s?.id)&&s.livemode===true&&s.mode==='payment'&&s.status==='complete'&&s.payment_status==='paid'&&s.currency==='usd'&&Number(s.amount_total)>=p.priceCents&&validEmail(emailOf(s));}
export function eligibleRecovery(s:any){return liveId(s?.id)&&s.livemode===true&&s.mode==='payment'&&s.status==='expired'&&s.payment_status==='unpaid'&&s.consent?.promotions==='opt_in'&&s.metadata?.recoveryRequested==='yes'&&!!knownProduct(s.metadata?.productId)&&validEmail(emailOf(s));}
export function lifecycleJob(kind:'delivery'|'recovery',session:any,now=new Date()){
 if(kind==='delivery'?!eligiblePaidDelivery(session):!eligibleRecovery(session))return null;
 return {kind,sessionId:session.id,productId:session.metadata.productId,status:'pending',createdAt:now.toISOString(),updatedAt:now.toISOString(),nextAttemptAt:now.toISOString(),attempts:0};
}
export function lifecycleMessage(kind:'delivery'|'recovery',session:any,token?:string){
 const p=knownProduct(session.metadata.productId);const path=productPath(session.metadata.productId);if(!p||!path)throw Error('Unknown product');
 if(kind==='delivery'?!eligiblePaidDelivery(session):!eligibleRecovery(session))throw Error('Ineligible delivery');
 const url=kind==='delivery'?origin+path+'?checkout=success&session_id='+encodeURIComponent(session.id):origin+path+'?utm_source=email&utm_medium=recovery&utm_campaign=checkout_recovery';
 const unsub=origin+'/unsubscribe?token='+encodeURIComponent(token||'');
 if(kind==='recovery'&&(!token||!/^[a-zA-Z0-9_-]{16,180}$/.test(token)))throw Error('Missing unsubscribe token');
 const subject=kind==='delivery'?'Your '+p.name+' is ready':'Still considering '+p.name+'?';
 const body=kind==='delivery'?'Your payment has been verified. Use this private link to retrieve your purchased files. Save the workbook and archive on your device. Start with the included guide and replace the illustrative data with your own. Keep this link private.':'If you still need the workbook, you can review its contents and current price before deciding. There is no obligation to purchase.';
 return {to:emailOf(session),subject,text:body+'\n\n'+url+(kind==='recovery'?'\n\nUnsubscribe: '+unsub:''),html:'<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;line-height:1.65;color:#272b25"><h2 style="font-family:Georgia,serif">'+safe(subject)+'</h2><p>'+safe(body)+'</p><p><a href="'+safe(url)+'">'+(kind==='delivery'?'Open your purchased files':'Review the workbook')+'</a></p>'+(kind==='recovery'?'<p style="font-size:12px">You opted in to promotional messages. <a href="'+safe(unsub)+'">Unsubscribe</a>.</p>':'<p style="font-size:12px">This is a transactional message about your purchase, not a marketing email.</p>')+'</div>'};
}
export function summarizeLifecycle(rows:any[],capped=false){return {delivery:{pending:rows.filter(r=>r.kind==='delivery'&&r.status==='pending').length,sent:rows.filter(r=>r.kind==='delivery'&&r.status==='smtp_accepted').length},recovery:{pending:rows.filter(r=>r.kind==='recovery'&&r.status==='pending').length,sent:rows.filter(r=>r.kind==='recovery'&&r.status==='smtp_accepted').length},needsReview:rows.filter(r=>r.status==='reconciliation_required'||r.status==='submitting').length,capped};}
export async function processSalesLifecycle(db:any,deps:{smtp:()=>Promise<any>,send:(smtp:any,msg:any)=>Promise<void>,retrieve:(id:string)=>Promise<any>,now?:()=>number},limit=6){
 const now=deps.now?.()??Date.now(),iso=new Date(now).toISOString();const control=(await db.collection('affiliate_os').doc('control').get()).data();
 if(control?.killSwitches?.maintenanceMode===true||control?.killSwitches?.externalRequests===true)return {paused:true,processed:0};
 const smtp=await deps.smtp();if(!smtp.isConfigured)return {waitingForSmtp:true,processed:0};
 const snapshot=await db.collection('sales_lifecycle_jobs').where('status','==','pending').limit(30).get();
 let processed=0;
 for(const doc of snapshot.docs.filter((d:any)=>Date.parse(d.data().nextAttemptAt)<=now).slice(0,Math.min(10,limit))){
  const job=doc.data(),update=(status:string,extra:any={})=>doc.ref.set({status,updatedAt:iso,...extra},{merge:true});
  if(!liveId(job.sessionId)||!knownProduct(job.productId)||!['delivery','recovery'].includes(job.kind)){await update('skipped');continue;}
  if(job.kind==='recovery'&&(process.env.STRIPE_CHECKOUT_RECOVERY_ENABLED!=='true'||now-Date.parse(job.createdAt)>7*86400000)){await update('skipped');continue;}
  let session:any;try{session=await deps.retrieve(job.sessionId);}catch{const attempts=Number(job.attempts||0)+1;await update(attempts>=5?'reconciliation_required':'pending',{attempts,nextAttemptAt:new Date(now+86400000).toISOString()});continue;}
  if(session.id!==job.sessionId||session.metadata?.productId!==job.productId||(job.kind==='delivery'?!eligiblePaidDelivery(session):!eligibleRecovery(session))){await update('skipped');continue;}
  const email=emailOf(session);let token:string|undefined;let scope='sales-delivery:'+job.sessionId;
  if(job.kind==='delivery'){const order=(await db.collection('revenue_orders').doc(job.sessionId).get()).data();if(order?.status!=='paid'||order.livemode!==true){await update('skipped');continue;}const charge=session.payment_intent?.latest_charge;if(charge?.refunded||charge?.disputed||Number(charge?.amount_refunded||0)>0){await update('skipped');continue;}}
  else{
   const suppression=await db.collection('suppressions').doc(email).get();const leads=await db.collection('leads').where('email','==',email).limit(2).get();
   const lead=leads.docs.length===1?leads.docs[0].data():null;if(suppression.exists||!explicitMarketingConsent(lead)||!/^[a-zA-Z0-9_-]{16,180}$/.test(String(lead.unsubscribeToken||''))){await update('skipped');continue;}
   const orders=await db.collection('revenue_orders').where('buyerKey','==',buyerKey(session)).limit(100).get();if(orders.docs.length>=100||orders.docs.some((d:any)=>d.data().productId===job.productId)){await update('skipped');continue;}
   token=lead.unsubscribeToken;scope='sales-recovery:'+job.productId+':'+Math.floor(now/(7*86400000));
   const previous=await deliveryRef(db,'sales-recovery:'+job.productId+':'+(Math.floor(now/(7*86400000))-1),email).get();if(previous.exists){await update('skipped');continue;}
   const latest=(await leads.docs[0].ref.get()).data();
   if((await db.collection('suppressions').doc(email).get()).exists||!explicitMarketingConsent(latest)||latest.email!==email||latest.unsubscribeToken!==token){await update('skipped');continue;}
  }
  const msg=lifecycleMessage(job.kind,session,token);
  const claim=await claimDelivery(db,scope,email);if(!claim){const recorded=(await deliveryRef(db,scope,email).get()).data();await update(recorded?.status==='smtp_accepted'?(job.kind==='delivery'?'smtp_accepted':'skipped'):'reconciliation_required');continue;}
  await update('submitting');try{await deps.send(smtp,{from:smtp.from,...msg});await finishDelivery(claim,true);await update('smtp_accepted');processed++;}catch{await finishDelivery(claim,false).catch(()=>{});await update('reconciliation_required');}
 }
 return {processed};
}
