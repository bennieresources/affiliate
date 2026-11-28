import {expansionSlugs,expansionProgram} from '../src/data/affiliateExpansion.ts';
// Evidence and prioritization are deliberately separate from traffic or revenue forecasts.
export type KeywordEvidence={query:string;market:string;source:string;sourceUrl:string;observedAt:string;volume:number|null;difficulty:number|null;cpcUsd:number|null;competitors:{url:string;gap:string}[];notes:string};
export type Offer={slug:string;name:string;url:string;category:string;observedAt:string;notes:string};
export type Candidate={id:string;slug:string;title:string;query:string;program:string;intent:'transactional'|'commercial'|'informational';format:string;effort:1|2|3;destination:string;editorialId?:string;covered?:boolean};
export const key=(s:string)=>s.trim().toLowerCase().replace(/\s+/g,' ');
const str=(v:unknown,max:number)=>typeof v==='string'?v.trim().slice(0,max):'';
export function safeHttps(v:unknown){
 const value=str(v,1000);try{const url=new URL(value);if(url.protocol==='https:'&&!url.username&&!url.password&&url.hostname.includes('.'))return url.toString();}catch{}throw new Error('Provide a public HTTPS source URL.');
}
function date(v:unknown,now:Date){
 const value=str(v,10), parsed=Date.parse(value);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(parsed)||new Date(parsed).toISOString().slice(0,10)!==value||parsed>now.getTime())throw new Error('Provide a valid evidence date, not in the future.');
 return value;
}
function metric(v:unknown,max:number,integer=false):number|null{
 if(v===null||v===undefined||v==='')return null;
 if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>max||(integer&&!Number.isInteger(v)))throw new Error('Invalid numeric evidence metric.');
 return v;
}
export function validateKeyword(input:any,now=new Date()):KeywordEvidence{
 const query=str(input?.query,150),market=str(input?.market,2).toUpperCase(),source=str(input?.source,80);
 if(query.length<3||!['US','GB','CA','AU','MY','SG','WW'].includes(market)||!source)throw new Error('Query, market and named source are required.');
 if(input.competitors!==undefined&&(!Array.isArray(input.competitors)||input.competitors.length>10))throw new Error('Provide up to 10 competitor observations.');
 const competitors=(input.competitors||[]).map((c:any)=>({url:safeHttps(c.url),gap:str(c.gap,500)}));
 if(competitors.some((c:any)=>!c.gap))throw new Error('Describe the observed competitor gap.');
 return {query,market,source,sourceUrl:safeHttps(input.sourceUrl),observedAt:date(input.observedAt,now),
 volume:metric(input.volume,1e9,true),difficulty:metric(input.difficulty,100),cpcUsd:metric(input.cpcUsd,1e5),competitors,notes:str(input.notes,1500)};
}
export function validateOffer(input:any,now=new Date()):Offer{
 const slug=str(input?.slug,80),name=str(input?.name,100),category=str(input?.category,100);
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||!name||!category)throw new Error('Provide an offer slug, name and category.');
 return {slug,name,category,url:safeHttps(input.url),observedAt:date(input.observedAt,now),notes:str(input.notes,1500)};
}
export function scoreOpportunity(c:Candidate,evidence:KeywordEvidence[],search:any,program:any,now=new Date()){
 const matching=evidence.filter(e=>key(e.query)===key(c.query));
 const days=(d:string)=> (now.getTime()-Date.parse(d))/86400000;
 const fresh=matching.filter(e=>days(e.observedAt)>=0&&days(e.observedAt)<=90);
 const validGsc=search?.isLiveGsc===true&&search?.source==='google_search_console_api'&&days(search.checkedAt)>=0&&days(search.checkedAt)<=7;
 const gscRows=validGsc&&Array.isArray(search.opportunities)?search.opportunities.filter((r:any)=>key(String(r.query||''))===key(c.query)):[];
 // GSC counts are observed site impressions, NOT search volume.
 const impressions=gscRows.length?gscRows.reduce((n:number,r:any)=>n+Math.max(0,Number(r.impressions)||0),0):null;
 const existingPages=[...new Set<string>(gscRows.map((r:any)=>String(r.page||'')).filter(Boolean))];
 const demand=fresh.some(e=>e.volume!==null&&e.volume>0)||(impressions!==null&&impressions>0);
 const competitor=fresh.some(e=>e.competitors.length>0);
 // Do not combine demand in one market with a competitor gap in another.
 const validatedMarkets=[...new Set(fresh.filter(e=>e.volume!==null&&e.volume>0).map(e=>e.market))].filter(m=>fresh.some(e=>e.market===m&&e.competitors.length>0));
 const aligned=validatedMarkets.length>0;
 const owned=['owned-kdp','owned-digital'].includes(c.program);
 const approved=owned?program?.ownedCheckoutReady===true:program?.isConfigured===true&&program?.approvalStatus==='approved'&&!!String(program.verificationEvidence||'').trim();
 const blocked=program?.approvalStatus==='paused'||program?.approvalStatus==='rejected';
 // Volume and difficulty contribute bounded heuristic points; missing data receives no inferred values.
 const volumes=fresh.filter(e=>e.volume!==null&&e.volume>0).map(e=>e.volume!);
 const peakVolume=volumes.length?Math.max(...volumes):null;
 const difficulties=fresh.filter(e=>e.difficulty!==null&&e.volume!==null&&e.volume>0).map(e=>e.difficulty!);
 const bestKd=difficulties.length?Math.min(...difficulties):null;
 const demandPoints=peakVolume!==null?Math.min(25,10+Math.round(Math.log10(peakVolume+1)*5)):demand?10:0;
 const competitionPoints=(competitor?12:0)+(bestKd!==null?Math.round(8*(100-bestKd)/100):0);
 const components={intent:c.intent==='transactional'?20:c.intent==='commercial'?16:6,
  demand:demandPoints,competitor:competitionPoints,monetization:approved?25:0,effort:c.effort===1?10:c.effort===2?6:2};
 const score=Object.values(components).reduce((a,b)=>a+b,0);
 const reasons:string[]=[];
 if(c.covered)reasons.push('Existing coverage or editorial brief: improve rather than duplicate.');
 if(existingPages.length)reasons.push('Search Console already associates this query with an existing URL; review that page first.');
 if(!demand)reasons.push('Fresh positive demand evidence missing.');
 if(!competitor)reasons.push('Fresh competitor gap research missing.');
 if(demand&&competitor&&!aligned&&!existingPages.length)reasons.push('Demand and competitor evidence must describe the same market.');
 if(!approved&&c.program)reasons.push(owned?'Owned product checkout is not configured.':blocked?'Affiliate program paused or rejected.':'Merchant approval evidence and valid referral configuration required.');
 const status=c.covered||existingPages.length?'review_existing':blocked?'blocked':aligned&&approved?'ready_for_brief':'research_required';
 return {...c,score,components,status,reasons,merchantStatus:owned?(approved?'owned_checkout_ready':'owned_checkout_unavailable'):program?.approvalStatus||'unverified',merchantConfigured:owned?approved:program?.isConfigured===true,
 validatedMarkets,evidence:matching,gsc:impressions===null?null:{impressions,checkedAt:search.checkedAt,period:search.period||null,pages:existingPages},freshEvidenceCount:fresh.length};
}

export function validateCandidate(input:any):Candidate{
 const slug=str(input?.slug,80),title=str(input?.title,100),query=str(input?.query,150),program=str(input?.program,40);
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||title.length<15||query.length<3)throw new Error('Provide a lower-case slug, title and focused query.');
 if(!['printify','printful','shopify','leadpages','hostinger','bluehost','everbee','erank','owned-kdp','owned-digital','highlevel','systeme-io',...expansionSlugs].includes(program))throw new Error('Select a supported editorial program.');
 if(!['transactional','commercial','informational'].includes(input.intent)||![1,2,3].includes(input.effort))throw new Error('Select intent and effort.');
 const format=str(input.format,50);
 if(!format)throw new Error('Provide the proposed content format.');
 return {id:'custom_'+slug,slug,title,query,program,intent:input.intent,format,effort:input.effort,destination:program==='owned-kdp'?'/products/kdp-publishing-planner':program==='owned-digital'?'/products/digital-product-launch-planner':program==='highlevel'?'/decisions/highlevel-pricing-total-cost':program==='systeme-io'?'/decisions/systeme-io-free-vs-paid':expansionProgram(program)?'/learn/'+slug:'/'+program};
}
