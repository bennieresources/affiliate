import { resolveHostingerLink, type HostingerReferralOverride } from '../src/config/hostingerLink.ts';

/** Primary merchant links are direct URLs, not cloaked redirects.
 * HighLevel campaign URLs are only active after owner-supplied confirmation.
 * Systeme.io uses the affiliate ID already supplied by the site owner.
 */
export const SYSTEME_REFERRAL_URL = 'https://systeme.io/?sa=sa0023338785d3aed46dc97caea2f27ba53731b15e';
export const HIGHLEVEL_OFFICIAL_URL = 'https://www.gohighlevel.com/';
/** Owner confirmed this specific unmodified HighLevel referral URL in chat on 2026-11-10.
 * This does not, by itself, prove that merchant commission attribution succeeds.
 */
export const HIGHLEVEL_OWNER_CONFIRMED_URL = 'https://affiliate.gohighlevel.com?sref=ykdkpr0';

export function validateHighLevelCustomerReferral(url:unknown): {valid:boolean; reason?:string} {
 if(typeof url!=='string' || url.length<18 || url.length>1800) return {valid:false,reason:'Provide the exact customer signup campaign URL.'};
 let parsed:URL;
 try{ parsed=new URL(url.trim()); }catch{return {valid:false,reason:'The link is not a complete URL.'};}
 if(parsed.protocol!=='https:' || parsed.username || parsed.password) return {valid:false,reason:'The referral must use HTTPS without embedded credentials.'};
 // Narrow exception for the owner's exact confirmed link. Do not permit other
 // arbitrary URLs on the affiliate portal hostname.
 if(url.trim()===HIGHLEVEL_OWNER_CONFIRMED_URL)return {valid:true};
 const host=parsed.hostname.toLowerCase();
 if(!['gohighlevel.com','www.gohighlevel.com','go.gohighlevel.com','highlevel.com','www.highlevel.com'].includes(host))
   return {valid:false,reason:'Use a HighLevel customer campaign URL, not an affiliate-portal URL or shortener.'};
 if(host==='affiliate.gohighlevel.com'||parsed.pathname.includes('/login'))return {valid:false,reason:'An affiliate-portal login is not a customer signup referral.'};
 const keys=['fp_ref','sref','ref','referral','affiliate_id','affiliate','ref_id'];
 if(!keys.some(k=>Boolean(parsed.searchParams.get(k)?.trim())))
   return {valid:false,reason:'A tracked customer URL must include its actual affiliate/referral ID.'};
 return {valid:true};
}
export type PrimaryLinkState={highlevel:{url:string;ready:boolean;message:string};systeme:{url:string;ready:boolean;message:string};hostinger:ReturnType<typeof resolveHostingerLink>};
export async function getPrimaryLinkState(db:any):Promise<PrimaryLinkState> {
 let setup:any={};let hasAdminOverride=false;
 let hostingerOverride: HostingerReferralOverride | undefined;
 let hostingerSettingsRead = false;
 let primaryStateRead=!db;let highlevelPaused=false,systemePaused=false;
 try{
   if(db){
     const snap=await db.collection('admin_settings').doc('public').get();
     const data=snap.exists?snap.data()||{}:{};
     const settings=data.settings||{};
     const paused=(v:any)=>['paused','rejected'].includes(v?.approvalStatus);
     highlevelPaused=paused(data.tools?.highlevel);systemePaused=paused(data.tools?.systeme)||paused(data.tools?.['systeme-io']);
     primaryStateRead=true;
     hasAdminOverride=Object.prototype.hasOwnProperty.call(settings,'primaryHighLevelReferral');
     setup=settings.primaryHighLevelReferral||{};
     hostingerOverride = settings.primaryHostingerReferral;
     hostingerSettingsRead = true;
   }
 }catch{ /* Fail closed when an existing database cannot confirm pause state. */ }
 const url=String(setup.url||'').trim();
 const valid=validateHighLevelCustomerReferral(url).valid;
 const configured=Boolean(primaryStateRead&&!highlevelPaused&&hasAdminOverride && setup.enabled===true && valid);
 const ownerDefault=primaryStateRead&&!highlevelPaused&&!hasAdminOverride;
 return {
  highlevel:{
   url:configured?url:ownerDefault?HIGHLEVEL_OWNER_CONFIRMED_URL:HIGHLEVEL_OFFICIAL_URL,
   ready:configured||ownerDefault,
   message:configured?'Owner-enabled referral; merchant attribution not independently verified'
     :ownerDefault?'Owner-confirmed referral URL; merchant attribution not independently verified'
     :'Admin paused the HighLevel referral or its campaign settings require review'
  },
  hostinger: resolveHostingerLink(hostingerOverride, hostingerSettingsRead ? process.env.VITE_HOSTINGER_REFERRAL_URL : ''),
  systeme:{url:primaryStateRead&&!systemePaused?SYSTEME_REFERRAL_URL:'https://systeme.io/',ready:primaryStateRead&&!systemePaused,message:primaryStateRead&&!systemePaused?'Owner-confirmed referral URL; merchant attribution must be checked in affiliate dashboard':'Referral paused or configuration unavailable'}
 };
}
