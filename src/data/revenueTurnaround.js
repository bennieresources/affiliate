export const revenuePaths=[
{id:'pod',label:'ETSY & PRINT ON DEMAND',title:'Keep more of each order',description:'Calculate contribution and compare product prices before buying ads.',free:'/pod-profit-calculator',freeLabel:'Calculate profit free',paid:'/products/pod-margin-starter',paidLabel:'Margin workbook · $9.99',next:'/products/etsy-pod-pricing',nextLabel:'Complete pricing pack · $29'},
{id:'creator',label:'AUTHORS & DIGITAL CREATORS',title:'Plan a profitable release',description:'Check royalties or digital product pricing before investing in a launch.',free:'/kdp-royalty-calculator',freeLabel:'Calculate book royalties',paid:'/products/kdp-book-budget-starter',paidLabel:'Book budget workbook · $9.99',next:'/products/creator-launch-bundle',nextLabel:'Creator planning bundle · $32',extra:'/digital-product-pricing-calculator',extraLabel:'Digital product pricing',extraPaid:'/products/digital-offer-starter',extraPaidLabel:'Digital offer workbook · $9.99'},
{id:'service',label:'STORE & WEBSITE OWNERS',title:'Find what is stopping sales',description:'Request a review of one existing listing or landing page with three prioritized fixes. Scope confirmed before payment.',free:'/decisions/etsy-listing-conversion-audit',freeLabel:'Read the self-audit guide',paid:'/services?service=focused-audit#apply',paidLabel:'Request a $99 focused audit',next:'/services',nextLabel:'Compare implementation services'}];
export const revenueFunnelId=(value)=>typeof value==='string'&&['pod','creator','service','crm'].includes(value)?value:'';
export function revenueCampaign(funnel,externalCampaign){const id=revenueFunnelId(funnel);const c=typeof externalCampaign==='string'?externalCampaign.trim().slice(0,90):'';const prefix='revenue_v1_'+id;return id?(c===prefix||c.startsWith(prefix+'__')?c:prefix+(c?'__'+c:'')):c||'digital_products';}
export function revenueHref(path,funnel){const url=new URL(path,'https://resources.bennietay.com');if(url.origin!=='https://resources.bennietay.com')throw Error('Internal link required');url.searchParams.set('rt',revenueFunnelId(funnel));return url.pathname+url.search+url.hash;}

// Read only consented attribution; internal navigation must not replace first touch.
export function revenueAcquisition(params, storage, consent) {
 const get=(key)=>{try{return storage?.getItem(key)||'';}catch{return '';}};
 return {source:consent?(get('bt_utm_source')||get('traffic_source')||params.get('utm_source')||'site'):'site',externalCampaign:consent?(get('bt_utm_campaign')||params.get('utm_campaign')||''):''};
}
export function revenueCampaignLink(path,funnel,source,campaign,content) {
 const url=new URL(revenueHref(path,funnel),'https://resources.bennietay.com');
 if(!['pinterest','youtube','x','linkedin','outreach'].includes(source))throw Error('Unsupported campaign source');
 url.searchParams.set('utm_source',source);url.searchParams.set('utm_medium',source==='outreach'?'referral':'organic_social');
 url.searchParams.set('utm_campaign',String(campaign).trim().slice(0,90));url.searchParams.set('utm_content',String(content).trim().slice(0,90));return url.href;
}
