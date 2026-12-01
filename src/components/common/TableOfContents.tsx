import React, { useState } from 'react';
import { List, ChevronDown, ChevronUp } from 'lucide-react';
import { TableOfContentsItem } from '../../types';

interface TableOfContentsProps {
  items: TableOfContentsItem[];
}

export const TableOfContents: React.FC<TableOfContentsProps> = ({ items }) => {
  const [isOpen, setIsOpen] = useState(true);

  if (!items || items.length === 0) {
    return null;
  }

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -80; // offset for sticky navbar
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      // update hash without jumping
      window.history.pushState(null, '', `#${id}`);
    }
  };

  return (
    <div className="my-8 p-5 bg-slate-50 border border-slate-200 rounded-2xl">
      <button type="button" aria-expanded={isOpen} aria-controls="article-toc" className="flex w-full items-center justify-between text-left cursor-pointer select-none" onClick={() => setIsOpen(v => !v)}>
        <span className="flex items-center gap-2 font-bold text-slate-900 text-sm sm:text-base">
          <List className="w-4 h-4 text-emerald-600" />
          <span>In This Guide (Table of Contents)</span>
        </span>
        <span aria-hidden="true" className="text-slate-500 hover:text-slate-700 p-1">
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {isOpen && (
        <nav id="article-toc" aria-label="Table of contents" className="mt-4 pt-3 border-t border-slate-200/60">
          <ul className="space-y-2">
            {items.map((item) => (
              <li 
                key={item.id}
                className={item.level === 3 ? 'ml-4 text-xs' : 'text-sm'}
              >
                <a
                  href={`#${item.id}`}
                  onClick={(e) => handleScrollTo(e, item.id)}
                  className="text-slate-700 hover:text-emerald-600 transition-colors flex items-center gap-1.5 py-0.5 leading-snug"
                >
                  <span className="text-emerald-500 text-xs font-mono">•</span>
                  <span>{item.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
};
