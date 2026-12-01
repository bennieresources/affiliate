import {launchCampaigns,launchSequenceId} from '../src/data/launchCampaigns.js';
import {businessLaunchKits,launchKitPath} from '../src/data/businessLaunchKits.js';
const origin='https://resources.bennietay.com';
const safe=(s:unknown)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export const LAUNCH_NURTURE_SEQUENCES=launchCampaigns.map(c=>{
 const kit=businessLaunchKits.find(k=>k.slug===c.slug)!;
 return {id:launchSequenceId(c.slug),name:kit.name+' launch kit · 3 educational emails',isActive:true,steps:c.subject.map((subject,i)=>{
  const url=origin+launchKitPath(c.slug)+'?utm_source=email&utm_medium=nurture&utm_campaign=business_launch_kits&utm_content='+c.slug+'_step_'+(i+1);
  return {delayDays:[1,4,9][i],subject,emailContent:'<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#272b25;line-height:1.7"><p style="font-size:11px;letter-spacing:1.5px;color:#285c45">THE RESOURCE DESK · '+safe(kit.name.toUpperCase())+'</p><h2 style="font-family:Georgia,serif;font-weight:normal">'+safe(subject)+'</h2><p>Hi {{name}},</p><p>'+safe(c.messages[i])+'</p><p><a href="'+safe(url)+'" style="display:inline-block;background:#285c45;color:white;padding:12px 18px;text-decoration:none">Open your free launch kit</a></p><p style="font-size:13px;color:#535e54">All workbooks are free regardless of purchase. Some qualifying referral links on the site support this publication.</p><hr><p style="font-size:12px">You opted in to relevant educational emails from Bennie Tay Resources. <a href="{{unsubscribe_url}}">Unsubscribe</a>.</p></div>'};
 })};
});
export function isLaunchNurture(id:unknown){return LAUNCH_NURTURE_SEQUENCES.some(s=>s.id===id);}
