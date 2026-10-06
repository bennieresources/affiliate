import React from 'react';
import { Info } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';

interface AffiliateDisclosureNoticeProps {
  onNavigate?: (path: string) => void;
  compact?: boolean;
}

export const AffiliateDisclosureNotice: React.FC<AffiliateDisclosureNoticeProps> = ({
  onNavigate,
  compact = false,
}) => {
  const handleLinkClick = (e: React.MouseEvent) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate('/affiliate-disclosure');
    }
  };

  if (compact) {
    return (
      <div className="my-4 text-xs text-slate-500 bg-slate-50 border border-slate-200/80 rounded-lg px-3.5 py-2 flex items-center gap-2">
        <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span>
          {siteConfig.disclaimer.short}{' '}
          <a
            href="/affiliate-disclosure"
            onClick={handleLinkClick}
            className="text-slate-700 underline hover:text-emerald-600 font-medium"
          >
            Full Disclosure
          </a>
        </span>
      </div>
    );
  }

  return (
    <div className="my-6 p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-3">
      <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
      <div className="space-y-1">
        <p className="font-semibold text-amber-950">
          Reader Disclosure & Affiliate Transparency
        </p>
        <p className="text-amber-900/90 leading-relaxed">
          {siteConfig.disclaimer.short} Recommendations are provided for comparison and educational context. Please verify current features, eligibility, pricing and terms with each provider.
        </p>
        <div className="pt-1">
          <a
            href="/affiliate-disclosure"
            onClick={handleLinkClick}
            className="font-medium underline hover:text-amber-800"
          >
            Read our full commercial & affiliate disclosure policy →
          </a>
        </div>
      </div>
    </div>
  );
};
