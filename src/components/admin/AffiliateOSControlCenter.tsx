import {ResourceExtensionPanel} from './ResourceExtensionPanel';
import { AffiliateGrowthOperationsPanel } from './AffiliateGrowthOperationsPanel';
import React, { useEffect, useMemo, useState } from 'react';
import { Activity, AlertTriangle, Bot, CheckCircle2, DollarSign, PauseCircle, Play, Power, RefreshCw, ShieldAlert, SlidersHorizontal, Target, Zap } from 'lucide-react';
import { affiliateOSService } from '../../services/affiliateOSService';
import type { AffiliateOSMode, AffiliateOSOverview } from '../../types/affiliateOS';
import { AffiliateOSOperationsPanel } from './AffiliateOSOperationsPanel';
import { RevenueAutopilotPanel } from './RevenueAutopilotPanel';
import { LeadDeliveryStatusPanel } from './LeadDeliveryStatusPanel';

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
  const [highlevelUrl,setHighlevelUrl]=useState('');
  const [highlevelProof,setHighlevelProof]=useState('');
  const [highlevelEnabled,setHighlevelEnabled]=useState(false);
  const [highlevelSaved,setHighlevelSaved]=useState(false);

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
  useEffect(()=>{
    affiliateOSService.primaryPartnerSettings().then(result=>{
      setHighlevelUrl(result.url||'');
      setHighlevelProof(result.evidence||'');
      setHighlevelEnabled(result.enabled===true);
      setHighlevelSaved(true);
    }).catch(()=>setHighlevelSaved(false));
  },[]);
  const saveHighlevel=async()=>{
    setBusy('highlevel-referral');setError('');setMessage('');
    try{
      await affiliateOSService.saveHighLevelReferral(highlevelUrl.trim(),highlevelProof.trim(),highlevelEnabled);
      setMessage(highlevelEnabled?'HighLevel referral configured. Verify a tracked signup in the merchant dashboard.':'HighLevel customer referral paused; public buttons show the official site.');
      setHighlevelSaved(true);
    }catch(e:any){setError(e?.message||'Unable to save referral');}
    finally{setBusy('');}
  };


  const setMerchantApproval = async (slug: string, approvalStatus: string) => {
    let evidence = '';
    if (approvalStatus === 'approved') {
      const proof = window.prompt('Enter a non-secret reference to your actual partner approval (e.g. date and partner portal):');
      if (!proof || proof.trim().length < 8) { setError('Approval needs a non-secret reference; nothing changed.'); return; }
      evidence = proof.trim();
    }
    if (approvalStatus === 'paused' || approvalStatus === 'rejected') {
      if (!window.confirm('Stop outbound affiliate redirects for ' + slug + '?')) return;
    }
    setBusy('merchant-' + slug);
    setError('');
    try {
      await affiliateOSService.setMerchantApproval(slug, approvalStatus, evidence);
      setMessage('Merchant ' + slug + ' updated to ' + approvalStatus + '.');
      await load();
    } catch (err: any) {
      setError(err?.message || 'Merchant update failed.');
    } finally { setBusy(''); }
  };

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

  if (!data) {
    return <div className="space-y-5">
      <LeadDeliveryStatusPanel />
      <div className="p-8 rounded-3xl border border-red-900/70 bg-red-950/20 text-slate-300">
      <div className="flex items-center gap-2 text-red-300 font-black"><AlertTriangle className="w-5 h-5" /> {busy ? "Loading Affiliate OS" : "Affiliate OS is unavailable"}</div>
      <p className="mt-3 text-sm text-slate-400">{busy ? 'Loading measured Affiliate OS data…' : error || 'No Affiliate OS data was returned.'}</p>
      <button onClick={load} disabled={!!busy} className="mt-5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold inline-flex items-center gap-2 disabled:opacity-50"><RefreshCw className="w-4 h-4" /> Retry</button>
      <p className="mt-4 text-[11px] text-slate-500">This panel does not fall back to demo metrics. If the error is 401/403, sign out and sign in with an authorized Google account; if it is 503/500, check Firebase Admin credentials and Firestore availability.</p>
      </div>
    </div>;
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

      <section className="rounded-2xl border border-slate-700 bg-slate-950 p-5 text-slate-200">
        <h2 className="text-lg font-bold">AI expenditure controls</h2>
        {data.aiBudget ? <div className="mt-3 space-y-3">
          {([['Daily',data.aiBudget.daily,data.aiBudget.limits.dailyMicros,data.aiBudget.limits.dailyCalls],['Monthly',data.aiBudget.monthly,data.aiBudget.limits.monthlyMicros,data.aiBudget.limits.monthlyCalls]] as const).map(([label,row,limit,calls])=><div key={label}>
            <div className="flex flex-wrap justify-between text-sm"><span>{label} reserved: ${(row.reservedMicros/1e6).toFixed(2)} / ${(limit/1e6).toFixed(2)}</span><span>{row.calls} / {calls} requests</span></div>
            <progress className="w-full mt-1" value={Math.max(row.reservedMicros/limit,row.calls/calls)} max={1}/>
          </div>)}
          <p className="text-xs text-slate-400">UTC periods. Conservative reservations include unsuccessful requests; not an invoice. AI stops when either request or spend ceiling is reached.</p>
        </div> : <p role="alert" className="mt-2 text-sm text-amber-300">Budget ledger unavailable. Generation fails closed if the ledger cannot reserve funds.</p>}
      </section>

      {(message || error) && (
        <div className={'p-4 rounded-2xl border text-xs break-words ' + (error ? 'bg-red-950/30 border-red-800 text-red-300' : 'bg-emerald-950/30 border-emerald-800 text-emerald-300')}>
          {error || message}
        </div>
      )}

      <section className="rounded-2xl border border-slate-800 bg-slate-950 p-5 space-y-4">
        <div><h2 className="text-lg font-bold text-white">Primary customer referral links</h2>
          <p className="text-xs text-slate-400 mt-1">Both affiliate URLs were confirmed by the owner. HighLevel defaults to the exact owner-confirmed URL unless an admin override is saved; merchant signups and commissions must still be independently checked in the merchant dashboards.</p></div>
        <div className="rounded-lg p-3 bg-slate-900 border border-slate-800 text-xs text-emerald-300">Systeme.io · Tracked URL supplied · Merchant-side commission still requires verification</div>
        <label className="block text-xs text-slate-200">HighLevel referral URL override
          <input type="url" value={highlevelUrl} onChange={e=>setHighlevelUrl(e.target.value)} placeholder="https://www.gohighlevel.com/?fp_ref=YOUR_ID" className="mt-2 block w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"/>
        </label>
        <label className="block text-xs text-slate-200">Non-secret approval/campaign evidence
          <input type="text" value={highlevelProof} maxLength={300} onChange={e=>setHighlevelProof(e.target.value)} placeholder="e.g. HighLevel campaign dashboard, accepted on YYYY-MM-DD" className="mt-2 block w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"/>
        </label>
        <label className="flex items-start gap-2 text-xs text-slate-200">
          <input type="checkbox" checked={highlevelEnabled} onChange={e=>setHighlevelEnabled(e.target.checked)} className="mt-1"/>
          Enable this custom HighLevel referral override; disabling the override will pause the default owner-confirmed HighLevel referral.
        </label>
        <div className="flex items-center gap-3 flex-wrap">
          <button disabled={!!busy} onClick={saveHighlevel} className="rounded-lg bg-indigo-600 px-4 py-2 text-white text-xs font-bold disabled:opacity-50">Save primary referral</button>
          <span className="text-xs text-slate-400">{highlevelSaved?(highlevelEnabled?'Activation selected · save to apply':'Saved configuration loaded; referral not yet active'):'Owner-confirmed referral default active (no override saved)'}</span>
        </div>
        <p className="text-xs text-amber-200">Approval evidence is owner-attested; saving this form does not prove the affiliate network paid or attributed a sale. HighLevel links are not cloaked or modified.</p>
      </section>
      {data.warnings?.length ? (
        <div className="p-4 rounded-2xl border border-amber-800 bg-amber-950/20 text-xs text-amber-200">
          <div className="font-black">Partial data only</div>
          <div className="mt-1 space-y-1">{data.warnings.map((warning, index) => <div key={index}>{warning}</div>)}</div>
        </div>
      ) : null}

      <div className="grid sm:grid-cols-2 xl:grid-cols-6 gap-3">
        {[
          ['MTD approved USD', '$' + m.monthRevenue.toFixed(2), DollarSign],
          ['Approved USD', '$' + m.confirmedRevenue.toFixed(2), DollarSign],
          ['Paid USD', '$' + m.paidRevenue.toFixed(2), CheckCircle2],
          ['RPV', '$' + m.rpv.toFixed(3), Target],
          ['EPC', '$' + m.epc.toFixed(2), Activity],
          ['Affiliate clicks', String(m.affiliateClicks), Zap],
          ['Conversions', String(m.verifiedConversions), CheckCircle2],
          ['Commercial pages', String(m.commercialPages), Bot],
          ['FX excluded', String(m.excludedForeignCommissions), AlertTriangle],
        ].map(([label, value, Icon]: any) => (
          <div key={label} className="p-4 rounded-2xl border border-slate-800 bg-slate-950">
            <Icon className="w-4 h-4 text-indigo-400 mb-3" />
            <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500">{label}</div>
            <div className="mt-1 text-xl font-black text-white font-mono">{value}</div>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-800 bg-slate-950 p-5 space-y-4">
        <div>
          <h2 className="text-lg font-black text-white">Revenue by affiliate programme</h2>
          <p className="mt-1 text-xs text-slate-400">Commission amounts include only approved or paid USD records. Merchant conversion rows do not prove distinct paying customers. No projections are included.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-xs text-slate-300">
            <thead className="text-[10px] uppercase text-slate-500 border-b border-slate-800">
              <tr><th className="py-2 text-left">Programme</th><th className="py-2 text-right">Qualified sessions</th><th className="py-2 text-right">CTA sessions*</th><th className="py-2 text-right">Outbound clicks</th><th className="py-2 text-right">Merchant conversion rows</th><th className="py-2 text-right">Approved USD</th><th className="py-2 text-right">Paid USD</th><th className="py-2 text-right">Distinct customers</th><th className="py-2 text-right">Active recurring USD</th><th className="py-2 text-right">Revenue / CTA session</th><th className="py-2 text-right">EPC</th><th className="py-2 text-right">Matched CVR</th></tr>
            </thead>
            <tbody>
              {(data.intelligence.merchantEconomics || []).map((item: any) => <tr key={item.program} className="border-b border-slate-900">
                <td className="py-2.5 font-semibold text-white">{item.name}</td>
                <td className="py-2.5 text-right">Not measured</td>
                <td className="py-2.5 text-right">{item.identifiedCtaSessions ?? '—'}</td>
                <td className="py-2.5 text-right">{item.clicks}</td>
                <td className="py-2.5 text-right">{item.conversions}</td>
                <td className="py-2.5 text-right">${Number(item.approvedRevenue || 0).toFixed(2)}</td>
                <td className="py-2.5 text-right">${Number(item.paidRevenue || 0).toFixed(2)}</td>
                <td className="py-2.5 text-right">{item.paidReferredCustomers == null ? 'Unverified' : item.paidReferredCustomers}</td>
                <td className="py-2.5 text-right">{item.activeRecurringValue == null ? 'Not reported' : '$' + Number(item.activeRecurringValue).toFixed(2)}</td>
                <td className="py-2.5 text-right">{item.revenuePerIdentifiedCtaSession == null ? 'Unverified' : '$' + Number(item.revenuePerIdentifiedCtaSession).toFixed(4)}</td>
                <td className="py-2.5 text-right">{item.epc == null ? 'Unverified' : '$' + Number(item.epc).toFixed(4)}</td>
                <td className="py-2.5 text-right">{item.conversionRate == null ? 'Unverified' : Number(item.conversionRate).toFixed(2) + '%'}</td>
              </tr>)}
              {!data.intelligence.merchantEconomics?.length && <tr><td colSpan={12} className="py-5 text-center text-slate-500">No programme ledger data is available yet.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="text-[10px] text-slate-500">*CTA sessions are unique first-party session IDs among observed outbound programme clicks, not qualified site sessions. Qualified sessions are not calculated yet. Customer count and recurring value remain unavailable unless merchant reports include those fields; matched conversion rate is shown only when reported conversions link back to recorded click IDs.</p>
      </section>

      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 space-y-4">
        <div>
          <h2 className="text-lg font-black text-white">Merchant monetization readiness</h2>
          <p className="mt-1 text-xs text-slate-400">A valid URL is not evidence of affiliate-network approval. APPROVED requires your confirmation reference. PAUSED and REJECTED stop redirects. Never enter secrets.</p>
        </div>
        {m.excludedForeignCommissions > 0 && <p className="text-xs text-amber-300">Excluded {m.excludedForeignCommissions} commissions in {m.excludedCurrencies.join(', ')}. FX is not guessed.</p>}
        <div className="space-y-2">
          {(data.intelligence.merchantReadiness || []).map((merchant: any) => (
            <div key={merchant.slug} className="grid sm:grid-cols-[1fr_160px_160px] items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <div>
                <div className="text-sm font-bold text-slate-100">{merchant.name} <span className="font-normal text-slate-500">({merchant.network})</span></div>
                <div className="text-[11px] text-slate-400">{merchant.isConfigured ? 'Destination configured' : 'Missing valid affiliate destination'} · {merchant.verificationEvidence ? 'Owner evidence recorded' : 'Approval not evidenced'}</div>
              </div>
              <div className={'text-xs font-semibold ' + (merchant.readyToPromote ? 'text-emerald-300' : 'text-amber-300')}>{merchant.readyToPromote ? 'Eligible for review' : 'Not promotion-ready'}</div>
              <select aria-label={'Approval status for ' + merchant.name} value={merchant.approvalStatus || 'unverified'} disabled={!!busy} onChange={(e) => setMerchantApproval(merchant.slug, e.target.value)} className="bg-slate-950 border border-slate-700 text-slate-200 rounded-lg p-2 text-xs">
                <option value="unverified">UNVERIFIED</option>
                <option value="approved">APPROVED</option>
                <option value="paused">PAUSED</option>
                <option value="rejected">REJECTED</option>
              </select>
            </div>
          ))}
          {!data.intelligence.merchantReadiness?.length && <p className="text-xs text-slate-500">Merchant readiness data is currently unavailable.</p>}
        </div>
      </div>

      <ResourceExtensionPanel />
      <AffiliateGrowthOperationsPanel />
      <RevenueAutopilotPanel />
      <LeadDeliveryStatusPanel />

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

      <AffiliateOSOperationsPanel
        data={data}
        reload={load}
        busy={busy}
        setBusy={setBusy}
        setMessage={setMessage}
        setError={setError}
      />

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
                <button key={key} onClick={() => toggleKill(key, Boolean(enabled))} disabled={busy === 'kill-' + key} className="w-full flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-slate-700">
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
                  {item.source !== 'gsc' && <div className="mt-1 text-[10px] text-amber-400">Planning seed — validate in Search Console before treating this as demand.</div>}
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
