import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { ProgramConfig, WorkflowStep } from '../../types';

interface ProgramWorkflowProps {
  program: ProgramConfig;
}

export const ProgramWorkflow: React.FC<ProgramWorkflowProps> = ({ program }) => {
  return (
    <section className="py-12 sm:py-16 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
            <span>Execution Blueprint</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            How It Works: Step-by-Step
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            The standard operating workflow from initial setup to live execution.
          </p>
        </div>

        {/* Workflow Timeline / Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {program.workflowSteps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.1 }}
              className="bg-slate-50 border border-slate-200/90 rounded-3xl p-6 relative flex flex-col justify-between space-y-4 hover:border-indigo-200 hover:bg-white transition-all shadow-2xs group"
            >
              <div className="space-y-3">
                {/* Step Number Circle */}
                <div className="w-9 h-9 rounded-xl bg-slate-900 text-white font-mono font-bold text-sm flex items-center justify-center shadow-xs group-hover:bg-indigo-600 transition-colors">
                  0{step.step}
                </div>

                <h3 className="text-base font-bold text-slate-900 leading-snug">
                  {step.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </div>

              {step.detail && (
                <div className="p-3 bg-white group-hover:bg-indigo-50/50 rounded-2xl border border-slate-200/70 text-[11px] text-slate-600 leading-normal">
                  <span className="font-bold text-slate-900 block mb-0.5">Pro Tip / Detail:</span>
                  {step.detail}
                </div>
              )}
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
