import { randomUUID } from 'node:crypto';

// Dollar amounts are integer microdollars. All calls reserve a conservative
// upper bound BEFORE contacting the provider. No process-local accounting.
export const AI_LIMITS = Object.freeze({
  monthlyMicros: 10_000_000, dailyMicros: 1_000_000,
  monthlyCalls: 150, dailyCalls: 10, maxPromptBytes: 24_000,
  maxOutputTokens: 4096, reservationMicros: 30_000,
});
export const AI_MODELS = ['gemini-2.5-flash','gemini-2.5-flash-lite'] as const;
type Counter = { reservedMicros:number; calls:number };
function counter(data:any):Counter {
  const r = data?.reservedMicros ?? 0, c = data?.calls ?? 0;
  if (!Number.isSafeInteger(r)||r<0||!Number.isSafeInteger(c)||c<0) throw new Error('Invalid AI budget ledger; generation disabled.');
  return {reservedMicros:r,calls:c};
}
export function checkAIRequest(model:string,prompt:string) {
  if (!AI_MODELS.some(m=>m===model)) throw new Error('AI model not approved for the budget.');
  if (Buffer.byteLength(prompt,'utf8')>AI_LIMITS.maxPromptBytes) throw new Error('Research pack exceeds AI input limit; shorten evidence before generation.');
}
export function nextCounter(data:any,limit:number,maxCalls:number):Counter {
  const row=counter(data);
  if(row.calls>=maxCalls||row.reservedMicros+AI_LIMITS.reservationMicros>limit) throw new Error('AI budget exhausted; generation paused until the next UTC period.');
  return {reservedMicros:row.reservedMicros+AI_LIMITS.reservationMicros,calls:row.calls+1};
}
function refs(db:any,now:Date){
  const day=now.toISOString().slice(0,10),month=day.slice(0,7);
  return {day,month,daily:db.collection('ai_budget_periods').doc('day-'+day),monthly:db.collection('ai_budget_periods').doc('month-'+month)};
}
export async function readAIBudget(db:any,now=new Date()){
  const r=refs(db,now);
  const [d,m]=await Promise.all([r.daily.get(),r.monthly.get()]);
  return {limits:AI_LIMITS,day:r.day,month:r.month,daily:counter(d.data()),monthly:counter(m.data()),currency:'USD',accounting:'conservative reservation; not invoice'};
}
export async function reserveAIRequest(db:any,input:{model:string;prompt:string;itemId:string;actor:string;queueState?:{status:string;updatedAt:string|null}},now=new Date()){
  checkAIRequest(input.model,input.prompt);
  if(process.env.AFFILIATE_AI_DISABLED==='1') throw new Error('AI generation disabled by operator.');
  if(!db||typeof db.runTransaction!=='function') throw new Error('Persistent AI budget ledger unavailable; generation disabled.');
  const r=refs(db,now),id=randomUUID(),event=db.collection('ai_budget_requests').doc(id);
  await db.runTransaction(async(tx:any)=>{
    const control=db.collection('affiliate_os').doc('control');
    const queue=input.queueState?db.collection('affiliate_os_content_queue').doc(input.itemId):null;
    const [d,m,config,work]=await Promise.all([tx.get(r.daily),tx.get(r.monthly),tx.get(control),queue?tx.get(queue):Promise.resolve(null)]);
    const switches=config.data()?.killSwitches;
    if(switches?.contentGeneration||switches?.externalRequests||switches?.maintenanceMode)throw Error('AI generation paused by operator.');
    if(queue){
      const row=work?.data();
      if(!row||row.status!==input.queueState?.status||(row.updatedAt??null)!==input.queueState?.updatedAt)throw Error('Work item changed. Reload before generation.');
      if(Number(row.aiLeaseUntil||0)>now.getTime())throw Error('AI generation already in progress for this work item.');
    }
    const daily=nextCounter(d.data(),AI_LIMITS.dailyMicros,AI_LIMITS.dailyCalls);
    const monthly=nextCounter(m.data(),AI_LIMITS.monthlyMicros,AI_LIMITS.monthlyCalls);
    if(queue)tx.set(queue,{aiReservationId:id,aiLeaseUntil:now.getTime()+180000},{merge:true});
    tx.set(r.daily,{...daily,updatedAt:now.toISOString()});
    tx.set(r.monthly,{...monthly,updatedAt:now.toISOString()});
    tx.create(event,{id,day:r.day,month:r.month,model:input.model,itemId:input.itemId,actor:input.actor,reservedMicros:AI_LIMITS.reservationMicros,status:'reserved',createdAt:now.toISOString()});
  });
  return {id,reservedMicros:AI_LIMITS.reservationMicros};
}
// Estimated usage, not an invoice. Rates in microdollars/token, current
// allowlisted standard text pricing. Missing metadata stays unknown.
export function estimateAIUsage(model:string,usage:any):number|null{
 const rate=model==='gemini-2.5-flash'?[0.30,2.50]:model==='gemini-2.5-flash-lite'?[0.10,0.40]:null;
 const input=usage?.inputTokens,output=usage?.outputTokens,thinking=usage?.thinkingTokens??0;
 if(!rate||![input,output,thinking].every(v=>Number.isSafeInteger(v)&&v>=0))return null;
 return Math.ceil(input*rate[0]+(output+thinking)*rate[1]);
}
export async function readAIUsageReport(db:any,now=new Date()){
 const month=now.toISOString().slice(0,7);
 const snap=await db.collection('ai_budget_requests').where('month','==',month).limit(AI_LIMITS.monthlyCalls+1).get();
 const rows=snap.docs.map((d:any)=>d.data());
 let estimatedMicros=0,unknownRequests=0,completed=0,failed=0;
 for(const row of rows){if(row.status==='completed')completed++;if(row.status==='failed')failed++;
   const n=estimateAIUsage(row.model,row.usage);if(n===null)unknownRequests++;else estimatedMicros+=n;}
 return {month,requests:rows.length,completed,failed,unknownRequests,estimatedMicros,capped:rows.length>AI_LIMITS.monthlyCalls,scope:'Known token charges only; excludes unknown requests and provider invoice adjustments.'};
}
export async function recordAIRequest(db:any,id:string,status:'completed'|'failed',usage:any=null){
  // Never release reservations, including ambiguous network failures. Provider
  // billing may arrive later. Usage is telemetry, not spend authorization.
  const token=(v:any)=>Number.isSafeInteger(v)&&v>=0?v:null;
  await db.collection('ai_budget_requests').doc(id).update({status,finishedAt:new Date().toISOString(),
    usage:{inputTokens:token(usage?.promptTokenCount),outputTokens:token(usage?.candidatesTokenCount),thinkingTokens:token(usage?.thoughtsTokenCount),totalTokens:token(usage?.totalTokenCount)}});
}
