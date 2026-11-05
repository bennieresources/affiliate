import React from 'react';
import { motion } from 'motion/react';
import { 
  CheckCircle2, 
  XCircle, 
  Layers, 
  ShieldCheck, 
  User, 
  Sparkles,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import { ProgramConfig } from '../../types';
import { siteConfig } from '../../config/siteConfig';

interface ProgramRecommendationProps {
  program: ProgramConfig;
  onNavigate: (path: string) => void;
}

export const ProgramRecommendation: React.FC<ProgramRecommendationProps> = ({ program, onNavigate }) => {
  return (
    <section className="py-12 sm:py-16 bg-slate-50/50 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
            <span>Honest Evaluation</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            How to Evaluate {program.name}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            A source-based overview of suitable use cases and important limitations; this is not a claim of hands-on testing or guaranteed results.
          </p>
        </div>

        {/* Recommendation Main Container */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-sm space-y-8 max-w-5xl mx-auto">
          
          {/* Author Callout Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white font-black text-lg flex items-center justify-center shadow-xs shrink-0">
                BT
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 leading-tight">
                  {siteConfig.author.name}
                </h3>
                <span className="text-xs text-slate-500 font-medium">{siteConfig.author.role}</span>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full text-xs font-bold border border-emerald-100">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Source-based evaluation</span>
            </div>
          </div>

          {/* 1. Why It May Be Useful */}
          <div className="space-y-3">
            <h4 className="text-base sm:text-lg font-bold text-slate-900">
              Why I Recommend It
            </h4>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {program.recommendation.whyRecommended}
            </p>
          </div>

          {/* 2. Who Should Use vs Who May Not Need (Two Columns) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            
            {/* Who Should Use */}
            <div className="p-5 sm:p-6 bg-emerald-50/40 rounded-2xl border border-emerald-100 space-y-3">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Who May Benefit</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {program.recommendation.whoShouldUse.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Who May Not Need It */}
            <div className="p-5 sm:p-6 bg-rose-50/30 rounded-2xl border border-rose-100 space-y-3">
              <div className="flex items-center gap-2 text-rose-900 font-bold text-sm">
                <XCircle className="w-4 h-4 text-rose-600" />
                <span>Who May Not Need It</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {program.recommendation.whoMayNotNeed.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-rose-500 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* 3. Workflow Stack Fit */}
          <div className="p-5 bg-indigo-50/40 rounded-2xl border border-indigo-100/80 space-y-2">
            <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm">
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>How It Fits Into the Overall Workflow Stack</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {program.recommendation.workflowFit}
            </p>
          </div>

        </div>

      </div>
    </section>
  );
};
