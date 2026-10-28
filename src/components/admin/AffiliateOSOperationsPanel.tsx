import React, { useState } from 'react';
import { AlertTriangle, BarChart3, Bot, CheckCircle2, FlaskConical, Layers3, RefreshCw, Sparkles } from 'lucide-react';
import { affiliateOSService } from '../../services/affiliateOSService';
import type { AffiliateOSOverview } from '../../types/affiliateOS';

interface Props {
  data: AffiliateOSOverview;
  reload: () => Promise<void>;
  setBusy: (value: string) => void;
  busy: string;
  setMessage: (value: string) => void;
  setError: (value: string) => void;
}

const button = 'px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-slate-200 disabled:opacity-50';

export const AffiliateOSOperationsPanel: React.FC<Props> = ({ data, reload, setBusy, busy, setMessage, setError }) => {
  const [citation, setCitation] = useState({ provider: 'ChatGPT', query: '', url: '', cited: true, notes: '' });

  const work = async (queue: 'content' | 'programmatic' | 'experiments' | 'refresh', id: string, action: 'approve' | 'dismiss' | 'activate' | 'pause' | 'reopen' | 'promote') => {
    const key = queue + '-' + id + '-' + action;
    setBusy(key); setError(''); setMessage('');
    try {
      const result: any = await affiliateOSService.updateWorkItem(queue, id, action);
      setMessage('Work item updated: ' + (result?.result?.status || action) + '.');
      await reload();
    } catch (err: any) {
      setError(err?.message || 'Work item update failed.');
    } finally { setBusy(''); }
  };

  const research = async (id:string) => {
    setBusy('research-'+id);setError('');setMessage('');
    try {
      const result:any=await affiliateOSService.researchOpenAI(id);
      setMessage('OpenAI found '+(result?.result?.sources?.length||0)+' cited source candidates. Verify before generating or publishing.');
      await reload();
    } catch(err:any){setError(err?.message||'OpenAI research failed.');}
    finally{setBusy('');}
  };

  const generate = async (id: string) => {
    const key = 'ai-' + id;
    setBusy(key); setError(''); setMessage('');
    try {
      const result: any = await affiliateOSService.generateAIDraft(id);
      const verify = result?.result?.requiresVerification ? ' Verification markers remain and must be reviewed in Organic Traffic.' : '';
      setMessage('AI draft generated.' + verify);
      await reload();
    } catch (err: any) {
      setError(err?.message || 'AI draft generation failed.');
    } finally { setBusy(''); }
  };

  const saveCitation = async () => {
    if (!citation.query.trim()) { setError('Add the observed AI query before saving.'); return; }
    setBusy('citation'); setError(''); setMessage('');
    try {
      await affiliateOSService.recordAICitation(citation);
      setCitation((current) => ({ ...current, query: '', url: '', notes: '' }));
      setMessage('AI citation observation saved.');
      await reload();
    } catch (err: any) {
      setError(err?.message || 'Unable to save AI citation observation.');
    } finally { setBusy(''); }
  };

  const queues = data.intelligence.queues;

  return (
    <div className="space-y-5">
      <div className="grid xl:grid-cols-3 gap-4">
        <section className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
          <div className="flex items-center justify-between"><h3 className="font-black text-white flex items-center gap-2"><BarChart3 className="w-4 h-4 text-indigo-400" /> Merchant economics</h3><span className="text-[10px] text-slate-500">{data.intelligence.merchantEconomics.length} programs</span></div>
          <div className="mt-4 space-y-2 max-h-80 overflow-auto">
            {data.intelligence.merchantEconomics.slice(0, 10).map((row: any) => (
              <div key={row.program} className="p-3 rounded-xl border border-slate-800 bg-slate-900/50">
                <div className="flex items-center justify-between gap-2"><strong className="text-xs text-slate-200 truncate">{row.name}</strong><span className="text-[9px] uppercase font-black text-slate-500">{row.evidenceState}</span></div>
                <div className="mt-2 grid grid-cols-4 gap-2 text-[10px]">
                  <div><span className="text-slate-600">Clicks</span><div className="text-slate-300 font-mono">{row.clicks}</div></div>
                  <div><span className="text-slate-600">Conv.</span><div className="text-slate-300 font-mono">{row.conversions}</div></div>
                  <div><span className="text-slate-600">EPC</span><div className="text-slate-300 font-mono">{'$' + Number(row.epc || 0).toFixed(2)}</div></div>
                  <div><span className="text-slate-600">Revenue</span><div className="text-slate-300 font-mono">{'$' + Number(row.revenue || 0).toFixed(0)}</div></div>
                </div>
              </div>
            ))}
            {!data.intelligence.merchantEconomics.length && <p className="text-xs text-slate-600">No measured merchant economics yet.</p>}
          </div>
        </section>

        <section className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
          <div className="flex items-center justify-between"><h3 className="font-black text-white flex items-center gap-2"><Layers3 className="w-4 h-4 text-indigo-400" /> Work queues</h3><span className="text-[10px] text-slate-500">Live</span></div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[['Content', queues.content.length], ['Programmatic', queues.programmatic.length], ['Experiments', queues.experiments.length], ['AI citations', queues.citations.length], ['Refresh', data.refreshQueue.length], ['Rank decay', data.intelligence.rankingDecay.length]].map(([label, value]: any) => (
              <div key={label} className="p-3 rounded-xl border border-slate-800 bg-slate-900/50"><div className="text-[10px] uppercase tracking-wider text-slate-600 font-bold">{label}</div><div className="text-xl font-black text-white mt-1 font-mono">{value}</div></div>
            ))}
          </div>
          <div className="mt-4 border-t border-slate-800 pt-4"><div className="text-[10px] uppercase tracking-wider text-slate-600 font-bold mb-2">Top query clusters</div>{data.intelligence.queryClusters.slice(0, 5).map((cluster: any) => <div key={cluster.key} className="flex justify-between gap-2 text-xs py-1"><span className="text-slate-400 truncate">{cluster.key}</span><span className="text-indigo-300 font-mono">{cluster.count} · {cluster.maxScore}</span></div>)}</div>
        </section>

        <section className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
          <div className="flex items-center justify-between"><h3 className="font-black text-white flex items-center gap-2"><Bot className="w-4 h-4 text-indigo-400" /> AI citation monitor</h3><span className="text-[10px] text-slate-500">Measured only</span></div>
          <p className="text-[11px] text-slate-500 mt-2">Record observed citations without estimating or inventing AI visibility.</p>
          <div className="mt-4 space-y-2">
            <select value={citation.provider} onChange={(e) => setCitation((v) => ({ ...v, provider: e.target.value }))} className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl px-3 py-2 text-xs"><option>ChatGPT</option><option>Google AI</option><option>Perplexity</option><option>Other</option></select>
            <input value={citation.query} onChange={(e) => setCitation((v) => ({ ...v, query: e.target.value }))} placeholder="Query tested" className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl px-3 py-2 text-xs" />
            <input value={citation.url} onChange={(e) => setCitation((v) => ({ ...v, url: e.target.value }))} placeholder="Cited URL (optional)" className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl px-3 py-2 text-xs" />
            <textarea value={citation.notes} onChange={(e) => setCitation((v) => ({ ...v, notes: e.target.value }))} rows={2} placeholder="Notes" className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl px-3 py-2 text-xs" />
            <label className="flex items-center gap-2 text-xs text-slate-400"><input type="checkbox" checked={citation.cited} onChange={(e) => setCitation((v) => ({ ...v, cited: e.target.checked }))} /> Resources was cited</label>
            <button onClick={saveCitation} disabled={busy === 'citation'} className={button}>Save observation</button>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden">
        <div className="p-5 border-b border-slate-800"><h3 className="font-black text-white flex items-center gap-2"><Sparkles className="w-4 h-4 text-indigo-400" /> Content production queue</h3><p className="text-[11px] text-slate-500 mt-1">OpenAI drafts sync into Organic Traffic as drafts. Verification markers and fewer than two distinct sources block approval.</p></div>
        <div className="divide-y divide-slate-900">
          {queues.content.slice(0, 12).map((item: any) => (
            <div key={item.id} className="p-4 flex flex-col lg:flex-row lg:items-center gap-3">
              <div className="flex-1 min-w-0"><div className="text-xs font-bold text-slate-200 truncate">{item.brief?.query || item.article?.title || item.id}</div><div className="text-[10px] text-slate-500 mt-1">{item.status || 'planned'} · score {Number(item.qualityScore || 0)} · {item.brief?.primaryProgram || 'unassigned'}</div></div>
              <div className="flex flex-wrap gap-2">
                {!['published','approved','dismissed'].includes(item.status) && <button className={button} disabled={!!busy} onClick={() => research(item.id)}>OpenAI research</button>}
                {item.status !== 'published' && <button className={button} disabled={busy === 'ai-' + item.id} onClick={() => generate(item.id)}><Bot className="inline w-3 h-3 mr-1" /> Generate OpenAI draft</button>}
                {item.article && item.status !== 'approved' && item.status !== 'published' && <button className={button} disabled={!!busy} onClick={() => work('content', item.id, 'approve')}><CheckCircle2 className="inline w-3 h-3 mr-1" /> Approve after review</button>}
                {!['published', 'dismissed'].includes(item.status) && <button className={button} disabled={!!busy} onClick={() => work('content', item.id, 'dismiss')}>Dismiss</button>}
              </div>
            </div>
          ))}
          {!queues.content.length && <p className="p-5 text-xs text-slate-600">Run an enabled cycle to create research/brief tasks from top opportunities.</p>}
        </div>
      </section>

      <div className="grid xl:grid-cols-3 gap-4">
        <section className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden">
          <div className="p-4 border-b border-slate-800"><h3 className="font-black text-white flex items-center gap-2"><FlaskConical className="w-4 h-4 text-indigo-400" /> CTA experiments</h3></div>
          <div className="divide-y divide-slate-900 max-h-96 overflow-auto">
            {queues.experiments.slice(0, 12).map((item: any) => <div key={item.id} className="p-4"><div className="text-xs font-bold text-slate-200">{item.page} · {item.slot}</div><div className="text-[10px] text-slate-500 mt-1">{item.status} · {item.evidence?.affiliateClicks || 0} measured clicks</div><div className="flex gap-2 mt-3">{item.status !== 'active' && <button className={button} onClick={() => work('experiments', item.id, 'activate')}>Activate</button>}{item.status === 'active' && <button className={button} onClick={() => work('experiments', item.id, 'pause')}>Pause</button>}<button className={button} onClick={() => work('experiments', item.id, 'dismiss')}>Dismiss</button></div></div>)}
            {!queues.experiments.length && <p className="p-4 text-xs text-slate-600">Candidates appear after a page/program/placement has enough measured affiliate clicks.</p>}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden">
          <div className="p-4 border-b border-slate-800"><h3 className="font-black text-white flex items-center gap-2"><Layers3 className="w-4 h-4 text-indigo-400" /> Programmatic candidates</h3></div>
          <div className="divide-y divide-slate-900 max-h-96 overflow-auto">
            {queues.programmatic.slice(0, 12).map((item: any) => <div key={item.id} className="p-4"><div className="text-xs font-bold text-slate-200">{item.query}</div><div className="text-[10px] text-slate-500 mt-1">{item.status} · score {item.score || 0} · differentiation required</div><div className="flex gap-2 mt-3">{item.status === 'candidate' && <button className={button} onClick={() => work('programmatic', item.id, 'promote')}>Promote to reviewed content</button>}<button className={button} onClick={() => work('programmatic', item.id, 'dismiss')}>Dismiss</button></div></div>)}
            {!queues.programmatic.length && <p className="p-4 text-xs text-slate-600">Programmatic SEO remains dormant until enabled and candidates pass evidence rules.</p>}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden">
          <div className="p-4 border-b border-slate-800"><h3 className="font-black text-white flex items-center gap-2"><RefreshCw className="w-4 h-4 text-indigo-400" /> Refresh & risk findings</h3></div>
          <div className="divide-y divide-slate-900 max-h-96 overflow-auto">
            {data.refreshQueue.slice(0, 10).map((item: any) => <div key={item.id} className="p-4"><div className="text-xs font-bold text-slate-200">{item.title || item.query || item.slug}</div><div className="text-[10px] text-slate-500 mt-1">{item.reason || item.type || 'Refresh candidate'} · {item.status}</div><div className="flex gap-2 mt-3">{item.proposedArticle && item.status !== 'approved' && <button className={button} onClick={() => work('refresh', item.id, 'approve')}>Approve proposal</button>}<button className={button} onClick={() => work('refresh', item.id, 'dismiss')}>Dismiss</button></div></div>)}
            {data.intelligence.staleOffers.slice(0, 5).map((item: any, index: number) => <div key={'stale-' + index} className="p-4 text-xs text-amber-300 flex gap-2"><AlertTriangle className="w-4 h-4 shrink-0" /><span>{item.name}: {item.reason}</span></div>)}
            {!data.refreshQueue.length && !data.intelligence.staleOffers.length && <p className="p-4 text-xs text-slate-600">No refresh or stale-offer findings yet.</p>}
          </div>
        </section>
      </div>
    </div>
  );
};