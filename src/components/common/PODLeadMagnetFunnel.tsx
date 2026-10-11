import React, { useState } from 'react';
import { Calculator, CalendarCheck, ChartNoAxesCombined, ArrowRight, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import { LeadMagnetCTA } from './LeadMagnetCTA';

const offers = [
  {
    id: 'pod-profit-starter-kit',
    eyebrow: 'START HERE · BEST FOR PRODUCT PRICING',
    name: 'Free POD Profit Calculator Starter Kit',
    promise: 'Find your product contribution—not just gross sales.',
    icon: Calculator,
    points: ['3-sheet Excel model with live formulas', 'Worked demo and 10% discount stress test', 'Real supplier-fee and returns evidence checklist'],
    subtitle: 'A complete standalone mini-kit with a clear 30-minute walkthrough. All sample figures are hypothetical.',
  },
  {
    id: 'pod-7-day-launch-plan',
    eyebrow: 'BEST FOR FIRST-TIME SELLERS',
    name: 'Free 7-Day POD Launch Action Plan',
    promise: 'Turn a vague product idea into a documented launch decision.',
    icon: CalendarCheck,
    points: ['Seven focused days with proof-based milestones', '35 product, supplier and policy QA checks', 'Editable supplier comparison workbook and printable guide'],
    subtitle: 'A realistic seven-day planning sprint—not a guaranteed first sale.',
  },
  {
    id: 'pod-pinterest-traffic-kit',
    eyebrow: 'BEST FOR SELLERS READY TO GET VISITS',
    name: 'Free POD Pinterest Traffic Starter Kit',
    promise: 'Plan Pins that answer actual buyer questions.',
    icon: ChartNoAxesCombined,
    points: ['12 researched-as-concepts Pin angles (not performance claims)', 'Editable seven-day publishing calendar', 'Pin-to-visit-to-sale tracker with spreadsheet formulas'],
    subtitle: 'Includes a practical guide to authentic imagery, useful titles and measurement.',
  },
] as const;

export const PODLeadMagnetFunnel: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [activeId, setActiveId] = useState<string>('pod-profit-starter-kit');
  const selected = offers.find(item => item.id === activeId) || offers[0];
  return (
    <section id="free-pod-resources" className={compact ? 'my-10' : 'my-12 sm:my-20'}>
      <div className="max-w-3xl">
        <p className="text-indigo-700 font-bold text-[11px] uppercase tracking-[.22em]">Free resources · Built for action</p>
        <h2 className="text-2xl sm:text-4xl font-black text-slate-900 mt-2">Try a practical mini-kit before buying anything.</h2>
        <p className="text-slate-600 mt-3 text-sm sm:text-base leading-relaxed">Each free kit includes its own guided instructions, three editable worksheets and an Excel workbook. Pick the problem you are solving today and get the files instantly.</p>
      </div>
      <div className="mt-6 grid md:grid-cols-3 gap-3 sm:gap-4">
        {offers.map((offer) => {
          const Icon = offer.icon;
          const active = activeId === offer.id;
          return (
            <button key={offer.id} type="button" onClick={() => setActiveId(offer.id)} aria-pressed={active}
              className={'rounded-2xl border p-5 text-left h-full flex flex-col transition-colors '+(active?'bg-indigo-50 border-indigo-500 shadow-md':'bg-white border-slate-200 hover:border-indigo-200')}>
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 uppercase tracking-wide">
                <Icon size={20} /><span>Free mini-kit</span>
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mt-3">{offer.eyebrow}</div>
              <h3 className="text-base font-black text-slate-900 mt-2 leading-tight">{offer.name}</h3>
              <p className="text-sm text-slate-700 mt-2">{offer.promise}</p>
              <ul className="mt-4 text-xs text-slate-600 space-y-2 flex-1">
                {offer.points.map(point=><li className="flex items-start gap-2" key={point}><CheckCircle2 className="text-emerald-700 shrink-0 mt-[2px]" size={14}/>{point}</li>)}
              </ul>
              <span className="text-indigo-700 font-bold text-sm mt-5 flex items-center gap-1">{active?'Selected · form below':'Choose this free kit'}<ArrowRight size={15}/></span>
            </button>
          );
        })}
      </div>
      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 sm:p-6 mt-5">
        <div className="flex gap-2 items-start text-slate-700 text-sm mb-3"><FileSpreadsheet className="shrink-0 text-indigo-700" size={19}/><p>{selected.subtitle} Downloadable ZIP includes <strong>Excel + three CSVs + a printable HTML guide</strong>.</p></div>
        <LeadMagnetCTA key={selected.id} resourceId={selected.id} resourceTitle={selected.name} resourceSubtitle={selected.promise}
          className="!my-0 !shadow-none" />
        <p className="text-[11px] text-slate-500 mt-3">The free files are complete and usable on their own. Educational follow-up is optional, with separate consent and an unsubscribe link. The paid $79 kit contains additional templates and workflows; buying is never required to use these resources.</p>
      </div>
    </section>
  );
};
