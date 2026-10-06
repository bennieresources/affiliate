import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, X, CheckCircle2, ChevronRight, BookOpen, Layers } from 'lucide-react';
import { adminDataService } from '../../services/adminDataService';
import { LeadMagnetCTA } from './LeadMagnetCTA';

export const LeadMagnetsSection: React.FC = () => {
  const magnets = adminDataService.getLeadMagnets();
  const [selectedMagnet, setSelectedMagnet] = useState<any | null>(null);

  if (magnets.length === 0) return null;

  return (
    <div className="space-y-8 my-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md mb-2 inline-block border border-emerald-100">
            Free Resources
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            The Growth Vault
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md">
          Download our most popular frameworks, checklists, and templates to accelerate your business for free.
        </p>
      </div>

      <div className="lead-magnet-list border-b border-slate-300">
        {magnets.map((magnet, idx) => (
          <motion.div
            key={`${magnet.id}-${idx}`}
            onClick={() => setSelectedMagnet(magnet)}
            className="lead-magnet-row group grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start border-t border-slate-300 py-6 cursor-pointer transition-colors"
          >
            <div className="md:col-span-1 flex items-center gap-3">
                <span className="font-mono text-xs font-bold text-[#b84231]">{String(idx + 1).padStart(2, '0')}</span>
                <div className="text-[#b84231]">
                  {idx % 2 === 0 ? <FileText className="w-6 h-6" /> : <Layers className="w-6 h-6" />}
                </div>
            </div>
            <div className="md:col-span-5">
              {magnet.badge && <span className="text-[10px] font-bold uppercase tracking-wider text-[#8b4b14]">{magnet.badge}</span>}
              <h3 className="text-lg font-black text-slate-900 mb-2 leading-tight group-hover:text-indigo-600 transition-colors">
                {magnet.title}
              </h3>
              <p className="text-sm text-slate-600 line-clamp-3">
                {magnet.description}
              </p>
            </div>
            <div className="md:col-span-4">
              <ul className="space-y-2">
                {magnet.features?.slice(0, 3).map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-2 flex md:flex-col md:items-end md:text-right md:justify-between gap-3">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{magnet.format}</span>
              </div>
              <div className="text-xs font-bold text-[#b84231] flex items-center gap-1">
                <span>Download</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedMagnet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          >
            <div 
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setSelectedMagnet(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setSelectedMagnet(null)}
                className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              
              <div className="p-2 sm:p-4">
                <LeadMagnetCTA 
                  resourceId={selectedMagnet.id}
                  resourceTitle={selectedMagnet.title}
                  resourceSubtitle={selectedMagnet.description}
                  className="!my-0 !shadow-none !border-none"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
