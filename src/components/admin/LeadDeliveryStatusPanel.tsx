import React, { useEffect, useState } from 'react';
import { MailCheck, RefreshCw, ShieldAlert } from 'lucide-react';
import { affiliateOSService } from '../../services/affiliateOSService';

type DeliveryState = {
  smtpConfigured: boolean;
  counts: Record<string, number>;
  note: string;
};
export const LeadDeliveryStatusPanel: React.FC = () => {
  const [state, setState] = useState<DeliveryState | null>(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const load = async () => {
    setBusy('load');
    setError('');
    try { setState(await affiliateOSService.leadDeliveryStatus() as DeliveryState); }
    catch (err: any) { setError(err?.message || 'Delivery status could not be loaded'); }
    finally { setBusy(''); }
  };
  useEffect(() => { load(); }, []);
  const retry = async () => {
    setBusy('retry'); setError(''); setMessage('');
    try {
      const result: any = await affiliateOSService.retryLeadDelivery();
      setMessage(result.waitingForSmtp
        ? 'No SMTP account is configured; pending deliveries remain safely queued.'
        : result.sent + ' delivery email(s) sent; ' + result.retryScheduled + ' scheduled for retry.');
      await load();
    } catch (err: any) { setError(err?.message || 'Retry request failed'); }
    finally { setBusy(''); }
  };
  return (
    <section className="border border-slate-800 bg-slate-950 rounded-2xl p-5 sm:p-6">
      <div className="flex gap-3 items-center text-slate-100"><MailCheck size={20} className="text-indigo-400"/>
        <h2 className="font-black text-lg">Lead magnet delivery automation</h2>
      </div>
      <p className="text-xs text-slate-400 mt-2">The free ZIP is available instantly after signup. Transactional delivery emails are sent automatically when SMTP works, with durable retry jobs and separate consent-based nurture.</p>
      {state && <>
        <p className={'text-xs font-semibold mt-4 ' + (state.smtpConfigured ? 'text-emerald-300' : 'text-amber-300')}>
          {state.smtpConfigured ? 'SMTP credentials configured' : 'SMTP not configured — email delivery waiting'}
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          {['pending','sent','failed','suppressed'].map(key => (
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800" key={key}>
              <p className="uppercase tracking-wide text-[10px] text-slate-400">{key}</p>
              <p className="text-xl font-bold text-white mt-1">{state.counts[key] || 0}</p>
            </div>
          ))}
        </div>
        {!state.smtpConfigured && <p className="text-xs text-amber-300 mt-3 flex gap-2"><ShieldAlert size={15} className="shrink-0"/> Configure SMTP in Admin Email Settings or the server's environment. No secret is shown in this panel.</p>}
      </>}
      {error && <p role="alert" className="text-xs text-red-300 mt-3">{error}</p>}
      {message && <p className="text-xs text-emerald-300 mt-3">{message}</p>}
      <div className="flex flex-wrap gap-2 mt-4">
        <button onClick={load} disabled={!!busy} className="px-4 py-2 rounded-lg bg-slate-800 text-white text-xs font-bold disabled:opacity-40 flex items-center gap-2"><RefreshCw size={14}/> Refresh status</button>
        <button onClick={retry} disabled={!!busy || state?.smtpConfigured === false} className="px-4 py-2 rounded-lg bg-indigo-700 text-white text-xs font-bold disabled:opacity-40">Retry pending deliveries</button>
      </div>
      <p className="text-[11px] text-slate-500 mt-3">Scheduled retries run with the existing daily cron. Failed attempts are limited to five per job; review failed jobs before resending. Dashboard counts are capped at 500 per status.</p>
    </section>
  );
};
