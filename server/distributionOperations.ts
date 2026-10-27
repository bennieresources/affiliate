// Distribution handoff with authenticated, explicit approval. Never claim
// a third-party post occurred merely because a CSV was downloaded.
export const CHANNELS = ['pinterest', 'x', 'email'] as const;
export const STATUSES = ['ready', 'approved', 'exported', 'published', 'blocked'] as const;
export type DistributionStatus = typeof STATUSES[number];

export function safeDistributionTransition(item: any, next: DistributionStatus, input: any = {}) {
  if (!item || !CHANNELS.includes(item.channel)) throw new Error('Unknown distribution item.');
  if (!STATUSES.includes(next)) throw new Error('Unknown distribution status.');
  const old = String(item.status || 'ready');
  const allowed: Record<string,string[]> = {
    ready:['approved','blocked'], approved:['ready','exported','blocked'],
    exported:['approved','published','blocked'], published:[], blocked:['ready']
  };
  if (!(allowed[old] || []).includes(next)) throw new Error('This status transition is not permitted.');
  if (next === 'approved' && item.channel === 'pinterest' &&
      (!/^\/(images\/[a-z0-9/_-]+\.(png|jpg|jpeg|webp)|og-[a-z0-9-]+\.png)$/i.test(String(input.imagePath || item.imagePath || '')) || input.rightsConfirmed !== true && item.rightsConfirmed !== true)) {
    throw new Error('Pinterest requires an approved first-party image and explicit image-rights confirmation.');
  }
  if (next === 'published') {
    const proof = String(input.publicPostUrl || '').trim();
    let target: URL;
    try { target = new URL(proof); } catch { throw new Error('Add the actual public post URL before marking published.'); }
    if (target.protocol !== 'https:' || target.username || target.password ||
        !(['pinterest.com','www.pinterest.com','pin.it','x.com','twitter.com'].includes(target.hostname))) throw new Error('The public post URL must belong to the selected supported platform.');
    if (item.channel === 'pinterest' && !['pinterest.com','www.pinterest.com','pin.it'].includes(target.hostname)) throw new Error('Use a real Pinterest post URL.');
    if (item.channel === 'x' && !['x.com','twitter.com'].includes(target.hostname)) throw new Error('Use a real X post URL.');
    if (item.channel === 'email') throw new Error('Email campaign delivery must be confirmed by the mail system, not manual social status.');
  }
  return {status:next, ...(next==='approved'?{
    approvedAt:new Date().toISOString(),
    rightsConfirmed:item.rightsConfirmed===true || input.rightsConfirmed===true,
    imagePath:String(input.imagePath || item.imagePath || ''),
    assetStatus:item.channel==='pinterest'?'image_approved':item.assetStatus,
  }:{}), ...(next==='published'?{publicPostUrl:String(input.publicPostUrl).trim(),publishedAt:new Date().toISOString()}:{}),
    statusUpdatedAt:new Date().toISOString()};
}
export function distributionCsv(items: any[]) {
  const columns = ['id','channel','variant','title','copy','destinationUrl','imageUrl','status'];
  const cell = (value: unknown) => {
    let v = String(value ?? '').replace(/\r?\n/g,' ');
    // Mitigate spreadsheet formula injection in CSV imports.
    if (/^[\s]*[=+@-]/.test(v)) v = "'" + v;
    return '"' + v.replace(/"/g,'""') + '"';
  };
  return [columns.map(cell).join(','),...items.map(item=>columns.map(k=>{
    if (k==='imageUrl') return item.imagePath ? 'https://resources.bennietay.com'+item.imagePath : '';
    return item[k];
  }).map(cell).join(','))].join('\r\n')+'\r\n';
}

export function summarizeDistribution(items: any[], performance: {sources?: any[]} = {}) {
  const channels = ['pinterest','x','email'];
  const statusKeys = ['ready','approved','exported','published','blocked'];
  const out = channels.map(channel => {
    const selected = items.filter(item=>item.channel===channel);
    const byStatus: Record<string,number> = Object.fromEntries(statusKeys.map(status=>[status,selected.filter(item=>item.status===status).length]));
    const source = (performance.sources || []).find((row:any)=>row.source===channel) || {};
    return {channel,total:selected.length,...byStatus,
      measuredPageviews:Number(source.pageviews)||0,
      measuredAffiliateClicks:Number(source.affiliateClicks)||0,
      confirmedCommissionsUsd:Number(source.revenue)||0,
      note:'Observed traffic and commissions are source-level, not proof that a particular social post caused an order.'};
  });
  return {channels:out,reviewable:items.filter(item=>['ready','approved'].includes(item.status)).length,
    exportedAwaitingProof:items.filter(item=>item.status==='exported').length,
    verifiedPublished:items.filter(item=>item.status==='published'&&item.publicPostUrl).length,
    methodology:'Distribution statuses are internal workflow records. Only an external post URL confirms a publication. Traffic figures are based on existing first-party attribution; zero may mean missing data.'};
}
