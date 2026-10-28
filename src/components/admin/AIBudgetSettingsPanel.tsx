import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, DollarSign, RefreshCw, ShieldAlert } from 'lucide-react';
import { getAuthHeaders } from '../../services/adminDataService';

interface AIBudgetOverview {
  currency: 'USD';
  month: string;
  timezone: 'UTC';
  enabled: boolean;
  monthlyLimitUsd: number;
  spentUsd: number;
  reservedUsd: number;
  remainingUsd: number;
  estimatedProviderCostUsd: number;
  calls: number;
  uncertainCalls: number;
  status: string;
  updatedAt: string | null;
  priceModel: string;
  costAccounting: string;
}
const usd = (n: number) => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const field = 'w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white text-sm';

export function AIBudgetSettingsPanel() {
  const [state, setState] = useState<AIBudgetOverview | null>(null);
  const [amount, setAmount] = useState('0');
  const [enabled, setEnabled] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const reload = useCallback(async () => {
    const r = await fetch('/api/admin/ai-budget', {
      headers: { ...(await getAuthHeaders()) }, cache:'no-store'
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || 'Could not read AI budget. AI requests remain blocked.');
    setState(data);
    setAmount(String(data.monthlyLimitUsd));
    setEnabled(data.enabled === true);
  }, []);

  useEffect(() => {
    let live = true;
    (async () => {try{
      const r = await fetch('/api/admin/ai-budget', {headers:{...(await getAuthHeaders())},cache:'no-store'});
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || 'Could not read AI budget.');
      if (live) {setState(data);setAmount(String(data.monthlyLimitUsd));setEnabled(data.enabled===true);}
    }catch(e:any){if(live)setError(e?.message||'Budget unavailable.');}})();
    return () => {live=false;};
  }, []);

  const save = async (pause = false) => {
    setError('');setNotice('');
    const trimmed = amount.trim();
    if (!/^(?:0|[1-9][0-9]{0,4})(?:\.[0-9]{1,2})?$/.test(trimmed)) {
      setError('Enter a dollar amount from $0 to $10,000 with at most two decimal places.');
      return;
    }
    const usdLimit = Number(trimmed);
    if (usdLimit > 10000 || (!pause && enabled && usdLimit <= 0)) {
      setError('An enabled AI budget requires a positive monthly limit, up to $10,000.');
      return;
    }
    setWorking(true);
    try {
      const response = await fetch('/api/admin/ai-budget', {
        method:'PUT',
        headers:{'Content-Type':'application/json',...(await getAuthHeaders())},
        body:JSON.stringify({enabled: pause ? false : enabled, monthlyLimitUsd:usdLimit})
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error||'Budget update failed; previous limit remains in effect.');
      setState(data);setEnabled(data.enabled);setAmount(String(data.monthlyLimitUsd));
      setNotice(pause ? 'All new OpenAI requests are paused.' :
        (data.enabled ? 'Server-enforced monthly budget saved.' : 'AI spending remains paused.'));
    }catch(e:any){setError(e?.message||'Could not save the monthly budget.');}
    finally{setWorking(false);}
  };

  const accounted = state ? state.spentUsd + state.reservedUsd : 0;
  const usedPct = state && state.monthlyLimitUsd > 0 ?
    Math.min(100, Math.round(accounted / state.monthlyLimitUsd * 100)) : 0;
  return (
    <section className="rounded-2xl border border-amber-900/70 bg-slate-900 p-5 sm:p-6 space-y-4" aria-labelledby="openai-budget-title">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="openai-budget-title" className="flex items-center gap-2 text-base font-bold text-white">
            <DollarSign className="w-5 h-5 text-amber-400"/> OpenAI monthly spending limit
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Server-side hard request gate · USD · UTC monthly reset · applies to article drafting and research.
          </p>
        </div>
        <span className={'shrink-0 text-xs font-bold px-2.5 py-1 rounded-lg '+
          (state?.status==='active' ? 'bg-emerald-950 text-emerald-300' : 'bg-amber-950 text-amber-300')}>
          {state?.status==='active'?'Enabled':state?.status==='exhausted'?'Budget exhausted':state ? 'Paused' : 'Loading'}
        </span>
      </div>

      {!state && !error && <p className="text-xs text-slate-400">Loading budget and current usage…</p>}
      {state && <>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            ['Monthly limit',usd(state.monthlyLimitUsd)],
            ['Conservatively accounted',usd(state.spentUsd)],
            ['Held for requests',usd(state.reservedUsd)],
            ['Available for new calls',usd(state.remainingUsd)]
          ].map(([label,value])=>(
            <div key={label} className="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
              <p className="text-xs text-slate-400">{label}</p>
              <p className="text-lg font-bold font-mono text-white mt-1">{value}</p>
            </div>
          ))}
        </div>
        <div>
          <div className="flex justify-between text-xs text-slate-400 mb-1.5">
            <span>Used + reserved · {state.month} (UTC)</span>
            <span>{usedPct}%</span>
          </div>
          <div role="progressbar" aria-valuenow={usedPct} aria-valuemin={0} aria-valuemax={100}
            aria-label="AI budget consumed and reserved"
            className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full" style={{width:usedPct+'%'}}/>
          </div>
          {usedPct >= 95 ? <p role="alert" className="mt-2 rounded-lg border border-red-800 bg-red-950/40 p-3 text-xs text-red-200">95% budget warning: pause new research and drafting unless the remaining reserved balance is intentionally available.</p> :
            usedPct >= 80 ? <p role="status" className="mt-2 rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-xs text-amber-200">80% budget warning: review current reservations before starting additional AI work.</p> :
            usedPct >= 50 ? <p role="status" className="mt-2 rounded-lg border border-yellow-800 bg-yellow-950/30 p-3 text-xs text-yellow-200">50% budget warning: check remaining funds and planned research before continuing.</p> : null}
          <p className="mt-2 text-xs text-slate-500">
            {state.calls} requests reserved this month · {state.uncertainCalls} unconfirmed requests ·
            estimated API-provider cost so far {usd(state.estimatedProviderCostUsd)}. Budgets use conservative accounting, not invoice totals.
          </p>
        </div>
        {state.uncertainCalls > 0 && <p className="text-xs text-amber-200 flex gap-2 items-start">
          <AlertTriangle className="shrink-0 w-4 h-4"/> Some requests have unknown billing; their full reservations remain held to protect the monthly cap.
        </p>}
      </>}

      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div>
          <label htmlFor="openai-monthly-usd" className="block text-xs font-semibold text-slate-300 mb-1">Maximum OpenAI spending per calendar month (USD)</label>
          <input id="openai-monthly-usd" aria-label="Monthly OpenAI budget in USD"
            type="number" min="0" max="10000" step="0.01" value={amount}
            onChange={event=>setAmount(event.target.value)}
            className={field} disabled={!state || working}/>
          <label className="flex gap-2 items-center text-xs text-slate-300 mt-3">
            <input type="checkbox" checked={enabled} disabled={!state || working}
              onChange={e=>setEnabled(e.target.checked)} className="rounded"/>
            Enable OpenAI research and drafting within this budget
          </label>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button type="button" disabled={!state || working} onClick={()=>save(false)}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg px-4 py-2.5 text-white text-xs font-semibold">
            Save AI budget
          </button>
          <button type="button" disabled={!state || working || !state.enabled} onClick={()=>save(true)}
            className="border border-amber-600 text-amber-200 disabled:opacity-40 rounded-lg px-4 py-2.5 text-xs font-semibold">
            <ShieldAlert className="inline w-3.5 h-3.5 mr-1"/> Pause new AI calls
          </button>
          <button type="button" disabled={working} onClick={()=>{setWorking(true);setError('');reload().catch((e:any)=>setError(e.message)).finally(()=>setWorking(false));}}
            className="border border-slate-700 rounded-lg px-3 py-2.5 text-slate-300 disabled:opacity-50" aria-label="Refresh AI budget">
            <RefreshCw className="w-4 h-4"/>
          </button>
        </div>
      </div>
      {error && <p role="alert" className="text-xs text-red-300 flex gap-2"><AlertTriangle className="w-4 h-4"/> {error}</p>}
      {notice && <p role="status" className="text-xs text-emerald-300 flex gap-2"><CheckCircle2 className="w-4 h-4"/> {notice}</p>}
      <p className="text-xs text-slate-500">
        Requests are blocked before contacting OpenAI if the configured amount cannot cover a conservatively reserved request.
        Stopping does not cancel requests already in progress. The limit covers this site's AI actions only;
        protect against other API-key usage with separate OpenAI project billing controls.
      </p>
    </section>
  );
}
