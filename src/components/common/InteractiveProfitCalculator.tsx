import React from 'react';
import { ArrowRight, Calculator, FileSpreadsheet } from 'lucide-react';

/**
 * Keep one calculation model across the site. The interactive calculator page
 * exposes editable fee assumptions; this hub module points visitors there
 * instead of maintaining a second calculator with fixed regional fee rates.
 */
export const InteractiveProfitCalculator: React.FC = () => (
  <section className="my-10 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8" aria-labelledby="pod-calculator-heading">
    <div className="max-w-3xl">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <Calculator size={22} aria-hidden="true" />
        </span>
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">Free browser tool · no signup</p>
      </div>
      <h2 id="pod-calculator-heading" className="mt-4 text-2xl font-black text-slate-900 sm:text-3xl">Estimate an order’s contribution using your own costs</h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
        Enter your product and shipping costs, then adjust marketplace, payment, advertising and other fee assumptions for your region. The calculator labels contribution separately from take-home profit and lets you export the scenario.
      </p>
      <a href="/pod-profit-calculator" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2">
        <FileSpreadsheet size={17} aria-hidden="true" /> Open the adjustable POD calculator <ArrowRight size={16} aria-hidden="true" />
      </a>
      <p className="mt-3 text-xs text-slate-500">Example defaults are hypothetical. Confirm current supplier quotes, marketplace rules, taxes and payment charges before making pricing decisions.</p>
    </div>
  </section>
);
