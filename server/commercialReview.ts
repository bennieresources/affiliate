import {summarizeLifecycle} from './salesLifecycle.ts';
type Issue={priority:'P0'|'P1'|'P2';area:string;message:string;action:string};
const age=(x:unknown,now:number)=>typeof x==='string'&&Number.isFinite(Date.parse(x))?(now-Date.parse(x))/3600000:Infinity;
export function buildCommercialReview(input:any,now=new Date()){
 const issues:Issue[]=[];const add=(priority:Issue['priority'],area:string,message:string,action:string)=>issues.push({priority,area,message,action});
 if(!input.checkoutConfigured)add('P0','Payments','Checkout configuration is unavailable or incomplete.','Review Stripe and database readiness.');
 const payment=input.payment;
 if(!payment||age(payment.checkedAt,now.getTime())>168||payment.providerStatus!=='authenticated')add('P0','Payment verification','No recent successful read-only provider authentication.','Run the existing payment diagnostic; complete a sandbox checkout and refund separately.');
 if(payment?.products?.some((p:any)=>p.assetCheck!==true))add('P0','Paid files','One or more paid archives failed the recorded asset check.','Inspect the affected product before promoting it.');
 if(input.smtpConfigured!==true)add('P0','Email','SMTP configuration is unavailable or incomplete.','Check SMTP and send an authorised test message.');
 if(!input.heartbeat||input.heartbeat.state!=='complete'||age(input.heartbeat.completedAt,now.getTime())>36)add('P0','Automation','No fresh successful organic scheduler heartbeat.','Check cron configuration and runtime logs.');
 const life=input.lifecycle;
 if(!life)add('P0','Fulfilment','Sales delivery queue could not be read.','Check database access.');
 else {if(life.needsReview>0)add('P0','Fulfilment',life.needsReview+' delivery or recovery records require reconciliation.','Inspect the ledger; do not resend ambiguous messages.');if(life.delivery.pending>0)add('P1','Fulfilment',life.delivery.pending+' pending paid-delivery jobs in the sample.','Check queue age and scheduler execution.');if(life.capped)add('P2','Fulfilment','Delivery sample reached its cap.','Use a narrower operational review.');}
 if(input.search?.isLiveGsc!==true||age(input.search?.checkedAt,now.getTime())>72)add('P1','SEO','Fresh verified Search Console data unavailable.','Connect or refresh Search Console; do not infer keyword demand.');
 const refresh=input.refresh;if(!refresh)add('P1','SEO','Refresh queue unavailable.','Inspect Traffic Autopilot.');else if(refresh.pending>0)add('P1','SEO',refresh.pending+' queued content refresh tasks in the sample.','Review and approve evidence-backed updates.');
 const traffic=input.traffic;
 if(!traffic||age(traffic.generatedAt,now.getTime())>72)add('P1','Campaigns','Recent performance snapshot unavailable.','Check Traffic Autopilot and tracking coverage.');
 const revenue=input.revenue;if(!revenue)add('P0','Revenue','Weekly revenue report unavailable.','Check reconciled payment and commission records.');else if(revenue.sampleCapped)add('P1','Revenue','Revenue source query cap reached.','Do not treat the sample as complete.');
 const distribution=input.distribution;if(distribution&&distribution.pending>0)add('P2','Distribution',distribution.pending+' campaign drafts ready in the sample.','Review creative and publish only approved campaigns.');
 const paidCampaigns=Array.isArray(revenue?.byCampaign)?revenue.byCampaign.filter((x:any)=>x.orders>0&&Number.isFinite(x.grossUsd)).slice(0,5):null;
 return {generatedAt:now.toISOString(),issues,coverage:{checkoutConfigured:input.checkoutConfigured===true,smtpConfigured:input.smtpConfigured===true,searchConnected:input.search?.isLiveGsc===true,refresh,distribution},campaigns:paidCampaigns,weekly:revenue?{start:revenue.start,end:revenue.end,orders:revenue.productSales,productGrossUsd:revenue.productGrossUsd,affiliateApprovedUsd:revenue.affiliateApprovedUsd,affiliatePaidUsd:revenue.affiliatePaidUsd,capped:revenue.sampleCapped===true}:null,note:'Exception report from existing bounded operational records. Configuration is not delivery proof; gross is not profit. Campaign tags are descriptive attribution, not causal lift. External links and actual transactions require separate verification.'};
}
export async function generateCommercialReview(db:any,options:{checkoutConfigured:boolean;smtpConfigured:boolean;revenue:any},now=new Date()){
 const doc=async(c:string,id:string)=>{try{return (await db.collection(c).doc(id).get()).data()||null}catch{return null}};
 const sample=async(c:string,status:string)=>{try{const snap=await db.collection(c).where('status','==',status).limit(200).get();return {pending:snap.size,capped:snap.size>=200}}catch{return null}};
 const [payment,heartbeat,search,traffic,refresh,distribution,lifecycle]=await Promise.all([doc('commercial_growth','payment-check'),doc('automation_health','organic-cron'),doc('organic_config','search'),doc('traffic_autopilot','performance'),sample('affiliate_os_refresh_queue','queued'),sample('traffic_autopilot_distribution','ready'),(async()=>{try{const snap=await db.collection('sales_lifecycle_jobs').orderBy('createdAt','desc').limit(500).get();return summarizeLifecycle(snap.docs.map((d:any)=>d.data()),snap.size>=500)}catch{return null}})()]);
 const report=buildCommercialReview({...options,payment,heartbeat,search,traffic,refresh,distribution,lifecycle},now);
 await db.collection('commercial_growth').doc('daily-review').set(report);return report;
}
