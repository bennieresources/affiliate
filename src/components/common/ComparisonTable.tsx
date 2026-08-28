import React from 'react';
import { Check, X, Minus } from 'lucide-react';

export interface ComparisonRow {
  feature: string;
  itemA: string | boolean;
  itemB: string | boolean;
  notes?: string;
}

interface ComparisonTableProps {
  nameA: string;
  nameB: string;
  badgeA?: string;
  badgeB?: string;
  rows: ComparisonRow[];
  caption?: string;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  nameA,
  nameB,
  badgeA,
  badgeB,
  rows,
  caption,
}) => {
  const renderCellContent = (val: string | boolean) => {
    if (typeof val === 'boolean') {
      return val ? (
        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
          <Check className="w-4 h-4 text-emerald-600" /> Yes
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 text-slate-600">
          <X className="w-4 h-4 text-slate-500" /> No
        </span>
      );
    }
    return <span className="text-slate-800 font-medium">{val}</span>;
  };

  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th scope="col" className="px-6 py-4 font-bold text-slate-900 w-2/5">
                Key Comparison Factor
              </th>
              <th scope="col" className="px-6 py-4 font-bold text-slate-900 w-3/10 bg-emerald-50/50">
                <div className="flex items-center gap-2">
                  <span>{nameA}</span>
                  {badgeA && (
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-200 text-emerald-900 px-1.5 py-0.5 rounded">
                      {badgeA}
                    </span>
                  )}
                </div>
              </th>
              <th scope="col" className="px-6 py-4 font-bold text-slate-900 w-3/10">
                <div className="flex items-center gap-2">
                  <span>{nameB}</span>
                  {badgeB && (
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-200 text-slate-800 px-1.5 py-0.5 rounded">
                      {badgeB}
                    </span>
                  )}
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-semibold text-slate-900">{row.feature}</div>
                  {row.notes && <div className="text-xs text-slate-600 mt-0.5">{row.notes}</div>}
                </td>
                <td className="px-6 py-4 bg-emerald-50/20">
                  {renderCellContent(row.itemA)}
                </td>
                <td className="px-6 py-4">
                  {renderCellContent(row.itemB)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption && (
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-600">
          {caption}
        </div>
      )}
    </div>
  );
};
