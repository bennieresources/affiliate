// Operational audit: no external calls, no automatic resend.
const clean=(v:unknown,n:number)=>typeof v==='string'?v.trim().slice(0,n):'';
export async function getDeliveryReconciliation(db:any,now=new Date()){
 const [claims,locks]=await Promise.all([db.collection('marketing_delivery_claims').orderBy('startedAt','desc').limit(300).get(),db.collection('automation_locks').limit(30).get()]);
 const rows=claims.docs.map((d:any)=>({id:d.id,...d.data()}));
 const unresolved=rows.filter((r:any)=>r.status==='reconciliation_required'||(r.status==='submitting'&&Date.parse(r.startedAt)<now.getTime()-15*60000));
 return {checkedAt:now.toISOString(),capped:claims.size>=300,unresolved:unresolved.map((r:any)=>({id:r.id,scope:r.scope,status:r.status,startedAt:r.startedAt,updatedAt:r.updatedAt||null})),recent:rows.slice(0,50).map((r:any)=>({id:r.id,scope:r.scope,status:r.status,startedAt:r.startedAt,reviewedAt:r.reviewedAt||null,evidence:r.evidence||null})),locks:locks.docs.map((d:any)=>({scope:d.id,startedAt:d.data().startedAt||null,expiresAt:d.data().expiresAt||0,active:Number(d.data().expiresAt)>now.getTime()})),note:'SMTP acceptance is not delivery. Reconciliation requires provider evidence; a confirmed accepted step can advance on the next scheduler run without resending. Not accepted stays held, never retried automatically.'};
}
export async function reconcileDelivery(db:any,input:any,actor:string,now=new Date()){
 const id=clean(input?.id,64),evidence=clean(input?.evidence,1000);
 if(!/^[a-f0-9]{64}$/.test(id)||input?.reviewed!==true||!['accepted','not_accepted'].includes(input?.outcome)||evidence.length<20)throw Error('Choose the claim, verify the SMTP record and provide evidence.');
 const ref=db.collection('marketing_delivery_claims').doc(id);
 return db.runTransaction(async(tx:any)=>{
  const snap=await tx.get(ref),row=snap.data();
  if(!snap.exists||!(row.status==='reconciliation_required'||row.status==='submitting'&&Date.parse(row.startedAt)<now.getTime()-15*60000))throw Error('Claim is not eligible for reconciliation.');
  const status=input.outcome==='accepted'?'smtp_accepted':'reviewed_not_accepted';
  tx.set(ref,{status,evidence,reviewedBy:actor,reviewedAt:now.toISOString(),updatedAt:now.toISOString()},{merge:true});return {id,status};
 });
}
