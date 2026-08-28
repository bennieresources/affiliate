import React from 'react';
import { motion } from 'motion/react';
import { 
  PackageCheck, 
  Layers, 
  Globe, 
  Zap, 
  Maximize2, 
  Type, 
  Sparkles, 
  Users, 
  ShieldCheck, 
  DollarSign, 
  Camera, 
  Video, 
  Sliders, 
  Download, 
  Search, 
  CheckCircle2, 
  TrendingUp, 
  Mail, 
  CreditCard,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { ProgramConfig, BenefitItem } from '../../types';

interface ProgramBenefitsProps {
  program: ProgramConfig;
}

export const ProgramBenefits: React.FC<ProgramBenefitsProps> = ({ program }) => {
  const getIcon = (name?: string) => {
    switch (name) {
      case 'PackageCheck': return <PackageCheck className="w-5 h-5 text-indigo-600" />;
      case 'Layers': return <Layers className="w-5 h-5 text-indigo-600" />;
      case 'Globe': return <Globe className="w-5 h-5 text-indigo-600" />;
      case 'Zap': return <Zap className="w-5 h-5 text-indigo-600" />;
      case 'Maximize2': return <Maximize2 className="w-5 h-5 text-indigo-600" />;
      case 'Type': return <Type className="w-5 h-5 text-indigo-600" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5 text-indigo-600" />;
      case 'Users': return <Users className="w-5 h-5 text-indigo-600" />;
      case 'ShieldCheck': return <ShieldCheck className="w-5 h-5 text-indigo-600" />;
      case 'DollarSign': return <DollarSign className="w-5 h-5 text-indigo-600" />;
      case 'Camera': return <Camera className="w-5 h-5 text-indigo-600" />;
      case 'Video': return <Video className="w-5 h-5 text-indigo-600" />;
      case 'Sliders': return <Sliders className="w-5 h-5 text-indigo-600" />;
      case 'Download': return <Download className="w-5 h-5 text-indigo-600" />;
      case 'Search': return <Search className="w-5 h-5 text-indigo-600" />;
      case 'TrendingUp': return <TrendingUp className="w-5 h-5 text-indigo-600" />;
      case 'Mail': return <Mail className="w-5 h-5 text-indigo-600" />;
      case 'CreditCard': return <CreditCard className="w-5 h-5 text-indigo-600" />;
      default: return <CheckCircle2 className="w-5 h-5 text-indigo-600" />;
    }
  };

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
            <span>Practical Value & Outcomes</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            Why Use {program.name}?
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            A practical analysis of the exact problems {program.name} solves, key operational benefits, and expected business outcomes.
          </p>
        </div>

        {/* Benefits Grid: Problem -> Benefit -> Outcome Structure */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {program.benefits.map((benefit, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="bg-slate-50/70 hover:bg-slate-50 border border-slate-200/90 rounded-3xl p-6 sm:p-8 space-y-5 transition-all shadow-2xs hover:shadow-md group"
            >
              {/* Card Title & Icon */}
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  {getIcon(benefit.icon)}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">
                    {benefit.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              </div>

              {/* Problem / Solution / Outcome Breakdown Matrix */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200/70 text-xs">
                {benefit.problem && (
                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-amber-50/60 border border-amber-200/60 text-slate-700">
                    <span className="font-bold text-amber-900 uppercase tracking-wider text-[10px] shrink-0 mt-0.5">Problem:</span>
                    <span className="leading-normal">{benefit.problem}</span>
                  </div>
                )}

                {benefit.benefit && (
                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-indigo-50/60 border border-indigo-200/60 text-slate-700">
                    <span className="font-bold text-indigo-900 uppercase tracking-wider text-[10px] shrink-0 mt-0.5">Solution:</span>
                    <span className="leading-normal">{benefit.benefit}</span>
                  </div>
                )}

                {benefit.outcome && (
                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200/60 text-slate-700 font-medium">
                    <span className="font-bold text-emerald-900 uppercase tracking-wider text-[10px] shrink-0 mt-0.5">Outcome:</span>
                    <span className="leading-normal text-emerald-950">{benefit.outcome}</span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
