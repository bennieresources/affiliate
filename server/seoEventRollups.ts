import {FieldPath,FieldValue,Timestamp} from 'firebase-admin/firestore';
import {createHash} from 'node:crypto';
import {sitePath} from './seoExecution.ts';
export const eventKinds=['views','affiliate_clicks'] as const;
type EventKind=typeof eventKinds[number];
export function dailyBounds(day:string,now=new Date()){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day))throw Error('Choose a UTC date.');
 const start=new Date(day+'T00:00:00.000Z'),end=new Date(start.getTime()+86400000);
 if(!Number.isFinite(start.getTime())||start.toISOString().slice(0,10)!==day||end>now||now.getTime()-start.getTime()>91*86400000)throw Error('Choose a completed UTC day within the last 90 days.');
 return {start,end};
}
const human=(r:any)=>!/bot|crawl|spider|headless|lighthouse|pagespeed|monitor|curl|wget|postman/i.test(String(r?.userAgent||''));
export function countDailyEvents(rows:any[],kind:EventKind){
 const pages=new Map<string,{path:string;events:number;organicEvents:number}>();
 let events=0,organicEvents=0,excluded=0;
 for(const r of rows){
  const path=sitePath(r.pagePath||r.sourcePage||r.page||'');
  if(!path||!human(r)||(kind==='affiliate_clicks'&&r.isAffiliate!==true)){excluded++;continue;}
  const medium=String(r.utmMedium||'').toLowerCase().trim(),source=String(r.trafficSource||r.acquisitionSource||r.utmSource||'').toLowerCase().trim();
  const organic=!/paid|cpc|ppc|display|sponsored/.test(medium)&&(medium==='organic'||medium==='seo'||/^(google|bing|yahoo|duckduckgo|ecosia|brave|organic|organic-search)$/.test(source));
  const p=pages.get(path)||{path,events:0,organicEvents:0};p.events++;events++;if(organic){p.organicEvents++;organicEvents++;}pages.set(path,p);
 }
 return {events,organicEvents,excluded,pages:[...pages.values()]};
}
export async function rollupDailyEvents(db:any,day:string,kind:EventKind,now=new Date()){
 if(!eventKinds.includes(kind))throw Error('Invalid event kind.');
 const {start,end}=dailyBounds(day,now);
 const ref=db.collection('seo_daily_event_rollups').doc(day+'_'+kind),control=db.collection('affiliate_os').doc('control');
 return db.runTransaction(async(tx:any)=>{
  const settings=(await tx.get(control)).data();if(settings?.killSwitches?.maintenanceMode)throw Error('Maintenance paused.');
  const previous=(await tx.get(ref)).data();
  if(previous?.status==='complete')return previous;
  // Actual writer schema: pageview timestamps are Firestore Timestamps,
  // click timestamps are ISO strings. Do not mix type ranges.
  const startValue=kind==='views'?Timestamp.fromDate(start):start.toISOString(),endValue=kind==='views'?Timestamp.fromDate(end):end.toISOString();
  let query=db.collection(kind==='views'?'tracking_pageviews':'tracking_clicks').where('serverTimestamp','>=',startValue).where('serverTimestamp','<',endValue).orderBy('serverTimestamp','asc').orderBy(FieldPath.documentId(),'asc').limit(150);
  if(previous?.cursor)query=query.startAfter(previous.cursor.timestamp,previous.cursor.id);
  const snap=await tx.get(query),counts=countDailyEvents(snap.docs.map((d:any)=>d.data()),kind),last=snap.docs.at(-1);
  for(const row of counts.pages){const key=createHash('sha256').update(row.path).digest('hex');tx.set(ref.collection('pages').doc(key),{path:row.path,events:FieldValue.increment(row.events),organicEvents:FieldValue.increment(row.organicEvents)},{merge:true});}
  const result={day,kind,status:snap.size<150?'complete':'running',scanned:(previous?.scanned||0)+snap.size,events:(previous?.events||0)+counts.events,organicEvents:(previous?.organicEvents||0)+counts.organicEvents,excluded:(previous?.excluded||0)+counts.excluded,cursor:last?{timestamp:last.data().serverTimestamp,id:last.id}:previous?.cursor||null,updatedAt:now.toISOString(),note:'Stored eligible event documents for the canonical timestamp type. Not unique visitors, independently verified human traffic or revenue; records not stored or legacy timestamp types are excluded.'};
  tx.set(ref,result);return result;
 });
}
export async function rollupDay(db:any,day:string){
 return {day,results:await Promise.all(eventKinds.map(kind=>rollupDailyEvents(db,day,kind)))};
}
