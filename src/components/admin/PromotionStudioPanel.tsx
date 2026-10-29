import React, { useEffect, useState } from 'react';
import { getAuthHeaders } from '../../services/adminDataService';

type Offer = { slug: string; name: string; status: string };
type Campaign = { id: string; offerSlug: string; title: string; channel: string; audienceIntent: string; promotionalAngle: string; creative: string; cta: string; articleSlug: string; plannedAt: string; status: string; revision: number; actualPublishedUrl: string; destination: string };
const CHANNELS = ['website', 'seo', 'pinterest', 'facebook', 'linkedin', 'x', 'email'];
const NEXT: Record<string, string> = { draft: 'approved', approved: 'published', paused: 'approved' };

export function PromotionStudioPanel() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [proof, setProof] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ id: '', offerSlug: '', title: '', channel: 'website', audienceIntent: '', promotionalAngle: '', creative: '', cta: '', articleSlug: '', plannedAt: '' });
  const set = (key: string, value: string) => setForm(old => ({ ...old, [key]: value }));
  const load = async () => {
    setBusy(true); setError('');
    try {
      const headers = await getAuthHeaders();
      const [c, o] = await Promise.all([
        fetch('/api/admin/promotions', { headers, cache: 'no-store' }),
        fetch('/api/admin/clickbank/offers', { headers, cache: 'no-store' }),
      ]);
      const [campaignData, offerData] = await Promise.all([c.json(), o.json()]);
      if (!c.ok || !o.ok) throw new Error(campaignData.error || offerData.error || 'Unable to load Promotion Studio.');
      setCampaigns(campaignData.campaigns || []);
      setOffers((offerData.offers || []).filter((item: Offer) => item.status === 'active'));
    } catch (e: any) { setError(e.message || 'Unable to load Promotion Studio.'); }
    finally { setBusy(false); }
  };
  useEffect(() => { void load(); }, []);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const response = await fetch('/api/admin/promotions', { method: 'POST', headers: { 'Content-Type': 'application/json', ...await getAuthHeaders() }, body: JSON.stringify({ ...form, plannedAt: form.plannedAt ? new Date(form.plannedAt).toISOString() : '' }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Campaign could not be saved.');
      setMessage('Campaign saved as a draft. Copy the creative or tracked handoff after approval; posting and email sending remain manual.');
      setForm({ id: '', offerSlug: '', title: '', channel: 'website', audienceIntent: '', promotionalAngle: '', creative: '', cta: '', articleSlug: '', plannedAt: '' });
      await load();
    } catch (e: any) { setError(e.message || 'Campaign could not be saved.'); }
    finally { setBusy(false); }
  };
  const transition = async (campaign: Campaign) => {
    const status = NEXT[campaign.status]; if (!status) return;
    let actualPublishedUrl = '';
    if (status === 'published') actualPublishedUrl = proof[campaign.id] || '';
    if (status === 'published' && !actualPublishedUrl) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const response = await fetch(`/api/admin/promotions/${encodeURIComponent(campaign.id)}/status`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...await getAuthHeaders() }, body: JSON.stringify({ status, actualPublishedUrl }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Campaign status change failed.');
      setMessage(`Campaign ${status}.`); await load();
    } catch (e: any) { setError(e.message || 'Campaign status change failed.'); }
    finally { setBusy(false); }
  };
  const inputClass = 'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500';
  return <div className="space-y-5 text-slate-200">
    <header className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
      <p className="text-xs font-bold uppercase tracking-widest text-sky-300">Promotion Studio</p>
      <h1 className="mt-1 text-2xl font-black text-white">Plan campaigns and prepare tracked handoffs</h1>
      <p className="mt-2 max-w-3xl text-sm text-slate-400">Build useful, channel-specific creative for active approved offers. Approval records an editorial decision; publication is confirmed only after you supply its actual URL. The copy-ready version includes an affiliate disclosure beside the tracked CTA.</p>
    </header>
    {(message || error) && <div role="status" className={`rounded-xl border p-3 text-sm ${error ? 'border-red-800 bg-red-950/30 text-red-200' : 'border-emerald-800 bg-emerald-950/30 text-emerald-200'}`}>{error || message}</div>}
    <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 md:grid-cols-2">
      <h2 className="md:col-span-2 text-lg font-bold text-white">Create campaign draft</h2>
      <input required className={inputClass} placeholder="Campaign ID slug" value={form.id} onChange={e => set('id', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} />
      <select required className={inputClass} value={form.offerSlug} onChange={e => set('offerSlug', e.target.value)}><option value="">Select active ClickBank offer</option>{offers.map(offer => <option key={offer.slug} value={offer.slug}>{offer.name}</option>)}</select>
      <input required className={inputClass} placeholder="Campaign title" value={form.title} onChange={e => set('title', e.target.value)} />
      <select className={inputClass} value={form.channel} onChange={e => set('channel', e.target.value)}>{CHANNELS.map(channel => <option key={channel} value={channel}>{channel}</option>)}</select>
      <input required className={inputClass} placeholder="Audience intent / question" value={form.audienceIntent} onChange={e => set('audienceIntent', e.target.value)} />
      <input className={inputClass} placeholder="Related article slug (optional)" value={form.articleSlug} onChange={e => set('articleSlug', e.target.value)} />
      <textarea required className={`${inputClass} md:col-span-2`} rows={2} placeholder="Specific promotional angle; keep it evidence-based" value={form.promotionalAngle} onChange={e => set('promotionalAngle', e.target.value)} />
      <textarea required className={`${inputClass} md:col-span-2`} rows={5} minLength={80} placeholder="Useful creative (at least 80 characters)" value={form.creative} onChange={e => set('creative', e.target.value)} />
      <input required className={inputClass} placeholder="Clear CTA label" value={form.cta} onChange={e => set('cta', e.target.value)} />
      <input className={inputClass} type="datetime-local" aria-label="Planned publication date" value={form.plannedAt} onChange={e => set('plannedAt', e.target.value)} />
      <button disabled={busy || !offers.length} className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-bold text-white hover:bg-sky-500 disabled:opacity-50 md:col-span-2">Save campaign draft</button>
      {!offers.length && <p className="md:col-span-2 text-xs text-amber-300">No active, eligible ClickBank offers are available. Campaigns cannot promote research candidates or unapproved offers.</p>}
    </form>
    <section className="space-y-3">
      <div className="flex items-center justify-between"><h2 className="text-lg font-bold text-white">Campaigns <span className="text-slate-400">({campaigns.length})</span></h2><button onClick={() => void load()} disabled={busy} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs">Refresh</button></div>
      {campaigns.map(c => <article key={c.id} className="rounded-xl border border-slate-800 bg-slate-950 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold text-white">{c.title}</h3><p className="text-xs text-slate-400">{c.channel} · {c.offerSlug} · {c.id}</p></div><span className="rounded-full border border-slate-700 px-2.5 py-1 text-xs capitalize">{c.status}</span></div>
        <p className="mt-3 whitespace-pre-wrap text-sm text-slate-300">{c.creative}</p><p className="mt-2 text-xs text-slate-400">Audience: {c.audienceIntent} · Angle: {c.promotionalAngle}</p>
        {c.status !== 'draft' && <div className="mt-3 flex flex-wrap gap-2"><button onClick={() => navigator.clipboard.writeText(window.location.origin + c.destination)} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs">Copy tracked CTA URL</button><button onClick={() => navigator.clipboard.writeText(c.creative + `\n\n${c.cta}: ` + window.location.origin + c.destination + `\n\nDisclosure: This is an affiliate link. I may earn a commission if you purchase through it, at no additional cost to you.`)} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs">Copy approved creative + CTA + disclosure</button></div>}
        {c.status === 'approved' && <input className={`${inputClass} mt-3`} placeholder="Actual published URL proof" value={proof[c.id] || ''} onChange={e => setProof(old => ({ ...old, [c.id]: e.target.value }))} />}
        {NEXT[c.status] && <button disabled={busy} onClick={() => void transition(c)} className="mt-3 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-800">{c.status === 'approved' ? 'Confirm publication…' : 'Approve campaign'}</button>}
        {c.actualPublishedUrl && <p className="mt-2 break-all text-xs text-emerald-300">Publication proof: {c.actualPublishedUrl}</p>}
      </article>)}
      <p className="text-xs text-slate-500">Social posting and email sending are not connected. Campaign click counts come from `/go/` events; commission remains unverified until a network report or authorized postback confirms it.</p>
    </section>
  </div>;
}
