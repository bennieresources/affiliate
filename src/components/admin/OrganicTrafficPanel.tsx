import {expansionSlugs} from '../../data/affiliateExpansion';
import React, { useEffect, useState } from 'react';
import {LONG_FORM_SLUGS,MIN_SEARCH_ARTICLE_WORDS,countArticleWords} from '../../config/longFormArticlePolicy';
import { getAuthHeaders } from '../../services/adminDataService';
import type { OrganicArticle } from '../../types/organic';
import { GrowthIntelligencePanel } from './GrowthIntelligencePanel';
import { CommercialGrowthPanel } from './CommercialGrowthPanel';
import { CommercialOpportunityPanel } from './CommercialOpportunityPanel';
import { EditorialPlanningPanel } from './EditorialPlanningPanel';
import { ResourceCutoverPanel } from './ResourceCutoverPanel';
import { SeoWorkbenchPanel } from './SeoWorkbenchPanel';

const inputStyle = 'w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900';
const buttonStyle = 'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50';
async function request(path:string, body?:unknown) {
  const headers = await getAuthHeaders();
  const response = await fetch(`/api/organic-${path}`, {method:body === undefined ? 'GET' : 'POST', headers:{...headers,'Content-Type':'application/json'}, ...(body === undefined ? {} : {body:JSON.stringify(body)})});
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Request failed. Please retry.');
  return result;
}
const newArticle = ():OrganicArticle => ({slug:'',title:'',description:'',keyword:'',body:'## Who this helps\n\n\n\n## Practical steps\n\n\n\n## What to check next\n\n',program:'printify',sources:[],status:'draft',publishAt:new Date(Date.now()+86400000).toISOString(),updatedAt:'',revision:0});
export function OrganicTrafficPanel() {
  const [data,setData] = useState<any>(null);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState('');
  const [error,setError] = useState('');
  const [editor,setEditor] = useState<OrganicArticle|null>(null);
  const [revisionHistory,setRevisionHistory]=useState<any[]|null>(null);
  const [reviewed,setReviewed] = useState(false);
  const [sourceText,setSourceText] = useState('');
  const [previewHtml,setPreviewHtml] = useState('');
  const [fileError,setFileError] = useState('');
  const refresh = async () => setData(await request('overview'));
  const act = async (fn:()=>Promise<unknown>, message:string) => {
    setBusy(true);setError('');setNotice('');
    try { await fn(); await refresh(); setNotice(message); }
    catch(e) {setError((e as Error).message);}
    finally {setBusy(false);}
  };
  useEffect(() => {let active=true; request('overview').then(d=>{if(active)setData(d);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[]);
  const edit = (a:OrganicArticle) => {
    setEditor({...a});setRevisionHistory(null);setReviewed(false);setPreviewHtml('');setFileError('');
    setSourceText(a.sources.map(s=>`${s.label} | ${s.url}`).join('\n'));
  };
  const articles:Omit<OrganicArticle,'body'|'sources'>[] = data?.articles || [];
  const openArticle=async(slug:string)=>{const result=await request('editor-article?slug='+encodeURIComponent(slug));edit(result.article);};
  const dailyCap = Math.max(1,Math.min(5,Number(data?.config?.maxPerDay)||2));
  const approved = articles.filter(a=>a.status==='approved');
  const live = articles.filter(a=>a.status==='published');
  const [releaseConfirmed,setReleaseConfirmed]=useState(false);
  const [growthTab,setGrowthTab]=useState('seo');
  const [bridge,setBridge]=useState<any>(null);
  const [dbUsage,setDbUsage]=useState<any>(null);
  const [mirrorCursor,setMirrorCursor]=useState<string|null>(null);
  const [mirrorResult,setMirrorResult]=useState<any>(null);
  const [reconcileCursor,setReconcileCursor]=useState<string|null>(null);
  const [reconcileResult,setReconcileResult]=useState<any>(null);
  const [archiveCollection,setArchiveCollection]=useState('organic_article_revisions');
  const [archiveCursor,setArchiveCursor]=useState<string|null>(null);
  const [archiveResult,setArchiveResult]=useState<any>(null);
  const [readiness,setReadiness]=useState<any>(null);
  const [compareSlug,setCompareSlug]=useState('');
  const [compareResult,setCompareResult]=useState<any>(null);

  const [inboxResult,setInboxResult]=useState<any>(null);
  const [queuePage,setQueuePage]=useState(0);
  const [queueFilter,setQueueFilter]=useState('all');
  const filteredQueue=articles.filter(a=>queueFilter==='all'||a.status===queueFilter);
  const queuePageCount=Math.max(1,Math.ceil(filteredQueue.length/25));
  const visibleQueue=filteredQueue.slice(Math.min(queuePage,queuePageCount-1)*25,(Math.min(queuePage,queuePageCount-1)+1)*25);
  const checkBridge=async()=>{setBridge(await request('db-bridge'));};
  const mirrorPage=async()=>{const result=await request('db-mirror',mirrorCursor?{cursor:mirrorCursor}:{});setMirrorResult(result);if(!result.rows.some((r:any)=>r.state==='error'||r.state==='conflict'))setMirrorCursor(result.nextCursor);await checkBridge();};
  const drainInbox=async()=>{setInboxResult(await request('db-inbox',{}));await checkBridge();};

  const releaseApprovedQueue=async()=>{
    if(!releaseConfirmed||!approved.length)return;
    setBusy(true);setError('');setNotice('');setReleaseConfirmed(false);
    const snapshot=approved.map(a=>({slug:a.slug,revision:a.revision}));
    const released:string[]=[],failed:string[]=[];
    try{
      for(const item of snapshot){
        try{await request('publish-now',{...item,reviewed:true});released.push(item.slug);}
        catch(e){failed.push(item.slug+': '+(e as Error).message);}
      }
      await refresh();
      setNotice(released.length+' approved article(s) published; '+failed.length+' failed.');
      if(failed.length)setError(failed.join(' | '));
    }catch(e){setError('Refresh failed after '+released.length+' confirmed publications: '+(e as Error).message);}
    finally{setBusy(false);}
  };
  const parseSources = () => sourceText.split('\n').filter(s=>s.trim()).map(line=>{
    const i=line.indexOf('|');if(i<0)throw new Error('Each source needs a label | HTTPS URL.');
    return {label:line.slice(0,i).trim(),url:line.slice(i+1).trim()};
  });
  const uploadFile = async (file?:File) => {
    if(!file)return;
    setFileError('');
    if(file.size>150000){setFileError('Maximum file size is 150 KB.');return;}
    if(!/\.(md|markdown|txt|json)$/i.test(file.name)){setFileError('Upload a Markdown, TXT, or JSON article file.');return;}
    try{
      const text=await file.text();
      const existing=editor||newArticle();
      if(file.name.toLowerCase().endsWith('.json')){
        const parsed=JSON.parse(text);
        if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw new Error('JSON must contain a single article object.');
        const fields=['title','description','keyword','slug','body','program'];
        const imported:any={...existing};
        for(const key of fields)if(typeof parsed[key]==='string')imported[key]=parsed[key];
        if(Array.isArray(parsed.sources)){
          const sources=parsed.sources.filter((v:any)=>v&&typeof v.label==='string'&&typeof v.url==='string').slice(0,12);
          setSourceText(sources.map((v:any)=>v.label+' | '+v.url).join('\n'));
        }
        imported.status='draft';imported.revision=0;imported.publishedAt=undefined;
        setEditor(imported);
      }else{
        const firstHeading=text.match(/^#\s+(.+)$/m)?.[1]?.trim();
        const title=firstHeading||existing.title||file.name.replace(/\.(md|markdown|txt)$/i,'').replace(/[-_]+/g,' ');
        const slug=title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100);
        const opening=text.replace(/^#\s+.+$/m,'').split(/\n\s*\n/).map(x=>x.trim()).find(x=>x&&!x.startsWith('##'))||'';
        setEditor({...existing,title,slug:existing.revision?existing.slug:slug,
          description:existing.description||opening.replace(/\s+/g,' ').slice(0,200),
          keyword:existing.keyword||title,body:text});
      }
      setReviewed(false);setPreviewHtml('');
    }catch(e:any){setFileError(e?.message||'Unable to import the file.');}
  };
  const preview = async () => {
    if(!editor)throw new Error('Create or open a draft first.');
    const result=await request('preview',{...editor,sources:parseSources()});
    setPreviewHtml(String(result.html||''));
  };
  const publishNow=async()=>{
    if(!editor||!reviewed)throw new Error('Review the article and check the editorial confirmation.');
    const sources=parseSources();
    // Save before publishing, so the version checked by the server is current.
    const saved=await request('article',{...editor,sources,
      status:editor.status==='published'?'published':'draft',reviewed});
    // Preserve the saved revision if publishing fails so a retry does not conflict.
    setEditor(saved.article);setPreviewHtml('');
    const result=await request('publish-now',{slug:saved.article.slug,revision:saved.article.revision,reviewed:true});
    setEditor(null);setPreviewHtml('');return result;
  };
  const save = async (status:OrganicArticle['status']) => {
    if (!editor) return;
    const result=await request('article',{...editor,status,sources:parseSources(),reviewed});
    setEditor(result.article);setPreviewHtml('');
  };
  return <section className="space-y-6 text-slate-900">
    <div className="rounded-2xl bg-slate-900 p-7 text-white">
      <p className="text-xs uppercase tracking-widest text-indigo-300">Search → useful content → resource → signup</p>
      <h2 className="mt-2 text-3xl font-bold">Organic traffic engine</h2>
      <p className="mt-3 text-sm text-slate-300">Publish approved playbooks automatically, keep search discovery current, and use real search data to decide what to improve. Traffic and sales are not guaranteed.</p>
      <a href="/learn" target="_blank" rel="noreferrer" className="mt-4 inline-block text-indigo-200 underline">Open the public playbook library ↗</a>
    </div>
    <div className="flex flex-wrap gap-2">{[['seo','SEO command centre'],['diagnostics','Growth diagnostics'],['opportunities','Commercial research'],['commercial','Commercial tools'],['editorial','Editorial planning']].map(([id,label])=><button type="button" key={id} aria-pressed={growthTab===id} className={'rounded-lg px-3 py-2 text-sm '+(growthTab===id?'bg-slate-900 text-white':'bg-slate-100')} onClick={()=>setGrowthTab(id)}>{label}</button>)}</div>
    {growthTab==='seo'&&<SeoWorkbenchPanel onChange={refresh}/>}
    {growthTab==='diagnostics'&&<GrowthIntelligencePanel />}
    {growthTab==='opportunities'&&<CommercialOpportunityPanel onChange={refresh}/>}
    {growthTab==='commercial'&&<CommercialGrowthPanel onChange={refresh}/>}
    {growthTab==='editorial'&&<EditorialPlanningPanel onEdit={edit} onChange={refresh}/> }
    <ResourceCutoverPanel />
    <details className="rounded-xl border bg-white p-5 space-y-3"><summary className="cursor-pointer font-bold">Database migration and draft inbox</summary>
      <p className="text-sm">Firestore remains authoritative. Supabase is an isolated shadow database. Copying records cannot approve or publish content.</p>
      <div className="flex flex-wrap gap-2">
        <button disabled={busy} className={buttonStyle} onClick={()=>act(checkBridge,'Database status checked.')}>Check database connection</button><button disabled={busy} className={buttonStyle} onClick={()=>act(async()=>{setDbUsage(await request('db-usage'));},'Database usage sampled.')}>Measure database usage</button>
        <button disabled={busy||!bridge?.configured||(mirrorResult?.complete&&!mirrorResult?.rows?.some((r:any)=>r.state==='error'||r.state==='conflict'))} className={buttonStyle} onClick={()=>act(mirrorPage,'Migration page processed. Inspect individual results.')}>Copy / verify next page</button>
        <button disabled={busy} className={buttonStyle} onClick={()=>{setMirrorCursor(null);setMirrorResult(null);}}>Restart reconciliation</button>
        <button disabled={busy||!bridge?.configured} className={buttonStyle} onClick={()=>act(drainInbox,'Draft inbox checked. No articles published.')}>Import up to five inbox drafts</button>
      </div>
      {dbUsage&&<div className="rounded border p-3 text-sm"><p>Measured {dbUsage.checkedAt} {dbUsage.partial?'· partial results':''}</p><dl className="grid grid-cols-2 gap-2">{Object.entries(dbUsage.counts||{}).map(([key,value])=><React.Fragment key={key}><dt>{key.replaceAll('_',' ')}</dt><dd>{value===null?'Unavailable':String(value)}</dd></React.Fragment>)}</dl><p>Sample: {dbUsage.sampleDocuments??'Unavailable'} documents · {dbUsage.sampleJsonBytes??'Unavailable'} serialized bytes.</p><p className="text-xs">{dbUsage.note}</p></div>}
      {bridge&&<div className="text-sm"><p>Runtime: {bridge.configured?'Configured and responding':'Not configured'} · Authoritative database: {bridge.authoritative}</p><p>{bridge.note}</p>{bridge.configured&&<p>Pending inbox sample: {bridge.pendingSample?.length||0}{bridge.morePending?'+':''} · Recent migration batches: {bridge.recentMigrationPages?.length||0}</p>}</div>}
      {mirrorResult&&<div className="text-sm"><p>Scanned {mirrorResult.scanned} records; copied/verified {mirrorResult.rows.filter((r:any)=>['copied','verified'].includes(r.state)).length}. {mirrorResult.complete?'End of current source scan, not proof of full reconciliation.':'More source records may remain.'}</p><ul className="max-h-44 overflow-auto">{mirrorResult.rows.map((r:any)=><li key={r.slug}>{r.slug}: {r.state}</li>)}</ul></div>}
      <div className="border-t pt-3 space-y-3 text-sm">
        <h3 className="font-semibold">Independent migration checks</h3>
        <div className="flex flex-wrap gap-2">
          <button className={buttonStyle} disabled={busy||!bridge?.configured||reconcileResult?.complete} onClick={()=>act(async()=>{const result=await request('db-reconcile',reconcileCursor?{cursor:reconcileCursor}:{});setReconcileResult(result);setReconcileCursor(result.nextCursor);},'Reconciliation page checked.')}>Compare next source and target page</button>
          <button className={buttonStyle} disabled={busy} onClick={()=>{setReconcileCursor(null);setReconcileResult(null);}}>Restart comparison</button>
          <button className={buttonStyle} disabled={busy} onClick={()=>act(async()=>{setReadiness(await request('db-readiness'));},'Readiness checked.')}>Check cutover readiness</button>
        </div>
        {reconcileResult&&<div><p>{reconcileResult.matched} matched · {reconcileResult.mismatches} mismatches on this page. {reconcileResult.note}</p><ul className="max-h-44 overflow-auto">{reconcileResult.rows.map((r:any)=><li key={r.slug}>{r.slug}: {r.state}</li>)}</ul></div>}
        {readiness&&<div><p>Cutover: {readiness.ready?'Ready':'Blocked'} · Authority: {readiness.authoritative}</p><ul className="list-disc pl-5">{readiness.blockers.map((s:string)=><li key={s}>{s}</li>)}</ul></div>}
        <div className="flex flex-wrap gap-2 items-center">
          <label>Legacy collection <select className="rounded border p-2" disabled={busy} value={archiveCollection} onChange={e=>{setArchiveCollection(e.target.value);setArchiveCursor(null);setArchiveResult(null);}}>{['organic_article_revisions','organic_runs','seo_index_jobs','organic_settings'].map(k=><option key={k}>{k}</option>)}</select></label>
          <button className={buttonStyle} disabled={busy||!bridge?.configured||archiveResult?.complete} onClick={()=>act(async()=>{const result=await request('db-archive',{collection:archiveCollection,...(archiveCursor?{cursor:archiveCursor}:{})});setArchiveResult(result);if(result.rows.every((r:any)=>r.state==='verified'))setArchiveCursor(result.nextCursor);},'Legacy archive page checked.')}>Archive next page</button>
          <button className={buttonStyle} disabled={busy} onClick={()=>{setArchiveCursor(null);setArchiveResult(null);}}>Restart archive</button>
        </div>
        {archiveResult&&<ul className="max-h-44 overflow-auto">{archiveResult.rows.map((r:any)=><li key={r.id}>{r.id}: {r.state}</li>)}</ul>}
        <div className="flex flex-wrap gap-2 items-center"><label>Published slug <input className="rounded border p-2" value={compareSlug} onChange={e=>setCompareSlug(e.target.value)} disabled={busy}/></label><button className={buttonStyle} disabled={busy||!bridge?.configured||!compareSlug.trim()} onClick={()=>act(async()=>{setCompareResult(await request('db-compare?slug='+encodeURIComponent(compareSlug.trim())));},'Published snapshot checked.')}>Compare article</button></div>
        {compareResult&&<p>{compareResult.slug}: {compareResult.matched?'Match':'Mismatch or missing'} · Source revision {compareResult.sourceRevision??'—'} · Target revision {compareResult.targetRevision??'—'}</p>}
      </div>
      {inboxResult&&<div className="text-sm"><p>Inbox: {inboxResult.state}</p><ul>{inboxResult.rows.map((r:any)=><li key={r.slug}>{r.slug}: {r.state}</li>)}</ul></div>}
    </details>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-green-50 p-4 text-green-800">{notice}</p>}
    {!data ? <button className={buttonStyle} disabled={busy} onClick={()=>act(refresh,'Loaded.')}>Load engine</button> : <>
      <div className="grid gap-3 sm:grid-cols-3">{[[live.length,'Published'],[approved.length,'Approved in queue'],[data.config.enabled?'Active':'Paused','Daily check · around noon Malaysia time']].map(([value,label])=><div key={label} className="rounded-xl border bg-white p-5"><strong className="text-2xl">{value}</strong><p className="text-sm text-slate-500">{label}</p></div>)}</div>
      <div className="flex flex-wrap gap-3">
        <button disabled={busy} className={buttonStyle} onClick={()=>act(()=>request('install',{}),data.config.installedAt ? 'Commercial content pack synced. New approved articles were added to the queue without changing existing articles.' : 'Starter pack activated. The first article is published and the remaining playbooks are scheduled.')}>{data.config.installedAt?'Sync commercial content pack':'Activate launch content pack'}</button>
        <button disabled={busy} className={buttonStyle} onClick={()=>act(async()=>{const result=await request('search-article-pack',{});if(result.paused)throw Error('Content generation or maintenance is paused.');},'SEO article pack imported. New drafts are ready for editorial review; existing articles were preserved.')}>Import 20 SEO article drafts</button>
        <label className="rounded-lg border border-indigo-300 bg-white px-4 py-2 text-sm font-semibold text-indigo-700">Import ready-to-review JSON batch
          <input type="file" accept=".json,application/json" disabled={busy} className="mt-1 block text-xs" onChange={async e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value='';if(!file)return;setBusy(true);setError('');setNotice('');try{if(file.size>950000)throw Error('Batch file must be under 950 KB.');const input=JSON.parse(await file.text());const articles=Array.isArray(input)?input:input.articles;const result=await request('draft-batch',{articles});if(result.state==='paused')throw Error('Content import is paused.');await refresh();setNotice(result.added.length+' drafts imported; '+result.existing.length+' existing records preserved; '+result.conflicts.length+' keyword conflicts. No articles approved or published.');}catch(err){setError((err as Error).message);}finally{setBusy(false);}}}/>
        </label>
        <button disabled={busy} className={buttonStyle} onClick={()=>act(()=>request('settings',{enabled:!data.config.enabled,siteUrl:data.config.siteUrl || 'https://resources.bennietay.com/'}),'Publishing setting saved.')}>{data.config.enabled?'Pause publishing':'Resume publishing'}</button>
        <button disabled={busy} className={buttonStyle} onClick={()=>act(async()=>{const result=await request('run',{});if(result.publishing.state==='paused')throw new Error('Publishing is paused. Search data refreshed; resume publishing to release due articles.');},`Check completed. Up to ${dailyCap} due article${dailyCap===1?'':'s'} may publish per UTC day; see the run log below.`)}>Run publishing + search check</button>
        <button disabled={busy} className={buttonStyle} onClick={()=>edit(newArticle())}>Write / upload article</button>
      </div>
      {approved.length>0&&<section className="rounded-xl border border-indigo-200 bg-indigo-50 p-5 space-y-3" aria-label="Release approved queue">
        <h3 className="font-bold">Release approved publication queue ({approved.length})</h3>
        <p className="text-sm">Review this list before releasing. Drafts are excluded; scheduled dates are overridden only by this explicit manual action. The daily scheduler cap and pause setting are unchanged.</p>
        <ul className="max-h-48 overflow-y-auto space-y-1 text-sm">{approved.map(a=><li key={a.slug}>{a.title} — {a.publishAt.slice(0,10)}</li>)}</ul>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={releaseConfirmed} disabled={busy} onChange={e=>setReleaseConfirmed(e.target.checked)}/> I have reviewed these approved articles for factual accuracy, rights, usefulness and overlapping search intent, and authorize publishing them now.</label>
        <button type="button" disabled={busy||!releaseConfirmed} className={buttonStyle} onClick={releaseApprovedQueue}>Publish all {approved.length} approved articles now</button>
      </section>}
      <label className="flex flex-wrap items-center gap-2 text-sm">Maximum approved posts published by the daily scheduler
        <select className="rounded-lg border bg-white px-3 py-2" disabled={busy}
          value={dailyCap} onChange={e=>act(()=>request('settings',{
            enabled:!!data.config.enabled,siteUrl:data.config.siteUrl||'https://resources.bennietay.com/',
            maxPerDay:Number(e.target.value)}),'Daily publishing cap saved.')}>
          {[1,2,3,4,5].map(n=><option key={n} value={n}>{n} per day</option>)}
        </select>
      </label>
      <p className="text-sm text-slate-500">Only approved, due content is published. Pausing stops new publishing, not existing pages. Sync the content pack after deployments to add new commercial playbooks without overwriting your editorial work.</p>
      <div className="rounded-xl border bg-white p-5">
        <h3 className="font-bold">Search Console: {data.search?.isLiveGsc?'Connected':'Setup required / not yet checked'}</h3>
        <p className="mt-2 text-sm">{data.search?.message || 'Run a search check to test the connection. No fabricated traffic is shown.'}</p>
        {data.search?.serviceAccountEmail && <p className="mt-2 break-all text-sm">Grant this service account read access to the verified property (Restricted permission is sufficient for search reporting): <code>{data.search.serviceAccountEmail}</code></p>}
        <label className="mt-3 block text-sm">Exact Search Console property
          <select className={inputStyle} disabled={busy} value={data.config.siteUrl || 'https://resources.bennietay.com/'} onChange={e=>act(()=>request('settings',{enabled:!!data.config.enabled,siteUrl:e.target.value}),'Property saved. Run a search check next.')}>
            <option>https://resources.bennietay.com/</option><option>sc-domain:bennietay.com</option><option>sc-domain:resources.bennietay.com</option>
          </select>
        </label>
        <p className="mt-3 text-sm">Verify ownership and submit <a className="text-indigo-600 underline" href="/sitemap.xml" target="_blank" rel="noreferrer">the sitemap</a> in <a className="text-indigo-600 underline" href="https://search.google.com/search-console" target="_blank" rel="noreferrer">Google Search Console</a>. Enable the Search Console API in the service account’s Google Cloud project. This requires owner access; Firebase sign-in alone does not grant it.</p>
        <p className="mt-2 text-xs text-slate-500">Reporting window: roughly the last 28 days, with a three-day lag. Top query/page rows are opportunities, not a complete site-traffic total. Checked: {data.search?.checkedAt || 'Never'}.</p>
      </div>
      {editor && <div className="rounded-xl border-2 border-indigo-200 bg-white p-6 space-y-4">
        <h3 className="text-xl font-bold">{editor.revision?'Edit playbook':'New playbook'}</h3>
        {editor.revision>0&&<div className="space-y-2"><button className="rounded border px-3 py-1 text-sm" disabled={busy} onClick={()=>act(async()=>{const result=await request('revisions?slug='+encodeURIComponent(editor.slug));setRevisionHistory(result.revisions);},'Recorded revision history loaded.')}>View revision history</button>
        {revisionHistory&&<div className="text-xs"><p>Recorded revisions only. Earlier history may be unavailable.</p><ul className="max-h-36 overflow-auto">{revisionHistory.map(r=><li key={r.revision} className="flex flex-wrap justify-between gap-2 py-1"><span>Revision {r.revision} · {r.status} · {r.updatedAt}</span>{r.revision<editor.revision&&<button type="button" className="text-indigo-700 underline" disabled={busy} onClick={()=>{if(!window.confirm('Load this historical snapshot into the editor? Unsaved editor changes will be replaced. No live content changes until you review and save.'))return;void act(async()=>{const result=await request('revision-draft?slug='+encodeURIComponent(editor.slug)+'&revision='+r.revision);edit(result.article);},'Historical snapshot loaded for review. Nothing saved or published.');}}>Load for restoration</button>}</li>)}</ul>{!revisionHistory.length&&<p>No recorded revisions yet.</p>}</div>}</div>}
        <p className="text-sm">Write or import a Markdown, TXT or JSON article. Verify original research, sourcing, and your rights before publishing.</p>
        <label className="block text-sm">Import an article (.md, .txt, .json; 150 KB max)
          <input type="file" accept=".md,.markdown,.txt,.json" className={inputStyle}
            onChange={e=>{void uploadFile(e.target.files?.[0]);e.currentTarget.value='';}}/>
        </label>
        {fileError&&<p role="alert" className="text-sm text-red-700">{fileError}</p>}
        {(['slug','title','description','keyword'] as const).map(key=><label key={key} className="block text-sm capitalize">{key}<input className={inputStyle} value={editor[key]} disabled={key==='slug' && editor.revision>0} onChange={e=>setEditor({...editor,[key]:e.target.value})}/></label>)}
        <label className="block text-sm">Resource destination<select className={inputStyle} value={editor.program} onChange={e=>setEditor({...editor,program:e.target.value as OrganicArticle['program']})}><option>printify</option><option>printful</option><option>shopify</option><option>leadpages</option><option>hostinger</option><option>bluehost</option><option>everbee</option><option>erank</option><option>owned-kdp</option><option>owned-digital</option><option>highlevel</option><option>systeme-io</option>{expansionSlugs.map(p=><option key={p}>{p}</option>)}</select></label>
        <label className="block text-sm">Publish at (UTC)<input type="datetime-local" className={inputStyle} value={editor.publishAt.slice(0,16)} onChange={e=>setEditor({...editor,publishAt:e.target.value ? `${e.target.value}:00.000Z` : ''})}/></label>
        <label className="block text-sm">Article body<textarea rows={18} className={inputStyle} value={editor.body} onChange={e=>setEditor({...editor,body:e.target.value})}/></label>
        <p className="text-xs text-slate-500">Words: {countArticleWords(editor.body)}. {(editor.longFormRequired||LONG_FORM_SLUGS.has(editor.slug))?`Long-form guide: at least ${MIN_SEARCH_ARTICLE_WORDS.toLocaleString()} words, 8 H2 sections, 3 H3 subsections and 2 sources required before publication.`:"Scheduled or immediate publication requires at least 300 words, 3 H2 sections and sources."} Editorial confirmation is required.</p>
        <label className="block text-sm">Sources (one per line: label | HTTPS URL)<textarea rows={3} className={inputStyle} value={sourceText} onChange={e=>setSourceText(e.target.value)}/></label>
        <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={reviewed} onChange={e=>setReviewed(e.target.checked)}/><span>I reviewed usefulness, factual accuracy, source support, and rights. There are no fabricated tests, testimonials, or earnings promises.</span></label>
        <div className="flex flex-wrap gap-3">
          <button disabled={busy} className="rounded-lg border border-slate-300 px-4 py-2 text-sm" onClick={()=>act(preview,'Preview generated below.')} >Preview article</button>
          {editor.status!=='published' && <button disabled={busy} className={buttonStyle} onClick={()=>act(()=>save('draft'),'Draft saved; it will not publish until approved.')}>Save draft</button>}
          <button disabled={busy || !reviewed} className={buttonStyle} onClick={()=>act(()=>save(editor.status==='published'?'published':'approved'),'Reviewed article saved.')}>{editor.status==='published'?'Save reviewed live update':'Approve and schedule'}</button>
          {editor.status!=='published'&&<button disabled={busy||!reviewed} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" onClick={()=>act(publishNow,'Reviewed article published. Its canonical URL is live and eligible for sitemap inclusion.')}>Publish now</button>}
          <button disabled={busy} className="p-2 underline" onClick={()=>{setEditor(null);setPreviewHtml('');}}>Close editor</button>
        </div>
        {previewHtml&&<div className="space-y-2"><h4 className="font-bold">Sandboxed article preview</h4>
          <p className="text-xs text-slate-500">Preview is private and does not publish or execute scripts.</p>
          <iframe title="Article preview" sandbox="" srcDoc={previewHtml} className="h-[620px] w-full rounded-xl border bg-white"/>
        </div>}
      </div>}
      <div className="rounded-xl border bg-white p-5"><h3 className="mb-4 font-bold">Publishing queue</h3>{articles.length===0 && <p>Activate the starter pack or add a draft to begin.</p>}
        <div className="flex flex-wrap items-center gap-3 text-sm py-2"><label>Status <select className="rounded border p-2" value={queueFilter} onChange={e=>{setQueueFilter(e.target.value);setQueuePage(0);}}>{['all','draft','approved','published'].map(s=><option key={s} value={s}>{s}</option>)}</select></label><button disabled={queuePage===0} onClick={()=>setQueuePage(p=>Math.max(0,p-1))}>Previous</button><span>Page {Math.min(queuePage,queuePageCount-1)+1} of {queuePageCount} · {filteredQueue.length} articles</span><button disabled={queuePage>=queuePageCount-1} onClick={()=>setQueuePage(p=>p+1)}>Next</button></div>
        {visibleQueue.map(a=><div key={a.slug} className="flex flex-wrap items-center justify-between gap-3 border-t py-4"><div><strong>{a.title}</strong><p className="text-xs text-slate-500">{a.status} · Due {new Date(a.publishAt).toLocaleString()} · Revision {a.revision}</p>{a.status==='published' && <a className="text-sm text-indigo-600 underline" href={`/learn/${a.slug}`} target="_blank" rel="noreferrer">View live article</a>}</div><button disabled={busy} className="text-sm font-bold text-indigo-600" onClick={()=>act(()=>openArticle(a.slug),'Article loaded.')}>Edit / review</button></div>)}
      </div>
      <div className="rounded-xl border bg-white p-5"><h3 className="font-bold">Search-led improvement queue</h3><p className="my-2 text-sm">Real queries only. Improve the existing landing page first to avoid competing articles. Entries retain their last-seen date and may become stale.</p>{!data.opportunities.length && <p className="text-sm text-slate-500">No measured opportunities yet.</p>}{data.opportunities.map((o:any)=><div className="border-t py-3" key={o.id}><strong>{o.query}</strong><p className="text-sm">{o.impressions} impressions · {o.clicks} clicks · Position {o.position} · {o.ctr}% CTR</p><p className="break-all text-xs text-slate-500">{o.page} · Seen {o.checkedAt}</p><p className="text-sm">{o.action}</p><button disabled={busy} className="text-sm text-indigo-600 underline" onClick={()=>edit({...newArticle(),keyword:o.query,title:`A practical guide to ${o.query}`,body:`## Reader question\n\n${o.query}\n\n## Existing coverage to review\n\n${o.page}\n\n## Evidence and original steps\n\n`})}>Create research draft</button></div>)}</div>
      <div className="rounded-xl border bg-white p-5"><h3 className="font-bold">Publishing run log</h3>{!data.runs.length && <p className="text-sm">No publishing runs yet.</p>}{data.runs.map((r:any)=><div key={r.at} className="border-t py-3 text-sm"><p>{r.at} · {r.state} · {(r.published || []).join(', ') || 'No article published'}</p>{r.rejected?.map((e:any)=><p className="text-red-700" key={e.slug}>{e.slug}: {e.reason}</p>)}</div>)}</div>
    </>}
  </section>;
}
