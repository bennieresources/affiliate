import {getProfitability,monthRange} from './growthProfitability.ts';
import {getAffiliatePortfolio} from './affiliatePortfolio.ts';
import {getCallsOverview} from './callsPipeline.ts';
import {summarizeLifecycle} from './salesLifecycle.ts';

const cents=(v:number)=>Math.round(v*100)/100;
const finite=(v:any):v is number=>typeof v==='number'&&Number.isFinite(v);
const recent=(v:any,now:Date,hours:number)=>typeof v==='string'&&Number.isFinite(Date.parse(v))&&Date.parse(v)<=now.getTime()&&now.getTime()-Date.parse(v)<=hours*3600000;
export function validateRevenueGoal(input:any){
 const period=String(input?.period||'');monthRange(period);
 const amount=input?.targetUsd;
 if(!finite(amount)||amount<0.01||amount>1e7)throw Error('Enter a positive USD contribution target up to 10 million.');
 return {period,targetUsd:cents(amount)};
}
export async function saveRevenueGoal(db:any,input:any,actor:string){
 const goal=validateRevenueGoal(input);
 await db.collection('revenue_v3_goals').doc(goal.period).set({...goal,updatedAt:new Date().toISOString(),updatedBy:actor});
 return goal;
}
type Action={id:string;priority:'P0'|'P1'|'P2';title:string;detail:string;next:string};
export function buildRevenueV3(input:any,now=new Date()){
 const actions:Action[]=[];
 const add=(id:string,priority:Action['priority'],title:string,detail:string,next:string)=>actions.push({id,priority,title,detail,next});
 const profit=input.profit||null,portfolio=input.portfolio||null,calls=input.calls||null,life=input.lifecycle||null,review=input.review||null;
 const verifiedReview=recent(review?.generatedAt,now,36);
 const payment=input.payment||null;
 const providerReady=payment?.providerStatus==='authenticated'&&payment?.livemode===true&&recent(payment?.checkedAt,now,168);
 if(!providerReady)add('payment','P0','Verify payment readiness','No recent authenticated live-mode Stripe balance diagnostic. This is not evidence of a successful customer payment.','Run the read-only diagnostic; separately validate sandbox checkout, refund and download.');
 if(payment?.products?.some((p:any)=>p.assetCheck!==true))add('assets','P0','Fix paid-file checks','At least one archive failed its recorded check.','Inspect affected archives before promotion.');
 if(!verifiedReview)add('review','P0','Refresh operational evidence','Daily commercial exception snapshot is missing or older than 36 hours.','Inspect scheduled jobs and refresh the existing commercial review.');
 else for(const issue of (Array.isArray(review.issues)?review.issues:[]).slice(0,20)){
  if(['Payments','Payment verification','Paid files'].includes(issue.area))continue;
  add('review-'+actions.length,['P0','P1','P2'].includes(issue.priority)?issue.priority:'P1',String(issue.area||'Operations'),String(issue.message||''),String(issue.action||'Review the recorded exception.'));
 }
 if(!profit)add('ledger','P0','Load monthly financial records','The selected reporting month could not be read.','Check database access; do not substitute zero.');
 else{
  if(profit.capped)add('coverage','P0','Reconcile incomplete revenue coverage','A source query reached its cap.','Reconcile source statements before interpreting profitability.');
  if(!profit.costRecord?.reviewed)add('costs','P1','Reconcile monthly operating costs','The selected month has no reviewed cost record.','Record actual USD costs and evidence in the monthly ledger.');
  if(profit.orders===0&&profit.approvedAffiliateUsd===0&&!profit.capped)add('first-sale','P1','Validate acquisition and checkout','No verified revenue appears in the selected month.','Run a controlled free-tool-to-offer test and review acquisition evidence; do not increase ad spend yet.');
  if(profit.reviewedContributionUsd!==null&&profit.reviewedContributionUsd<0)add('loss','P1','Review negative contribution','Reviewed operating contribution is negative.','Review expense categories and offer economics before scaling.');
 }
 const merchants=Array.isArray(portfolio?.rows)?portfolio.rows.map((p:any)=>({slug:p.slug,name:p.name,path:p.path,linked:p.linked===true,approved:p.approvalEvidenced===true,contract:p.contract?.confirmed===true,paidUsd:p.metrics?.paidUsd??null,approvedUsd:p.metrics?.approvedUsd??null,transactions:p.metrics?.transactions??null,nextAction:p.nextAction})):null;
 const ready=merchants?.filter((m:any)=>m.linked&&m.approved&&m.contract)||[];
 if(!merchants)add('affiliate-data','P1','Verify merchant records','Affiliate portfolio unavailable.','Inspect the existing affiliate portfolio.');
 else if(ready.length===0)add('affiliate-ready','P1','Activate an eligible merchant','No sampled programme has all three link, approval and contract checks.','Verify your actual agreement and referral URL before promoting.');
 else if(ready.some((m:any)=>m.paidUsd===0))add('affiliate-test','P2','Test verified affiliate offers','At least one fully documented merchant has no verified paid commission in the six-month record.','Review qualified outbound traffic and merchant attribution before increasing promotion.');
 if(portfolio?.ledgerCapped)add('affiliate-cap','P1','Reconcile affiliate statement coverage','Affiliate commission sample is capped.','Reconcile with merchant statements; totals may be incomplete.');
 if(!calls)add('calls-data','P1','Load service pipeline','Enquiry records unavailable.','Check the service pipeline.');
 else if(calls.overdue>0)add('calls','P0','Review overdue enquiries',calls.overdue+' sampled follow-ups are due.','Review the existing service pipeline and respond individually.');
 if(!life)add('lifecycle-data','P1','Inspect customer lifecycle','Delivery or recovery queue unavailable.','Review sales lifecycle and scheduler.');
 else if(life.needsReview>0)add('lifecycle','P0','Reconcile delivery exceptions',life.needsReview+' ambiguous jobs require review.','Check the ledger; never blindly resend.');
 if(input.recoveryEnabled!==true)add('recovery','P2','Validate checkout recovery','Recovery is disabled.','Review marketing consent, unsubscribe and sandbox recovery flow before intentionally enabling it.');
 const target=input.goal?.targetUsd;
 const contribution=profit?.reviewedContributionUsd;
 return {generatedAt:now.toISOString(),period:input.period,profit,goal:finite(target)&&target>0?{targetUsd:target,reviewedContributionUsd:finite(contribution)?contribution:null,remainingUsd:finite(contribution)?cents(Math.max(0,target-contribution)):null}:null,
 merchants,merchantReady:merchants?ready.length:null,merchantTotal:merchants?.length??null,affiliateLedgerCapped:portfolio?.ledgerCapped??null,
 payment:payment?{checkedAt:payment.checkedAt,providerStatus:payment.providerStatus,livemode:payment.livemode,products:payment.products}:null,providerReady,
 service:calls?{applications:calls.applications,open:calls.open,overdue:calls.overdue,won:calls.won,capped:calls.capped}:null,
 lifecycle:life?{delivery:life.delivery,recovery:life.recovery,needsReview:life.needsReview,capped:life.capped,recoveryEnabled:input.recoveryEnabled===true}:null,
 reviewFresh:verifiedReview,actions:actions.sort((a,b)=>a.priority.localeCompare(b.priority)),
 note:'Monthly financial records and six-month affiliate records use different windows. Reviewed contribution is not settled cash or audited net profit. Service collections are excluded; no action sends messages, changes settings, or publishes content.'};
}
export async function getRevenueV3(db:any,period:string,now=new Date()){
 monthRange(period);
 const safe=async(fn:()=>Promise<any>)=>{try{return await fn()}catch{return null}};
 const doc=(c:string,id:string)=>safe(async()=>(await db.collection(c).doc(id).get()).data()||null);
 const [profit,portfolio,calls,lifecycle,review,payment,goal]=await Promise.all([
 safe(()=>getProfitability(db,period)),safe(()=>getAffiliatePortfolio(db)),safe(()=>getCallsOverview(db)),
 safe(async()=>{const s=await db.collection('sales_lifecycle_jobs').orderBy('createdAt','desc').limit(500).get();return summarizeLifecycle(s.docs.map((d:any)=>d.data()),s.size>=500)}),
 doc('commercial_growth','daily-review'),doc('commercial_growth','payment-check'),doc('revenue_v3_goals',period)
 ]);
 return buildRevenueV3({period,profit,portfolio,calls,lifecycle,review,payment,goal,recoveryEnabled:process.env.STRIPE_CHECKOUT_RECOVERY_ENABLED==='true'},now);
}
