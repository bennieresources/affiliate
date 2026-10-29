import React, { useCallback, useEffect, useState } from 'react';
import { getAuthHeaders } from '../../services/adminDataService';

type Offer = { slug: string; name: string };

export function OfferPublishingPanel() {
  const [busy,setBusy] = useState('');
  const [notice,setNotice] = useState('');
  const [offers,setOffers] = useState<Offer[]>([]);
  const [error,setError] = useState('');
  const load = useCallback(async () => {
    setError('');
    try {
      const response = await fetch('/api/public/offers', { headers: { Accept: 'application/json' }, cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load approved public offers.');
      setOffers((data.offers || []).map((offer: any) => ({ slug: offer.slug, name: offer.name })).filter((offer: Offer) => offer.slug && offer.name));
    } catch (e: any) { setError(e?.message || 'Unable to load approved public offers.'); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  const plan = async (slug: string) => {
    setBusy(slug);setNotice('');setError('');
    try {
      const r = await fetch('/api/affiliate-os/offers/' + encodeURIComponent(slug) + '/plan', {
        method: 'POST', headers: await getAuthHeaders()
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Unable to plan offer content');
      setNotice('Planned ' + data.created + ' new drafts for ' + slug + '. Open Affiliate OS → Content production queue to generate and review.');
    } catch(e:any) { setError(e?.message || 'Planning failed'); }
    finally { setBusy(''); }
  };
  return <section className="p-5 border border-slate-700 bg-slate-900 rounded-2xl space-y-4">
    <h2 className="text-lg font-bold text-white">Manual offers → AI content pipeline</h2>
    <p className="text-xs text-slate-400">Add and publish an offer through Admin. This list reads the approved offer database, including ClickBank; these buttons only create editorial briefs. AI drafts, reviews and publication remain separate approval steps.</p>
    {notice && <p role="status" className="text-xs text-amber-200">{notice}</p>}
    {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
    {!offers.length && !error && <p className="text-xs text-slate-400">No approved public offers are available yet. Add one in ClickBank Offers or Affiliate Tools and publish its public overview.</p>}
    <div className="grid sm:grid-cols-2 gap-3">{offers.map(offer =>
      <div key={offer.slug} className="rounded-xl border border-slate-700 p-3 flex gap-3 items-center justify-between">
        <div className="min-w-0"><p className="font-semibold text-sm text-white truncate">{offer.name}</p>
          <a className="text-xs text-cyan-300 underline" href={'/offers/' + offer.slug} target="_blank" rel="noopener noreferrer">View public page</a></div>
        <button disabled={!!busy} onClick={()=>plan(offer.slug)} className="rounded-lg bg-indigo-600 text-white text-xs font-bold px-3 py-2 disabled:opacity-50">{busy===offer.slug?'Planning…':'Plan content'}</button>
      </div>
    )}</div>
    <button disabled={!!busy} onClick={()=>void load()} className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 disabled:opacity-50">Refresh offers</button>
  </section>;
}
