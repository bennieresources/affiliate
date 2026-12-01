import {commercialV2Products} from '../src/data/commercialV2Products.js';
import {getDigitalProductBySlug} from '../src/data/digitalProducts.ts';
import {launchCampaigns,launchSequenceId} from '../src/data/launchCampaigns.js';
import {businessLaunchKits,launchKitPath} from '../src/data/businessLaunchKits.js';
const origin='https://resources.bennietay.com';
const safe=(s:unknown)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export const LAUNCH_NURTURE_SEQUENCES=launchCampaigns.map(c=>{
 const kit=businessLaunchKits.find(k=>k.slug===c.slug)!;
 const paid=kit.paid[1].startsWith('/products/')?getDigitalProductBySlug(kit.paid[1].slice('/products/'.length)):undefined;
 return {id:launchSequenceId(c.slug),name:kit.name+' launch kit · 3 educational emails',isActive:true,steps:c.subject.map((subject,i)=>{
  const url=origin+launchKitPath(c.slug)+'?utm_source=email&utm_medium=nurture&utm_campaign=business_launch_kits&utm_content='+c.slug+'_step_'+(i+1);
  const offerUrl=new URL(kit.paid[1],origin);offerUrl.searchParams.set('utm_source','email');offerUrl.searchParams.set('utm_medium','nurture');offerUrl.searchParams.set('utm_campaign','business_launch_kits');offerUrl.searchParams.set('utm_content',c.slug+'_optional_offer');
  const nextOffer=i!==2?'':paid?'<p><strong>Optional next step:</strong> '+safe(paid.name)+' includes '+paid.sheets+' editable worksheets for USD '+(paid.priceCents/100).toFixed(2)+'. <a href="'+safe(offerUrl.href)+'">See the actual workbook contents and preview</a>. The free workbook is yours either way.</p>':'<p>If the workbook identifies a problem you cannot implement yourself, <a href="'+safe(offerUrl.href)+'">explore scoped implementation services</a>. Availability and fees are agreed separately.</p>';
  const starter=paid&&commercialV2Products.find(p=>p.priceCents===999&&p.freePath===launchKitPath(c.slug));const starterOffer=i===2&&starter?'<p>For a smaller task, <a href="'+safe(origin+'/products/'+starter.slug+'?utm_source=email&utm_medium=nurture&utm_campaign=starter_workbooks')+'">'+safe(starter.name)+'</a> is available for USD '+(starter.priceCents/100).toFixed(2)+'.</p>':'';
  return {delayDays:[1,4,9][i],subject,emailContent:'<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#272b25;line-height:1.7"><p style="font-size:11px;letter-spacing:1.5px;color:#285c45">THE RESOURCE DESK · '+safe(kit.name.toUpperCase())+'</p><h2 style="font-family:Georgia,serif;font-weight:normal">'+safe(subject)+'</h2><p>Hi {{name}},</p><p>'+safe(c.messages[i])+'</p><p><a href="'+safe(url)+'" style="display:inline-block;background:#285c45;color:white;padding:12px 18px;text-decoration:none">Open your free launch kit</a></p>'+nextOffer+starterOffer+'<p style="font-size:13px;color:#535e54">All workbooks are free regardless of purchase. Some qualifying referral links on the site support this publication.</p><hr><p style="font-size:12px">You opted in to relevant educational emails from Bennie Tay Resources. <a href="{{unsubscribe_url}}">Unsubscribe</a>.</p></div>'};
 })};
});
export function isLaunchNurture(id:unknown){return LAUNCH_NURTURE_SEQUENCES.some(s=>s.id===id);}
