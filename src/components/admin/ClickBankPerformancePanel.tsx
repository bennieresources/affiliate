import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { getAuthHeaders } from '../../services/adminDataService';

type Performance = {
  windowDays: number;
  generatedAt: string;
  totals: { clicks: number; pendingCommissions: number; approvedConversions: number; approvedRevenueUsd: number; paidRevenueUsd: number; reversedCommissions: number; unmatchedConfirmedCommissions: number; untrackedClickBankEvents: number };
  pendingItems: Array<{ id: string; transactionId: string; program: string; amount: number; currency: string; clickId: string; createdAt: string }>;
  reconciliationHistory: Array<{ id: string; transactionId: string; status: string; evidenceReference: string; actor: string; action: string; completedAt?: string; createdAt?: string }>;
  offers: any[]; articles: any[]; campaigns: any[];
};

const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value || 0));

export function ClickBankPerformancePanel() {
  const [data, setData] = useState<Performance | null>(null);
  const [busy, setBusy] = useState(false);
  const [reviewing, setReviewing] = useState('');
  const [evidence, setEvidence] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/admin/clickbank/performance', { headers: await getAuthHeaders(), cache: 'no-store' });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Performance data is unavailable.');
      setData(payload as Performance);
    } catch (err: any) { setError(err?.message || 'Performance data is unavailable.'); }
    finally { setBusy(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  const reconcile = async (item: Performance['pendingItems'][number], status: 'approved' | 'paid') => {
    const evidenceReference = String(evidence[item.id] || '').trim();
    if (evidenceReference.length < 5) { setError('Enter a ClickBank report or statement reference first.'); return; }
    setReviewing(item.id); setError(''); setMessage('');
    try {
      const response = await fetch(`/api/admin/clickbank/commissions/${encodeURIComponent(item.id)}/reconcile`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...await getAuthHeaders() },
        body: JSON.stringify({ status, evidenceReference }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Commission reconciliation failed.');
      setMessage(`Receipt ${item.transactionId} marked ${status}; ClickBank report reference recorded.`);
      setEvidence(old => ({ ...old, [item.id]: '' }));
      await load();
    } catch (err: any) { setError(err?.message || 'Commission reconciliation failed.'); }
    finally { setReviewing(''); }
  };
  const sections = [
    { title: 'Offers', rows: data?.offers || [] },
    { title: 'Articles / entry pages', rows: data?.articles || [] },
    { title: 'Campaigns', rows: data?.campaigns || [] },
  ];
  return <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-950 p-5 text-slate-200">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-xs font-bold uppercase tracking-widest text-emerald-300">Performance ledger</p><h2 className="mt-1 text-xl font-black text-white">ClickBank funnel · last 90 days</h2><p className="mt-1 text-xs text-slate-400">First-party clicks are joined to ClickBank INS receipt events. Pending events and reversals stay separate from approved revenue.</p></div>
      <button onClick={() => void load()} disabled={busy} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold disabled:opacity-50"><RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />Refresh</button>
    </header>
    {error && <p role="alert" className="rounded-lg border border-red-900 bg-red-950/30 p-3 text-sm text-red-200">{error}</p>}
    {message && <p role="status" className="rounded-lg border border-emerald-900 bg-emerald-950/30 p-3 text-sm text-emerald-200">{message}</p>}
    {data && <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[
        ['Tracked clicks', data.totals.clicks],
        ['Pending INS events', data.totals.pendingCommissions],
        ['Approved commissions', data.totals.approvedConversions],
        ['Approved commission', money(data.totals.approvedRevenueUsd)],
        ['Paid commission', money(data.totals.paidRevenueUsd)],
        ['Reversals', data.totals.reversedCommissions],
        ['Confirmed but unmatched', data.totals.unmatchedConfirmedCommissions],
        ['Events missing site click ID', data.totals.untrackedClickBankEvents],
      ].map(([label, value]) => <div key={String(label)} className="rounded-xl border border-slate-800 bg-slate-900 p-3"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 text-lg font-black text-white">{value}</p></div>)}</div>
      {sections.map(section => <div key={section.title} className="overflow-hidden rounded-xl border border-slate-800">
        <h3 className="border-b border-slate-800 px-4 py-3 text-sm font-bold text-white">By {section.title.toLowerCase()}</h3>
        {!section.rows.length ? <p className="px-4 py-4 text-xs text-slate-500">No ClickBank tracking events in this window.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-xs"><thead className="text-slate-500"><tr><th className="px-4 py-2">Name</th><th className="px-4 py-2">Clicks</th><th className="px-4 py-2">Pending</th><th className="px-4 py-2">Approved</th><th className="px-4 py-2">Approved USD</th><th className="px-4 py-2">EPC USD</th></tr></thead><tbody>{section.rows.map((row: any) => <tr key={row.key} className="border-t border-slate-900"><td className="max-w-[300px] truncate px-4 py-2 text-slate-200" title={row.key}>{row.label}</td><td className="px-4 py-2">{row.clicks}</td><td className="px-4 py-2">{row.pending}</td><td className="px-4 py-2">{row.approved}</td><td className="px-4 py-2">{money(row.approvedRevenueUsd)}</td><td className="px-4 py-2">{money(row.epcUsd)}</td></tr>)}</tbody></table></div>}
      </div>)}
      <div className="overflow-hidden rounded-xl border border-amber-900/60">
        <h3 className="border-b border-amber-900/60 px-4 py-3 text-sm font-bold text-white">Pending receipts · review against ClickBank</h3>
        <p className="px-4 py-3 text-xs text-amber-200">INS sales and rebills are pending events. Mark one approved or paid only after confirming its commission status in your ClickBank reporting. This action is audit logged.</p>
        {!data.pendingItems?.length ? <p className="px-4 pb-4 text-xs text-slate-500">No pending ClickBank receipts in this window.</p> : <div className="divide-y divide-slate-800">{data.pendingItems.map(item => <div key={item.id} className="grid gap-3 px-4 py-3 md:grid-cols-[1fr_300px]"><div><p className="text-sm font-semibold text-white">{item.program} · {money(item.amount)} {item.currency}</p><p className="text-xs text-slate-400">Receipt {item.transactionId} · site click {item.clickId || 'not matched'} · {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'date unavailable'}</p></div><div className="flex flex-wrap gap-2"><input className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white" placeholder="ClickBank report reference" value={evidence[item.id] || ''} onChange={event => setEvidence(old => ({ ...old, [item.id]: event.target.value }))} /><button disabled={!!reviewing} onClick={() => void reconcile(item, 'approved')} className="rounded-lg border border-slate-700 px-3 py-2 text-xs disabled:opacity-50">Mark approved</button><button disabled={!!reviewing} onClick={() => void reconcile(item, 'paid')} className="rounded-lg border border-emerald-800 px-3 py-2 text-xs text-emerald-200 disabled:opacity-50">Mark paid</button></div></div>)}</div>}
      </div>
      <div className="overflow-hidden rounded-xl border border-slate-800">
        <h3 className="border-b border-slate-800 px-4 py-3 text-sm font-bold text-white">Reconciliation audit</h3>
        {!data.reconciliationHistory?.length ? <p className="px-4 py-4 text-xs text-slate-500">No ClickBank commission reviews have been recorded.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-xs"><thead className="text-slate-500"><tr><th className="px-4 py-2">Receipt</th><th className="px-4 py-2">Status</th><th className="px-4 py-2">ClickBank reference</th><th className="px-4 py-2">Reviewed by</th><th className="px-4 py-2">Result</th></tr></thead><tbody>{data.reconciliationHistory.map(row => <tr key={row.id} className="border-t border-slate-900"><td className="px-4 py-2">{row.transactionId}</td><td className="px-4 py-2">{row.status}</td><td className="px-4 py-2">{row.evidenceReference}</td><td className="px-4 py-2">{row.actor}</td><td className="px-4 py-2">{row.action}</td></tr>)}</tbody></table></div>}
      </div>
      <p className="text-[11px] text-slate-500">Reports are based on records available to this site and the INS notifications received. ClickBank account reporting remains the source for commission approval and payout status. Refreshed {new Date(data.generatedAt).toLocaleString()}.</p>
    </>}
  </section>;
}
