import crypto from 'node:crypto';
const clean=(v:unknown,n:number)=>typeof v==='string'?v.trim().slice(0,n):'';
export const serviceStages=['new','qualified','booked','won','lost','delivering','completed'] as const;
export function sanitizeCallAttribution(input:any){
 if(input?.analyticsConsent!==true)return {source:'services-page',landingPage:'/services',campaign:''};
 const page=clean(input.landingPage,200);
 return {source:clean(input.trafficSource,100).replace(/[^a-zA-Z0-9_.-]/g,'').toLowerCase()||'services-page',landingPage:/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(page)&&!/^\/(api|admin)(\/|$)/.test(page)?page:'/services',campaign:clean(input.campaign,120).replace(/[^a-zA-Z0-9_.-]/g,'')};
}
export function safeBookingUrl(value:unknown){try{const u=new URL(String(value||''));if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port)return u.href;}catch{}return '';}
export function callDueAt(date:Date){const d=new Date(date);let remaining=2;while(remaining){d.setUTCDate(d.getUTCDate()+1);if(d.getUTCDay()!==0&&d.getUTCDay()!==6)remaining--;}return d.toISOString();}
export async function persistCallApplication(db:any,application:any,submissionId:unknown,now=new Date()){
 if(!db)throw Error('Durable application storage unavailable.');
 const token=clean(submissionId,100);
 const normalized=JSON.stringify([application.email,application.service,application.goal,application.business,application.website,application.budget,application.timeline]);
 const id='svc_'+crypto.createHash('sha256').update((/^[a-zA-Z0-9_-]{16,100}$/.test(token)?token:now.toISOString().slice(0,10))+'|'+normalized).digest('hex').slice(0,32);
 const ref=db.collection('service_applications').doc(id);
 return db.runTransaction(async(tx:any)=>{
  const existing=await tx.get(ref);if(existing.exists)return {record:existing.data(),created:false};
  const record={...application,id,status:'new',estimatedValue:Number(application.estimatedValue)||0,collectedRevenue:0,deliveryHours:0,createdAt:now.toISOString(),updatedAt:now.toISOString(),nextActionAt:callDueAt(now),notification:{admin:'not_attempted',applicant:'not_attempted'}};
  tx.create(ref,record);return {record,created:true};
 });
}
export async function updateCallApplication(db:any,id:string,input:any,now=new Date()){
 if(!/^svc_[a-zA-Z0-9_-]{1,100}$/.test(id))throw Error('Invalid application ID.');
 const changes:Record<string,any>={};
 if(input.status!==undefined){if(!serviceStages.includes(input.status))throw Error('Invalid pipeline status.');changes.status=input.status;}
 for(const field of ['estimatedValue','collectedRevenue','deliveryHours'])if(input[field]!==undefined){const n=Number(input[field]);if(!Number.isFinite(n)||n<0||n>1e9)throw Error('Invalid numeric field.');changes[field]=n;}
 if(input.nextActionAt!==undefined){const dt=Date.parse(input.nextActionAt);if(!Number.isFinite(dt))throw Error('Invalid follow-up date.');changes.nextActionAt=new Date(dt).toISOString();}
 if(input.followUpNote!==undefined){const note=clean(input.followUpNote,500);if(note.length<10)throw Error('Record a meaningful follow-up note.');changes.followUpNote=note;changes.lastReviewedAt=now.toISOString();if(!changes.nextActionAt)changes.nextActionAt=callDueAt(now);}
 if(!Object.keys(changes).length)throw Error('No supported change.');
 const ref=db.collection('service_applications').doc(id);
 return db.runTransaction(async(tx:any)=>{const old=await tx.get(ref);if(!old.exists)throw Error('Application not found.');const row=old.data();const update:Record<string,any>={...changes,updatedAt:now.toISOString()};if(changes.status&&changes.status!==row.status){update.statusChangedAt=now.toISOString();if(changes.status==='booked')update.bookedAt=now.toISOString();if(changes.status==='won')update.wonAt=now.toISOString();}tx.update(ref,update);return {...row,...update};});
}
export function summarizeCalls(rows:any[],now=new Date()){
 const open=rows.filter(r=>['new','qualified','booked','won','delivering'].includes(r.status||'new'));
 const overdue=open.filter(r=>{const due=Date.parse(r.nextActionAt||'');if(Number.isFinite(due))return due<=now.getTime();const created=Date.parse(r.createdAt||'');return Number.isFinite(created)&&Date.parse(callDueAt(new Date(created)))<=now.getTime();});
 const numeric=(v:any)=>Number.isFinite(Number(v))&&Number(v)>=0?Number(v):0;
 const bySource:Record<string,{applications:number;booked:number;won:number;recordedCollected:number}>=Object.create(null);
 for(const r of rows){const source=clean(r.source,100)||'unknown';const b=bySource[source]??={applications:0,booked:0,won:0,recordedCollected:0};b.applications++;if(r.bookedAt||r.status==='booked')b.booked++;if(r.wonAt||['won','delivering','completed'].includes(r.status))b.won++;b.recordedCollected+=numeric(r.collectedRevenue);}
 return {applications:rows.length,open:open.length,overdue:overdue.length,booked:rows.filter(r=>r.bookedAt||r.status==='booked').length,won:rows.filter(r=>r.wonAt||['won','delivering','completed'].includes(r.status)).length,recordedCollected:rows.reduce((n,r)=>n+numeric(r.collectedRevenue),0),bySource,followUps:[...open].sort((a,b)=>String(a.nextActionAt||a.createdAt).localeCompare(String(b.nextActionAt||b.createdAt))).slice(0,50).map(r=>({id:r.id,name:r.name,email:r.email,service:r.service,source:r.source,campaign:r.campaign||'',status:r.status||'new',nextActionAt:r.nextActionAt||null,createdAt:r.createdAt,notification:r.notification||null,followUpNote:r.followUpNote||'',overdue:overdue.includes(r)}))};
}
export async function getCallsOverview(db:any){
 const [s,settings]=await Promise.all([db.collection('service_applications').orderBy('createdAt','desc').limit(250).get(),db.collection('admin_settings').doc('public').get()]);
 return {...summarizeCalls(s.docs.map((d:any)=>({...d.data(),id:d.id}))),capped:s.size>=250,bookingConfigured:!!safeBookingUrl(settings.data()?.settings?.serviceBookingUrl),checkedAt:new Date().toISOString(),note:'Sampled application pipeline. Booked/won are owner-confirmed statuses, collected values are owner-entered and not verified payments. Follow-up queue is internal only, not automated outreach. Due dates count two UTC weekdays; local public holidays are not included.'};
}
