import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, ArrowRight, ShieldCheck, HelpCircle } from 'lucide-react';
import { ProgramConfig } from '../../types';

interface ProgramComparisonProps {
  program: ProgramConfig;
}

export const ProgramComparison: React.FC<ProgramComparisonProps> = ({ program }) => {
  if (!program.comparison) return null;

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
            <span>Market Context</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            {program.name} vs. {program.comparison.competitorName}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            A clear comparison of key structural differences and trade-offs.
          </p>
        </div>

        {/* Comparison Table / Box */}
        <div className="max-w-4xl mx-auto bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Our Strengths */}
            <div className="p-5 bg-white rounded-2xl border border-slate-200 space-y-3 shadow-2xs">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>{program.name} Advantages</span>
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {program.comparison.ourStrengths.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Competitor Strengths */}
            <div className="p-5 bg-white rounded-2xl border border-slate-200 space-y-3 shadow-2xs">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-slate-400" />
                <span>{program.comparison.competitorName} Considerations</span>
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {program.comparison.theirStrengths.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-slate-400 font-bold">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Bottom Summary Callout */}
          <div className="p-4 bg-indigo-50/70 border border-indigo-100 rounded-2xl text-xs sm:text-sm text-indigo-950 leading-relaxed font-medium">
            <span className="font-bold text-indigo-900 block mb-1">Bottom Line Verdict:</span>
            {program.comparison.summary}
          </div>
        </div>

      </div>
    </section>
  );
};
