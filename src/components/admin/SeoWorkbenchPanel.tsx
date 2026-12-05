import React,{useEffect,useState} from 'react';
import {SeoExecutionPanel} from './SeoExecutionPanel';
import {getAuthHeaders} from '../../services/adminDataService';
const button='rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50';
const format=(v:unknown)=>typeof v==='number'?v.toLocaleString('en-US'):'Unavailable';
const money=(v:unknown)=>typeof v==='number'?'$'+v.toFixed(2):'Unavailable';
const safePath=(v:unknown)=>typeof v==='string'&&/^\/(?!\/)[a-z0-9/_-]*$/i.test(v)?v:null;
async function api(path:string,post=false){
 const response=await fetch('/api/organic-seo-'+path,{method:post?'POST':'GET',cache:'no-store',headers:{...await getAuthHeaders(),'Content-Type':'application/json'},...(post?{body:'{}'}:{})});
 const result=await response.json().catch(()=>({}));if(!response.ok)throw Error(result.error||'Request failed: '+response.status);return result;
}
export function SeoWorkbenchPanel({onChange}:{onChange:()=>Promise<void>}){
 const [data,setData]=useState<any>(null),[probe,setProbe]=useState<any>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[priority,setPriority]=useState('all');
 useEffect(()=>{let active=true;api('workbench').then(r=>{if(active)setData(r)}).catch(e=>{if(active)setError(e.message)});return()=>{active=false}},[]);
 const run=async(kind:'workbench'|'probe'|'cycle')=>{
  setBusy(true);setError('');setNotice('');
  try{
   const r=await api(kind,kind!=='workbench');
   if(kind==='probe'){setProbe(r);setNotice('Public sample checked. Review individual results.');}
   else if(kind==='cycle'){
    setNotice(r.skipped?r.reason:'SEO cycle: '+(r.v1?.skipped?r.v1.reason:(r.v1?.actionsQueued??0)+' actions queued')+'; '+(r.v2?.skipped?r.v2.reason:(r.v2?.internalLinkSetsUpdated??0)+' link sets updated')+'. No articles published or social posts created.');
    setData(await api('workbench'));await onChange();
   }else setData(r);
  }catch(e){setError((e as Error).message)}finally{setBusy(false)}
 };
 const search=data?.search,perf=data?.performance;
 const [executionOpen,setExecutionOpen]=useState(false);
 return <section aria-label="SEO workbench" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 space-y-4">
  <div><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">P0–P10 · Site growth</p><h2 className="text-2xl font-black">SEO command centre</h2><p className="text-sm text-slate-600">Inspect the publication inventory, search opportunities and verified affiliate performance. Pinterest is managed externally.</p></div>
  <div className="flex flex-wrap gap-2"><button className={button} disabled={busy} onClick={()=>run('workbench')}>Refresh overview</button><button className={button} disabled={busy} onClick={()=>run('probe')}>Audit live site sample</button><button className={button} disabled={busy} onClick={()=>run('cycle')}>Run SEO-only cycle</button></div>
  {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}{notice&&<p role="status" className="text-sm text-green-700">{notice}</p>}
  {!data?<p className="text-sm">SEO inventory unavailable or loading.</p>:<>
   <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{[['Published',data.inventory.published],['Drafts',data.inventory.drafts],['Search clicks',search.totals?.clicks],['Search impressions',search.totals?.impressions]].map(([label,value])=><div key={label} className="rounded-lg border p-3"><p className="text-xs text-slate-600">{label}</p><strong className="text-xl">{format(value)}</strong></div>)}</div>
   <p className="text-xs text-slate-600">Search evidence: {search.fresh?'Current':'Missing or stale'} · checked {search.checkedAt||'Never'} · {search.period?search.period.startDate+' to '+search.period.endDate:'Period unavailable'}. Scheduler: {data.heartbeat?.state||'Unknown'} · {data.heartbeat?.completedAt||'No completed run recorded'}.</p>
   <div className="flex justify-between items-center gap-2 flex-wrap"><h3 className="font-bold">Prioritized issues ({data.issueCount})</h3><label className="text-sm">Phase <select className="border rounded p-2" value={priority} onChange={e=>setPriority(e.target.value)}>{['all','P0','P1','P2','P3','P4','P5','P7','P9'].map(p=><option key={p}>{p}</option>)}</select></label></div>
   <div className="max-h-96 overflow-auto divide-y">{data.issues.filter((i:any)=>priority==='all'||i.priority===priority).map((i:any,index:number)=><div key={i.path+i.code+index} className="py-2 text-sm"><strong>{i.priority} · {i.code.replaceAll('_',' ')}</strong> · {safePath(i.path)?<a className="underline text-indigo-700" href={i.path} target="_blank" rel="noreferrer">{i.path}</a>:i.path}<p>{i.detail}</p></div>)}</div>
   {data.issueCount===0&&<p className="text-sm">No issues detected by these checks; this does not establish complete SEO health.</p>}
   <h3 className="font-bold">Search-led refresh opportunities</h3>
   <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead><tr>{['Query / page','Impressions','Clicks','Position','CTR %','Next action'].map(h=><th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{search.opportunities.map((r:any,i:number)=><tr key={r.query+i} className="border-t"><td className="p-2">{r.query}<p className="text-xs break-all">{r.page}</p></td><td>{format(r.impressions)}</td><td>{format(r.clicks)}</td><td>{format(r.position)}</td><td>{format(r.ctr)}</td><td>{r.action}</td></tr>)}</tbody></table></div>
   {!search.opportunities.length&&<p className="text-sm">No qualifying measured opportunities available.</p>}
   <h3 className="font-bold">SEO action queue</h3><div className="max-h-64 overflow-auto divide-y">{data.actions.map((a:any)=><p className="py-2 text-sm" key={a.id}><strong>{a.query}</strong> · {a.actionType?.replaceAll('_',' ')} · {a.status}<br/>{a.reason}</p>)}</div>
   <h3 className="font-bold">Measured affiliate performance by page</h3><p className="text-xs">{perf.fresh?'Current sampled 28-day data':'Missing or stale'} · {perf.capped?'Sample capped; incomplete totals.':''} · {perf.generatedAt||'Never'}</p>
   <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead><tr>{['Page','Views','Affiliate clicks','Verified USD commission','Attributed clicks with commission','Action'].map(h=><th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{perf.pages.map((p:any)=><tr className="border-t" key={p.page}><td className="p-2 break-all">{p.page}</td><td>{format(p.pageviews)}</td><td>{format(p.affiliateClicks)}</td><td>{money(p.verifiedCommissionUsd)}</td><td>{format(p.conversions)}</td><td>{p.action.replaceAll('_',' ')}</td></tr>)}</tbody></table></div>
   <details><summary className="font-bold cursor-pointer">Generated template checks ({data.templateSample.checked}/{data.templateSample.total})</summary>{data.templateSample.pages.map((p:any)=><p key={p.path} className="text-xs py-2 break-all">{p.path} · HTML {format(p.bytes)} bytes · canonical {p.canonical?'OK':'Review'} · schema {p.structuredData?'OK':'Review'} · {p.related.length} related links</p>)}</details>
   <p className="text-xs text-slate-600">{data.note}</p>
  </>}
  <button className={button} onClick={()=>setExecutionOpen(v=>!v)}>{executionOpen?'Hide':'Open'} SEO execution centre</button>
  {executionOpen&&<SeoExecutionPanel actions={data?.actions||[]} onChange={onChange}/>}
  {probe&&<div className="border rounded-lg p-4 space-y-2"><h3 className="font-bold">Live public probe · {probe.checkedAt}</h3><div className="overflow-x-auto"><table className="w-full text-xs text-left"><thead><tr>{['URL path','HTTP','Headers ms','Bytes read','Checks'].map(h=><th className="p-2" key={h}>{h}</th>)}</tr></thead><tbody>{probe.results.map((r:any)=><tr key={r.path} className="border-t"><td className="p-2">{r.path}</td><td>{format(r.status)}</td><td>{format(r.headersMs)}</td><td>{format(r.bytesRead)}{r.truncated?' (capped)':''}</td><td className="break-all">{r.error||JSON.stringify(r.checks)}</td></tr>)}</tbody></table></div><p className="text-xs">{probe.note}</p></div>}
 </section>;
}
