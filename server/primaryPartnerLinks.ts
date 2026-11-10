/** Primary merchant links are direct URLs, not cloaked redirects.
 * HighLevel campaign URLs are only active after owner-supplied confirmation.
 * Systeme.io uses the affiliate ID already supplied by the site owner.
 */
export const SYSTEME_REFERRAL_URL = 'https://systeme.io/?sa=sa0023338785d3aed46dc97caea2f27ba53731b15e';
export const HIGHLEVEL_OFFICIAL_URL = 'https://www.gohighlevel.com/';

export function validateHighLevelCustomerReferral(url:unknown): {valid:boolean; reason?:string} {
 if(typeof url!=='string' || url.length<18 || url.length>1800) return {valid:false,reason:'Provide the exact customer signup campaign URL.'};
 let parsed:URL;
 try{ parsed=new URL(url.trim()); }catch{return {valid:false,reason:'The link is not a complete URL.'};}
 if(parsed.protocol!=='https:' || parsed.username || parsed.password) return {valid:false,reason:'The referral must use HTTPS without embedded credentials.'};
 const host=parsed.hostname.toLowerCase();
 if(!['gohighlevel.com','www.gohighlevel.com','go.gohighlevel.com','highlevel.com','www.highlevel.com'].includes(host))
   return {valid:false,reason:'Use a HighLevel customer campaign URL, not an affiliate-portal URL or shortener.'};
 if(host==='affiliate.gohighlevel.com'||parsed.pathname.includes('/login'))return {valid:false,reason:'An affiliate-portal login is not a customer signup referral.'};
 const keys=['fp_ref','sref','ref','referral','affiliate_id','affiliate','ref_id'];
 if(!keys.some(k=>Boolean(parsed.searchParams.get(k)?.trim())))
   return {valid:false,reason:'A tracked customer URL must include its actual affiliate/referral ID.'};
 return {valid:true};
}
export type PrimaryLinkState={highlevel:{url:string;ready:boolean;message:string};systeme:{url:string;ready:boolean;message:string}};
export async function getPrimaryLinkState(db:any):Promise<PrimaryLinkState> {
 let setup:any={};
 try{
   if(db){const snap=await db.collection('admin_settings').doc('public').get();setup=snap.exists?snap.data()?.settings?.primaryHighLevelReferral||{}:{};}
 }catch{ /* Fail closed; normal merchant URL remains available. */ }
 const url=String(setup.url||'').trim();
 const valid=validateHighLevelCustomerReferral(url).valid;
 const ready=Boolean(setup.enabled===true && valid && typeof setup.evidence==='string' && setup.evidence.trim().length>=8);
 return {
  highlevel:{url:ready?url:HIGHLEVEL_OFFICIAL_URL,ready,message:ready?'Owner-attested campaign URL configured':'Awaiting verified customer campaign referral'},
  systeme:{url:SYSTEME_REFERRAL_URL,ready:true,message:'Owner-provided referral format; merchant conversion must be checked in affiliate dashboard'}
 };
}
