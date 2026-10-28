import React, { useState } from 'react';
import type { ToolConfig } from '../../types';
import { OrganicTrafficPanel } from './OrganicTrafficPanel';
import { AffiliateOSControlCenter } from './AffiliateOSControlCenter';
import { OfferPublishingPanel } from './OfferPublishingPanel';

type StudioTab = 'overview' | 'manual' | 'editorial' | 'offer-briefs';
const TABS: Array<{ id: StudioTab; label: string; description: string }> = [
  { id: 'overview', label: 'Overview', description: 'Existing content and approval workflows in one place.' },
  { id: 'manual', label: 'Manual articles', description: 'Create and edit articles with source references, review status, and scheduling.' },
  { id: 'editorial', label: 'Research & editorial queue', description: 'Review research opportunities and AI-assisted drafts through Affiliate OS.' },
  { id: 'offer-briefs', label: 'Offer briefs', description: 'Create content briefs from explicitly published offers.' },
];

export function ContentStudioPanel({ tools }: { tools: Record<string, ToolConfig> }) {
  const [tab, setTab] = useState<StudioTab>('overview');
  return <div className="space-y-5">
    <header className="rounded-2xl border border-slate-800 bg-slate-950 p-5 text-slate-200">
      <p className="text-xs font-bold uppercase tracking-widest text-indigo-300">Content Studio</p>
      <h1 className="mt-1 text-2xl font-black text-white">Research, write, review and publish useful content</h1>
      <p className="mt-2 max-w-3xl text-sm text-slate-400">These sections use the current organic article store, Affiliate OS queue and offer brief workflow. Articles still require review and approval; AI spending remains governed by the existing $5 monthly server-side budget.</p>
      <nav aria-label="Content Studio sections" className="mt-4 flex flex-wrap gap-2">{TABS.map(item => <button key={item.id} aria-pressed={tab === item.id} title={item.description} onClick={() => setTab(item.id)} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${tab === item.id ? 'border-indigo-500 bg-indigo-600 text-white' : 'border-slate-700 text-slate-300 hover:bg-slate-800'}`}>{item.label}</button>)}</nav>
    </header>
    {tab === 'overview' && <section className="grid gap-3 md:grid-cols-3">{TABS.filter(item => item.id !== 'overview').map(item => <button key={item.id} onClick={() => setTab(item.id)} className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-left hover:border-indigo-500"><h2 className="font-bold text-white">{item.label}</h2><p className="mt-2 text-xs leading-5 text-slate-400">{item.description}</p></button>)}</section>}
    {tab === 'manual' && <OrganicTrafficPanel />}
    {tab === 'editorial' && <AffiliateOSControlCenter />}
    {tab === 'offer-briefs' && <OfferPublishingPanel tools={tools} />}
  </div>;
}
