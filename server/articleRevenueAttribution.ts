import {isLiveCheckoutOrder,validGrossCents} from './monetizationIntegrity.ts';
import {validSlug} from './organicEngine.ts';

export type RevenueArticle={slug:string;status:string;publishedAt?:string};
export function articleRevenueAttribution(orders:any[],articles:RevenueArticle[],from:number,to:number,capped=false){
 const bySlug=new Map(articles.filter(a=>validSlug(a.slug)&&a.status==='published'&&Number.isFinite(Date.parse(a.publishedAt||''))).map(a=>[a.slug,a]));
 const seen=new Set<string>(),groups=new Map<string,{slug:string;orders:number;grossCents:number}>();
 let matched=0,unmatched=0,excluded=0;
 for(const o of orders){
  const at=Date.parse(o.createdAt);
  if(!isLiveCheckoutOrder(o)||o.livemode!==true||o.status!=='paid'||o.currency!=='USD'||!validGrossCents(o.grossAmountCents)||!Number.isFinite(at)||at<from||at>to||seen.has(o.id)){excluded++;continue;}
  seen.add(o.id);
  const a=o.source==='playbook'&&validSlug(o.campaign)?bySlug.get(o.campaign):undefined;
  if(!a||Date.parse(a.publishedAt!)>at){unmatched++;continue;}
  const row=groups.get(a.slug)||{slug:a.slug,orders:0,grossCents:0};
  row.orders++;row.grossCents+=o.grossAmountCents;groups.set(a.slug,row);matched++;
 }
 return {matched,unmatched,excluded,capped,rows:[...groups.values()].sort((a,b)=>b.grossCents-a.grossCents||a.slug.localeCompare(b.slug)).map(r=>({slug:r.slug,orders:r.orders,grossUsd:r.grossCents/100})),note:'Live paid USD orders with an explicit playbook campaign matching an article published before checkout. Campaign tags are not causal evidence. Refunded and disputed orders are excluded; capped samples are incomplete.'};
}
export async function matchedArticleRevenue(db:any,orders:any[],from:number,to:number,capped:boolean){
 const slugs=[...new Set(orders.filter(o=>o.source==='playbook'&&validSlug(o.campaign)).map(o=>o.campaign as string))];
 const articles:RevenueArticle[]=[];
 // Read only referenced articles, in bounded batches. No full article inventory query.
 for(let i=0;i<slugs.length;i+=50){
  const refs=slugs.slice(i,i+50).map(slug=>db.collection('organic_articles').doc(slug));
  const snaps=await db.getAll(...refs,{fieldMask:['slug','status','publishedAt']});
  for(const snap of snaps){const a=snap.data();if(a?.slug===snap.id)articles.push(a);}
 }
 return articleRevenueAttribution(orders,articles,from,to,capped);
}
