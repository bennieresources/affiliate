import React, { useState } from 'react';
import type { ToolConfig } from '../../types';
import { getAuthHeaders } from '../../services/adminDataService';

export function OfferPublishingPanel({tools}: {tools: Record<string, ToolConfig>}) {
  const [busy,setBusy] = useState('');
  const [notice,setNotice] = useState('');
  const offers = Object.values(tools).filter(tool => tool.showPublicPage === true && tool.isAffiliate);
  const plan = async (slug: string) => {
    setBusy(slug);setNotice('');
    try {
      const r = await fetch('/api/affiliate-os/offers/' + encodeURIComponent(slug) + '/plan', {
        method: 'POST', headers: await getAuthHeaders()
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Unable to plan offer content');
      setNotice('Planned ' + data.created + ' new drafts for ' + slug + '. Open Affiliate OS → Content production queue to generate and review.');
    } catch(e:any) { setNotice(e?.message || 'Planning failed'); }
    finally { setBusy(''); }
  };
  return <section className="p-5 border border-slate-700 bg-slate-900 rounded-2xl space-y-4">
    <h2 className="text-lg font-bold text-white">Manual offers → AI content pipeline</h2>
    <p className="text-xs text-slate-400">Publish an offer in the Tools editor first. These buttons only create editorial briefs; AI drafts, reviews and publication remain separate approval steps.</p>
    {notice && <p role="status" className="text-xs text-amber-200">{notice}</p>}
    {!offers.length && <p className="text-xs text-slate-400">No offers are published yet. Use Affiliate Tools → Edit Tool → Publish public offer overview.</p>}
    <div className="grid sm:grid-cols-2 gap-3">{offers.map(offer =>
      <div key={offer.slug} className="rounded-xl border border-slate-700 p-3 flex gap-3 items-center justify-between">
        <div className="min-w-0"><p className="font-semibold text-sm text-white truncate">{offer.name}</p>
          <a className="text-xs text-cyan-300 underline" href={'/offers/' + offer.slug} target="_blank" rel="noopener noreferrer">View public page</a></div>
        <button disabled={!!busy} onClick={()=>plan(offer.slug)} className="rounded-lg bg-indigo-600 text-white text-xs font-bold px-3 py-2 disabled:opacity-50">{busy===offer.slug?'Planning…':'Plan content'}</button>
      </div>
    )}</div>
  </section>;
}
