import {approvedUsdAmount,reportableCommission,isLiveCheckoutOrder,validGrossCents} from './monetizationIntegrity.ts';
import {fetchRecentCommissionSnapshot} from './dataStore.ts';
import {getDigitalProduct} from '../src/data/digitalProducts.ts';
import {REVENUE_PRODUCT} from './revenueAutopilot.ts';

const round=(v:number)=>Math.round(v*100)/100;
const categories=['paymentFees','advertising','softwareHosting','contentProduction','taxesOther','refundAdjustments'] as const;
type Category=typeof categories[number];
export type CostRecord={period:string;costs:Record<Category,number>;source:string;reviewed:boolean;updatedAt?:string;updatedBy?:string;revision?:number};
export function monthRange(period:string){
 if(!/^20\d\d-(0[1-9]|1[0-2])$/.test(period))throw new Error('Use YYYY-MM.');
 const start=Date.parse(period+'-01T00:00:00Z'),d=new Date(start);d.setUTCMonth(d.getUTCMonth()+1);
 return {start,end:d.getTime()};
}
export function validateCostRecord(input:any):CostRecord{
 const period=String(input?.period||'');monthRange(period);
 const costs={} as Record<Category,number>;
 for(const k of categories){const v=input?.costs?.[k];if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e7)throw new Error('Enter a nonnegative USD amount for every cost category.');costs[k]=round(v);}
 const source=String(input?.source||'').trim().slice(0,1000);
 if(source.length<10||typeof input?.reviewed!=='boolean')throw new Error('Record source evidence and explicit review status.');
 return {period,costs,source,reviewed:input.reviewed};
}
function eventTime(row:any){const raw=row?.createdAt||row?.serverTimestamp||row?.timestamp||row?.date;const d=raw?.toDate?raw.toDate():new Date(raw||0);return d.getTime();}
const liveOrder=isLiveCheckoutOrder;
const money=(v:any)=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
export function buildProfitability(period:string,orders:any[],commissions:any[],costRecord:CostRecord|null,capped:boolean,now=new Date()){
 const {start,end}=monthRange(period),inPeriod=(r:any)=>eventTime(r)>=start&&eventTime(r)<end&&eventTime(r)<=now.getTime();
 const inMonth=orders.filter(inPeriod),live=inMonth.filter(liveOrder);
 const valid=live.filter(r=>r.status==='paid'&&r.currency==='USD'&&(r.productId===REVENUE_PRODUCT.id||!!getDigitalProduct(r.productId))&&validGrossCents(r.grossAmountCents));
 const eligibleCommissions=commissions.filter(r=>inPeriod(r)&&reportableCommission(r));
 const approved=round(eligibleCommissions.reduce((n,r)=>n+approvedUsdAmount(r),0));
 const paid=round(eligibleCommissions.filter(r=>r.status==='paid').reduce((n,r)=>n+approvedUsdAmount(r),0));
 const gross=round(valid.reduce((n,r)=>n+r.grossAmountCents/100,0));
 const subtotalKnown=valid.every(r=>validGrossCents(r.subtotalAmountCents)&&r.subtotalAmountCents<=r.grossAmountCents);
 const netOfSalesTax=subtotalKnown?round(valid.reduce((n,r)=>n+r.subtotalAmountCents/100,0)):null;
 const costs=costRecord?round(categories.reduce((n,k)=>n+costRecord.costs[k],0)):null;
 const reversed=live.filter(r=>['refunded','disputed'].includes(r.status)).length;
 const foreign=commissions.filter(r=>inPeriod(r)&&!reportableCommission(r)&&['paid','approved'].includes(String(r.status))).length;
 const complete=!!costRecord?.reviewed&&!capped&&subtotalKnown&&foreign===0&&live.filter(r=>r.status==='paid').length===valid.length&&end<=now.getTime()&&costRecord.period===period;
 const contribution=complete&&costs!==null&&netOfSalesTax!==null?round(netOfSalesTax+approved-costs):null;
 const byCampaign=new Map<string,{source:string;campaign:string;orders:number;grossUsd:number;subtotalUsd:number|null}>();
 for(const r of valid){const source=String(r.source||'direct').slice(0,100),campaign=String(r.campaign||'').slice(0,100),key=JSON.stringify([source,campaign]);const item=byCampaign.get(key)||{source,campaign,orders:0,grossUsd:0,subtotalUsd:0 as number|null};item.orders++;item.grossUsd=round(item.grossUsd+r.grossAmountCents/100);item.subtotalUsd=item.subtotalUsd!==null&&validGrossCents(r.subtotalAmountCents)&&r.subtotalAmountCents<=r.grossAmountCents?round(item.subtotalUsd+r.subtotalAmountCents/100):null;byCampaign.set(key,item);}
 const products=new Map<string,{id:string;orders:number;grossUsd:number;subtotalUsd:number|null}>();
 for(const r of valid){const p=products.get(r.productId)||{id:r.productId,orders:0,grossUsd:0,subtotalUsd:0 as number|null};p.orders++;p.grossUsd=round(p.grossUsd+r.grossAmountCents/100);p.subtotalUsd=p.subtotalUsd!==null&&validGrossCents(r.subtotalAmountCents)&&r.subtotalAmountCents<=r.grossAmountCents?round(p.subtotalUsd+r.subtotalAmountCents/100):null;products.set(r.productId,p);}
 return {period,start:new Date(start).toISOString(),end:new Date(end).toISOString(),closed:end<=now.getTime(),grossProductUsd:gross,productSubtotalUsd:netOfSalesTax,approvedAffiliateUsd:approved,paidAffiliateUsd:paid,orders:valid.length,reversed,excludedTestOrUnknown:inMonth.length-live.length,excludedInvalidPaidOrders:live.filter(r=>r.status==='paid').length-valid.length,excludedUnverifiedOrForeignCommissions:foreign,costsUsd:costs,costRecord,reviewedContributionUsd:contribution,capped,campaigns:[...byCampaign.values()].sort((a,b)=>b.grossUsd-a.grossUsd),products:[...products.values()].sort((a,b)=>b.grossUsd-a.grossUsd),
  actions:[...(valid.length===0&&approved===0?['No verified revenue in sample: validate acquisition and checkout before increasing spend.']:[]),...(capped?['Data scan capped: do not infer full-period profitability.']:[]),...(!costRecord?.reviewed?['Reconcile all cost categories with actual statements.']:[]),...(!subtotalKnown?['Older orders lack tax-exclusive subtotal; reconcile them before computing contribution.']:[]),...(foreign?['Unverified or foreign-currency commissions require reconciliation.']:[]),...(contribution!==null&&contribution<0?['Review costs and conversion leaks before scaling.']:[])],
  note:'Reviewed operating contribution is a limited owner-reconciled management metric, not audited accounting net profit or cash flow. Refunded/disputed orders are excluded in full; record additional refund-related costs only. Costs are USD, and prior-period reversals must be reconciled manually.'};
}
export async function getProfitability(db:any,period:string){
 monthRange(period);const [orders,data,cost]=await Promise.all([db.collection('revenue_orders').limit(1000).get(),fetchRecentCommissionSnapshot(db,1000),db.collection('commercial_cost_periods').doc(period).get()]);
 const raw=cost.exists?cost.data():null;
 const record=raw?{...validateCostRecord(raw),revision:Number.isInteger(raw.revision)?raw.revision:0,updatedAt:typeof raw.updatedAt==='string'?raw.updatedAt:undefined}:null;
 return buildProfitability(period,orders.docs.map((d:any)=>({...d.data(),id:d.id})),data.docs.map((d:any)=>d.data()),record,orders.size>=1000||data.capped);
}
export async function saveProfitCosts(db:any,input:any,actor:string){
 const record=validateCostRecord(input);
 const ref=db.collection('commercial_cost_periods').doc(record.period);
 return db.runTransaction(async(tx:any)=>{
  const snap=await tx.get(ref),old=snap.exists?snap.data():null;
  const revision=Number.isInteger(old?.revision)?old.revision:0;
  if(input.expectedRevision!==undefined&&(!Number.isInteger(input.expectedRevision)||input.expectedRevision!==revision))throw Error('Cost record changed. Reload the month before editing.');
  const next={...record,revision:revision+1,updatedAt:new Date().toISOString(),updatedBy:actor};
  if(old)tx.set(db.collection('commercial_cost_period_revisions').doc(record.period+'-'+revision),old);
  tx.set(ref,next);return {period:record.period,revision:next.revision};
 });
}
