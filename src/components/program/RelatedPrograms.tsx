import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles, Layers } from 'lucide-react';
import { getProgramConfig } from '../../services/programService';
import { ProgramConfig } from '../../types';
import { trackingService } from '../../services/trackingService';

interface RelatedProgramsProps {
  program: ProgramConfig;
  onNavigate: (path: string) => void;
}

export const RelatedPrograms: React.FC<RelatedProgramsProps> = ({ program, onNavigate }) => {
  if (!program.relatedPrograms || program.relatedPrograms.length === 0) return null;

  const relatedList = program.relatedPrograms
    .map(slug => getProgramConfig(slug))
    .filter((p): p is ProgramConfig => Boolean(p));

  if (relatedList.length === 0) return null;

  const handleProgramClick = (targetSlug: string) => {
    trackingService.trackProgramToProgram({
      fromProgram: program.slug,
      toProgram: targetSlug,
      ctaPosition: 'related-programs-section',
    });
    onNavigate(`/${targetSlug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="py-12 sm:py-16 bg-slate-50/60 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              <span>Recommended Tool Stack</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Tools That Pair Best With {program.name}
            </h2>
            {program.crossSellExplanation && (
              <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                {program.crossSellExplanation}
              </p>
            )}
          </div>

          <button
            onClick={() => onNavigate('/tools')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 shrink-0"
          >
            <span>View All {Object.keys(program).length > 0 ? 'Tools' : ''}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Related Programs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {relatedList.map((rel, index) => (
            <motion.div
              key={index}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              onClick={() => handleProgramClick(rel.slug)}
              className="bg-white border border-slate-200 rounded-3xl p-5 shadow-2xs hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between space-y-4 cursor-pointer group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white font-black text-base flex items-center justify-center shadow-2xs">
                    {rel.name.charAt(0)}
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md uppercase tracking-wider">
                    {rel.category}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 text-base group-hover:text-indigo-600 transition-colors">
                    {rel.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                    {rel.tagline}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-600">
                <span>View Program Guide</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
