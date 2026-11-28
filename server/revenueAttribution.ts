export function acquisitionChannel(event:any):string{
 const source=String(event?.trafficSource||event?.acquisitionSource||event?.utmSource||event?.source||'').trim().toLowerCase();
 const medium=String(event?.utmMedium||'').toLowerCase();
 if(/paid|cpc|ppc|display|sponsored/.test(medium))return 'paid';
 if(source==='pinterest')return 'pinterest';
 if(/email|newsletter|^seq_/.test(source)||String(event?.ctaPosition||'').startsWith('email_step_')||String(event?.sourceArticle||'').startsWith('seq_'))return 'email';
 if(/^(seo|google|bing|yahoo|duckduckgo|organic|organic_search|organic-search)$/.test(source)||medium==='organic'||medium==='seo')return 'organic_search';
 return source||'unknown';
}
export function distinctAttributedClicks(rows:any[],clicks:any[]){
 const ids=new Set(clicks.map(c=>String(c.clickId||c.id||'')).filter(Boolean));
 return new Set(rows.map(c=>String(c.clickId||c.subid||'')).filter(id=>id&&ids.has(id))).size;
}
