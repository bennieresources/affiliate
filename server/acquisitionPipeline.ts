import {businessLaunchKits,launchKitPath} from '../src/data/businessLaunchKits.js';
import {launchCampaigns,campaignMasterPath} from '../src/data/launchCampaigns.js';
import crypto from 'node:crypto';
export const acquisitionAssets=[
 {path:'/decisions/highlevel-pricing-total-cost',title:'HighLevel total CRM cost',description:'Compare platform fees, communication charges and implementation before committing to a CRM.',program:'highlevel',goal:'affiliate'},
 {path:'/decisions/systeme-io-free-vs-paid',title:'Systeme.io free versus paid',description:'Check the funnel and contact limits you actually need before choosing a subscription.',program:'systeme-io',goal:'affiliate'},
 {path:'/printify-premium-calculator',title:'Printify Premium break-even calculator',description:'Use your actual order volume and supplier savings to calculate when a subscription pays for itself.',program:'printify',goal:'affiliate'},
 {path:'/pod-provider-cost-calculator',title:'POD supplier cost comparison',description:'Compare two suppliers using production cost, shipping, recurring fees and actual order volume.',program:'printify',goal:'affiliate'},
 {path:'/kdp-royalty-calculator',title:'KDP royalty calculator',description:'Estimate publishing contribution using your own list price, royalty rate and printing costs.',program:'owned-kdp',goal:'owned'},
 {path:'/digital-product-pricing-calculator',title:'Digital product pricing calculator',description:'Model the selling price, variable fees and contribution required to recover your launch costs.',program:'owned-digital',goal:'owned'},
 {path:'/stack-calculator',title:'Business software stack cost calculator',description:'Compare the recurring cost of software subscriptions and decide which tools are worth keeping.',program:'highlevel',goal:'affiliate'},
 {path:'/services',title:'Website, SEO and funnel implementation',description:'Request a fit review for a defined website, store launch or conversion project.',program:null,goal:'calls'}
] as const;
const origin='https://resources.bennietay.com';
export function isAcquisitionPath(path:string){return acquisitionAssets.some(p=>p.path===path)||businessLaunchKits.some(k=>launchKitPath(k.slug)===path);}
export function distributionPath(url:string){
 const u=new URL(url);
 if(u.origin!==origin||u.username||u.password||u.hash||(!/^\/learn\/[a-z0-9-]+$/.test(u.pathname)&&!isAcquisitionPath(u.pathname)))throw Error('Choose an approved first-party acquisition destination.');
 return u.pathname;
}
export async function assertDistributionDestination(tx:any,db:any,draft:any){
 const path=distributionPath(draft.destinationUrl);
 if(draft.destinationType==='static'){
  if(draft.destinationPath!==path||!isAcquisitionPath(path))throw Error('Static destination does not match the curated acquisition asset.');
 }else{
  if(path!=='/learn/'+draft.articleSlug)throw Error('Destination does not match the article.');
  const article=(await tx.get(db.collection('organic_articles').doc(draft.articleSlug))).data();
  if(article?.status!=='published')throw Error('Article is not published.');
 }
 return path;
}
export function buildStaticDistribution(now=new Date()){
 const existing=acquisitionAssets.flatMap(a=>['x','pinterest','email'].map(channel=>{
  const id='dist_'+crypto.createHash('sha256').update('static|'+a.path+'|'+channel).digest('hex').slice(0,24);
  const query=new URLSearchParams({utm_source:channel,utm_medium:channel==='email'?'newsletter':'organic_social',utm_campaign:'commercial_acquisition',utm_content:a.path.slice(1).replaceAll('/','_')});
  return {id,version:3,destinationType:'static',destinationPath:a.path,articleSlug:null,program:a.program,goal:a.goal,channel,variant:'decision',title:a.title,copy:a.description,destinationUrl:origin+a.path+'?'+query,assetStatus:channel==='pinterest'?'needs_image':'copy_ready',status:'ready',createdAt:now.toISOString(),updatedAt:now.toISOString()};
 }));
 const launchDrafts=launchCampaigns.flatMap(c=>{const k=businessLaunchKits.find(k=>k.slug===c.slug)!;const path=launchKitPath(c.slug);return ['pinterest','pinterest','pinterest','x','email'].map((channel,i)=>{const index=i<3?i:0;const variant=channel==='pinterest'?'launch_'+(index+1):'launch';const id='dist_'+crypto.createHash('sha256').update('static|'+path+'|'+channel+'|'+variant).digest('hex').slice(0,24);const query=new URLSearchParams({utm_source:channel,utm_medium:channel==='email'?'newsletter':'organic_social',utm_campaign:'business_launch_kits',utm_content:c.slug+'_'+variant});return {id,version:4,destinationType:'static',destinationPath:path,articleSlug:null,program:c.program,goal:c.program==='owned-kdp'?'owned':'affiliate',channel,variant,title:channel==='email'?k.title:c.titles[index],copy:c.copies[index],destinationUrl:origin+path+'?'+query,creativeMaster:channel==='pinterest'?campaignMasterPath(c.slug,index):null,creativeAlt:channel==='pinterest'?c.alt[index]:null,assetStatus:channel==='pinterest'?'master_ready_for_export':'copy_ready',status:'ready',createdAt:now.toISOString(),updatedAt:now.toISOString()};});});
 return [...existing,...launchDrafts];
}
export async function createNewDistribution(db:any,candidates:any[],max:number){
 let created=0;
 // Read existing IDs in bounded parallel chunks; only transactionally write new drafts.
 for(let offset=0;offset<candidates.length&&created<max;offset+=25){
  const chunk=candidates.slice(offset,offset+25);
  const refs=chunk.map(c=>db.collection('traffic_autopilot_distribution').doc(c.id));
  const existing=await Promise.all(refs.map(r=>r.get()));
  for(let i=0;i<chunk.length&&created<max;i++){
   if(existing[i].exists)continue;
   const ref=refs[i],candidate=chunk[i];
   const added=await db.runTransaction(async(tx:any)=>{const old=await tx.get(ref);if(old.exists)return false;tx.create(ref,candidate);return true;});
   if(added)created++;
  }
 }
 return {created,considered:candidates.length};
}
export function dedupeMeasuredClicks(rows:any[]){
 const seen=new Set<string>();return rows.filter(r=>{
  const id=String(r.clickId||r.subId||r.subid||'');
  if(!id)return true;if(seen.has(id))return false;seen.add(id);return true;
 });
}

export function suggestedPinImage(value:unknown){
 if(typeof value!=='string'||!value)return null;
 try{const u=new URL(value,origin);if(u.origin!==origin||u.username||u.password||u.search||u.hash||!/^\/(?:images|assets|pins)\/[a-zA-Z0-9_./-]+\.(png|jpe?g)$/i.test(u.pathname))return null;return u.href;}catch{return null;}
}
