/** Stage evidence is deliberately separate from configuration and commercial results. */
export type StageState='complete'|'skipped'|'failed'|'unavailable';
export function stageResult(value:any,now=new Date()){
 const state:StageState=value==null?'unavailable':['failed','error','rejected','reconciliation_required','unavailable'].includes(value.status)||value.state==='failed'||value.success===false||Number(value.failed||value.result?.failed||0)>0?'failed':value.partial===true?'failed':value.skipped===true||value.waitingForSmtp===true||['skipped','paused','not_configured'].includes(value.status)||['paused','daily_limit'].includes(value.state)?'skipped':'complete';
 const counts:Record<string,number>={};
 for(const key of ['added','requested','returned','actionsQueued','distributionAssetsCreated','newsletterSent','processed','sent','failed','queued']){
  const n=value?.[key]??value?.result?.[key];
  if(typeof n==='number'&&Number.isFinite(n)&&n>=0)counts[key]=n;
 }
 if(Array.isArray(value?.published))counts.published=value.published.length;
 if(Array.isArray(value?.actions))counts.actions=value.actions.length;
 return {state,at:now.toISOString(),counts};
}
export function cycleState(stages:Record<string,ReturnType<typeof stageResult>>){
 return Object.values(stages).some(s=>s.state==='failed'||s.state==='unavailable')?'partial':'complete';
}
export function affiliateAuditRows(programs:any[]){
 const distinct=new Map<string,any>();
 for(const row of programs){const slug=String(row.slug||'').toLowerCase().replace(/^systeme-io$/,'systeme');if(slug)distinct.set(slug,row);}
 return [...distinct.entries()].map(([slug,row])=>({slug,name:row.name||slug,configured:row.isConfigured===true,state:['paused','rejected'].includes(row.approvalStatus)?row.approvalStatus:row.isConfigured===true?'configured':'missing',source:row.configSource||'primary'})).sort((a,b)=>a.slug.localeCompare(b.slug));
}
export function heartbeatState(value:any,now=new Date()){
 const stamp=Date.parse(value?.completedAt||value?.startedAt||'');
 if(!Number.isFinite(stamp)||stamp>now.getTime())return 'unknown';
 if(now.getTime()-stamp>36*3600000)return 'stale';
 if(value.state==='running'&&now.getTime()-stamp>10*60000)return 'interrupted';
 return ['running','complete','partial','failed','skipped'].includes(value.state)?value.state:'unknown';
}
export async function getGrowthCycleHealth(db:any,programs:any[],now=new Date()){
 const [organic,scheduler]=await Promise.allSettled(['organic-cron','scheduler'].map(id=>db.collection('automation_health').doc(id).get()));
 const read=(r:PromiseSettledResult<any>)=>r.status==='fulfilled'?r.value.data()||null:null;
 const o=read(organic),s=read(scheduler);
 return {generatedAt:now.toISOString(),organic:{state:heartbeatState(o,now),stages:o?.stages||{},completedAt:o?.completedAt||null},scheduler:{state:heartbeatState(s,now),stages:s?.stages||{},completedAt:s?.completedAt||null},programs:affiliateAuditRows(programs),note:'Configured referral URLs are not independently verified merchant attribution. Stage completion is execution evidence, not revenue, delivery or ranking proof. Disabled modules remain disabled.'};
}
