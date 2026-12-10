// Separate reservation ceiling for the two optional DataForSEO entry points.
// Conservative $1 reservation per bounded request; NOT an account invoice cap.
// A provider response exceeding the reservation pauses future requests.
export const SEO_LIMITS={monthlyMicros:10_000_000,reservationMicros:1_000_000,monthlyCalls:10} as const;
export function nextResearchBudget(row:any){
 const calls=row?.calls??0,reservedMicros=row?.reservedMicros??0;
 if(!Number.isSafeInteger(calls)||calls<0||!Number.isSafeInteger(reservedMicros)||reservedMicros<0)throw Error('Invalid research ledger.');
 if(row?.paused===true||calls>=SEO_LIMITS.monthlyCalls||reservedMicros+SEO_LIMITS.reservationMicros>SEO_LIMITS.monthlyMicros)throw Error('Paid research budget exhausted or paused.');
 return {calls:calls+1,reservedMicros:reservedMicros+SEO_LIMITS.reservationMicros};
}
export async function claimResearchRequest(db:any,lease:any,details:any,now:Date,kind:'keyword'|'serp'){
 const month=now.toISOString().slice(0,7),budget=db.collection('seo_budget_periods').doc(month),control=db.collection('affiliate_os').doc('control'),settings=db.collection('commercial_growth').doc(kind+'-settings');
 if(process.env.PAID_SEO_DISABLED==='1')return false;
 return db.runTransaction(async(tx:any)=>{
  const [previous,ledger,config,optIn]=await Promise.all([tx.get(lease),tx.get(budget),tx.get(control),tx.get(settings)]);
  const p=previous.data(),s=config.data()?.killSwitches;
  if(s?.externalRequests||s?.maintenanceMode||optIn.data()?.enabled!==true||optIn.data()?.budgetAccepted!==true||optIn.data()?.market!==details.market)return false;
  if(p?.checkedAt&&now.getTime()-Date.parse(p.checkedAt)<7*86400000)return false;
  let next;try{next=nextResearchBudget(ledger.data());}catch{return false;}
  tx.set(budget,{...next,updatedAt:now.toISOString()},{merge:true});
  tx.set(lease,{...details,checkedAt:now.toISOString(),budgetMonth:month,reservedMicros:SEO_LIMITS.reservationMicros,status:'running'});
  return true;
 });
}
export async function recordResearchCost(db:any,now:Date,costUsd:number|null){
 const ref=db.collection('seo_budget_periods').doc(now.toISOString().slice(0,7));
 await db.runTransaction(async(tx:any)=>{
  const row=(await tx.get(ref)).data();
  if(!row)throw Error('Research reservation unavailable.');
  const known=typeof costUsd==='number'&&Number.isFinite(costUsd)&&costUsd>=0;
  const actual=known?Math.ceil(costUsd!*1e6):0;
  tx.set(ref,{knownMicros:(row.knownMicros||0)+actual,unknownRequests:(row.unknownRequests||0)+(known?0:1),paused:row.paused===true||!known||actual>SEO_LIMITS.reservationMicros,updatedAt:new Date().toISOString()},{merge:true});
 });
}
export async function readResearchBudget(db:any,now=new Date()){
 const month=now.toISOString().slice(0,7),row=(await db.collection('seo_budget_periods').doc(month).get()).data()||{};
 return {month,limits:SEO_LIMITS,calls:row.calls||0,reservedMicros:row.reservedMicros||0,knownMicros:row.knownMicros||0,unknownRequests:row.unknownRequests||0,paused:row.paused===true,note:'Conservative application reservations; not a provider-level invoice ceiling.'};
}
