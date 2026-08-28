import React from 'react';
import { motion } from 'motion/react';
import { SeoHead } from '../components/common/SeoHead';
import { AlertCircle, ArrowLeft } from 'lucide-react';


export const NotFoundView: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  return (
    <>
      <SeoHead title="Page Not Found" noindex={true} />
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6 max-w-md w-full">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-10 h-10 text-indigo-500" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 font-display tracking-tight">404</h1>
        <p className="text-xl font-bold text-slate-800">Page Not Found</p>
        <p className="text-slate-600">The page you're looking for doesn't exist or has been moved.</p>
        <div className="pt-6">
          <a href="/" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors w-full sm:w-auto" onClick={(e) => { e.preventDefault(); onNavigate('/'); }}>
            <ArrowLeft className="w-4 h-4" />
            <span>Return Home</span>
          </a>
        </div>
      </motion.div>
    </div>
    </>
  );
};
