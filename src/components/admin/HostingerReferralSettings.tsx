import React, { useEffect, useState } from 'react';
import { loadHostingerLink } from '../../config/hostingerReferral';
import { validatedHostingerUrl, type HostingerReferralOverride } from '../../config/hostingerLink';
import { getAuthHeaders } from '../../services/adminDataService';

export function HostingerReferralSettings({ value, onSaved }: {
  value?: HostingerReferralOverride;
  onSaved: (value: HostingerReferralOverride) => void;
}) {
  const [enabled, setEnabled] = useState(value?.enabled ?? true);
  const [url, setUrl] = useState(value?.url ?? '');
  const [live, setLive] = useState<Awaited<ReturnType<typeof loadHostingerLink>>>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setEnabled(value?.enabled ?? true);
    setUrl(value?.url ?? '');
    let active = true;
    void loadHostingerLink(true).then(link => { if (active) setLive(link); }).catch(() => {});
    return () => { active = false; };
  }, [value]);

  async function save() {
    const trimmed = url.trim();
    if (trimmed && !validatedHostingerUrl(trimmed)) {
      setMessage('Enter a direct HTTPS Hostinger URL with one REFERRALCODE, or leave it blank to use the project default.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const saved = { enabled, url: trimmed };
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await getAuthHeaders()) },
        body: JSON.stringify({ primaryHostingerReferral: saved }),
      });
      if (!response.ok) throw new Error('Could not save Hostinger settings.');
      const current = await loadHostingerLink(true);
      setLive(current);
      if (current.paused !== !enabled || (enabled && trimmed && current.url !== trimmed) ||
          (enabled && !trimmed && current.source === 'firestore')) {
        throw new Error('Could not confirm the saved settings. Reload and try again.');
      }
      onSaved(saved);
      setMessage('Hostinger settings saved.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not confirm Hostinger settings.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3" aria-labelledby="hostinger-referral-settings">
      <h2 id="hostinger-referral-settings" className="text-sm font-bold text-white">Hostinger direct referral</h2>
      <p className="text-xs text-slate-300">
        {live?.ready ? 'Referral active' : live?.paused ? 'Referral paused' : live ? 'Official Hostinger link active' : 'Checking live referral'}
        {live?.source === 'environment' && ' · Project default'}
        {live?.source === 'firestore' && ' · Admin URL'}
      </p>
      <label className="flex items-center gap-2 text-sm text-slate-200">
        <input type="checkbox" checked={enabled} disabled={busy} onChange={event => setEnabled(event.target.checked)} />
        Enable referral
      </label>
      <label className="block text-xs text-slate-300">
        Custom referral URL
        <input type="url" value={url} disabled={busy} onChange={event => setUrl(event.target.value)}
          placeholder="Leave blank to use the project default"
          className="mt-1 block w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" />
      </label>
      <button type="button" disabled={busy} onClick={() => void save()}
        className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50">
        {busy ? 'Saving…' : 'Save Hostinger referral'}
      </button>
      {message && <p role="status" className="text-xs text-slate-200">{message}</p>}
    </section>
  );
}
