import {approvedUsdAmount,reportableCommission,commissionDocumentId} from './monetizationIntegrity.ts';
import {fetchRecentCommissionSnapshot} from './dataStore.ts';
import {campaignPrograms} from './affiliateCampaignBlueprints.ts';
import {getAffiliateProgramRuntimeStatus} from './affiliateEngine.ts';
const origin='https://resources.bennietay.com';
const norm=(v:unknown)=>String(v??'').trim().toLowerCase();
const merchant=(v:any)=>{const s=norm(v?.programSlug||v?.toolSlug||v?.program||v?.slug||v?.affiliateProgram||v?.merchant).replace(/[^a-z0-9]/g,'');return s==='systeme'||s==='systemeio'?'systemeio':s==='gohighlevel'?'highlevel':s;};
const round=(v:number)=>Number(v.toFixed(2));
export function publicPage(v:unknown):string|null{
 if(typeof v!=='string'||!v||v.startsWith('//')||(!v.startsWith('/')&&!v.startsWith('https://')))return null;
 try{const u=new URL(v,origin);return u.origin===origin&&u.protocol==='https:'&&!u.username&&!u.password&&!/^\/(?:admin|api|go|r|download)(?:\/|$)/i.test(u.pathname)?u.pathname.replace(/\/$/,'')||'/':null;}catch{return null;}
}
const bots=/bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|uptime|curl|wget|python-requests|postmanruntime|go-http-client/i;
const clickId=(r:any)=>String(r?.clickId||r?.id||r?.subid||'').trim();
const timestamp=(v:any)=>{const x=v?.toDate?v.toDate():new Date(v??0);return x.getTime();};
const time=(r:any)=>timestamp(r?.serverTimestamp||r?.timestamp||r?.createdAt||r?.date);
export function buildPageAttribution(clicks:any[],commissions:any[],capped:boolean,now=new Date()){
 const cutoff=now.getTime()-30*86400000;
 const inPeriod=(r:any)=>time(r)>=cutoff&&time(r)<=now.getTime();
 const byClick=new Map<string,any>(),ambiguous=new Set<string>();
 for(const c of clicks){
  const id=clickId(c),page=publicPage(c.sourcePage||c.sourceArticle||c.pagePath),program=merchant(c);
  if(!id||!page||!program||c.isAffiliate!==true||bots.test(String(c.userAgent||'')))continue;
  if(byClick.has(id)){ambiguous.add(id);continue;}
  byClick.set(id,{id,page,program,placement:String(c.ctaPosition||c.placement||'unknown').slice(0,80),at:time(c)});
 }
 for(const id of ambiguous)byClick.delete(id);
 const rows=new Map<string,{page:string;program:string;placement:string;clicks:number;matchedClicks:Set<string>;matchedCommissionRows:number;approvedUsd:number;paidUsd:number}>();
 const rowFor=(c:any)=>{const k=JSON.stringify([c.page,c.program,c.placement]);if(!rows.has(k))rows.set(k,{page:c.page,program:c.program,placement:c.placement,clicks:0,matchedClicks:new Set(),matchedCommissionRows:0,approvedUsd:0,paidUsd:0});return rows.get(k)!;};
 for(const c of byClick.values())if(c.at>=cutoff&&c.at<=now.getTime())rowFor(c).clicks++;
 let eligible=0,matched=0,unattributedUsd=0,excludedDuplicates=0;
 const counts=new Map<string,number>();
 const key=(r:any)=>r.network&&r.transactionId?commissionDocumentId(String(r.network),String(r.transactionId)):null;
 const verified=commissions.filter(r=>reportableCommission(r)&&approvedUsdAmount(r)>0&&inPeriod(r));
 for(const c of verified){const k=key(c);if(k)counts.set(k,(counts.get(k)||0)+1);}
 for(const c of verified){
  const k=key(c);if(!k||counts.get(k)!==1){excludedDuplicates++;continue;}
  eligible++;
  const usd=approvedUsdAmount(c),id=String(c.clickId||c.subId||c.subid||'').trim(),click=byClick.get(id);
  // Cohort-based denominator: the click and the approved commission must both
  // fall inside the observation window. Merchant mismatch is never attributed.
  if(!click||!Number.isFinite(click.at)||click.program!==merchant(c)||click.at<cutoff||click.at>time(c)){unattributedUsd+=usd;continue;}
  const r=rowFor(click);matched++;r.matchedClicks.add(id);r.matchedCommissionRows++;r.approvedUsd+=usd;if(norm(c.status)==='paid')r.paidUsd+=usd;
 }
 const result=[...rows.values()].map(({matchedClicks,...r})=>({...r,convertedClicks:matchedClicks.size,approvedUsd:round(r.approvedUsd),paidUsd:round(r.paidUsd),epc:!capped&&r.clicks?round(r.approvedUsd/r.clicks):null,matchedClickRate:!capped&&r.clicks?round(matchedClicks.size/r.clicks*100):null,experimentEligible:!capped&&r.clicks>=100})).sort((a,b)=>b.approvedUsd-a.approvedUsd||b.clicks-a.clicks);
 return {windowDays:30,capped,eligibleCommissionRows:eligible,matchedCommissionRows:matched,excludedDuplicateOrUnidentifiedRows:excludedDuplicates,unattributedUsd:round(unattributedUsd),rows:result.slice(0,50),rowCount:result.length,scope:'30-day click cohort; approved USD only; not customer conversion or net profit'};
}
export function buildMaintenanceFindings(articles:any[],programs:any[],now=new Date()){
 const runtime=new Map(programs.map(p=>[merchant(p),p]));
 return articles.filter(a=>a.status==='published').flatMap(a=>{
  const findings:string[]=[],last=timestamp(a.updatedAt||a.publishedAt);
  if(!Number.isFinite(last)||last<=0||now.getTime()-last>=90*86400000)findings.push('Review dated product claims and source evidence (90-day threshold).');
  if(!Array.isArray(a.sources)||a.sources.length<2)findings.push('Fewer than two recorded sources; check editorial evidence.');
  const invalid=(Array.isArray(a.sources)?a.sources:[]).filter((s:any)=>{try{const u=new URL(s.url);return u.protocol!=='https:'||!!u.username||!!u.password;}catch{return true;}});
  if(invalid.length)findings.push('Invalid or non-HTTPS source URL; manually inspect.');
  const p=runtime.get(merchant(a));
  if(p&&(!p.isConfigured||p.approvalStatus!=='approved'||!p.verificationEvidence))findings.push('Merchant not verified and configured; check affiliate CTA.');
  if(p&&p.approvalStatus==='approved'&&(!p.verifiedAt||now.getTime()-timestamp(p.verifiedAt)>=90*86400000))findings.push('Merchant approval evidence needs freshness review.');
  return findings.length?[{slug:a.slug,title:a.title,revision:a.revision??null,priority:findings.some(s=>s.includes('Merchant'))?'high':'normal',findings}]:[];
 }).sort((a,b)=>Number(b.priority==='high')-Number(a.priority==='high')||String(a.slug).localeCompare(String(b.slug)));
}
export function buildScaleReadiness(programs:any[],attribution:ReturnType<typeof buildPageAttribution>){
 return Object.entries(campaignPrograms).map(([slug,name])=>{
  const program=merchant({program:slug}),p=programs.find(r=>merchant(r)===program),rows=attribution.rows.filter(r=>r.program===program);
  const clicks=rows.reduce((n,r)=>n+r.clicks,0),transactions=rows.reduce((n,r)=>n+r.matchedCommissionRows,0),convertedClicks=rows.reduce((n,r)=>n+r.convertedClicks,0),revenue=round(rows.reduce((n,r)=>n+r.approvedUsd,0));
  const approved=!!(p?.isConfigured&&p.approvalStatus==='approved'&&p.verificationEvidence);
  const ready=approved&&!attribution.capped&&attribution.rowCount<=50&&clicks>=100&&convertedClicks>=5&&revenue>0;
  return {slug,name,approved,clicks,transactions,convertedClicks,revenue,ready,action:ready?'Review research expansion':approved?'Collect attributable evidence':'Verify merchant approval and link'};
 });
}
export async function readStoredCrawlFindings(db:any,now=new Date()){
 const state=(await db.collection('seo_crawl').doc('current').get()).data();
 if(!state?.runId)return {state:'not_available',checkedAt:null,broken:[],issues:[],capped:false};
 const snap=await db.collection('seo_crawl_runs').doc(state.runId).collection('pages').limit(300).get();
 const all=snap.docs.map((d:any)=>d.data());
 const rows=all.filter((r:any)=>{const at=timestamp(r.checkedAt);return Number.isFinite(at)&&at<=now.getTime()&&at>=now.getTime()-30*86400000;});
 const byPath=new Map<string,any>(rows.map((r:any)=>[r.path,r]));
 const broken=rows.flatMap((r:any)=>(Array.isArray(r.links)?r.links:[]).filter((p:string)=>{const target=byPath.get(p);return target&&typeof target.status==='number'&&target.status>=400&&target.status<500&&target.status!==429;}).map((p:string)=>({from:r.path,to:p,status:byPath.get(p).status}))).slice(0,50);
 const issues=rows.filter((r:any)=>Array.isArray(r.issues)&&r.issues.length).slice(0,50).map((r:any)=>({path:r.path,issues:r.issues,status:r.status}));
 return {state:state.status||'unknown',checkedAt:state.updatedAt||state.startedAt||null,broken,issues,capped:snap.size>=300||state.status!=='complete'||rows.length!==all.length};
}
export async function getAffiliateGrowthOperations(db:any,now=new Date()){
 const [clicks,commissions,articles,programs,crawl]=await Promise.all([
  db.collection('tracking_clicks').orderBy('serverTimestamp','desc').limit(2000).get(),
  fetchRecentCommissionSnapshot(db,1000),
  db.collection('organic_articles').where('status','==','published').limit(300).get(),
  getAffiliateProgramRuntimeStatus(db),readStoredCrawlFindings(db,now)
 ]);
 const attribution=buildPageAttribution(clicks.docs.map((d:any)=>({...d.data(),id:d.id})),commissions.docs.map((d:any)=>d.data()),clicks.size>=2000||commissions.capped,now);
 const maintenance=buildMaintenanceFindings(articles.docs.map((d:any)=>({...d.data(),slug:d.id})),programs,now);
 return {attribution,crawl,maintenance:{rows:maintenance.slice(0,50),count:maintenance.length,capped:articles.size>=300,scope:'Metadata review only; source availability and current prices are not remotely checked.'},scale:buildScaleReadiness(programs,attribution),generatedAt:now.toISOString(),paidRequests:0};
}
