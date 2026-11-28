import React, { useEffect, useState } from 'react';
import { getAuthHeaders } from '../../services/adminDataService';

type GrowthReport = {
  search: { connected:boolean; stale:boolean; checkedAt:string|null; message:string|null;
    totals:any; period:any; opportunities:any[] };
  goal: { monthlyOrganicPageviewsTarget:number; observedOrganicPageviews28d:number; note:string; milestones:number[] };
  measurement: { publicPageviews:number; organicAttributedPageviews:number; affiliateClicks:number;
    approvedCommissionUsd:number; paidCommissionUsd:number; paidProductOrders:number; productGrossUsd:number;
    combinedGrossUsd:number; warning:string; sampledPageviewsCapped:boolean };
  merchantReadiness: { configured:number; active:number; approvalEvidenced:number; total:number };
  checkoutReady:boolean;
  topPages: {path:string;pageviews:number;organicPageviews:number;affiliateClicks:number}[];
  blockers: {severity:string;label:string;evidence:string;action:string}[];
  availability:Record<string,boolean>;
};

const fmt = (v:unknown) => v === null || v === undefined ? 'Unavailable' : Number(v).toLocaleString('en-US');
const usd = (v:unknown) => v === null || v === undefined ? 'Unavailable' : '$'+Number(v).toFixed(2);

export function GrowthIntelligencePanel() {
  const [data,setData] = useState<GrowthReport|null>(null);
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(false);

  const load = async () => {
    setLoading(true);setError('');
    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/growth-intelligence/overview',{headers:{...headers},cache:'no-store'});
      const result = await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(result.error||('Growth diagnostics failed: HTTP '+response.status));
      setData(result as GrowthReport);
    } catch(e:any) {setError(e?.message||'Could not load growth diagnostics.');}
    finally {setLoading(false);}
  };
  useEffect(()=>{void load();},[]);

  const metric=(label:string,value:string,details:string)=>
    <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-black tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{details}</p>
    </div>;

  return <section aria-label="Organic growth diagnostics" className="rounded-2xl border border-indigo-200 bg-slate-50 p-5 sm:p-6 space-y-5">
    <div className="flex flex-wrap justify-between gap-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Revenue-first measurement</p>
        <h3 className="mt-1 text-xl font-black text-slate-900">Organic growth command center</h3>
        <p className="mt-1 text-sm text-slate-600">Evidence, funnel measurements and prioritized blockers. Read-only; no automated publishing.</p>
      </div>
      <button disabled={loading} onClick={()=>void load()} className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
        {loading?'Loading…':'Refresh diagnostics'}
      </button>
    </div>
    {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {data&&<>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metric('Google Search clicks',fmt(data.search.totals?.clicks),data.search.connected?'Search Console, not website visits':'Search Console unavailable')}
        {metric('Google impressions',fmt(data.search.totals?.impressions),'Search appearances, not pageviews')}
        {metric('Observed organic pageviews',fmt(data.measurement.organicAttributedPageviews),'28-day consent-dependent first-party sample')}
        {metric('Affiliate clicks',fmt(data.measurement.affiliateClicks),'28-day recorded event sample')}
        {metric('Approved affiliate commissions',usd(data.measurement.approvedCommissionUsd),'USD, approved or paid')}
        {metric('Paid digital product orders',fmt(data.measurement.paidProductOrders),'Paid USD orders in sample')}
        {metric('Digital product gross',usd(data.measurement.productGrossUsd),'Before fees, tax and refunds')}
        {metric('Combined verified gross',usd(data.measurement.combinedGrossUsd),'Product gross plus approved commissions')}
      </div>
      <div className="rounded-xl border bg-white p-4">
        <div className="flex flex-wrap justify-between gap-2">
          <h4 className="font-bold">100K monthly organic pageviews target</h4>
          <p className="text-sm text-slate-600">{fmt(data.goal.observedOrganicPageviews28d)} observed / 100,000 target</p>
        </div>
        <div role="progressbar" aria-label="Observed organic-pageview progress"
          aria-valuemin={0} aria-valuemax={100000}
          aria-valuenow={Math.min(100000,data.goal.observedOrganicPageviews28d)}
          className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-indigo-600"
            style={{width:Math.min(100,data.goal.observedOrganicPageviews28d/1000)+'%'}}/>
        </div>
        <p className="mt-2 text-xs text-amber-700">{data.goal.note}</p>
        <p className="mt-2 text-xs text-slate-500">Milestones: {data.goal.milestones.map(fmt).join(' → ')} · Measurements are not forecasts.</p>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-4">
          <h4 className="font-bold">Connections & commercial readiness</h4>
          <p className="mt-2 text-sm">Search Console: <strong>{data.search.connected?(data.search.stale?'Connected, stale':'Connected'):'Unavailable'}</strong></p>
          <p className="mt-1 text-xs text-slate-500">{data.search.message||('Last checked: '+(data.search.checkedAt||'Never'))}</p>
          <p className="mt-3 text-sm">Configured affiliate destinations: <strong>{data.merchantReadiness.configured}</strong></p>
          <p className="text-sm">Active destinations: <strong>{data.merchantReadiness.active}</strong></p>
          <p className="text-sm">Digital checkout: <strong>{data.checkoutReady?'Configured':'Not ready'}</strong></p>
          <p className="mt-3 text-xs text-slate-500">{data.measurement.warning}</p>
          {(data.measurement.sampledPageviewsCapped||Object.values(data.availability).some(v=>!v))&&
            <p className="mt-2 text-xs text-amber-700">Data is incomplete or capped; avoid treating these figures as sitewide totals.</p>}
        </div>
        <div className="rounded-xl border bg-white p-4">
          <h4 className="font-bold">Priority diagnosis</h4>
          {!data.blockers.length&&<p className="mt-2 text-sm text-slate-500">No automated blocker detected. Review the funnel manually.</p>}
          <ol className="mt-2 space-y-3">
            {data.blockers.slice(0,5).map((item,i)=><li key={i} className="border-t pt-2">
              <p className="text-sm font-bold">{item.label} <span className="text-xs text-amber-700">({item.severity})</span></p>
              <p className="text-xs text-slate-500">{item.evidence}</p>
              <p className="mt-1 text-sm">{item.action}</p>
            </li>)}
          </ol>
        </div>
      </div>
      {data.search.opportunities.length>0&&
        <div className="rounded-xl border bg-white p-4">
          <h4 className="font-bold">Search opportunities from measured queries</h4>
          <p className="text-xs text-slate-500">Improve existing landing pages before adding overlapping content.</p>
          <div className="mt-3 space-y-2">{data.search.opportunities.slice(0,8).map((o:any,i:number)=>
            <div key={i} className="border-t py-2">
              <p className="text-sm font-bold">{o.query}</p>
              <p className="break-all text-xs text-slate-500">{o.page} · {o.impressions} impressions · Position {o.position} · {o.ctr}% CTR</p>
              <p className="mt-1 text-sm">{o.recommendation}</p>
            </div>)}</div>
        </div>}
      <div className="overflow-x-auto rounded-xl border bg-white p-4">
        <h4 className="font-bold">Observed landing-page funnel</h4>
        <p className="text-xs text-slate-500">First-party event sample only, not GA4 sitewide organic analytics.</p>
        {!data.topPages.length?<p className="mt-3 text-sm text-slate-500">No measured pageviews.</p>:
          <table className="mt-3 w-full text-left text-xs">
            <thead><tr className="border-b"><th className="p-2">Page</th><th className="p-2">Pageviews</th><th className="p-2">Organic</th><th className="p-2">Affiliate clicks</th></tr></thead>
            <tbody>{data.topPages.slice(0,8).map(p=><tr key={p.path} className="border-b">
              <td className="break-all p-2">{p.path}</td><td className="p-2">{p.pageviews}</td>
              <td className="p-2">{p.organicPageviews}</td><td className="p-2">{p.affiliateClicks}</td>
            </tr>)}</tbody>
          </table>}
      </div>
    </>}
  </section>;
}
