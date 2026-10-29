import React, { useEffect, useState } from 'react';
import { getAuthHeaders } from '../../services/adminDataService';

type IntegrationReadiness = {
 databaseReady:boolean; firebaseAuthReady:boolean; schedulerSecretConfigured:boolean;
 payment:{mode:string;checkoutConfigured:boolean;liveGateEnabled:boolean;providerTransactionsVerified:boolean};
 email:{smtpConfigured:boolean;queue:Record<string,number>};
 clickbank?:{insConfigured:boolean};
 affiliates:{candidates:number;configuredActive:number};
 analytics?:{ga4Configured:boolean;firstPartyTrackingEnabled:boolean};
 searchConsole:{credentialsPresent:boolean;propertyPermissionVerified:boolean};
 checkedAt:string;note:string;
};

export function IntegrationReadinessPanel() {
 const [data,setData]=useState<IntegrationReadiness|null>(null);
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState('');
 const refresh=async()=>{
  setLoading(true);setError('');
  try {
   const auth=await getAuthHeaders();
   const response=await fetch('/api/admin/integration-readiness',{headers:auth,cache:'no-store'});
   const json=await response.json().catch(()=>({}));
   if(!response.ok) throw new Error(json.error||'Readiness check unavailable');
   setData(json as IntegrationReadiness);
  } catch(err:any) {setError(err?.message||'Readiness check unavailable');}
  finally {setLoading(false);}
 };
 useEffect(()=>{void refresh();},[]);
 const checks=data?[
  {name:'Neon database',ok:data.databaseReady,detail:'Application persistence'},
  {name:'Admin sign-in',ok:data.firebaseAuthReady,detail:'Firebase Admin initialized'},
  {name:'Payment checkout',ok:data.payment.checkoutConfigured,detail:'Stripe '+data.payment.mode+' mode; live-gate '+(data.payment.liveGateEnabled?'enabled':'disabled')},
  {name:'Lead email delivery',ok:data.email.smtpConfigured,detail:'SMTP '+(data.email.smtpConfigured?'credentials configured':'requires account password in server settings')},
  {name:'Affiliate destinations',ok:data.affiliates.configuredActive>0,detail:data.affiliates.configuredActive+' tracked destinations ready out of '+data.affiliates.candidates+' programs'},
  {name:'ClickBank commission reconciliation',ok:data.clickbank?.insConfigured===true,detail:data.clickbank?.insConfigured?'INS v8 secret configured; verify its test delivery in ClickBank':'Set the ClickBank INS v8 secret in Admin Settings'},
  {name:'Google Analytics 4',ok:data.analytics?.ga4Configured===true,detail:data.analytics?.ga4Configured?'Measurement ID configured':'Set a real GA4 measurement ID in Admin Settings'},
  {name:'Daily scheduler authentication',ok:data.schedulerSecretConfigured,detail:'Cron secret availability'}
 ]:[];
 return <section className="rounded-2xl border border-slate-700 bg-slate-950 p-5 sm:p-6 space-y-3" aria-labelledby="integration-readiness-title">
  <div className="flex gap-3 items-center justify-between">
   <div><h2 id="integration-readiness-title" className="font-bold text-lg text-white">Integration readiness</h2><p className="text-xs text-slate-400 mt-1">Authenticated runtime diagnostics, not simulated revenue.</p></div>
   <button onClick={()=>void refresh()} disabled={loading} className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">{loading?'Checking…':'Recheck'}</button>
  </div>
  {error&&<p role="alert" className="text-amber-300 text-sm">{error}</p>}
  {data&&<>
   <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{checks.map(row=><div key={row.name} className="rounded-xl bg-slate-900 border border-slate-800 p-4"><div className="flex justify-between gap-3"><span className="text-xs font-semibold text-white">{row.name}</span><span aria-label={row.ok?'Configured':'Needs attention'} className={'text-xs font-bold '+(row.ok?'text-emerald-300':'text-amber-300')}>{row.ok?'Configured':'Attention'}</span></div><p className="mt-2 text-xs text-slate-400">{row.detail}</p></div>)}</div>
   <p className="text-xs text-amber-200">A configured affiliate URL is not evidence of partner approval or a payable sale. Stripe requires a verified signed webhook and a real checkout test. Search Console permissions and email delivery must also be checked independently. Verify those directly before enabling production changes.</p>
   <p className="text-xs text-slate-500">Checked: {new Date(data.checkedAt).toLocaleString()} · Email jobs pending: {data.email.queue.pending||0}</p>
  </>}
 </section>;
}
