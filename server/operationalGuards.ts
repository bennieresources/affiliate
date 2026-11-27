import crypto from 'node:crypto';
export const explicitMarketingConsent=(lead:any)=>lead?.marketingConsent===true&&['subscribed','sequence_completed'].includes(lead.status)&&typeof lead.email==='string'&&lead.email.trim().includes('@');
export function validSchedulerSecret(actual:unknown,expected:string[]){
 if(typeof actual!=='string')return false;
 const value=actual.startsWith('Bearer ')?actual.slice(7).trim():actual.trim();
 if(!value)return false;
 return expected.some(s=>typeof s==='string'&&s.length>0&&Buffer.byteLength(s)===Buffer.byteLength(value)&&crypto.timingSafeEqual(Buffer.from(s),Buffer.from(value)));
}
export async function claimRun(db:any,scope:string,ttlMs:number,now=Date.now()){
 const ref=db.collection('automation_locks').doc(scope),token=crypto.randomUUID();
 const claimed=await db.runTransaction(async(tx:any)=>{
  const old=(await tx.get(ref)).data();
  if(Number(old?.expiresAt||0)>now)return false;
  tx.set(ref,{token,expiresAt:now+ttlMs,startedAt:new Date(now).toISOString()});return true;
 });
 return claimed?{token,ref}:null;
}
export async function releaseRun(db:any,claim:any){
 if(!claim)return;
 await db.runTransaction(async(tx:any)=>{const old=(await tx.get(claim.ref)).data();if(old?.token===claim.token)tx.set(claim.ref,{expiresAt:0,finishedAt:new Date().toISOString()},{merge:true});});
}
// Durable claim before an irreversible external delivery. Ambiguous failures
// must be reconciled manually, never retried automatically.
export function deliveryRef(db:any,scope:string,recipient:string){return db.collection('marketing_delivery_claims').doc(crypto.createHash('sha256').update(scope+'|'+recipient.trim().toLowerCase()).digest('hex'));}
export async function claimDelivery(db:any,scope:string,recipient:string){
 const ref=deliveryRef(db,scope,recipient);
 const created=await db.runTransaction(async(tx:any)=>{const old=await tx.get(ref);if(old.exists)return false;tx.create(ref,{scope,status:'submitting',startedAt:new Date().toISOString()});return true;});
 return created?ref:null;
}
export async function finishDelivery(ref:any,confirmed:boolean){
 await ref.set({status:confirmed?'smtp_accepted':'reconciliation_required',updatedAt:new Date().toISOString()},{merge:true});
}
