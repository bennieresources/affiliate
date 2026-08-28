import React from 'react';
import { motion } from 'motion/react';
import { 
  ShoppingBag, 
  Sparkles, 
  Palette, 
  Users, 
  FileText, 
  Briefcase, 
  TrendingUp, 
  Package, 
  Gift, 
  Download, 
  Globe, 
  Layers, 
  BarChart3, 
  Compass, 
  CheckCircle2 
} from 'lucide-react';
import { ProgramConfig, AudienceItem } from '../../types';

interface ProgramAudienceProps {
  program: ProgramConfig;
}

export const ProgramAudience: React.FC<ProgramAudienceProps> = ({ program }) => {
  const getIcon = (name?: string) => {
    switch (name) {
      case 'ShoppingBag': return <ShoppingBag className="w-5 h-5 text-indigo-600" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5 text-indigo-600" />;
      case 'Palette': return <Palette className="w-5 h-5 text-indigo-600" />;
      case 'Users': return <Users className="w-5 h-5 text-indigo-600" />;
      case 'FileText': return <FileText className="w-5 h-5 text-indigo-600" />;
      case 'Briefcase': return <Briefcase className="w-5 h-5 text-indigo-600" />;
      case 'TrendingUp': return <TrendingUp className="w-5 h-5 text-indigo-600" />;
      case 'Package': return <Package className="w-5 h-5 text-indigo-600" />;
      case 'Gift': return <Gift className="w-5 h-5 text-indigo-600" />;
      case 'Download': return <Download className="w-5 h-5 text-indigo-600" />;
      case 'Globe': return <Globe className="w-5 h-5 text-indigo-600" />;
      case 'Layers': return <Layers className="w-5 h-5 text-indigo-600" />;
      case 'BarChart3': return <BarChart3 className="w-5 h-5 text-indigo-600" />;
      case 'Compass': return <Compass className="w-5 h-5 text-indigo-600" />;
      default: return <Users className="w-5 h-5 text-indigo-600" />;
    }
  };

  return (
    <section className="py-12 sm:py-16 bg-slate-50/50 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
            <span>Target Audience Fit</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            Who Is {program.name} Best Suited For?
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Specific seller segments and creator profiles that benefit most from incorporating {program.name} into their workflow.
          </p>
        </div>

        {/* Audience Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {program.audience.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.08 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center">
                    {getIcon(item.icon)}
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100/80">
                    {item.tag}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Verified Match</span>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
