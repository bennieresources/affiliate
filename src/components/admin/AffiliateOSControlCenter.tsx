import React, { useEffect, useMemo, useState } from 'react';
import { Activity, AlertTriangle, Bot, CheckCircle2, DollarSign, PauseCircle, Play, Power, RefreshCw, ShieldAlert, SlidersHorizontal, Target, Zap } from 'lucide-react';
import { affiliateOSService } from '../../services/affiliateOSService';
import type { AffiliateOSMode, AffiliateOSOverview } from '../../types/affiliateOS';

const MODES: AffiliateOSMode[] = ['off', 'observe', 'assist', 'active', 'autonomous'];

const modeClasses: Record<AffiliateOSMode, string> = {
  off: 'bg-slate-900 text-slate-500 border-slate-700',
  observe: 'bg-sky-950/50 text-sky-300 border-sky-800',
  assist: 'bg-violet-950/50 text-violet-300 border-violet-800',
  active: 'bg-emerald-950/50 text-emerald-300 border-emerald-800',
  autonomous: 'bg-amber-950/50 text-amber-300 border-amber-800',
};

export const AffiliateOSControlCenter: React.FC = () => {
  const [data, setData] = useState<AffiliateOSOverview | null>(null);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [citation, setCitation] = useState({ provider: 'ChatGPT', query: '', url: '', cited: true, notes: '' });

  const load = async () => {
    setBusy('load');
    setError('');
    try {
      setData(await affiliateOSService.overview());
    } catch (err: any) {
      setError(err?.message || 'Unable to load Affiliate OS');
    } finally {
      setBusy('');
    }
  };

  useEffect(() => { load(); }, []);

  const grouped = useMemo(() => {
    const result: Record<number, any[]> = {};
    for (const feature of data?.features || []) {
      if (!result[feature.phase]) result[feature.phase] = [];
      result[feature.phase].push(feature);
    }
    return result;
  }, [data]);

  const updateMode = async (key: string, mode: AffiliateOSMode) => {
    if (!data) return;
    setBusy(key);
    setMessage('');
    setError('');
    try {
      await affiliateOSService.setFeatureMode(key, mode, false);
      setMessage('Feature mode updated.');
      await load();
    } catch (err: any) {
      const violations = err?.body?.violations;
      if (Array.isArray(violations) && violations.length) {
        const proceed = window.confirm('Dependencies are not ready:\n\n' + violations.join('\n') + '\n\nApply a manual override anyway?');
        if (proceed) {
          await affiliateOSService.setFeatureMode(key, mode, true, 'Owner manual override from Affiliate OS Control Center');
          setMessage('Feature mode updated with manual override.');
          await load();
        } else {
          setError('Change cancelled because dependencies are not ready.');
        }
      } else {
        setError(err?.message || 'Unable to change feature mode');
      }
    } finally {
      setBusy('');
    }
  };

  const toggleKill = async (key: string, current: boolean) => {
    setBusy('kill-' + key);
    setError('');
    try {
      await affiliateOSService.setKillSwitch(key, !current);
      setMessage((!current ? 'Enabled ' : 'Disabled ') + key + ' kill switch.');
      await load();
    } catch (err: any) {
      setError(err?.message || 'Unable to update kill switch');
    } finally {
      setBusy('');
    }
  };

  const runAction = async (kind: 'evaluate' | 'preview' | 'execute') => {
    setBusy(kind);
    setError('');
    setMessage('');
    try {
      if (kind === 'evaluate') {
        await affiliateOSService.evaluate();
        setMessage('Maturity gates recalculated from measured data.');
      } else if (kind === 'preview') {
        const result: any = await affiliateOSService.runCycle(true);
        setMessage('Safe cycle preview complete: ' + JSON.stringify(result));
      } else {
        const ok = window.confirm('Execute the currently enabled Affiliate OS actions? Feature modes and kill switches will still be enforced.');
        if (!ok) return;
        const result: any = await affiliateOSService.runCycle(false);
        setMessage('Enabled cycle executed: ' + JSON.stringify(result));
      }
      await load();
    } catch (err: any) {
      setError(err?.message || 'Action failed');
    } finally {
      setBusy('');
    }
  };

  const saveCitation = async () => {
    if (!citation.query.trim()) {
      setError('Add the observed AI query before saving.');
      return;
    }
    setBusy('citation');
    setError('');
    try {
      await affiliateOSService.recordAICitation(citation);
      setCitation((current) => ({ ...current, query: '', url: '', notes: '' }));
      setMessage('AI citation observation saved.');
      await load();
    } catch (err: any) {
      setError(err?.message || 'Unable to save AI citation observation');
    } finally {
      setBusy('');
    }
  };

  if (!data) {
    return <div className="p-8 rounded-3xl border border-slate-800 bg-slate-950 text-slate-300">{busy ? 'Loading Affiliate OS…' : error || 'No Affiliate OS data.'}</div>;
  }

  const m = data.metrics;

  return (
    <div className="space-y-6">
      <div className="p-6 sm:p-8 rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950/70 via-slate-950 to-slate-950">
        <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-indigo-700 bg-indigo-950 text-indigo-300 text-[10px] font-black uppercase tracking-widest">
              <Zap className="w-3.5 h-3.5" /> Affiliate OS V1–V6
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">Affiliate Operating System Control Center</h1>
            <p className="text-sm text-slate-400">The complete engine is installed now. Feature maturity controls decide what may observe, assist, act, or run autonomously. Profitability gates never switch modes automatically.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => runAction('evaluate')} disabled={!!busy} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50"><RefreshCw className="w-4 h-4" /> Evaluate gates</button>
            <button onClick={() => runAction('preview')} disabled={!!busy} className="px-4 py-2 rounded-xl bg-sky-900/70 hover:bg-sky-800 text-sky-100 text-xs font-bold flex items-center gap-2 disabled:opacity-50"><PauseCircle className="w-4 h-4" /> Preview cycle</button>
            <button onClick={() => runAction('execute')} disabled={!!busy} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50"><Play className="w-4 h-4" /> Execute enabled</button>
          </div>
        </div>
      </div>

      {(message || error) && (
        <div className={'p-4 rounded-2xl border text-xs break-words ' + (error ? 'bg-red-950/30 border-red-800 text-red-300' : 'bg-emerald-950/30 border-emerald-800 text-emerald-300')}>
          {error || message}
        </div>
      )}

      <div className="grid sm:grid-cols-2 xl:grid-cols-6 gap-3">
        {[
          ['MTD revenue', '$' + m.monthRevenue.toFixed(2), DollarSign],
          ['RPV', '$' + m.rpv.toFixed(3), Target],
          ['EPC', '$' + m.epc.toFixed(2), Activity],
          ['Affiliate clicks', String(m.affiliateClicks), Zap],
          ['Conversions', String(m.verifiedConversions), CheckCircle2],
          ['Commercial pages', String(m.commercialPages), Bot],
        ].map(([label, value, Icon]: any) => (
          <div key={label} className="p-4 rounded-2xl border border-slate-800 bg-slate-950">
            <Icon className="w-4 h-4 text-indigo-400 mb-3" />
            <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500">{label}</div>
            <div className="mt-1 text-xl font-black text-white font-mono">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {data.stages.map((stage) => (
          <div key={stage.phase} className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">V{stage.phase}</div>
                <h3 className="font-black text-white mt-1">{stage.name}</h3>
              </div>
              <div className={'px-2.5 py-1 rounded-lg text-xs font-black ' + (stage.readiness === 100 ? 'bg-emerald-950 text-emerald-300' : 'bg-slate-800 text-slate-300')}>{stage.readiness}%</div>
            </div>
            <div className="mt-4 h-1.5 rounded-full bg-slate-800 overflow-hidden"><div className="h-full bg-indigo-500" style={{ width: stage.readiness + '%' }} /></div>
            <div className="mt-4 space-y-2">
              {stage.gates.map((item) => (
                <div key={item.id} className="flex gap-2 text-xs">
                  {item.passed ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />}
                  <div><div className="text-slate-200 font-semibold">{item.label}</div><div className="text-slate-500">{item.detail}</div></div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="grid xl:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-black text-white">Merchant economics</h3>
            <span className="text-[10px] text-slate-500">{data.intelligence.merchantEconomics.length} programs</span>
          </div>
          <div className="mt-4 space-y-2 max-h-80 overflow-auto">
            {data.intelligence.merchantEconomics.slice(0, 10).map((row: any) => (
              <div key={row.program} className="p-3 rounded-xl border border-slate-800 bg-slate-900/50">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs font-bold text-slate-200 truncate">{row.name}</div>
                  <span className={'text-[9px] uppercase font-black px-2 py-0.5 rounded ' + (row.evidenceState === 'proven' ? 'bg-emerald-950 text-emerald-300' : row.evidenceState === 'learning' ? 'bg-amber-950 text-amber-300' : 'bg-slate-800 text-slate-400')}>{row.evidenceState}</span>
                </div>
                <div className="mt-2 grid grid-cols-4 gap-2 text-[10px]">
                  <div><div className="text-slate-600">Clicks</div><div className="text-slate-300 font-mono">{row.clicks}</div></div>
                  <div><div className="text-slate-600">Conv.</div><div className="text-slate-300 font-mono">{row.conversions}</div></div>
                  <div><div className="text-slate-600">EPC</div><div className="text-slate-300 font-mono">{'
        <div className="space-y-5">
          {[1,2,3,4,5,6].map((phase) => (
            <div key={phase} className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <div><div className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">Version {phase}</div><div className="text-sm font-black text-white">{data.stages.find((s) => s.phase === phase)?.name}</div></div>
                <div className="text-[10px] text-slate-500">Built now · activation controlled below</div>
              </div>
              <div className="divide-y divide-slate-900">
                {(grouped[phase] || []).map((feature) => {
                  const current = data.control.features[feature.key] || feature.defaultMode;
                  return (
                    <div key={feature.key} className="px-5 py-4 flex flex-col md:flex-row md:items-center gap-3 md:gap-5">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-white">{feature.label}</span>
                          <span className={'px-2 py-0.5 rounded border text-[9px] font-black uppercase tracking-wider ' + modeClasses[current]}>{current}</span>
                          {feature.risk === 'high' && <span className="px-2 py-0.5 rounded border border-amber-900 bg-amber-950/30 text-amber-400 text-[9px] font-black uppercase">high risk</span>}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{feature.purpose}</p>
                        {!!feature.dependsOn?.length && <p className="text-[10px] text-slate-600 mt-1">Depends on: {feature.dependsOn.map((dep: any) => dep.key + ' ≥ ' + dep.minMode).join(', ')}</p>}
                      </div>
                      <select value={current} disabled={busy === feature.key} onChange={(e) => updateMode(feature.key, e.target.value as AffiliateOSMode)} className="bg-slate-900 border border-slate-700 text-slate-200 rounded-xl px-3 py-2 text-xs font-bold min-w-[145px] disabled:opacity-50">
                        {MODES.map((mode) => <option key={mode} value={mode}>{mode.toUpperCase()}</option>)}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-5">
          <div className="p-5 rounded-2xl border border-red-900/70 bg-red-950/10">
            <div className="flex items-center gap-2 text-red-300"><ShieldAlert className="w-5 h-5" /><h3 className="font-black">Global kill switches</h3></div>
            <p className="text-[11px] text-slate-500 mt-1">A switch set to ON blocks that class of action regardless of feature mode.</p>
            <div className="mt-4 space-y-2">
              {Object.entries(data.control.killSwitches).map(([key, enabled]) => (
                <button key={key} onClick={() => toggleKill(key, enabled)} disabled={busy === 'kill-' + key} className="w-full flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-slate-700">
                  <span className="text-xs text-slate-300 font-semibold text-left">{key}</span>
                  <span className={'px-2 py-1 rounded-lg text-[10px] font-black ' + (enabled ? 'bg-red-950 text-red-300 border border-red-800' : 'bg-emerald-950 text-emerald-300 border border-emerald-800')}>{enabled ? 'ON' : 'OFF'}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
            <div className="flex items-center gap-2 text-white"><SlidersHorizontal className="w-5 h-5 text-indigo-400" /><h3 className="font-black">Roadmap guidance</h3></div>
            <div className="mt-4 space-y-3">
              {data.recommendations.map((note, index) => (
                <div key={index} className="text-xs text-slate-400 leading-relaxed border-l-2 border-indigo-700 pl-3">{note}</div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
            <div className="flex items-center justify-between"><h3 className="font-black text-white">Top opportunities</h3><span className="text-[10px] text-slate-500">{data.opportunities.length} shown</span></div>
            <div className="mt-3 space-y-2 max-h-[420px] overflow-auto">
              {data.opportunities.slice(0, 12).map((item) => (
                <div key={item.id} className="p-3 rounded-xl border border-slate-800 bg-slate-900/50">
                  <div className="flex justify-between gap-2"><div className="text-xs font-bold text-slate-200">{item.query}</div><div className="text-xs font-black text-indigo-300">{item.score}</div></div>
                  <div className="mt-1 text-[10px] text-slate-500">{item.contentType} · {item.source}{item.program ? ' · ' + item.program : ''}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
            <div className="flex items-center gap-2 text-white"><Power className="w-4 h-4 text-indigo-400" /><h3 className="font-black">Control philosophy</h3></div>
            <p className="text-xs text-slate-500 leading-relaxed mt-3">OFF blocks execution. OBSERVE measures only. ASSIST proposes work. ACTIVE executes bounded safe actions. AUTONOMOUS may make and execute decisions inside dependencies, quality gates and kill switches.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
 + Number(row.epc || 0).toFixed(2)}</div></div>
                  <div><div className="text-slate-600">Revenue</div><div className="text-slate-300 font-mono">{'
        <div className="space-y-5">
          {[1,2,3,4,5,6].map((phase) => (
            <div key={phase} className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <div><div className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">Version {phase}</div><div className="text-sm font-black text-white">{data.stages.find((s) => s.phase === phase)?.name}</div></div>
                <div className="text-[10px] text-slate-500">Built now · activation controlled below</div>
              </div>
              <div className="divide-y divide-slate-900">
                {(grouped[phase] || []).map((feature) => {
                  const current = data.control.features[feature.key] || feature.defaultMode;
                  return (
                    <div key={feature.key} className="px-5 py-4 flex flex-col md:flex-row md:items-center gap-3 md:gap-5">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-white">{feature.label}</span>
                          <span className={'px-2 py-0.5 rounded border text-[9px] font-black uppercase tracking-wider ' + modeClasses[current]}>{current}</span>
                          {feature.risk === 'high' && <span className="px-2 py-0.5 rounded border border-amber-900 bg-amber-950/30 text-amber-400 text-[9px] font-black uppercase">high risk</span>}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{feature.purpose}</p>
                        {!!feature.dependsOn?.length && <p className="text-[10px] text-slate-600 mt-1">Depends on: {feature.dependsOn.map((dep: any) => dep.key + ' ≥ ' + dep.minMode).join(', ')}</p>}
                      </div>
                      <select value={current} disabled={busy === feature.key} onChange={(e) => updateMode(feature.key, e.target.value as AffiliateOSMode)} className="bg-slate-900 border border-slate-700 text-slate-200 rounded-xl px-3 py-2 text-xs font-bold min-w-[145px] disabled:opacity-50">
                        {MODES.map((mode) => <option key={mode} value={mode}>{mode.toUpperCase()}</option>)}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-5">
          <div className="p-5 rounded-2xl border border-red-900/70 bg-red-950/10">
            <div className="flex items-center gap-2 text-red-300"><ShieldAlert className="w-5 h-5" /><h3 className="font-black">Global kill switches</h3></div>
            <p className="text-[11px] text-slate-500 mt-1">A switch set to ON blocks that class of action regardless of feature mode.</p>
            <div className="mt-4 space-y-2">
              {Object.entries(data.control.killSwitches).map(([key, enabled]) => (
                <button key={key} onClick={() => toggleKill(key, enabled)} disabled={busy === 'kill-' + key} className="w-full flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-slate-700">
                  <span className="text-xs text-slate-300 font-semibold text-left">{key}</span>
                  <span className={'px-2 py-1 rounded-lg text-[10px] font-black ' + (enabled ? 'bg-red-950 text-red-300 border border-red-800' : 'bg-emerald-950 text-emerald-300 border border-emerald-800')}>{enabled ? 'ON' : 'OFF'}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
            <div className="flex items-center gap-2 text-white"><SlidersHorizontal className="w-5 h-5 text-indigo-400" /><h3 className="font-black">Roadmap guidance</h3></div>
            <div className="mt-4 space-y-3">
              {data.recommendations.map((note, index) => (
                <div key={index} className="text-xs text-slate-400 leading-relaxed border-l-2 border-indigo-700 pl-3">{note}</div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
            <div className="flex items-center justify-between"><h3 className="font-black text-white">Top opportunities</h3><span className="text-[10px] text-slate-500">{data.opportunities.length} shown</span></div>
            <div className="mt-3 space-y-2 max-h-[420px] overflow-auto">
              {data.opportunities.slice(0, 12).map((item) => (
                <div key={item.id} className="p-3 rounded-xl border border-slate-800 bg-slate-900/50">
                  <div className="flex justify-between gap-2"><div className="text-xs font-bold text-slate-200">{item.query}</div><div className="text-xs font-black text-indigo-300">{item.score}</div></div>
                  <div className="mt-1 text-[10px] text-slate-500">{item.contentType} · {item.source}{item.program ? ' · ' + item.program : ''}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
            <div className="flex items-center gap-2 text-white"><Power className="w-4 h-4 text-indigo-400" /><h3 className="font-black">Control philosophy</h3></div>
            <p className="text-xs text-slate-500 leading-relaxed mt-3">OFF blocks execution. OBSERVE measures only. ASSIST proposes work. ACTIVE executes bounded safe actions. AUTONOMOUS may make and execute decisions inside dependencies, quality gates and kill switches.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
 + Number(row.revenue || 0).toFixed(0)}</div></div>
                </div>
              </div>
            ))}
            {!data.intelligence.merchantEconomics.length && <div className="text-xs text-slate-600">No merchant performance evidence yet.</div>}
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-black text-white">Engine work queues</h3>
            <span className="text-[10px] text-slate-500">Live Firestore queues</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              ['Content', data.intelligence.queues.content.length],
              ['Programmatic', data.intelligence.queues.programmatic.length],
              ['Experiments', data.intelligence.queues.experiments.length],
              ['AI citations', data.intelligence.queues.citations.length],
              ['Refresh', data.refreshQueue.length],
              ['Rank decay', data.intelligence.rankingDecay.length],
            ].map(([label, value]: any) => (
              <div key={label} className="p-3 rounded-xl border border-slate-800 bg-slate-900/50">
                <div className="text-[10px] uppercase tracking-wider text-slate-600 font-bold">{label}</div>
                <div className="text-xl font-black text-white mt-1 font-mono">{value}</div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <div className="text-[10px] uppercase tracking-wider text-slate-600 font-bold mb-2">Top query clusters</div>
            <div className="space-y-2">
              {data.intelligence.queryClusters.slice(0, 5).map((cluster: any) => (
                <div key={cluster.key} className="flex items-center justify-between gap-3 text-xs">
                  <span className="text-slate-400 truncate">{cluster.key}</span>
                  <span className="font-mono text-indigo-300">{cluster.count} · {cluster.maxScore}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-black text-white">AI citation observation</h3>
            <span className="text-[10px] text-slate-500">V6 monitor</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Record measured citation checks. This does not invent or estimate AI visibility.</p>
          <div className="mt-4 space-y-2">
            <select value={citation.provider} onChange={(e) => setCitation((v) => ({ ...v, provider: e.target.value }))} className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl px-3 py-2 text-xs">
              <option>ChatGPT</option>
              <option>Google AI</option>
              <option>Perplexity</option>
              <option>Other</option>
            </select>
            <input value={citation.query} onChange={(e) => setCitation((v) => ({ ...v, query: e.target.value }))} placeholder="Query tested" className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl px-3 py-2 text-xs" />
            <input value={citation.url} onChange={(e) => setCitation((v) => ({ ...v, url: e.target.value }))} placeholder="Cited URL (optional)" className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl px-3 py-2 text-xs" />
            <textarea value={citation.notes} onChange={(e) => setCitation((v) => ({ ...v, notes: e.target.value }))} placeholder="Notes" rows={3} className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl px-3 py-2 text-xs" />
            <label className="flex items-center gap-2 text-xs text-slate-400">
              <input type="checkbox" checked={citation.cited} onChange={(e) => setCitation((v) => ({ ...v, cited: e.target.checked }))} />
              Resources was cited
            </label>
            <button onClick={saveCitation} disabled={busy === 'citation'} className="w-full px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold disabled:opacity-50">Save observation</button>
          </div>
          {(data.intelligence.staleOffers.length > 0 || data.intelligence.rankingDecay.length > 0) && (
            <div className="mt-4 pt-4 border-t border-slate-800 space-y-2">
              <div className="text-[10px] uppercase tracking-wider text-amber-400 font-black">Findings</div>
              {data.intelligence.staleOffers.slice(0, 3).map((item: any, index: number) => <div key={'offer-' + index} className="text-[11px] text-amber-300">{item.name}: {item.reason}</div>)}
              {data.intelligence.rankingDecay.slice(0, 3).map((item: any, index: number) => <div key={'rank-' + index} className="text-[11px] text-amber-300">{item.query}: position worsened by {item.positionDelta}</div>)}
            </div>
          )}
        </div>
      </div>

      <div className="grid xl:grid-cols-[1fr_320px] gap-5">
        <div className="space-y-5">
          {[1,2,3,4,5,6].map((phase) => (
            <div key={phase} className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <div><div className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">Version {phase}</div><div className="text-sm font-black text-white">{data.stages.find((s) => s.phase === phase)?.name}</div></div>
                <div className="text-[10px] text-slate-500">Built now · activation controlled below</div>
              </div>
              <div className="divide-y divide-slate-900">
                {(grouped[phase] || []).map((feature) => {
                  const current = data.control.features[feature.key] || feature.defaultMode;
                  return (
                    <div key={feature.key} className="px-5 py-4 flex flex-col md:flex-row md:items-center gap-3 md:gap-5">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-white">{feature.label}</span>
                          <span className={'px-2 py-0.5 rounded border text-[9px] font-black uppercase tracking-wider ' + modeClasses[current]}>{current}</span>
                          {feature.risk === 'high' && <span className="px-2 py-0.5 rounded border border-amber-900 bg-amber-950/30 text-amber-400 text-[9px] font-black uppercase">high risk</span>}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{feature.purpose}</p>
                        {!!feature.dependsOn?.length && <p className="text-[10px] text-slate-600 mt-1">Depends on: {feature.dependsOn.map((dep: any) => dep.key + ' ≥ ' + dep.minMode).join(', ')}</p>}
                      </div>
                      <select value={current} disabled={busy === feature.key} onChange={(e) => updateMode(feature.key, e.target.value as AffiliateOSMode)} className="bg-slate-900 border border-slate-700 text-slate-200 rounded-xl px-3 py-2 text-xs font-bold min-w-[145px] disabled:opacity-50">
                        {MODES.map((mode) => <option key={mode} value={mode}>{mode.toUpperCase()}</option>)}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-5">
          <div className="p-5 rounded-2xl border border-red-900/70 bg-red-950/10">
            <div className="flex items-center gap-2 text-red-300"><ShieldAlert className="w-5 h-5" /><h3 className="font-black">Global kill switches</h3></div>
            <p className="text-[11px] text-slate-500 mt-1">A switch set to ON blocks that class of action regardless of feature mode.</p>
            <div className="mt-4 space-y-2">
              {Object.entries(data.control.killSwitches).map(([key, enabled]) => (
                <button key={key} onClick={() => toggleKill(key, enabled)} disabled={busy === 'kill-' + key} className="w-full flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-slate-700">
                  <span className="text-xs text-slate-300 font-semibold text-left">{key}</span>
                  <span className={'px-2 py-1 rounded-lg text-[10px] font-black ' + (enabled ? 'bg-red-950 text-red-300 border border-red-800' : 'bg-emerald-950 text-emerald-300 border border-emerald-800')}>{enabled ? 'ON' : 'OFF'}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
            <div className="flex items-center gap-2 text-white"><SlidersHorizontal className="w-5 h-5 text-indigo-400" /><h3 className="font-black">Roadmap guidance</h3></div>
            <div className="mt-4 space-y-3">
              {data.recommendations.map((note, index) => (
                <div key={index} className="text-xs text-slate-400 leading-relaxed border-l-2 border-indigo-700 pl-3">{note}</div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
            <div className="flex items-center justify-between"><h3 className="font-black text-white">Top opportunities</h3><span className="text-[10px] text-slate-500">{data.opportunities.length} shown</span></div>
            <div className="mt-3 space-y-2 max-h-[420px] overflow-auto">
              {data.opportunities.slice(0, 12).map((item) => (
                <div key={item.id} className="p-3 rounded-xl border border-slate-800 bg-slate-900/50">
                  <div className="flex justify-between gap-2"><div className="text-xs font-bold text-slate-200">{item.query}</div><div className="text-xs font-black text-indigo-300">{item.score}</div></div>
                  <div className="mt-1 text-[10px] text-slate-500">{item.contentType} · {item.source}{item.program ? ' · ' + item.program : ''}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950">
            <div className="flex items-center gap-2 text-white"><Power className="w-4 h-4 text-indigo-400" /><h3 className="font-black">Control philosophy</h3></div>
            <p className="text-xs text-slate-500 leading-relaxed mt-3">OFF blocks execution. OBSERVE measures only. ASSIST proposes work. ACTIVE executes bounded safe actions. AUTONOMOUS may make and execute decisions inside dependencies, quality gates and kill switches.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
