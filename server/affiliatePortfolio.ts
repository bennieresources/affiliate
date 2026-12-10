import {expansionPrograms,expansionProgram,expandedReferralValid} from '../src/data/affiliateExpansion.ts';
import {getPrimaryLinkState} from './primaryPartnerLinks.ts';
import {getAffiliateProgramRuntimeStatus,invalidateAffiliateSettingsCache} from './affiliateEngine.ts';
import {fetchRecentCommissionSnapshot} from './dataStore.ts';
import {reportableCommission,approvedUsdAmount} from './monetizationIntegrity.ts';

type Model='subscription_recurring'|'usage_recurring'|'one_time'|'unknown';
export const affiliatePortfolio=[
 {slug:'highlevel',name:'HighLevel',model:'subscription_recurring',publicTerms:'40% recurring on eligible active accounts; confirm campaign contract.',source:'https://affiliate.gohighlevel.com/',path:'/decisions/highlevel-pricing-total-cost'},
 {slug:'systeme',name:'Systeme.io',model:'subscription_recurring',publicTerms:'Public pages advertise differing recurring rates; confirm your actual agreement and duration.',source:'https://systeme.io/affiliate-program',path:'/decisions/systeme-io-free-vs-paid'},
 {slug:'printify',name:'Printify',model:'usage_recurring',publicTerms:'5% on qualifying referred orders for 12 months; check current conditions.',source:'https://printify.com/affiliate/',path:'/printify-premium-calculator'},
 {slug:'leadpages',name:'Leadpages',model:'subscription_recurring',publicTerms:'Public recurring commission programme; verify tier, duration and terms.',source:'https://leadpages.com/affiliates',path:'/leadpages'},
 {slug:'kit',name:'Kit',model:'subscription_recurring',publicTerms:'50% for up to 12 months; additional recurring tier conditions apply.',source:'https://kit.com/affiliate',path:'/decisions/kit-vs-beehiiv'},
 {slug:'beehiiv',name:'beehiiv',model:'subscription_recurring',publicTerms:'Partner programme offers recurring commissions; verify actual tier and duration.',source:'https://www.beehiiv.com/partners/affiliate',path:'/decisions/kit-vs-beehiiv'},
 {slug:'printful',name:'Printful',model:'unknown',publicTerms:'Check current order eligibility, commission duration and agreement.',source:'https://www.printful.com/affiliate',path:'/printful'},
 {slug:'shopify',name:'Shopify',model:'unknown',publicTerms:'Confirm actual qualifying referral terms; do not assume subscription renewals pay.',source:'https://www.shopify.com/my/affiliates',path:'/shopify'},
 {slug:'hostinger',name:'Hostinger',model:'unknown',publicTerms:'Check whether the configured account is referral rewards or an affiliate agreement and whether cash payouts apply.',source:'https://www.hostinger.com/affiliates',path:'/hostinger'},
 {slug:'bluehost',name:'Bluehost',model:'unknown',publicTerms:'Confirm qualifying purchases and current contract.',source:'https://www.bluehost.com/affiliates',path:'/bluehost'},
 {slug:'namecheap',name:'Namecheap',model:'unknown',publicTerms:'Confirm commission eligibility and current agreement.',source:'https://www.namecheap.com/affiliates/',path:'/namecheap'}
,...expansionPrograms.filter(p=>p.slug!=='kit'&&p.slug!=='beehiiv').map(p=>({slug:p.slug,name:p.name,model:(p.slug==='clickfunnels'?'unknown':'subscription_recurring') as Model,publicTerms:p.publicTerms,source:p.source,path:'/decisions'}))
] as const;
const normalize=(v:unknown)=>String(v||'').toLowerCase().replace(/[^a-z0-9]/g,'');
export function normalizePortfolioSlug(value:unknown){const x=normalize(value);return x==='systemeio'?'systeme':x==='convertkit'?'kit':x==='gohighlevel'?'highlevel':x;}
export function summarizeAffiliateMonths(rows:any[],now=new Date()){
 const periods=Array.from({length:6},(_,i)=>new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-5+i,1)).toISOString().slice(0,7));
 const monthly=periods.map(period=>({period,approvedUsd:0,paidUsd:0,transactions:0}));
 const byProgram:Record<string,{approvedUsd:number;paidUsd:number;transactions:number;months:typeof monthly}>=Object.create(null);
 let excluded=0;
 for(const row of rows){
  const raw=row.timestamp||row.date||row.createdAt;const date=typeof raw?.toDate==='function'?raw.toDate():new Date(raw||0);
  if(!Number.isFinite(date.getTime())||date.getTime()>now.getTime())continue;
  const month=date.toISOString().slice(0,7);if(!periods.includes(month))continue;
  if(!reportableCommission(row)){excluded++;continue;}
  const amount=approvedUsdAmount(row);if(amount<=0)continue;
  const slug=normalizePortfolioSlug(row.programSlug||row.program||row.platform||row.toolSlug||'unknown')||'unknown';
  const p=byProgram[slug]??=( {approvedUsd:0,paidUsd:0,transactions:0,months:periods.map(period=>({period,approvedUsd:0,paidUsd:0,transactions:0}))});
  const paid=String(row.status).toLowerCase()==='paid';
  const apply=(r:{approvedUsd:number;paidUsd:number;transactions:number})=>{r.approvedUsd=Math.round((r.approvedUsd+amount)*100)/100;if(paid)r.paidUsd=Math.round((r.paidUsd+amount)*100)/100;r.transactions++;};
  apply(p);apply(monthly.find(m=>m.period===month)!);apply(p.months.find(m=>m.period===month)!);
 }
 return {monthly,byProgram,excluded,note:'Verified USD commissions grouped by recorded transaction month, including currently paid status; not payout-date cash flow, MRR, renewal attribution or future earnings.'};
}
export function validateAffiliateContract(input:any){
 const slug=String(input?.slug||'');if(!affiliatePortfolio.some(p=>p.slug===slug))throw Error('Select a listed merchant.');
 if(input?.confirmed!==true)throw Error('Review your actual merchant agreement before saving.');
 const model=String(input.model) as Model;
 if(!['subscription_recurring','usage_recurring','one_time','unknown'].includes(model))throw Error('Choose commission model.');
 const evidence=String(input.evidence||'').trim();if(evidence.length<20||evidence.length>500)throw Error('A non-secret 20–500 character reference to actual agreement terms is required.');
 const recurring=model==='subscription_recurring'||model==='usage_recurring';
 const raw=String(input.durationMonths??'').trim();const durationMonths=raw===''?null:Number(raw);
 if(recurring&&durationMonths!==null&&(!Number.isInteger(durationMonths)||durationMonths<1||durationMonths>120))throw Error('Enter 1–120 months or leave unknown.');
 if(input.lifetime===true&&(!recurring||durationMonths!==null))throw Error('Lifetime duration is only valid for recurring contracts without a fixed term.');
 return {slug,model,evidence,durationMonths:recurring?durationMonths:null,lifetime:recurring&&input.lifetime===true,confirmed:true,accountAccepted:input.accountAccepted===true};
}
export async function getAffiliatePortfolio(db:any){
 const [primary,programs,contracts,ledger]=await Promise.all([getPrimaryLinkState(db),getAffiliateProgramRuntimeStatus(db),db.collection('affiliate_contract_terms').limit(100).get(),fetchRecentCommissionSnapshot(db,1000).catch(()=>null)]);
 const metrics=ledger?summarizeAffiliateMonths(ledger.docs.map((d:any)=>d.data())):null;
 const saved=new Map<string,any>(contracts.docs.map((d:any)=>[d.id,d.data()]));
 const publication=await Promise.all(expansionPrograms.map(p=>db.collection('organic_articles').doc(p.topicSlug).get()));
 const published=new Set(expansionPrograms.filter((p,i)=>publication[i].data()?.status==='published').map(p=>p.slug));
 const rows=affiliatePortfolio.map(p=>{
  const runtime=programs.find(r=>r.slug===p.slug);
  const direct=p.slug==='highlevel'?primary.highlevel:p.slug==='systeme'?primary.systeme:p.slug==='hostinger'?primary.hostinger:null;
  const linked=direct?direct.ready===true:runtime?.isConfigured===true&&runtime.approvalStatus!=='paused'&&runtime.approvalStatus!=='rejected';
  const contract=saved.get(p.slug)||null;
  const approval=p.slug==='highlevel'||p.slug==='systeme'?contract?.confirmed===true&&contract?.accountAccepted===true:runtime?.approvalStatus==='approved'&&!!runtime.verificationEvidence;
  const recurring=contract?.confirmed===true&&['subscription_recurring','usage_recurring'].includes(contract.model);
  const nextAction=!linked?'Configure your own customer referral URL or apply via official programme page.':!approval?(p.slug==='highlevel'||p.slug==='systeme'?'Review your actual affiliate account acceptance and agreement below.':'Record merchant acceptance in existing Affiliate OS approval workflow.'):!contract?.confirmed?'Verify and record actual commission contract.':'Reconcile authentic commission reports and distribute relevant decision content.';
  const expansion=expansionProgram(p.slug);const destination=expansion?(published.has(expansion.slug)?'/learn/'+expansion.topicSlug:'/decisions'):p.path;
  return {...p,path:destination,expansion:!!expansion,contentPublished:expansion?published.has(expansion.slug):null,linked,approvalEvidenced:!!approval,contract,recurringVerifiedTerms:!!recurring,metrics:metrics?metrics.byProgram[p.slug]||{approvedUsd:0,paidUsd:0,transactions:0,months:metrics.monthly.map(m=>({period:m.period,approvedUsd:0,paidUsd:0,transactions:0}))}:null,nextAction,
    campaignUrl:'https://resources.bennietay.com'+destination+'?utm_source=organic_social&utm_medium=referral&utm_campaign=affiliate_portfolio_'+p.slug};
 });
 const reviewQueue=ledger?ledger.docs.map((d:any)=>d.data()).filter((r:any)=>r.source==='merchant_report_csv'&&(r.pendingMerchantStatus||r.reportConflict===true)).slice(0,50).map((r:any)=>({transactionId:r.transactionId,network:r.network,program:r.programSlug||r.program,amount:r.amount,currency:r.currency,priorStatus:r.merchantStatus||r.status,reportedStatus:r.pendingMerchantStatus||null,reportDigest:r.pendingReportDigest||null,conflict:r.reportConflict===true})):null;
 const campaignCopy:Record<string,string>={
  highlevel:'A CRM subscription is only worthwhile if it fixes a real workflow problem. Compare HighLevel’s complete costs, usage fees and implementation requirements before choosing.',
  systeme:'Building your first sales funnel? Compare free and paid Systeme.io plans against the pages, contacts and automation you actually need.',
  printify:'Will a Printify paid plan actually reduce your costs? Enter your supplier quotes and monthly orders in this free break-even calculator.',
  leadpages:'Before paying for another landing-page tool, compare your workflow requirements and the value of qualified leads.',
  kit:'Compare newsletter and email platform costs, audience workflows and limitations before choosing a paid plan.',
  beehiiv:'Choosing a newsletter platform? Compare publishing workflows, pricing requirements and alternatives before committing.'
 };
 for(const p of expansionPrograms)campaignCopy[p.slug]=p.name+': '+p.brief;
 const campaigns=rows.filter(p=>campaignCopy[p.slug]&&(!p.expansion||(p.contentPublished&&p.linked&&p.approvalEvidenced))).map(p=>({slug:p.slug,name:p.name,linked:p.linked,approvalEvidenced:p.approvalEvidenced,copy:campaignCopy[p.slug],destination:'https://resources.bennietay.com'+p.path,links:['pinterest','x','email'].map(channel=>({channel,url:'https://resources.bennietay.com'+p.path+'?utm_source='+channel+'&utm_medium='+(channel==='email'?'newsletter':'organic_social')+'&utm_campaign=affiliate_portfolio_'+p.slug})),disclosure:'The linked guide may contain affiliate links. We may earn a commission at no extra cost to you.'}));
 return {rows,metrics,reviewQueue,campaigns,ledgerCapped:ledger?ledger.capped:true,note:'Public programme terms observed 2026-11-27 UTC (28 November Malaysia time) are research leads, not your contract or an earnings estimate. Direct primary links may be active without independently verified merchant attribution. Do not count renewals or projected MRR without transaction-level renewal evidence.'};
}
export async function saveAffiliateContract(db:any,input:any,actor:string){const value=validateAffiliateContract(input);await db.collection('affiliate_contract_terms').doc(value.slug).set({...value,reviewedBy:actor,reviewedAt:new Date().toISOString()});return {slug:value.slug};}

/** Existing owner-provided direct primary referrals are not generic /go links.
 * Approval is separately evidenced against the actual account agreement. */
export async function getPrimaryCommercialPrograms(db:any){
 const [primary,settings,highlevel,systeme]=await Promise.all([getPrimaryLinkState(db),db.collection('admin_settings').doc('public').get(),db.collection('affiliate_contract_terms').doc('highlevel').get(),db.collection('affiliate_contract_terms').doc('systeme').get()]);
 // A failed settings read rejects the whole operation. A missing document is
 // allowed for the already owner-confirmed static primary referral defaults.
 const rows=[{slug:'highlevel',link:primary.highlevel,contract:highlevel.data()},{slug:'systeme-io',link:primary.systeme,contract:systeme.data()}];
 return rows.map(p=>({slug:p.slug,isConfigured:p.link.ready===true,approvalStatus:p.contract?.confirmed===true&&p.contract?.accountAccepted===true&&String(p.contract.evidence||'').length>=20?'approved':'unverified',verificationEvidence:p.contract?.confirmed===true&&p.contract?.accountAccepted===true?String(p.contract.evidence||''):''}));
}

export async function activateExpansionAffiliate(db:any,input:any,actor:string){
 const p=expansionProgram(String(input?.slug||''));const url=String(input?.url||'').trim();
 const evidence=String(input?.evidence||'').trim();
 if(!p||input?.confirmed!==true||evidence.length<20||evidence.length>300||!expandedReferralValid(p.slug,url))throw Error('Select a researched programme, enter your approved customer referral URL and confirm actual acceptance evidence (20–300 characters).');
 const ref=db.collection('admin_settings').doc('public');
 await db.runTransaction(async(tx:any)=>{
  const s=(await tx.get(ref)).data()||{};const existing=s.tools?.[p.slug]||{};
  if(existing.approvalStatus==='paused'||existing.approvalStatus==='rejected')throw Error('Merchant is paused or rejected. Review its status separately first.');
  const tools={...(s.tools||{}),[p.slug]:{...existing,slug:p.slug,name:p.name,category:'creator-tools',standardUrl:p.standardUrl,affiliateUrl:url,isAffiliate:true,network:'custom',approvalStatus:'approved',verificationEvidence:evidence,verifiedAt:new Date().toISOString(),verifiedBy:actor}};
  tx.set(ref,{tools},{merge:true});
 });
 invalidateAffiliateSettingsCache(db);return {slug:p.slug,activated:true};
}
