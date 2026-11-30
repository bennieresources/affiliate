import React, { useState, useEffect, useRef } from 'react';
import { Search, X, BookOpen, Wrench, FileText, ArrowRight, CornerDownLeft } from 'lucide-react';
import { allGuides, caseStudiesList } from '../../data/guidesData';
import { matchProducts, categoryName } from '../../data/marketplaceCatalog.js';
import { SearchResult } from '../../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef=useRef<HTMLDivElement>(null);

  useEffect(() => {
    if(!isOpen){setQuery('');return;}
    const previous=document.activeElement as HTMLElement|null;
    const overflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const timer=window.setTimeout(()=>inputRef.current?.focus(),0);
    return()=>{window.clearTimeout(timer);document.body.style.overflow=overflow;previous?.focus();};
  },[isOpen]);
  useEffect(()=>{
    if(!isOpen)return;
    const handler=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){e.preventDefault();onClose();return;}
      if(e.key!=='Tab')return;
      const controls=Array.from<HTMLElement>(dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),a[href],select:not(:disabled),[tabindex="0"]')||[]);
      if(!controls.length)return;
      const first=controls[0],last=controls[controls.length-1];
      if(e.shiftKey&&(document.activeElement===first||!dialogRef.current?.contains(document.activeElement))){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&(document.activeElement===last||!dialogRef.current?.contains(document.activeElement))){e.preventDefault();first.focus();}
    };
    window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler);
  },[isOpen,onClose]);

  if (!isOpen) return null;

  // Build searchable index
  const results: SearchResult[] = [];
  const q = query.trim().toLowerCase();

  if (q.length > 0) {
    // 1. Guides
    allGuides.forEach((g) => {
      if (
        g.title.toLowerCase().includes(q) ||
        g.excerpt.toLowerCase().includes(q) ||
        g.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        results.push({
          id: g.id,
          title: g.title,
          snippet: g.excerpt,
          slug: g.slug.startsWith('/') ? g.slug : `/${g.slug}`,
          category: g.category.replace('-', ' '),
          type: g.slug === 'print-on-demand' ? 'pillar' : 'guide',
        });
      }
    });

    // 2. Tools
    matchProducts({query:q}).forEach(tool=>results.push({id:tool.slug,title:tool.name+' - Tool overview',snippet:tool.summary,slug:'/reviews/'+tool.slug,category:categoryName(tool.category),type:'tool'}));

    // 3. Case Studies
    caseStudiesList.forEach((cs) => {
      if (
        cs.title.toLowerCase().includes(q) ||
        cs.excerpt.toLowerCase().includes(q) ||
        cs.productType.toLowerCase().includes(q)
      ) {
        results.push({
          id: cs.id,
          title: cs.title,
          snippet: cs.excerpt,
          slug: `/${cs.slug}`,
          category: 'Case Study',
          type: 'case-study',
        });
      }
    });
  }

  const handleSelect = (slug: string) => {
    onClose();
    onNavigate(slug);
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        ref={dialogRef} role="dialog" aria-modal="true" aria-label="Search resources" className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header Input */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-200">
          <Search className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            aria-label="Search guides and software"
            placeholder="Search guides, tools, Printify, Etsy, case studies..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={e=>{if(e.key==='Enter'&&results.length){e.preventDefault();handleSelect(results[0].slug);}}}
            className="w-full text-base bg-transparent border-none outline-none placeholder:text-slate-400 text-slate-900"
          />
          {query && (
            <button
              aria-label="Clear search" onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-lg mr-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose} aria-label="Close search"
            className="px-2 py-1 text-xs font-semibold text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
          >
            ESC
          </button>
        </div>

        {/* Search Body */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2">
          {query.trim() === '' ? (
            <div className="py-6 px-2 text-center text-slate-500">
              <p className="text-sm font-medium text-slate-700 mb-3">Popular Searches & Quick Topics</p>
              <div className="flex flex-wrap justify-center gap-2 max-w-md mx-auto">
                {['Printify vs Etsy', 'Desk Mat Case Study', 'Canva to Printify', 'Print on Demand Guide', 'Etsy Pricing Calculator'].map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="px-3 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 px-3 block mb-2">
                Search Results ({results.length})
              </span>
              {results.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.slug)}
                  className="w-full text-left p-3.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all flex items-start gap-3 group"
                >
                  <div className="p-2 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-indigo-100 group-hover:text-indigo-700 transition-colors shrink-0 mt-0.5">
                    {item.type === 'tool' ? (
                      <Wrench className="w-4 h-4" />
                    ) : item.type === 'case-study' ? (
                      <FileText className="w-4 h-4" />
                    ) : (
                      <BookOpen className="w-4 h-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 group-hover:text-indigo-700 transition-colors truncate">
                        {item.title}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                      {item.snippet}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 self-center shrink-0" />
                </button>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-slate-500">
              <p className="text-sm font-semibold text-slate-700">No matching resources found for "{query}"</p>
              <p className="text-xs text-slate-600 mt-1">Try searching for "Printify", "Etsy", "Canva", or "Desk Mat".</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-mono">↵</kbd> to select
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-mono">ESC</kbd> to dismiss
          </span>
        </div>
      </div>
    </div>
  );
};
