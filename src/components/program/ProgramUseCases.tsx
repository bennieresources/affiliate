import React from 'react';
import { motion } from 'motion/react';
import { 
  Layout, 
  Calendar, 
  Globe, 
  Shirt, 
  Grid, 
  Share2, 
  Download, 
  Video, 
  Search, 
  RefreshCw, 
  TrendingUp, 
  Sparkles,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import { ProgramConfig, UseCaseItem } from '../../types';

interface ProgramUseCasesProps {
  program: ProgramConfig;
}

export const ProgramUseCases: React.FC<ProgramUseCasesProps> = ({ program }) => {
  const getIcon = (name?: string) => {
    switch (name) {
      case 'Layout': return <Layout className="w-5 h-5 text-indigo-600" />;
      case 'Calendar': return <Calendar className="w-5 h-5 text-indigo-600" />;
      case 'Globe': return <Globe className="w-5 h-5 text-indigo-600" />;
      case 'Shirt': return <Shirt className="w-5 h-5 text-indigo-600" />;
      case 'Grid': return <Grid className="w-5 h-5 text-indigo-600" />;
      case 'Share2': return <Share2 className="w-5 h-5 text-indigo-600" />;
      case 'Download': return <Download className="w-5 h-5 text-indigo-600" />;
      case 'Video': return <Video className="w-5 h-5 text-indigo-600" />;
      case 'Search': return <Search className="w-5 h-5 text-indigo-600" />;
      case 'RefreshCw': return <RefreshCw className="w-5 h-5 text-indigo-600" />;
      case 'TrendingUp': return <TrendingUp className="w-5 h-5 text-indigo-600" />;
      default: return <Sparkles className="w-5 h-5 text-indigo-600" />;
    }
  };

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
            <span>Real-World Scenarios</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            Practical Use Cases for {program.name}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Concrete situations where implementing {program.name} delivers immediate tactical leverage.
          </p>
        </div>

        {/* Use Cases Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {program.useCases.map((uc, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.1 }}
              className="bg-slate-50 border border-slate-200/90 rounded-3xl p-6 sm:p-7 space-y-5 flex flex-col justify-between hover:bg-white hover:border-indigo-200 transition-all shadow-2xs group"
            >
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center group-hover:scale-105 transition-transform">
                  {getIcon(uc.icon)}
                </div>

                <h3 className="text-base font-bold text-slate-900 leading-snug">
                  {uc.title}
                </h3>

                <div className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p><strong className="text-slate-900 font-semibold">Scenario:</strong> {uc.scenario}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/70">
                <div className="p-3 bg-emerald-50/70 border border-emerald-200/60 rounded-2xl text-xs text-emerald-950 leading-normal">
                  <span className="font-bold text-emerald-900 block mb-0.5">Realized Outcome:</span>
                  {uc.outcome}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
