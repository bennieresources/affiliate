// Executed only after the user clicks Capture page. No persistent content script.
// This function must be self-contained for chrome.scripting.executeScript.
export function extractPage(){
 const clean=(v,n=160)=>String(v||'').replace(/\s+/g,' ').trim().slice(0,n);
 const path=location.pathname;
 if(location.protocol!=='https:'||/(?:^|\/)(?:account|accounts|login|logout|signin|sign-in|settings|profile|checkout|cart|orders|payments|billing|messages|inbox|admin|oauth|auth|password|reset|token|api)(?:\/|$)/i.test(path))throw Error('Choose a public product or research page.');
 const h=location.hostname.toLowerCase(),is=d=>h===d||h.endsWith('.'+d);
 const map=[['clickbank.com','clickbank'],['warriorplus.com','warriorplus'],['jvzoo.com','jvzoo'],['digistore24.com','digistore24'],['partnerstack.com','partnerstack'],['impact.com','impact'],['awin.com','awin'],['cj.com','cj'],['etsy.com','etsy'],['producthunt.com','producthunt'],['appsumo.com','appsumo']];
 const platform=map.find(([d])=>is(d))?.[1]||(/(^|\.)amazon\.(?:com|co\.uk|de|ca|com\.au|sg|in|co\.jp)$/.test(h)?'amazon':'website');
 const publicUrl=v=>{try{const u=new URL(v,location.href);if(u.protocol!=='https:'||u.username||u.password||u.port||!u.hostname.includes('.')||/(?:^|\/)(?:login|account|checkout|admin|api|cart|orders|auth|token|oauth|payments)(?:\/|$)/i.test(decodeURIComponent(u.pathname)))return null;u.search='';u.hash='';return u.href;}catch{return null;}};
 const meta=name=>document.querySelector('meta[property="'+name+'"],meta[name="'+name+'"]')?.content||'';
 const visible=el=>!!el&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
 const first=selectors=>{for(const selector of selectors){const el=document.querySelector(selector);if(visible(el)&&clean(el.textContent))return clean(el.textContent,300);}return '';};
 const title=first(['h1','#productTitle','[data-buy-box-listing-title]'])||clean(document.title,180);
 const metrics={};
 // Only displayed values with literal labels; no hidden account fields, private API calls or inferred figures.
 const labels={gravity:/^gravity(?: score)?\s*[:–-]\s*(.+)$/i,averagePayout:/^(?:avg\.? payout|average payout|avg\.? \$\/conversion|avg\.? \$\/sale)\s*[:–-]\s*(.+)$/i,epc:/^(?:epc|earnings per click)\s*[:–-]\s*(.+)$/i,conversionRate:/^(?:conversion rate|cvr)\s*[:–-]\s*(.+)$/i,refundRate:/^refund rate\s*[:–-]\s*(.+)$/i,rebill:/^(?:rebill|avg\.? rebill)\s*[:–-]\s*(.+)$/i,commissionTerms:/^(?:commission|commission rate|payout)\s*[:–-]\s*(.+)$/i,launchDate:/^launch date\s*[:–-]\s*(.+)$/i};
 if(['clickbank','warriorplus','jvzoo','digistore24','partnerstack','impact','awin','cj'].includes(platform)){
  // Select individual offer detail pages; never enumerate an entire marketplace.
  for(const el of Array.from(document.querySelectorAll('dt,th,td,li,p,[data-stat]')).slice(0,700)){
   if(!visible(el))continue;let value=clean(el.innerText,220);
   if(el.tagName==='DT'&&el.nextElementSibling?.tagName==='DD'&&visible(el.nextElementSibling))value+=': '+clean(el.nextElementSibling.innerText,120);
   if(el.tagName==='TH'&&el.nextElementSibling?.tagName==='TD'&&visible(el.nextElementSibling))value+=': '+clean(el.nextElementSibling.innerText,120);
   for(const [key,re] of Object.entries(labels)){const m=value.match(re);if(m&&!metrics[key])metrics[key]=clean(m[1],120);}
  }
 }
 if(platform==='etsy'){metrics.price=first(['[data-buy-box-region] [data-selector="price-only"]','[data-buy-box-region] .wt-text-title-larger','[data-buy-box-region] .wt-text-title-03']);metrics.rating=first(['[data-reviews-rating]','[data-rating]']);metrics.seller=first(['[data-shop-name]','[data-seller-name]']);}
 if(platform==='amazon'){metrics.price=first(['#corePrice_feature_div .a-offscreen','#corePriceDisplay_desktop_feature_div .a-price','#priceblock_ourprice']);metrics.rating=first(['#acrPopover .a-icon-alt','#averageCustomerReviews']);metrics.reviewCount=first(['#acrCustomerReviewText']);metrics.format=first(['#format .a-color-base','#productSubtitle']);}
 if(!metrics.price)metrics.price=first(['[itemprop="price"]','[data-product-price]']);
 const merchantMap=[['clickfunnels.com','clickfunnels'],['systeme.io','systeme-io'],['gohighlevel.com','highlevel'],['highlevel.com','highlevel'],['hostinger.com','hostinger'],['shopify.com','shopify'],['printify.com','printify'],['make.com','make'],['mailerlite.com','mailerlite']];
 const program=merchantMap.find(([d])=>is(d))?.[1]||'';
 const headings=Array.from(document.querySelectorAll('h2,h3')).filter(visible).slice(0,12).map(el=>clean(el.innerText)).filter(Boolean);
 const links=[...new Set(Array.from(document.querySelectorAll('a[href]')).filter(visible).slice(0,250).map(a=>publicUrl(a.href)).filter(u=>u&&new URL(u).hostname!==h))].slice(0,12);
 const ctas=Array.from(document.querySelectorAll('a[href]')).filter(visible).slice(0,250).flatMap(a=>{const url=publicUrl(a.href),label=clean(a.innerText||a.getAttribute('aria-label'),120);if(!url||!label||new URL(url).hostname===h)return [];const placement=a.closest('header,nav')?'navigation':a.closest('footer')?'footer':a.closest('aside')?'sidebar':'content';return [{url,label,placement}];}).slice(0,12);
 return {url:publicUrl(location.href),title:clean(title,180),description:clean(meta('og:description')||meta('description'),500),headings,links,ctas,metrics:Object.fromEntries(Object.entries(metrics).filter(([,v])=>v)),program,kind:platform==='etsy'?'digital-product':platform==='amazon'?'book':program||platform!=='website'?'offer':'source',platform};
}
