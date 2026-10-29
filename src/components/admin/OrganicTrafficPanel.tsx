import React, { useCallback, useEffect, useState } from 'react';
import { getAuthHeaders } from '../../services/adminDataService';
import type { OrganicArticle } from '../../types/organic';

const inputStyle = 'w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900';
const buttonStyle = 'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50';
async function request(path:string, body?:unknown) {
  const headers = await getAuthHeaders();
  const response = await fetch(`/api/organic-${path}`, {method:body === undefined ? 'GET' : 'POST', headers:{...headers,'Content-Type':'application/json'}, ...(body === undefined ? {} : {body:JSON.stringify(body)})});
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Request failed. Please retry.');
  return result;
}
type OfferOption = { slug: string; name: string };
const newArticle = (program: string):OrganicArticle => ({slug:'',title:'',description:'',keyword:'',body:'## Who this helps\n\n\n\n## Practical steps\n\n\n\n## What to check next\n\n',program,sources:[],status:'draft',publishAt:new Date(Date.now()+86400000).toISOString(),updatedAt:'',revision:0});
export function OrganicTrafficPanel() {
  const [data,setData] = useState<any>(null);
  const [offers,setOffers] = useState<OfferOption[]>([]);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState('');
  const [error,setError] = useState('');
  const [editor,setEditor] = useState<OrganicArticle|null>(null);
  const [reviewed,setReviewed] = useState(false);
  const [sourceText,setSourceText] = useState('');
  const refresh = useCallback(async () => {
    const [overview, response] = await Promise.all([
      request('overview'),
      fetch('/api/public/offers', { headers: { Accept: 'application/json' }, cache: 'no-store' })
    ]);
    const offerData = await response.json();
    if (!response.ok) throw new Error(offerData.error || 'Unable to load approved public offers.');
    setData(overview);
    setOffers((offerData.offers || []).map((offer: any) => ({ slug: offer.slug, name: offer.name })).filter((offer: OfferOption) => offer.slug && offer.name));
  }, []);
  const act = async (fn:()=>Promise<unknown>, message:string) => {
    setBusy(true);setError('');setNotice('');
    try { await fn(); await refresh(); setNotice(message); }
    catch(e) {setError((e as Error).message);}
    finally {setBusy(false);}
  };
  useEffect(() => {let active=true; refresh().catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[refresh]);
  const edit = (a:OrganicArticle) => {setEditor({...a});setReviewed(false);setSourceText(a.sources.map(s=>`${s.label} | ${s.url}`).join('\n'));};
  const articles:OrganicArticle[] = data?.articles || [];
  const dailyCap = Math.max(1,Math.min(5,Number(data?.config?.maxPerDay)||2));
  const approved = articles.filter(a=>a.status==='approved');
  const live = articles.filter(a=>a.status==='published');
  const save = async (status:OrganicArticle['status']) => {
    if (!editor) return;
    const sources = sourceText.split('\n').filter(s=>s.trim()).map(line=>{const i=line.indexOf('|');if(i<0)throw new Error('Each source needs a label | HTTPS URL.');return {label:line.slice(0,i).trim(),url:line.slice(i+1).trim()};});
    await request('article',{...editor,status,sources,reviewed});setEditor(null);
  };
  const exportDrafts = () => {
    const blob = new Blob([JSON.stringify(data.distribution,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='organic-social-drafts.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  return <section className="space-y-6 text-slate-900">
    <div className="rounded-2xl bg-slate-900 p-7 text-white">
      <p className="text-xs uppercase tracking-widest text-indigo-300">Search → useful content → resource → signup</p>
      <h2 className="mt-2 text-3xl font-bold">Organic traffic engine</h2>
      <p className="mt-3 text-sm text-slate-300">Publish approved playbooks automatically, keep search discovery current, and use real search data to decide what to improve. Traffic and sales are not guaranteed.</p>
      <a href="/learn" target="_blank" rel="noreferrer" className="mt-4 inline-block text-indigo-200 underline">Open the public playbook library ↗</a>
    </div>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-green-50 p-4 text-green-800">{notice}</p>}
    {!data ? <button className={buttonStyle} disabled={busy} onClick={()=>act(refresh,'Loaded.')}>Load engine</button> : <>
      <div className="grid gap-3 sm:grid-cols-3">{[[live.length,'Published'],[approved.length,'Approved in queue'],[data.config.enabled?'Active':'Paused','Daily check · around 1 PM Malaysia time']].map(([value,label])=><div key={label} className="rounded-xl border bg-white p-5"><strong className="text-2xl">{value}</strong><p className="text-sm text-slate-500">{label}</p></div>)}</div>
      <div className="rounded-xl border border-indigo-100 bg-white p-5 space-y-3">
        <h3 className="font-bold">Automated growth health</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[[data.growthHealth?.publishedCount ?? live.length,'Published pages'],[data.growthHealth?.approvedCount ?? approved.length,'Scheduled / approved'],[data.growthHealth?.issueCount ?? 0,'Review opportunities'],[data.growthHealth?.gscQueryPageRows ?? 0,'Search query/page rows']].map(([value,label])=>
            <div key={String(label)} className="rounded-lg bg-slate-50 p-3"><p className="text-xl font-bold">{value}</p><p className="text-xs text-slate-500">{label}</p></div>)}
        </div>
        <p className="text-sm text-slate-600">Search checks are automated; editorial review remains yours. Before approval, each article needs 600+ words, four headings, two distinct sources, a real limitation or alternative, and original practical guidance.</p>
        {data.growthHealth?.nextScheduledAt && <p className="text-xs text-slate-500">Next approved publish time: {new Date(data.growthHealth.nextScheduledAt).toLocaleString()}.</p>}
        {(data.growthReviews || []).filter((item:any)=>item.status==='queued').slice(0,6).map((item:any)=>
          <div className="border-t pt-3" key={item.id}><p className="text-sm font-semibold">{item.articleSlug} · {String(item.kind).replaceAll('_',' ')}</p><p className="text-xs text-slate-600">{item.reason}</p><p className="text-xs text-indigo-700">{item.suggestedAction}</p></div>)}
      </div>
      <div className="flex flex-wrap gap-3">
        <button disabled={busy} className={buttonStyle} onClick={()=>act(()=>request('install',{}),data.config.installedAt ? 'Commercial content pack synced. New approved articles were added to the queue without changing existing articles.' : 'Starter pack activated. The first article is published and the remaining playbooks are scheduled.')}>{data.config.installedAt?'Sync commercial content pack':'Activate launch content pack'}</button>
        <button disabled={busy} className={buttonStyle} onClick={()=>act(()=>request('settings',{enabled:!data.config.enabled,siteUrl:data.config.siteUrl || 'https://resources.bennietay.com/'}),'Publishing setting saved.')}>{data.config.enabled?'Pause publishing':'Resume publishing'}</button>
        <button disabled={busy} className={buttonStyle} onClick={()=>act(async()=>{const result=await request('run',{});if(result.publishing.state==='paused')throw new Error('Publishing is paused. Search data refreshed; resume publishing to release due articles.');},`Check completed. Up to ${dailyCap} due article${dailyCap===1?'':'s'} may publish per UTC day; see the run log below.`)}>Run publishing + search check</button>
        <button disabled={busy || !offers.length} className={buttonStyle} onClick={()=>edit(newArticle(offers[0]?.slug || ''))}>New draft</button>
        <button disabled={busy} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50" onClick={()=>refresh().then(()=>setNotice('Offer list refreshed.')).catch(e=>setError(e.message))}>Refresh offer list</button>
      </div>
      {!offers.length && <p className="text-sm text-amber-700">Publish an approved offer overview in Admin first. It will appear here automatically as an article destination.</p>}
      <p className="text-sm text-slate-500">Create ongoing articles with New draft and choose from the current approved offer list; these records save through Admin without a code change. The optional starter pack only installs built-in starter articles that are missing. No emails are sent, and social captions are drafts only.</p>
      <div className="rounded-xl border bg-white p-5">
        <h3 className="font-bold">Search Console: {data.search?.isLiveGsc?'Connected':'Setup required / not yet checked'}</h3>
        <p className="mt-2 text-sm">{data.search?.message || 'Run a search check to test the connection. No fabricated traffic is shown.'}</p>
        {data.search?.trend && <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h4 className="text-sm font-bold">Two non-overlapping 14-day search windows (three-day data lag)</h4>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div><p className="text-xs text-slate-500">Most recent window</p><p className="font-bold">{data.search.trend.current.impressions} impressions · {data.search.trend.current.clicks} clicks</p><p className="text-xs text-slate-500">CTR {data.search.trend.current.ctrPercent}%</p></div>
            <div><p className="text-xs text-slate-500">Previous window</p><p className="font-bold">{data.search.trend.previous.impressions} impressions · {data.search.trend.previous.clicks} clicks</p><p className="text-xs text-slate-500">CTR {data.search.trend.previous.ctrPercent}%</p></div>
          </div>
          <p className="mt-2 text-xs text-slate-500">{data.search.trend.enoughData ? 'Sample above 100 impressions in both windows. Compare with changes made and seasonality; causation is not established.' : 'Small sample. No ranking or growth conclusion should be drawn yet.'}</p>
        </div>}
        {data.search?.serviceAccountEmail && <p className="mt-2 break-all text-sm">Grant this service account read access to the verified property (Restricted permission is sufficient for search reporting): <code>{data.search.serviceAccountEmail}</code></p>}
        <label className="mt-3 block text-sm">Exact Search Console property
          <select className={inputStyle} disabled={busy} value={data.config.siteUrl || 'https://resources.bennietay.com/'} onChange={e=>act(()=>request('settings',{enabled:!!data.config.enabled,siteUrl:e.target.value}),'Property saved. Run a search check next.')}>
            <option>https://resources.bennietay.com/</option><option>sc-domain:bennietay.com</option><option>sc-domain:resources.bennietay.com</option>
          </select>
        </label>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">Search observation mode
            <select className={inputStyle} disabled={busy} value={data.config.observationMode || 'early_stage'} onChange={e=>act(()=>request('settings',{enabled:!!data.config.enabled,siteUrl:data.config.siteUrl || 'https://resources.bennietay.com/',observationMode:e.target.value,minimumImpressions:data.config.minimumImpressions ?? ''}),'Search observation mode saved.')}>
              <option value="early_stage">Early-stage · 1+ impressions · low confidence</option><option value="growth_stage">Growth-stage · 100+ impressions</option><option value="mature_stage">Mature-stage · 300+ impressions</option>
            </select>
          </label>
          <label className="block text-sm">Optional minimum impressions override
            <input type="number" min="1" max="100000" placeholder="Use selected mode default" className={inputStyle} disabled={busy} defaultValue={data.config.minimumImpressions ?? ''} onBlur={e=>act(()=>request('settings',{enabled:!!data.config.enabled,siteUrl:data.config.siteUrl || 'https://resources.bennietay.com/',observationMode:data.config.observationMode || 'early_stage',minimumImpressions:e.target.value}),'Search observation threshold saved.')}/>
          </label>
        </div>
        <p className="mt-2 text-xs text-slate-500">Early observations are review prompts only. They do not imply search volume, ranking gains, or revenue.</p>
        <p className="mt-3 text-sm">Verify ownership and submit <a className="text-indigo-600 underline" href="/sitemap.xml" target="_blank" rel="noreferrer">the sitemap</a> in <a className="text-indigo-600 underline" href="https://search.google.com/search-console" target="_blank" rel="noreferrer">Google Search Console</a>. Enable the Search Console API in the service account’s Google Cloud project. This requires owner access; Firebase sign-in alone does not grant it.</p>
        <p className="mt-2 text-xs text-slate-500">Reporting window: roughly the last 28 days, with a three-day lag. Owner diagnostic queries such as site: are excluded from opportunities; the aggregate trend still includes them. Search Console may hide anonymous queries, and impressions do not equal buyers. Checked: {data.search?.checkedAt || 'Never'}.</p>
      </div>
      {editor && <div className="rounded-xl border-2 border-indigo-200 bg-white p-6 space-y-4">
        <h3 className="text-xl font-bold">{editor.revision?'Edit playbook':'New playbook'}</h3>
        <p className="text-sm">Use original, useful content and verify sources. Plain text supports ## section headings and - list items. Published edits go live on save.</p>
        {(['slug','title','description','keyword'] as const).map(key=><label key={key} className="block text-sm capitalize">{key}<input className={inputStyle} value={editor[key]} disabled={key==='slug' && editor.revision>0} onChange={e=>setEditor({...editor,[key]:e.target.value})}/></label>)}
        <label className="block text-sm">Approved offer or resource<select required className={inputStyle} value={editor.program} onChange={e=>setEditor({...editor,program:e.target.value as OrganicArticle['program']})}><option value="">Select a published offer</option>{editor.program && !offers.some(offer=>offer.slug===editor.program) && <option value={editor.program}>Existing association · {editor.program}</option>}{offers.map(offer=><option key={offer.slug} value={offer.slug}>{offer.name}</option>)}</select></label>
        <label className="block text-sm">Publish at (UTC)<input type="datetime-local" className={inputStyle} value={editor.publishAt.slice(0,16)} onChange={e=>setEditor({...editor,publishAt:e.target.value ? `${e.target.value}:00.000Z` : ''})}/></label>
        <label className="block text-sm">Approved cover image for RSS/Pinterest (optional)
          <input className={inputStyle} value={editor.coverImage || ''} placeholder="/images/editorial/approved-pin.jpg" onChange={e=>setEditor({...editor,coverImage:e.target.value})}/>
          <span className="text-xs text-slate-500">Use a first-party image already hosted by the site; confirm you own rights and that it accurately matches the article. Drafts will never appear in Pinterest RSS.</span>
        </label>
        <label className="block text-sm">Article body<textarea rows={18} className={inputStyle} value={editor.body} onChange={e=>setEditor({...editor,body:e.target.value})}/></label>
        <label className="block text-sm">Sources (one per line: label | HTTPS URL)<textarea rows={3} className={inputStyle} value={sourceText} onChange={e=>setSourceText(e.target.value)}/></label>
        <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={reviewed} onChange={e=>setReviewed(e.target.checked)}/><span>I reviewed usefulness, factual accuracy, source support, rights, original synthesis, practical steps, balanced trade-offs, and offer fit. There are no fabricated tests, testimonials, or earnings promises.</span></label>
        <div className="flex flex-wrap gap-3">
          {editor.status!=='published' && <button disabled={busy} className={buttonStyle} onClick={()=>act(()=>save('draft'),'Draft saved; it will not publish until approved.')}>Save draft</button>}
          <button disabled={busy || !reviewed || !offers.some(offer=>offer.slug===editor.program)} className={buttonStyle} onClick={()=>act(()=>save(editor.status==='published'?'published':'approved'),'Reviewed article saved.')}>{editor.status==='published'?'Save reviewed live update':'Approve and schedule'}</button>
          <button disabled={busy} className="p-2 underline" onClick={()=>setEditor(null)}>Cancel</button>
        </div>
      </div>}
      <div className="rounded-xl border bg-white p-5"><h3 className="mb-4 font-bold">Publishing queue</h3>{articles.length===0 && <p>Activate the starter pack or add a draft to begin.</p>}
        {articles.map(a=><div key={a.slug} className="flex flex-wrap items-center justify-between gap-3 border-t py-4"><div><strong>{a.title}</strong><p className="text-xs text-slate-500">{a.status} · Due {new Date(a.publishAt).toLocaleString()} · Revision {a.revision}</p>{a.status==='published' && <a className="text-sm text-indigo-600 underline" href={`/learn/${a.slug}`} target="_blank" rel="noreferrer">View live article</a>}</div><button disabled={busy} className="text-sm font-bold text-indigo-600" onClick={()=>edit(a)}>Edit / review</button></div>)}
      </div>
      <div className="rounded-xl border bg-white p-5"><h3 className="font-bold">Search-led improvement queue</h3><p className="my-2 text-sm">Real queries only. Improve the existing landing page first to avoid competing articles. Entries retain their last-seen date and may become stale.</p>{!data.opportunities.length && <p className="text-sm text-slate-500">No measured opportunities yet.</p>}{data.opportunities.map((o:any)=><div className="border-t py-3" key={o.id}><strong>{o.query}</strong><p className="text-sm">{o.impressions} impressions · {o.clicks} clicks · Position {o.position} · {o.ctr}% CTR · {o.evidenceConfidence || 'unrated'} confidence</p><p className="text-xs text-amber-700">Review only · heuristic priority {Number.isFinite(o.opportunityScore) ? o.opportunityScore : 'not scored'} / 100</p><p className="break-all text-xs text-slate-500">{o.page} · Seen {o.checkedAt}</p><p className="text-sm">{o.action}</p><button disabled={busy || !offers.length} className="text-sm text-indigo-600 underline disabled:opacity-50" onClick={()=>edit({...newArticle(offers[0]?.slug || ''),keyword:o.query,title:`A practical guide to ${o.query}`,body:`## Reader question\n\n${o.query}\n\n## Existing coverage to review\n\n${o.page}\n\n## Evidence and original steps\n\n`})}>Create research draft</button></div>)}</div>
      <div className="rounded-xl border bg-white p-5"><h3 className="font-bold">Distribution drafts</h3><p className="my-2 text-sm">{data.distribution.length} caption drafts with tracked Pinterest links. These have not been posted. Pair each with an original image and review before scheduling on your social account.</p><button disabled={!data.distribution.length} className={buttonStyle} onClick={exportDrafts}>Export drafts</button></div>
      <div className="rounded-xl border bg-white p-5"><h3 className="font-bold">Publishing run log</h3>{!data.runs.length && <p className="text-sm">No publishing runs yet.</p>}{data.runs.map((r:any)=><div key={r.at} className="border-t py-3 text-sm"><p>{r.at} · {r.state} · {(r.published || []).join(', ') || 'No article published'}</p>{r.rejected?.map((e:any)=><p className="text-red-700" key={e.slug}>{e.slug}: {e.reason}</p>)}</div>)}</div>
    </>}
  </section>;
}
