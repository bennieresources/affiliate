import {google} from 'googleapis';
import {getLiveSearchConsoleData} from './trafficEngine.ts';
import {getGrowthDiagnostics} from './growthIntelligence.ts';
import {getTrafficAutopilotOverview} from './trafficAutopilot.ts';
import {getFunnelExperiments} from './funnelExperiments.ts';
import {compareHistory,keywordInsights,sitePath,externalAllowed} from './seoExecution.ts';
import {crawlOverview} from './seoCrawl.ts';
import {claimRun,releaseRun} from './operationalGuards.ts';
import {ORGANIC_ORIGIN} from './organicEngine.ts';
import {isLiveCheckoutOrder,validGrossCents} from './monetizationIntegrity.ts';
import crypto from 'node:crypto';
const digest=(v:string)=>crypto.createHash('sha256').update(v).digest('hex').slice(0,32);
const rows=(snap:any)=>snap?.docs?.map((d:any)=>({id:d.id,...d.data()}))||[];
export async function seoGrowthOverview(db:any){
 const reads=await Promise.allSettled([
  db.collection('seo_execution_tasks').orderBy('updatedAt','desc').limit(50).get(),
  db.collection('seo_index_jobs').orderBy('createdAt','desc').limit(50).get(),
  db.collection('seo_search_history').orderBy('checkedAt','desc').limit(100).get(),
  db.collection('organic_config').doc('search').get(),
  db.collection('commercial_serp_research').orderBy('checkedAt','desc').limit(12).get(),
  crawlOverview(db),
  db.collection('seo_crux').orderBy('checkedAt','desc').limit(20).get(),
  db.collection('seo_url_inspection').orderBy('checkedAt','desc').limit(30).get(),
  db.collection('seo_growth_snapshots').orderBy('day','desc').limit(90).get(),
  db.collection('automation_health').doc('organic-cron').get(),
  db.collection('seo_comparison_windows').limit(3).get(),
  db.collection('seo_daily_event_rollups').orderBy('day','desc').limit(180).get()
 ]);
 const get=(i:number):any=>reads[i].status==='fulfilled'?(reads[i] as PromiseFulfilledResult<any>).value:null;
 return {tasks:rows(get(0)),indexJobs:rows(get(1)),history:compareHistory(rows(get(2))),keywords:keywordInsights(get(3)?.data()),competitorRuns:rows(get(4)).map((r:any)=>({id:r.id,query:r.query,market:r.market,checkedAt:r.checkedAt,mode:r.mode,results:r.results||[]})),crawl:get(5),crux:rows(get(6)),inspection:rows(get(7)),growthHistory:rows(get(8)),heartbeat:get(9)?.data()||null,comparisonWindows:rows(get(10)),dailyEvents:rows(get(11)).map(({cursor,...r}:any)=>r),partial:reads.some(r=>r.status==='rejected'),limits:{tasks:50,indexJobs:50,searchWindows:100,competitorRuns:12},note:'Bounded data, not full historical ledger. Search demand ideas require research; SERP snippets are not verified competitor gaps.'};
}
export async function seoRevenueSnapshot(db:any,now=new Date()){
 const day=now.toISOString().slice(0,10);
 const [growth,traffic,orders,funnels]=await Promise.all([getGrowthDiagnostics(db),getTrafficAutopilotOverview(db),db.collection('revenue_orders').orderBy('createdAt','desc').limit(500).get(),getFunnelExperiments(db)]);
 const from=now.getTime()-28*86400000,byCampaign=new Map<string,any>();
 for(const doc of orders.docs){
  const o={...doc.data(),id:doc.id},date=Date.parse(o.createdAt);
  if(!Number.isFinite(date)||date<from||date>now.getTime()||!isLiveCheckoutOrder(o)||o.status!=='paid'||o.currency!=='USD'||!validGrossCents(o.grossAmountCents))continue;
  const source=String(o.source||'unknown').slice(0,80),campaign=String(o.campaign||'unattributed').slice(0,120),key=JSON.stringify([source,campaign]);
  const r=byCampaign.get(key)||{source,campaign,orders:0,grossUsd:0};r.orders++;r.grossUsd=Math.round((r.grossUsd+o.grossAmountCents/100)*100)/100;byCampaign.set(key,r);
 }
 const performance=traffic.performance;
 const data={day,generatedAt:now.toISOString(),period:growth.period,measurement:growth.measurement,search:growth.search.totals||null,affiliatePages:performance?.pages?.slice(0,30)||[],affiliateCheckedAt:performance?.generatedAt||null,affiliateCapped:performance?.capped===true,productCampaigns:[...byCampaign.values()].sort((a,b)=>b.grossUsd-a.grossUsd).slice(0,50),ordersCapped:orders.size>=500,funnels:funnels.experiments.map((e:any)=>({page:e.page,status:e.status,report:e.report||null,purchaseAttribution:e.purchaseAttribution||null})),note:'Rolling 28-day samples. Do not sum consecutive snapshots. Campaign-tagged orders are not attributed to an originating article without matching identifiers.'};
 await db.collection('seo_growth_snapshots').doc(day).set(data);return data;
}
export async function inspectSearchUrl(db:any,path:string){
 if(!await externalAllowed(db))throw Error('External requests paused.');
 const clean=sitePath(path);if(!clean)throw Error('Choose a first-party URL.');
 let fallback:any={};try{fallback=JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY||'{}');}catch{}
 const email=process.env.GSC_CLIENT_EMAIL||process.env.GOOGLE_CLIENT_EMAIL;
 const key=process.env.GSC_PRIVATE_KEY||process.env.GOOGLE_PRIVATE_KEY;
 const clientEmail=email||(!key?fallback.client_email:undefined),privateKey=key||(!email?fallback.private_key:undefined);
 if(!clientEmail||!privateKey)throw Error('Search Console credentials unavailable.');
 const lease=await claimRun(db,'seo-url-inspect-'+digest(clean),60000);if(!lease)throw Error('Inspection already running.');
 try{
  const ref=db.collection('seo_url_inspection').doc(digest(clean));const prior=(await ref.get()).data();
  if(prior?.checkedAt&&Date.now()-Date.parse(prior.checkedAt)<86400000)return prior;
  const settings=(await db.collection('organic_config').doc('settings').get()).data();
  const siteUrl=settings?.siteUrl||process.env.GSC_SITE_URL||ORGANIC_ORIGIN+'/';
  const auth=new google.auth.JWT({email:clientEmail,key:String(privateKey).replace(/\\n/g,'\n'),scopes:['https://www.googleapis.com/auth/webmasters.readonly']});
  const client=google.searchconsole({version:'v1',auth});
  const res=await client.urlInspection.index.inspect({requestBody:{inspectionUrl:ORGANIC_ORIGIN+clean,siteUrl,languageCode:'en'}},{timeout:12000,retry:false});
  const idx=res.data.inspectionResult?.indexStatusResult;
  const row={path:clean,checkedAt:new Date().toISOString(),verdict:idx?.verdict||null,coverageState:idx?.coverageState||null,indexingState:idx?.indexingState||null,lastCrawlTime:idx?.lastCrawlTime||null,googleCanonical:idx?.googleCanonical||null,userCanonical:idx?.userCanonical||null,note:'Google-reported last indexed state, not a live test or indexing request.'};await ref.set(row);return row;
 }finally{await releaseRun(db,lease);}
}

export async function refreshSearchWindow(db:any,days:unknown){
 if(days!==7&&days!==28&&days!==90)throw Error('Select 7, 28 or 90 days.');
 if(!await externalAllowed(db))throw Error('External requests paused.');
 const ref=db.collection('seo_comparison_windows').doc(String(days));
 const lease=await claimRun(db,'seo-window-'+days,90000);if(!lease)throw Error('Report already running.');
 try{
  const prior=(await ref.get()).data();
  if(prior?.checkedAt&&Date.now()-Date.parse(prior.checkedAt)<86400000)return prior;
  const config=(await db.collection('organic_config').doc('settings').get()).data();
  const [current,previous]=await Promise.all([getLiveSearchConsoleData(config?.siteUrl,{days}),getLiveSearchConsoleData(config?.siteUrl,{days,offset:days})]);
  if(!current.isLiveGsc||!previous.isLiveGsc||!current.period||!previous.period)throw Error('Search Console comparison unavailable.');
  const report=compareHistory([{period:current.period,totals:current.totals||{}},{period:previous.period,totals:previous.totals||{}}]);
  const data={days,checkedAt:new Date().toISOString(),current:{period:current.period,totals:current.totals||null},previous:{period:previous.period,totals:previous.totals||null},delta:report.delta,source:'google_search_console_api',note:'Equal-length, non-overlapping inclusive dates. Null means unavailable; search clicks are not pageviews.'};
  await ref.set(data);return data;
 }finally{await releaseRun(db,lease);}
}
