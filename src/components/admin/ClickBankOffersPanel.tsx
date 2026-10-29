import React, { useEffect, useState } from 'react';
import { getAuthHeaders } from '../../services/adminDataService';

type Offer = {
  slug: string; name: string; vendor: string; category: string; status: string; score: number; accountNickname: string;
  scoreConfidence: string; officialLandingPage: string; hopLink: string; approvalStatus: string;
  dateLastVerified: string; revision: number; editorialNotes?: string;
  publicSummary?: string; publicBestFor?: string; publicKeyFeatures?: string[]; publicPricingSummary?: string; showPublicPage?: boolean;
  approvalEvidence?: { source: string; reference: string; verifiedAt: string; reverifyAt: string } | null;
  sourceEvidence?: Array<{ url: string; title: string; claim: string; verifiedAt: string; confidence: string }>;
  termsVerifiedAt?: string; linkVerifiedAt?: string;
  scoreBreakdown?: Record<string, number>; marketplaceMetrics?: { cvr?: number; epc?: number; gravity?: number; averageCommission?: number; sourceUrl?: string; capturedAt?: string };
};

const NEXT: Record<string, string> = { research_candidate: 'under_review', under_review: 'approved_for_promotion', approved_for_promotion: 'active' };

export function ClickBankOffersPanel() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const emptyForm = { slug: '', name: '', vendor: '', category: 'online-business', offerIdentifier: '', accountNickname: 'bennietayh', officialLandingPage: '', hopLink: '', commissionModel: '', editorialNotes: '', sourceUrl: '', sourceTitle: '', sourceClaim: '', approvalReference: '', termsVerifiedAt: '', linkVerifiedAt: '', dateLastVerified: '', publicSummary: '', publicBestFor: '', publicKeyFeatures: '', publicPricingSummary: '', showPublicPage: false, audienceFit: '0', productCredibility: '0', salesPageQuality: '0', commissionEconomics: '0', contentOpportunity: '0', complianceSuitability: '0', cvr: '', epc: '', gravity: '', averageCommission: '', metricsSourceUrl: '', metricsCapturedAt: '' };
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<Offer | null>(null);
  const set = (key: string, value: string) => setForm(old => ({ ...old, [key]: value }));
  const load = async () => {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/admin/clickbank/offers', { headers: await getAuthHeaders(), cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load ClickBank offers.');
      setOffers(data.offers || []);
    } catch (e: any) { setError(e.message || 'Unable to load ClickBank offers.'); }
    finally { setBusy(false); }
  };
  useEffect(() => { void load(); }, []);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setError(''); setMessage(''); setBusy(true);
    try {
      const newEvidence = form.sourceUrl && form.sourceTitle && form.sourceClaim && form.dateLastVerified ? [{ url: form.sourceUrl, title: form.sourceTitle, claim: form.sourceClaim, verifiedAt: form.dateLastVerified, confidence: 'medium' }] : [];
      const sourceEvidence = [...(editing && !newEvidence.length ? editing.sourceEvidence || [] : []), ...newEvidence];
      const approvalEvidence = form.approvalReference
        ? { source: 'network_dashboard', reference: form.approvalReference, verifiedAt: form.dateLastVerified, reverifyAt: new Date(Date.now() + 90 * 86400000).toISOString() }
        : editing?.approvalEvidence || null;
      const approved = Boolean(approvalEvidence);
      const payload = { ...form, publicKeyFeatures: form.publicKeyFeatures.split('\n').map(s => s.trim()).filter(Boolean), sourceEvidence, approvalStatus: approved ? 'approved' : 'unknown', approvalEvidence, termsVerifiedAt: form.termsVerifiedAt || editing?.termsVerifiedAt || '', linkVerifiedAt: form.linkVerifiedAt || editing?.linkVerifiedAt || '', dateLastVerified: form.dateLastVerified || editing?.dateLastVerified || '', scoreBreakdown: { audienceFit: form.audienceFit, productCredibility: form.productCredibility, salesPageQuality: form.salesPageQuality, commissionEconomics: form.commissionEconomics, contentOpportunity: form.contentOpportunity, complianceSuitability: form.complianceSuitability }, marketplaceMetrics: { cvr: form.cvr, epc: form.epc, gravity: form.gravity, averageCommission: form.averageCommission, sourceUrl: form.metricsSourceUrl, capturedAt: form.metricsCapturedAt }, ...(editing ? { revision: editing.revision } : { status: 'research_candidate' }) };
      const response = await fetch('/api/admin/clickbank/offers', { method: 'POST', headers: { 'Content-Type': 'application/json', ...await getAuthHeaders() }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Offer could not be saved.');
      setMessage('Offer saved. Only dates and evidence you entered are recorded; review readiness before changing its status.');
      setForm(emptyForm); setEditing(null);
      await load();
    } catch (e: any) { setError(e.message || 'Offer could not be saved.'); }
    finally { setBusy(false); }
  };
  const transition = async (offer: Offer, status: string) => {
    setError(''); setMessage(''); setBusy(true);
    try {
      const response = await fetch(`/api/admin/clickbank/offers/${encodeURIComponent(offer.slug)}/status`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...await getAuthHeaders() }, body: JSON.stringify({ status }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Status change was rejected.');
      setMessage(`Offer moved to ${status.replaceAll('_', ' ')}.`); await load();
    } catch (e: any) { setError(e.message || 'Status change was rejected.'); }
    finally { setBusy(false); }
  };
  const inputClass = 'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500';
  return <div className="space-y-5 text-slate-200">
    <header className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
      <p className="text-xs font-bold uppercase tracking-widest text-violet-300">ClickBank opportunities</p>
      <h1 className="mt-1 text-2xl font-black text-white">Research and manage multiple offers</h1>
      <p className="mt-2 max-w-3xl text-sm text-slate-400">Candidates stay private until reviewed. Activation requires seller approval evidence, current terms and a tested genuine HopLink. Clicks are not revenue.</p>
    </header>
    {(message || error) && <div role="status" className={`rounded-xl border p-3 text-sm ${error ? 'border-red-800 bg-red-950/30 text-red-200' : 'border-emerald-800 bg-emerald-950/30 text-emerald-200'}`}>{error || message}</div>}
    <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 md:grid-cols-2">
      <h2 className="md:col-span-2 text-lg font-bold text-white">{editing ? `Update ${editing.name}` : 'Add a research candidate'}</h2>
      <input className={inputClass} required placeholder="Offer name" value={form.name} onChange={e => set('name', e.target.value)} />
      <input className={inputClass} required placeholder="Seller / vendor" value={form.vendor} onChange={e => set('vendor', e.target.value)} />
      <input className={inputClass} required placeholder="Slug, e.g. example-product" value={form.slug} onChange={e => set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} />
      <input className={inputClass} required placeholder="Category" value={form.category} onChange={e => set('category', e.target.value)} />
      <input className={inputClass} required placeholder="Your ClickBank nickname" value={form.accountNickname} onChange={e => set('accountNickname', e.target.value)} />
      <input className={inputClass} placeholder="Marketplace product ID (if known)" value={form.offerIdentifier} onChange={e => set('offerIdentifier', e.target.value)} />
      <input className={inputClass} required type="url" placeholder="Official HTTPS sales page" value={form.officialLandingPage} onChange={e => set('officialLandingPage', e.target.value)} />
      <input className={`${inputClass} md:col-span-2`} placeholder="Genuine generated HopLink (optional until approved)" value={form.hopLink} onChange={e => set('hopLink', e.target.value)} />
      <input className={`${inputClass} md:col-span-2`} placeholder="Commission model (include source in notes)" value={form.commissionModel} onChange={e => set('commissionModel', e.target.value)} />
      <fieldset className="grid grid-cols-2 gap-2 rounded-xl border border-slate-800 p-3 md:col-span-2 lg:grid-cols-3"><legend className="px-1 text-xs font-bold text-slate-300">Editorial score (manual, evidence-based)</legend>{[['audienceFit','Audience fit / 25',25],['productCredibility','Product credibility / 20',20],['salesPageQuality','Seller page quality / 15',15],['commissionEconomics','Commission economics / 15',15],['contentOpportunity','Content opportunity / 15',15],['complianceSuitability','Compliance suitability / 10',10]].map(([key,label,max]: any) => <label key={key} className="text-[11px] text-slate-400">{label}<input type="number" min="0" max={max} className={inputClass} value={(form as any)[key]} onChange={e => set(key, e.target.value)} /></label>)}</fieldset>
      <fieldset className="grid grid-cols-2 gap-2 rounded-xl border border-slate-800 p-3 md:col-span-2 lg:grid-cols-4"><legend className="px-1 text-xs font-bold text-slate-300">ClickBank metrics, only if shown in Marketplace</legend>{[['cvr','CVR %'],['epc','EPC USD'],['gravity','Gravity'],['averageCommission','Avg commission USD']].map(([key,label]) => <label key={key} className="text-[11px] text-slate-400">{label}<input type="number" min="0" step="0.01" className={inputClass} value={(form as any)[key]} onChange={e => set(key, e.target.value)} /></label>)}<input className={`${inputClass} md:col-span-2`} type="url" placeholder="Marketplace metrics source URL" value={form.metricsSourceUrl} onChange={e => set('metricsSourceUrl', e.target.value)} /><input className={`${inputClass} md:col-span-2`} type="datetime-local" aria-label="Metrics captured at" value={form.metricsCapturedAt} onChange={e => set('metricsCapturedAt', e.target.value ? new Date(e.target.value).toISOString() : '')} /></fieldset>
      <textarea className={`${inputClass} md:col-span-2`} rows={3} placeholder="Editorial notes, restrictions, price/refund terms with source URLs and dates" value={form.editorialNotes} onChange={e => set('editorialNotes', e.target.value)} />
      <input className={inputClass} type="url" placeholder="Evidence source URL" value={form.sourceUrl} onChange={e => set('sourceUrl', e.target.value)} />
      <input className={inputClass} placeholder="Source title" value={form.sourceTitle} onChange={e => set('sourceTitle', e.target.value)} />
      <input className={`${inputClass} md:col-span-2`} placeholder="Specific claim this source supports" value={form.sourceClaim} onChange={e => set('sourceClaim', e.target.value)} />
      <input className={inputClass} type="datetime-local" aria-label="Terms last verified" value={form.termsVerifiedAt} onChange={e => set('termsVerifiedAt', e.target.value ? new Date(e.target.value).toISOString() : '')} />
      <input className={inputClass} type="datetime-local" aria-label="HopLink last tested" value={form.linkVerifiedAt} onChange={e => set('linkVerifiedAt', e.target.value ? new Date(e.target.value).toISOString() : '')} />
      <input className={inputClass} type="datetime-local" aria-label="Offer last verified" value={form.dateLastVerified} onChange={e => set('dateLastVerified', e.target.value ? new Date(e.target.value).toISOString() : '')} />
      <input className={inputClass} placeholder="Seller approval evidence reference (leave blank until approved)" value={form.approvalReference} onChange={e => set('approvalReference', e.target.value)} />
      <p className="md:col-span-2 text-xs text-amber-300">Entering approval details asserts that you personally verified the approval in ClickBank. Keep this blank otherwise. Dates are never auto-filled as verified.</p>
      <textarea className={`${inputClass} md:col-span-2`} rows={3} placeholder="Public editorial summary (factual, source-backed, no unsupported claims)" value={form.publicSummary} onChange={e => set('publicSummary', e.target.value)} />
      <input className={inputClass} placeholder="Who it may suit" value={form.publicBestFor} onChange={e => set('publicBestFor', e.target.value)} />
      <input className={inputClass} placeholder="Pricing summary with checked date" value={form.publicPricingSummary} onChange={e => set('publicPricingSummary', e.target.value)} />
      <textarea className={`${inputClass} md:col-span-2`} rows={3} placeholder="Public features to evaluate, one per line" value={form.publicKeyFeatures} onChange={e => set('publicKeyFeatures', e.target.value)} />
      <label className="md:col-span-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={form.showPublicPage} onChange={e => setForm(old => ({ ...old, showPublicPage: e.target.checked }))} /> Publish public editorial page after this offer is Active</label>
      <button disabled={busy} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-500 disabled:opacity-50 md:col-span-2">{editing ? 'Save offer changes' : 'Save research candidate'}</button>
      {editing && <button type="button" onClick={() => { setEditing(null); setForm(emptyForm); }} className="rounded-lg border border-slate-700 px-4 py-2 text-sm md:col-span-2">Cancel editing</button>}
    </form>
    <section className="space-y-3">
      <div className="flex items-center justify-between"><h2 className="text-lg font-bold text-white">Offer portfolio <span className="text-slate-400">({offers.length})</span></h2><button onClick={() => void load()} disabled={busy} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs">Refresh</button></div>
      {offers.length === 0 && <p className="rounded-xl border border-slate-800 p-5 text-sm text-slate-400">No ClickBank offers in the admin store yet. Add several candidates above as you research them in Marketplace.</p>}
      {offers.map(offer => <article key={offer.slug} className="rounded-xl border border-slate-800 bg-slate-950 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold text-white">{offer.name}</h3><p className="text-xs text-slate-400">{offer.vendor} · {offer.category} · {offer.slug}</p></div><span className="rounded-full border border-slate-700 px-2.5 py-1 text-xs capitalize">{offer.status.replaceAll('_', ' ')} · score {offer.score}/100 · {offer.scoreConfidence} confidence</span></div>
        <div className="mt-3 grid gap-1 text-xs text-slate-400 sm:grid-cols-2"><span>Seller approval: {offer.approvalStatus}</span><span>Last verified: {offer.dateLastVerified ? new Date(offer.dateLastVerified).toLocaleDateString() : 'not recorded'}</span><span>HopLink: {offer.hopLink ? 'stored privately' : 'not supplied'}</span><a className="text-sky-300 underline" href={offer.officialLandingPage} target="_blank" rel="noreferrer">Official product page</a></div>
        <div className="mt-3 flex gap-2"><button disabled={busy} onClick={() => { setEditing(offer); setForm({ ...emptyForm, slug: offer.slug, name: offer.name, vendor: offer.vendor, category: offer.category, accountNickname: offer.accountNickname, officialLandingPage: offer.officialLandingPage, hopLink: offer.hopLink, editorialNotes: offer.editorialNotes || '', publicSummary: offer.publicSummary || '', publicBestFor: offer.publicBestFor || '', publicKeyFeatures: offer.publicKeyFeatures?.join('\n') || '', publicPricingSummary: offer.publicPricingSummary || '', showPublicPage: offer.showPublicPage || false, audienceFit: String(offer.scoreBreakdown?.audienceFit ?? 0), productCredibility: String(offer.scoreBreakdown?.productCredibility ?? 0), salesPageQuality: String(offer.scoreBreakdown?.salesPageQuality ?? 0), commissionEconomics: String(offer.scoreBreakdown?.commissionEconomics ?? 0), contentOpportunity: String(offer.scoreBreakdown?.contentOpportunity ?? 0), complianceSuitability: String(offer.scoreBreakdown?.complianceSuitability ?? 0), cvr: String(offer.marketplaceMetrics?.cvr ?? ''), epc: String(offer.marketplaceMetrics?.epc ?? ''), gravity: String(offer.marketplaceMetrics?.gravity ?? ''), averageCommission: String(offer.marketplaceMetrics?.averageCommission ?? ''), metricsSourceUrl: offer.marketplaceMetrics?.sourceUrl || '', metricsCapturedAt: offer.marketplaceMetrics?.capturedAt || '', approvalReference: '', termsVerifiedAt: offer.termsVerifiedAt || '', linkVerifiedAt: offer.linkVerifiedAt || '', dateLastVerified: offer.dateLastVerified || '' }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-800">Edit / add evidence</button>{NEXT[offer.status] && <button disabled={busy} onClick={() => void transition(offer, NEXT[offer.status])} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-800">Move to {NEXT[offer.status].replaceAll('_', ' ')}</button>}</div>
      </article>)}
    </section>
  </div>;
}
