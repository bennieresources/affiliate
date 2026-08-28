import React from 'react';
import { Check, X, ThumbsUp, ThumbsDown } from 'lucide-react';

interface ProsAndConsProps {
  pros: string[];
  cons: string[];
  title?: string;
}

export const ProsAndCons: React.FC<ProsAndConsProps> = ({
  pros,
  cons,
  title = 'Pros & Cons Breakdown',
}) => {
  return (
    <div className="my-8 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      {title && (
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h4 className="text-base font-bold text-slate-900">{title}</h4>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
        {/* Pros */}
        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700">
              <ThumbsUp className="w-4 h-4" />
            </div>
            <h5 className="font-bold text-slate-900">Advantages / What Works Well</h5>
          </div>
          <ul className="space-y-3">
            {pros.map((pro, index) => (
              <li key={index} className="flex items-start gap-2.5 text-sm text-slate-700">
                <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3 h-3" />
                </div>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Cons */}
        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-rose-100 flex items-center justify-center text-rose-700">
              <ThumbsDown className="w-4 h-4" />
            </div>
            <h5 className="font-bold text-slate-900">Limitations / Things to Consider</h5>
          </div>
          <ul className="space-y-3">
            {cons.map((con, index) => (
              <li key={index} className="flex items-start gap-2.5 text-sm text-slate-700">
                <div className="w-4 h-4 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 mt-0.5">
                  <X className="w-3 h-3" />
                </div>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
