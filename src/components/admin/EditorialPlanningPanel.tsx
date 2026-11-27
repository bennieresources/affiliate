import React, {useEffect,useMemo,useState} from 'react';
import {getAuthHeaders} from '../../services/adminDataService';
import type {OrganicArticle} from '../../types/organic';

type Topic={
  id:string;slug:string;title:string;query:string;cluster:string;program:OrganicArticle['program'];
  audience:string;deliverable:string;headings:string[];sources:{label:string;url:string}[];
  status:'candidate'|'queued'|'covered';score:number;demandStatus:string;
  searchEvidence?:{impressions:number}|null;overlapWith:string|null;
};
type Plan={id:string;slug:string;title:string;query:string;program:OrganicArticle['program'];notes:string;status:string;hasDraft:boolean};
type Queue={id:string;title:string;status:string;hasDraft:boolean};
type Overview={topics:Topic[];queue:Queue[];manualPlans:Plan[];
  summary:{candidates:number;queued:number;covered:number;measured:number};
  settings:{planningEnabled:boolean;maxBriefsPerBatch:number};note:string};

async function api(path:string,body?:unknown){
  const headers=await getAuthHeaders();
  const response=await fetch(path,{method:body===undefined?'GET':'POST',
    headers:{...headers,'Content-Type':'application/json'},cache:'no-store',
    ...(body===undefined?{}:{body:JSON.stringify(body)})});
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||('Request failed ('+response.status+')'));
  return result;
}
const button='rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50';
const field='w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900';
const blank=(now=new Date()):OrganicArticle=>({
  slug:'',title:'',description:'',keyword:'',program:'printify',
  body:'## Who this helps\n\n\n## Decision framework\n\n\n## Evidence and alternatives\n\n\n## Practical next step\n\n',
  sources:[],status:'draft',publishAt:new Date(now.getTime()+86400000).toISOString(),
  updatedAt:'',revision:0
});
const template=(topic:Topic):OrganicArticle=>({
  ...blank(),slug:topic.slug,title:topic.title,keyword:topic.query,program:topic.program,
  description:('A practical decision worksheet for '+topic.audience.toLowerCase()+
    ', with '+topic.deliverable.toLowerCase()+'.').slice(0,200),
  sources:topic.sources,
  body:topic.headings.map(h=>'## '+h+'\n\n').join('\n')
    +'\n## Sources and limitations\n\n'
});
export function EditorialPlanningPanel({onEdit,onChange}:{
  onEdit:(article:OrganicArticle)=>void;onChange:()=>Promise<void>
}){
  const [data,setData]=useState<Overview|null>(null);
  const [selected,setSelected]=useState<string[]>([]);
  const [cluster,setCluster]=useState('All clusters');
  const [busy,setBusy]=useState('');
  const [notice,setNotice]=useState('');
  const [error,setError]=useState('');
  const [manual,setManual]=useState({title:'',slug:'',query:'',program:'printify' as OrganicArticle['program'],notes:''});
  const load=async()=>{
    const next:Overview=await api('/api/editorial-topics');
    setData(next);
    setSelected(current=>current.filter(id=>next.topics.some(t=>t.id===id&&t.status==='candidate')));
  };
  useEffect(()=>{let active=true;api('/api/editorial-topics').then(r=>{if(active)setData(r);})
    .catch(e=>{if(active)setError(e.message);});return()=>{active=false};},[]);
  const act=async(id:string,fn:()=>Promise<any>,message:(r:any)=>string)=>{
    setBusy(id);setError('');setNotice('');
    try{const result=await fn();await load();await onChange();setNotice(message(result));}
    catch(e:any){setError(e?.message||'Action failed.');}
    finally{setBusy('');}
  };
  const clusters=useMemo(()=>['All clusters',...new Set((data?.topics||[]).map(t=>t.cluster))],[data]);
  const topics=(data?.topics||[]).filter(t=>cluster==='All clusters'||t.cluster===cluster);
  const makePlan=async()=>{
    const title=manual.title.trim(),slug=manual.slug.trim();
    if(!title||!slug)throw new Error('Enter a title and a lower-case slug.');
    return api('/api/editorial-manual-plan',{...manual,title,slug});
  };
  const onManualDraft=(plan:Plan)=>{
    onEdit({...blank(),slug:plan.slug,title:plan.title,
      keyword:plan.query,program:plan.program,
      body:'## Reader problem\n\n'+plan.notes+'\n\n## Original findings\n\n\n## Buyer decision framework\n\n\n## Trade-offs and alternatives\n\n\n## Practical next step\n\n'});
  };
  const generate=async(item:Queue|Plan)=>{
    await act('ai-'+item.id,()=>api('/api/affiliate-os/content/'+encodeURIComponent(item.id)+'/generate-ai-draft',{}),
      result=>result?.result?.organicDraftSaved
        ?'AI draft saved to the article queue. Open it below and review every claim.'
        :'AI draft prepared in Affiliate OS. Review it there if the article could not sync.');
  };
  return <section className="rounded-2xl border border-indigo-200 bg-white p-5 sm:p-6 space-y-4">
    <div className="flex flex-wrap justify-between gap-2">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Content production</p>
        <h3 className="mt-1 text-xl font-black">Editorial calendar & topic planner</h3>
        <p className="text-sm text-slate-500">Research ideas, manually planned content and AI drafting feed one reviewed article library. No auto-posting.</p>
      </div>
      <button className={button} disabled={!!busy} onClick={()=>act('refresh',load,()=> 'Editorial opportunities refreshed.')}>Refresh topics</button>
    </div>
    {error&&<p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
    {notice&&<p className="rounded-lg bg-green-50 p-3 text-sm text-green-800" role="status">{notice}</p>}
    {!data?<p className="text-sm text-slate-500">Loading editor calendar…</p>:<>
      <div className="grid gap-3 sm:grid-cols-4">
        {[
          [data.summary.candidates,'New topic ideas'],
          [data.summary.queued,'Queued topic briefs'],
          [data.manualPlans.length,'Your planned posts'],
          [data.summary.measured,'Measured search demand'],
        ].map(([value,label])=><div key={String(label)} className="rounded-lg bg-slate-50 p-3">
          <strong className="text-xl">{value}</strong><p className="text-xs text-slate-600">{label}</p></div>)}
      </div>
      <div className="rounded-xl border p-4 space-y-3">
        <h4 className="font-bold">Plan a post manually</h4>
        <p className="text-xs text-slate-500">Save the idea first. You can write or upload its article later, then preview and publish separately.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">Post title<input className={field} maxLength={100} value={manual.title} onChange={e=>setManual({...manual,title:e.target.value})}/></label>
          <label className="text-sm">URL slug<input className={field} placeholder="my-article-title" maxLength={100} value={manual.slug} onChange={e=>setManual({...manual,slug:e.target.value})}/></label>
          <label className="text-sm">Target search query<input className={field} maxLength={150} value={manual.query} onChange={e=>setManual({...manual,query:e.target.value})}/></label>
          <label className="text-sm">Related resource
            <select className={field} value={manual.program} onChange={e=>setManual({...manual,program:e.target.value as OrganicArticle['program']})}>
              {['printify','printful','shopify','leadpages','hostinger','bluehost','everbee','erank','owned-kdp','owned-digital'].map(p=><option key={p}>{p}</option>)}
            </select>
          </label>
        </div>
        <label className="block text-sm">Research notes / article outline
          <textarea className={field} rows={3} maxLength={4000} value={manual.notes}
            onChange={e=>setManual({...manual,notes:e.target.value})}/>
        </label>
        <button className={button} disabled={!!busy} onClick={()=>act('manual',makePlan,()=> 'Manual post idea saved. Select Start writing below.')}>Save content plan</button>
      </div>
      {data.manualPlans.length>0&&<div className="rounded-xl border p-4">
        <h4 className="font-bold">My content plans</h4>
        <div className="mt-2 space-y-3">{data.manualPlans.map(item=>
          <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
            <div className="min-w-0"><p className="text-sm font-semibold">{item.title}</p>
              <p className="text-xs text-slate-500">{item.query} · {item.status}</p></div>
            <div className="flex flex-wrap gap-2">
              {!item.hasDraft?<button className={button} disabled={!!busy} onClick={()=>onManualDraft(item)}>Start writing</button>:
                <span className="text-xs text-indigo-700">Draft saved · edit in publishing queue</span>}
              {!item.hasDraft&&<button className="rounded-lg border px-3 py-2 text-sm" disabled={!!busy}
                onClick={()=>void generate(item)}>{busy==='ai-'+item.id?'Generating…':'Generate AI draft'}</button>}
            </div>
          </div>)}</div>
      </div>}
      <div className="rounded-xl border p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h4 className="font-bold">Research-based content opportunities</h4>
            <p className="text-xs text-slate-500">Unmeasured ideas are hypotheses, not promised traffic or search volume.</p></div>
          <select aria-label="Topic cluster" className={field+' max-w-xs'} value={cluster}
            onChange={e=>setCluster(e.target.value)}>{clusters.map(x=><option key={x}>{x}</option>)}</select>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button className={button} disabled={!!busy||!data.settings.planningEnabled||!selected.length}
            onClick={()=>act('queue',()=>api('/api/editorial-briefs',{ids:selected}),r=>r.created+' new editorial briefs queued.')}>
            Queue selected briefs ({selected.length})
          </button>
          <label className="text-xs text-slate-600">Max per batch
            <select className="ml-2 rounded-md border p-1" value={data.settings.maxBriefsPerBatch}
              disabled={!!busy} onChange={e=>act('settings',()=>api('/api/editorial-settings',{maxBriefsPerBatch:Number(e.target.value)}),()=> 'Batch limit updated.')}>
              {Array.from({length:20},(_,i)=>i+1).map(n=><option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <button className="text-sm text-indigo-700 underline" disabled={!!busy}
            onClick={()=>act('pause',()=>api('/api/editorial-settings',{planningEnabled:!data.settings.planningEnabled}),
              ()=>data.settings.planningEnabled?'Planning paused.':'Planning resumed.')}>
            {data.settings.planningEnabled?'Pause topic queueing':'Resume topic queueing'}
          </button>
        </div>
        <div className="max-h-[540px] space-y-2 overflow-y-auto">
          {topics.map(topic=><div key={topic.id} className="rounded-lg border p-3">
            <div className="flex items-start gap-3">
              <input type="checkbox" aria-label={'Select '+topic.title} className="mt-1"
                disabled={topic.status!=='candidate'||!!busy||!data.settings.planningEnabled}
                checked={selected.includes(topic.id)}
                onChange={e=>setSelected(curr=>e.target.checked?
                  [...curr,topic.id].slice(0,data.settings.maxBriefsPerBatch):
                  curr.filter(id=>id!==topic.id))}/>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">{topic.title}</p>
                <p className="text-xs text-slate-600">{topic.cluster} · {topic.query} · {topic.status}</p>
                <p className="mt-1 text-xs text-slate-500">Original asset: {topic.deliverable}</p>
                <p className="mt-1 text-xs text-slate-500">{topic.searchEvidence?topic.searchEvidence.impressions+' observed impressions':'Search demand not verified'}</p>
                {topic.overlapWith&&<p className="text-xs text-amber-700">Existing coverage: {topic.overlapWith}</p>}
                {topic.status==='candidate'&&<button className="mt-2 text-xs font-semibold text-indigo-700 underline"
                  onClick={()=>onEdit(template(topic))}>Start a manual draft</button>}
              </div>
            </div>
          </div>)}
        </div>
      </div>
      {data.queue.length>0&&<div className="rounded-xl border p-4">
        <h4 className="font-bold">AI drafting queue</h4>
        <p className="text-xs text-slate-500">Uses Affiliate OS Gemini settings, approval gates and kill switches. Generation is an administrator-initiated action.</p>
        <div className="mt-2 space-y-2">{data.queue.slice(0,30).map(item=>
          <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 border-t py-2">
            <div><p className="text-sm font-semibold">{item.title}</p><p className="text-xs text-slate-500">{item.status}</p></div>
            {!item.hasDraft&&<button className={button} disabled={!!busy}
              onClick={()=>void generate(item)}>{busy==='ai-'+item.id?'Generating…':'Generate AI draft'}</button>}
            {item.hasDraft&&<span className="text-xs text-indigo-700">Draft created · review in publishing queue or Affiliate OS</span>}
          </div>)}</div>
      </div>}
    </>}
  </section>;
}
