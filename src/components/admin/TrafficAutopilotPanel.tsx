import React, { useEffect, useState } from 'react';
import { RefreshCw, Search, Send, Zap, Link2, Mail, ShieldCheck, AlertCircle } from 'lucide-react';
import { getAuthHeaders } from '../../services/adminDataService';

async function request(path: string, init: RequestInit = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(await getAuthHeaders()),
    ...(init.headers || {}),
  };
  const response = await fetch('/api/traffic-autopilot/' + path, { ...init, headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.error || `Traffic Autopilot request failed (${response.status})`);
  return body;
}

export function TrafficAutopilotPanel() {
  const [data, setData] = useState<any>(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = async () => {
    setError('');
    const result = await request('overview');
    setData(result);
    return result;
  };

  useEffect(() => {
    let active = true;
    request('overview')
      .then((result) => { if (active) setData(result); })
      .catch((e) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, []);

  const run = async (version: 'v1' | 'v2' | 'all') => {
    setBusy(version);
    setError('');
    setNotice('');
    try {
      const result = await request('run', {
        method: 'POST',
        body: JSON.stringify({ version, refreshSearch: version !== 'v2' }),
      });
      await load();
      const detail = version === 'v1'
        ? `${result?.v1?.actionsQueued || 0} SEO actions queued`
        : version === 'v2'
          ? `${result?.v2?.distributionAssetsCreated || 0} distribution assets created`
          : 'V1 + V2 completed';
      setNotice(detail + '.');
    } catch (e: any) {
      setError(e?.message || 'Traffic Autopilot run failed.');
    } finally {
      setBusy('');
    }
  };

  const toggle = async (key: 'enabled' | 'v1Enabled' | 'v2Enabled') => {
    if (!data?.config) return;
    setBusy('settings');
    setError('');
    try {
      await request('settings', {
        method: 'PATCH',
        body: JSON.stringify({ [key]: !data.config[key] }),
      });
      await load();
    } catch (e: any) {
      setError(e?.message || 'Unable to update Traffic Autopilot settings.');
    } finally {
      setBusy('');
    }
  };

  const [imagePaths,setImagePaths] = useState<Record<string,string>>({});
  const [verifiedRights,setVerifiedRights] = useState<Record<string,boolean>>({});
  const updateItem = async (item: any, status: string) => {
    setBusy(item.id);setError('');setNotice('');
    try {
      await request('distribution/'+encodeURIComponent(item.id),{
        method:'PATCH',
        body:JSON.stringify({status,imagePath:imagePaths[item.id] || item.imagePath || '',
          rightsConfirmed:verifiedRights[item.id] === true,
          ...(status==='published'?{publicPostUrl:window.prompt('Paste the public post URL confirming this is live:') || ''}:{})})
      });
      await load();setNotice('Distribution item updated. Exported assets are not considered published.');
    } catch(e:any){setError(e.message || 'Unable to update item.');}
    finally {setBusy('');}
  };
  const exportApproved = async () => {
    setBusy('export');setError('');
    try {
      const headers=await getAuthHeaders();
      const response=await fetch('/api/traffic-autopilot/distribution-export',{headers});
      if(!response.ok) throw Error('Export failed.');
      const blob=await response.blob();
      const href=URL.createObjectURL(blob);
      const link=document.createElement('a');link.href=href;link.download='resources-approved-distribution.csv';link.click();
      URL.revokeObjectURL(href);
      setNotice('Approved CSV exported. Schedule it with your authorized platform; publishing is not yet confirmed.');
    } catch(e:any){setError(e.message || 'Export failed.');}
    finally{setBusy('');}
  };
  const summary = data?.summary || {};
  const sources = data?.performance?.sources || [];
  const topSource = sources[0];
  const actions = (data?.actions || []).slice(0, 8);
  const distribution = (data?.distribution || []).slice(0, 8);

  return (
    <section className="rounded-2xl border border-indigo-800/60 bg-slate-950/60 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-300 text-[11px] uppercase font-black tracking-widest">
            <Zap className="w-4 h-4" /> Traffic Autopilot V1 + V2
          </div>
          <h2 className="mt-2 text-xl font-black text-white">Measured search → editorial review → distribution → revenue</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-3xl">
            V1 converts measured Search Console demand into SEO refresh/content work. V2 uses measured affiliate clicks and confirmed commissions to select distribution, internal-link and newsletter priorities.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => run('v1')} disabled={!!busy} className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50">
            {busy === 'v1' ? 'Running…' : 'Run V1'}
          </button>
          <button onClick={() => run('v2')} disabled={!!busy} className="rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50">
            {busy === 'v2' ? 'Running…' : 'Run V2'}
          </button>
          <button onClick={() => run('all')} disabled={!!busy} className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50">
            {busy === 'all' ? 'Running…' : 'Run V1 + V2'}
          </button>
          <button onClick={() => { setBusy('load'); load().finally(() => setBusy('')); }} disabled={!!busy} className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-bold text-slate-300 disabled:opacity-50">
            <RefreshCw className={`w-4 h-4 ${busy === 'load' ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-900 bg-red-950/30 p-3 text-xs text-red-300">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {error}
        </div>
      )}
      {notice && <div className="rounded-xl border border-emerald-900 bg-emerald-950/30 p-3 text-xs text-emerald-300">{notice}</div>}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          [summary.queuedActions || 0, 'SEO actions', Search],
          [summary.contentActions || 0, 'Content opportunities', Zap],
          [summary.refreshActions || 0, 'Refresh opportunities', RefreshCw],
          [summary.distributionReady || 0, 'Distribution assets', Send],
          [summary.socialAssetsNeedingImages || 0, 'Pins need artwork', Link2],
        ].map(([value, label, Icon]: any) => (
          <div key={label} className="rounded-xl border border-slate-800 bg-slate-900 p-3.5">
            <Icon className="w-4 h-4 text-indigo-400 mb-2" />
            <div className="text-xl font-black text-white">{value}</div>
            <div className="text-[11px] text-slate-500">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
        {[
          ['Master', 'enabled'],
          ['V1 SEO', 'v1Enabled'],
          ['V2 Distribution', 'v2Enabled'],
        ].map(([label, key]) => (
          <button
            key={key}
            disabled={busy === 'settings' || !data?.config}
            onClick={() => toggle(key as any)}
            className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left ${data?.config?.[key] ? 'border-emerald-800 bg-emerald-950/20' : 'border-slate-800 bg-slate-900'}`}
          >
            <span>
              <span className="block text-xs font-bold text-white">{label}</span>
              <span className="block text-[10px] text-slate-500">Daily scheduler integrated</span>
            </span>
            <span className={`text-[10px] font-black uppercase ${data?.config?.[key] ? 'text-emerald-300' : 'text-slate-500'}`}>
              {data?.config?.[key] ? 'ON' : 'OFF'}
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-white">V1 · SEO action queue</h3>
              <p className="text-[11px] text-slate-500">
                GSC: {data?.search?.isLiveGsc ? 'connected' : 'not connected / no live data'}
              </p>
            </div>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          {!actions.length ? <p className="text-xs text-slate-500">No SEO actions queued yet.</p> : (
            <div className="space-y-2">
              {actions.map((item: any) => (
                <div key={item.id} className="border-t border-slate-800 pt-2">
                  <div className="flex gap-2 justify-between">
                    <span className="text-xs font-semibold text-slate-200">{item.query}</span>
                    <span className="text-[10px] font-black text-indigo-300">{item.priorityScore}</span>
                  </div>
                  <div className="mt-1 text-[10px] text-slate-500">
                    {item.actionType} · {item.impressions || 0} imp · pos {item.position || '—'} · {item.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-white">V2 · Revenue feedback</h3>
              <p className="text-[11px] text-slate-500">No forecasts: measured events and confirmed commissions only.</p>
            </div>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          {topSource ? (
            <div>
              <div className="text-xs text-slate-400">Current leading measured source</div>
              <div className="mt-1 text-lg font-black text-white">{topSource.source}</div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-slate-950 p-2"><div className="text-sm font-bold text-white">{topSource.affiliateClicks}</div><div className="text-[9px] text-slate-500">Clicks</div></div>
                <div className="rounded-lg bg-slate-950 p-2"><div className="text-sm font-bold text-white">{topSource.conversions}</div><div className="text-[9px] text-slate-500">Conversions</div></div>
                <div className="rounded-lg bg-slate-950 p-2"><div className="text-sm font-bold text-white">${Number(topSource.revenue || 0).toFixed(2)}</div><div className="text-[9px] text-slate-500">Revenue</div></div>
              </div>
              <div className="mt-2 text-[10px] uppercase font-black tracking-wide text-indigo-300">Action: {topSource.action}</div>
            </div>
          ) : <p className="text-xs text-slate-500">Not enough measured affiliate data yet.</p>}
          {data?.emailCandidate && (
            <div className="mt-4 border-t border-slate-800 pt-3">
              <div className="flex items-center gap-2 text-xs font-bold text-white"><Mail className="w-3.5 h-3.5" /> Weekly email candidate</div>
              <div className="mt-1 text-xs text-slate-400">{data.emailCandidate.title}</div>
              <div className="mt-1 text-[10px] text-slate-500">Selected by {data.emailCandidate.selectionRule}</div>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
        <h3 className="text-sm font-bold text-white">Verified distribution performance</h3>
        <p className="text-[11px] text-slate-400">These are actual workflow records and observed source-level events, not estimates of future traffic.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(data?.distributionInsights?.channels || []).map((channel:any) => (
            <div key={channel.channel} className="rounded-xl bg-slate-950 p-3 border border-slate-800">
              <div className="text-xs font-black uppercase text-indigo-300">{channel.channel}</div>
              <div className="mt-2 text-xs text-slate-400">Approved: {channel.approved} · Exported: {channel.exported} · Verified live: {channel.published}</div>
              <div className="mt-2 text-xs text-slate-200">{channel.measuredPageviews} attributed pageviews · {channel.measuredAffiliateClicks} affiliate clicks</div>
              <div className="mt-1 text-xs text-emerald-300">Confirmed commission: ${Number(channel.confirmedCommissionsUsd || 0).toFixed(2)}</div>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-amber-200">{data?.distributionInsights?.exportedAwaitingProof || 0} exported assets still require independent publication confirmation.</p>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white">Distribution queue · review and export</h3>
          <button type="button" disabled={!!busy} onClick={exportApproved} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Export approved CSV</button>
        </div>
        <p className="mt-1 text-[11px] text-slate-500">
          The engine prepares tracked posts; they are not posted to Pinterest or X until you upload them using an authorized publishing tool. Pinterest approval requires a first-party image and rights confirmation. Email delivery is managed separately by the consent-based newsletter.
        </p>
        {!distribution.length ? <p className="mt-3 text-xs text-slate-500">No distribution assets generated yet.</p> : (
          <div className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-2">
            {distribution.map((item: any) => (
              <div key={item.id} className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase font-black text-indigo-300">{item.channel} · {item.variant}</span>
                  <span className="text-[10px] text-slate-500">{item.status} · {item.assetStatus}</span>
                </div>
                <div className="mt-1 text-xs font-semibold text-white">{item.title}</div>
                <div className="mt-1 text-[10px] text-slate-500 truncate" title={item.destinationUrl}>{item.destinationUrl}</div>
                {item.channel==='pinterest' && item.status==='ready' && <div className="mt-2 space-y-1">
                  <input className="w-full rounded bg-slate-900 border border-slate-700 p-2 text-xs text-white" placeholder="/images/editorial/rights-cleared.webp" value={imagePaths[item.id] ?? item.imagePath ?? ''} onChange={e=>setImagePaths({...imagePaths,[item.id]:e.target.value})}/>
                  <label className="flex items-center gap-2 text-[11px] text-slate-300"><input type="checkbox" checked={verifiedRights[item.id]===true} onChange={e=>setVerifiedRights({...verifiedRights,[item.id]:e.target.checked})}/> I verified image rights and relevance</label>
                </div>}
                {item.channel!=='email' && <div className="mt-3 flex flex-wrap gap-2">
                  {item.status==='ready' && <button disabled={!!busy} onClick={()=>updateItem(item,'approved')} className="rounded bg-indigo-700 px-2 py-1.5 text-[11px] text-white">Approve</button>}
                  {item.status==='approved' && <button disabled={!!busy} onClick={()=>updateItem(item,'exported')} className="rounded bg-slate-700 px-2 py-1.5 text-[11px] text-white">Mark exported</button>}
                  {item.status==='exported' && <button disabled={!!busy} onClick={()=>updateItem(item,'published')} className="rounded bg-emerald-700 px-2 py-1.5 text-[11px] text-white">Verify post URL</button>}
                  {item.status!=='published' && item.status!=='blocked' && <button disabled={!!busy} onClick={()=>updateItem(item,'blocked')} className="rounded border border-slate-600 px-2 py-1.5 text-[11px] text-slate-300">Block</button>}
                  {item.status==='blocked' && <button disabled={!!busy} onClick={()=>updateItem(item,'ready')} className="rounded border border-slate-600 px-2 py-1.5 text-[11px] text-slate-300">Return to queue</button>}
                </div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
