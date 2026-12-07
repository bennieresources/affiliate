import {revenuePaths,revenueCampaignLink} from '../../data/revenueTurnaround.js';
import {getAuthHeaders} from '../../services/adminDataService';
import React, { useEffect, useState } from 'react';
import { ArrowUpRight, BarChart3, DollarSign, RefreshCw, AlertTriangle } from 'lucide-react';
import { affiliateOSService } from '../../services/affiliateOSService';

type FunnelRow = {funnel:string;freeToolClicks:number;entryOfferClicks:number;expandedOfferClicks:number;checkoutAttempts:number;paidOrders:number;grossUsd:number};
type WeeklyReport = { byFunnel?:FunnelRow[];
  currency: string; start: string; end: string; targetGrossUsd: number;
  productSales: number; productGrossUsd: number; affiliateApprovedUsd: number; affiliatePaidUsd: number;
  grossRecognizedUsd: number; cashAndPaidPayoutUsd: number; excludedForeignCurrencyCommissions: number;
  affiliateOutboundClicks: number; refundedOrDisputedOrders: number;
  bySource: Array<{ source: string; orders: number; grossUsd: number }>; byProduct?:Array<{key:string;orders:number;grossUsd:number}>;byCampaign?:Array<{key:string;orders:number;grossUsd:number}>;sampleCapped?:boolean; note: string;
};

export const RevenueAutopilotPanel: React.FC = () => {
  const [channel,setChannel]=useState('pinterest');
  const [campaign,setCampaign]=useState('revenue_december');
  const [creative,setCreative]=useState('creative_01');
  const [copyStatus,setCopyStatus]=useState('');
  const [lifecycle,setLifecycle]=useState<any>(null);
  const [calls,setCalls]=useState<any>(null);
  const [costs,setCosts]=useState({fees:'',acquisition:'',software:'',fulfillment:'',other:''});
  const [costPeriod,setCostPeriod]=useState('');
  const [costsConfirmed,setCostsConfirmed]=useState(false);
  const [commercialReview,setCommercialReview]=useState<any>(null);
  const [report, setReport] = useState<WeeklyReport | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const refresh = async () => {
    setLoading(true);
    setError('');
    try{const r=await fetch('/api/commercial-growth/daily-review',{headers:await getAuthHeaders(),cache:'no-store'});setCommercialReview(r.ok?(await r.json()).report:null);}catch{setCommercialReview(null);}
    try {
      const response = await affiliateOSService.weeklyRevenue() as { report: WeeklyReport };
      setReport(response.report);setCostPeriod(response.report.start+'|'+response.report.end);setCostsConfirmed(false);
      try{const r=await fetch('/api/commercial-growth/calls',{headers:await getAuthHeaders(),cache:'no-store'});setCalls(r.ok?await r.json():null);}catch{setCalls(null);}
      try{const r=await fetch('/api/commercial-growth/sales-lifecycle',{headers:await getAuthHeaders(),cache:'no-store'});setLifecycle(r.ok?await r.json():null);}catch{setLifecycle(null);}
    } catch (err: any) {
      setError(err?.message || 'Revenue report is unavailable.');
    } finally { setLoading(false); }
  };
  useEffect(() => { refresh(); }, []);
  const fmt = (v: number) => '$' + (Number(v || 0)).toFixed(2);
  return (
    <section className="rounded-2xl border border-indigo-800/60 bg-indigo-950/20 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-indigo-300"><BarChart3 size={19}/><h2 className="text-lg font-black">Revenue Autopilot — 7-day scoreboard</h2></div>
          <p className="text-xs text-slate-400 mt-2">Actual verified product orders and network-recorded approved payouts. The gross target is illustrative; profit requires verified fees and costs.</p>
        </div>
        <button onClick={refresh} disabled={loading} className="bg-slate-800 text-white rounded-lg px-4 py-2 text-xs font-bold flex items-center gap-2 disabled:opacity-50"><RefreshCw size={15}/>{loading ? 'Calculating…' : 'Refresh revenue'}</button>
      </div>
      {error && <p className="flex gap-2 text-xs text-amber-300"><AlertTriangle size={16}/>{error}</p>}
      {report && <>
        <p className="text-[11px] text-slate-500">{new Date(report.start).toLocaleDateString()} – {new Date(report.end).toLocaleDateString()} · USD gross reporting</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            ['Product gross sales', fmt(report.productGrossUsd)],
            ['Affiliate approved', fmt(report.affiliateApprovedUsd)],
            ['Affiliate paid', fmt(report.affiliatePaidUsd)],
            ['Cash + paid payouts', fmt(report.cashAndPaidPayoutUsd)],
            ['Product orders', String(report.productSales)],
            ['Affiliate outbound clicks', String(report.affiliateOutboundClicks)],
            ['Refunded or disputed', String(report.refundedOrDisputedOrders)],
            ['Foreign-currency exclusions', String(report.excludedForeignCurrencyCommissions)],
          ].map(([label, value]) => (
            <div key={label} className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <p className="text-[10px] text-slate-500 uppercase tracking-wider">{label}</p>
              <p className="text-lg font-black text-white mt-1 tabular-nums">{value}</p>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-300"><span>Approved-revenue progress against illustrative $1,250 weekly gross target</span><span>{fmt(report.grossRecognizedUsd)} / {fmt(report.targetGrossUsd)}</span></div>
          <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden"><div className="bg-indigo-400 h-full rounded-full" style={{ width: Math.min(100, Math.max(0, report.grossRecognizedUsd / Math.max(1, report.targetGrossUsd) * 100)) + '%' }}/></div>
        </div>
        {report.bySource.length > 0 && <div className="space-y-2">
          <p className="text-sm font-bold text-slate-200">Product orders by acquisition source</p>
          {report.bySource.slice(0, 8).map((source) => <div className="text-xs text-slate-300 flex justify-between" key={source.source}>
            <span>{source.source} · {source.orders} orders</span><span>{fmt(source.grossUsd)}</span></div>)}
        </div>}
        {[ ['Paid orders by product',report.byProduct],['Paid orders by campaign',report.byCampaign] ].map(([label,rows])=>Array.isArray(rows)&&rows.length>0?<div className="space-y-2" key={String(label)}><h3 className="text-sm font-bold text-slate-200">{String(label)}</h3>{(rows as Array<{key:string;orders:number;grossUsd:number}>).slice(0,8).map(row=><div key={row.key} className="text-xs text-slate-300 flex justify-between gap-4"><span className="break-all">{row.key} · {row.orders} orders</span><span>{fmt(row.grossUsd)}</span></div>)}</div>:null)}{report.sampleCapped&&<p className="text-xs text-amber-200">Source query cap reached; these figures may be incomplete.</p>}
        {report.byFunnel&&<div className="space-y-2"><h3 className="text-sm font-bold text-slate-200">Revenue funnel activity</h3><div className="overflow-x-auto"><table className="w-full text-xs text-slate-300"><thead><tr>{['Path','Free clicks','Entry clicks','Expanded clicks','Checkout attempts','Paid orders','Gross USD'].map(x=><th className="p-2 text-left whitespace-nowrap" key={x}>{x}</th>)}</tr></thead><tbody>{report.byFunnel.map(r=><tr key={r.funnel} className="border-t border-slate-800">{[r.funnel,r.freeToolClicks,r.entryOfferClicks,r.expandedOfferClicks,r.checkoutAttempts,r.paidOrders,fmt(r.grossUsd)].map((v,i)=><td key={i} className="p-2">{v}</td>)}</tr>)}</tbody></table></div><p className="text-xs text-slate-400">Consent-gated click events are not unique people or sales. Service enquiries and service payments are not included in product order totals. No conversion rate is inferred from unmatched events.</p></div>}
        <p className="text-xs text-amber-200 flex gap-2"><AlertTriangle size={15} className="shrink-0"/> {report.note}</p>
      </>}
      <div className="border-t border-slate-700 pt-4"><h3 className="font-semibold text-sm">Daily commercial exceptions</h3>{commercialReview?<div className="space-y-2 mt-3"><p className="text-xs text-slate-400">Snapshot: {new Date(commercialReview.generatedAt).toLocaleString()}</p>{commercialReview.issues.length===0?<p className="text-xs">No exceptions detected in the sampled records. Live transaction proof is still separate.</p>:commercialReview.issues.map((issue:any,i:number)=><div key={i} className="border-b border-slate-700 py-2 text-xs"><strong>{issue.priority} · {issue.area}</strong><p>{issue.message}</p><p className="text-slate-400">{issue.action}</p></div>)}{commercialReview.campaigns?.length>0&&<div className="text-xs"><strong>Top campaign-tagged verified gross sales</strong>{commercialReview.campaigns.map((c:any)=><p key={c.key}>{c.key}: {c.orders} orders · {fmt(c.grossUsd)}</p>)}</div>}<p className="text-xs text-slate-400">{commercialReview.note}</p></div>:<p className="text-xs mt-2">No daily snapshot available. Check scheduled execution.</p>}</div>
      <div className="border-t border-slate-700 pt-4"><h3 className="font-semibold text-sm">Sales lifecycle</h3>{lifecycle?<div className="text-xs space-y-2 mt-2"><p>Paid-file delivery: {lifecycle.delivery.pending} pending · {lifecycle.delivery.sent} SMTP accepted</p><p>Checkout reminders: {lifecycle.recoveryEnabled?'enabled':'disabled'} · {lifecycle.recovery.pending} pending · {lifecycle.recovery.sent} SMTP accepted</p><p>{lifecycle.needsReview} ambiguous deliveries require review. {lifecycle.capped?'Latest 500 jobs only.':'Latest recorded jobs.'} Email acceptance is not revenue.</p></div>:<p className="text-xs mt-2">Lifecycle status unavailable.</p>}</div>
      <div className="border-t border-slate-700 pt-4 space-y-3"><h3 className="text-sm font-bold">Service pipeline — latest sampled applications</h3>{calls?<><div className="grid grid-cols-2 md:grid-cols-4 gap-2">{[['Enquiries',calls.applications],['Open',calls.open],['Won',calls.won],['Follow-ups due',calls.overdue]].map(([k,v])=><div className="bg-slate-950 border border-slate-800 rounded p-2" key={String(k)}><p className="text-xs text-slate-400">{k}</p><strong>{v}</strong></div>)}</div><p className="text-xs text-slate-400">Owner-entered collected service revenue: {fmt(calls.recordedCollected)} (not payment-verified or necessarily from this week). {calls.capped?'Sample cap reached.':''} Review and record follow-ups in the pipeline.</p></>:<p className="text-xs text-slate-400">Pipeline status unavailable.</p>}</div>
      {report&&<div className="border-t border-slate-700 pt-4 space-y-3"><h3 className="text-sm font-bold">Weekly contribution estimate — product sales and affiliate payouts</h3><p className="text-xs text-slate-400">Enter actual USD costs for the displayed seven-day period. Excludes service revenue, taxes and unreported refunds unless included below. Values are temporary; they are not saved to the accounting ledger.</p><div className="grid grid-cols-2 md:grid-cols-3 gap-2">{([['fees','Payment / platform fees'],['acquisition','Acquisition spend'],['software','Allocated software cost'],['fulfillment','Delivery and labour'],['other','Other costs / adjustments']] as const).map(([key,label])=><label key={key} className="text-xs">{label}<input className="mt-1 w-full bg-slate-900 rounded p-2 border border-slate-700" type="number" min="0" step="0.01" value={costs[key]} onChange={e=>{setCosts(old=>({...old,[key]:e.target.value}));setCostsConfirmed(false);}}/></label>)}</div><label className="flex gap-2 text-xs"><input type="checkbox" checked={costsConfirmed} onChange={e=>setCostsConfirmed(e.target.checked)}/> I have entered all applicable costs (zero where none apply) for this report period.</label>{costsConfirmed&&costPeriod===report.start+'|'+report.end&&Object.values(costs).every(v=>v.trim()!==''&&Number.isFinite(Number(v))&&Number(v)>=0)?<p className="text-sm font-bold">Estimated contribution: {fmt(report.cashAndPaidPayoutUsd-Object.values(costs).reduce((n,v)=>n+Number(v),0))}</p>:<p className="text-xs text-slate-400">Contribution unavailable until all cost fields are completed and confirmed.</p>}<p className="text-xs text-slate-500">Not an audited profit statement. Product gross sales are not necessarily settled Stripe payouts. Do not count pipeline value or approved unpaid affiliate commissions as cash.</p></div>}
      <div className="border-t border-slate-700 pt-4 space-y-3"><h3 className="text-sm font-bold">Campaign links — ready for manual distribution</h3><p className="text-xs text-slate-400">Choose a channel and campaign. Links open existing public pages; copying does not publish a post or send a message.</p><div className="grid sm:grid-cols-3 gap-2"><label className="text-xs">Channel<select className="w-full bg-slate-900 border border-slate-700 p-2 mt-1 rounded" value={channel} onChange={e=>setChannel(e.target.value)}>{['pinterest','youtube','x','linkedin','outreach'].map(c=><option key={c}>{c}</option>)}</select></label><label className="text-xs">Campaign<input className="w-full bg-slate-900 border border-slate-700 p-2 mt-1 rounded" value={campaign} onChange={e=>setCampaign(e.target.value)} maxLength={90}/></label><label className="text-xs">Creative ID<input className="w-full bg-slate-900 border border-slate-700 p-2 mt-1 rounded" value={creative} onChange={e=>setCreative(e.target.value)} maxLength={90}/></label></div>{revenuePaths.map(p=><div className="flex items-center justify-between gap-2" key={p.id}><a className="text-xs text-sky-300 underline" href={revenueCampaignLink(p.free,p.id,channel,campaign,creative)} target="_blank" rel="noreferrer">{p.freeLabel}</a><button className="text-xs rounded bg-slate-800 px-3 py-2" type="button" onClick={async()=>{try{await navigator.clipboard.writeText(revenueCampaignLink(p.free,p.id,channel,campaign,creative));setCopyStatus('Copied '+p.id+' link');}catch{setCopyStatus('Clipboard unavailable; open the link and copy its address.');}}}>Copy link</button></div>)}<p aria-live="polite" className="text-xs text-slate-400">{copyStatus}</p></div>
      <a className="inline-flex text-xs font-bold text-sky-300 items-center gap-2 hover:text-sky-100" href="/pinterest-feed.xml" target="_blank" rel="noopener noreferrer">View approval-gated Pinterest RSS feed <ArrowUpRight size={15}/></a>
    </section>
  );
};
