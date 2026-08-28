import React from 'react';
import { siteConfig } from '../../config/siteConfig';
import { Compass, ExternalLink } from 'lucide-react';

interface AuthorBoxProps {
  showMainSiteLink?: boolean;
}

export const AuthorBox: React.FC<AuthorBoxProps> = ({ showMainSiteLink = true }) => {
  const { author, mainBusinessUrl } = siteConfig;

  return (
    <div className="my-10 p-6 bg-slate-50 border border-slate-200 rounded-2xl">
      <div className="flex flex-col sm:flex-row items-start gap-4">
        {/* Avatar badge */}
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white flex items-center justify-center font-bold text-xl shrink-0 shadow-sm">
          {author.name.split(' ').map((n) => n[0]).join('')}
        </div>

        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-bold text-slate-900">{author.name}</h4>
              <p className="text-xs font-medium text-slate-500">{author.role}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              <Compass className="w-3 h-3" /> Practical Testing & Case Studies
            </span>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            {author.bio}
          </p>

          {showMainSiteLink && (
            <div className="pt-2 text-xs text-slate-500 flex items-center gap-1">
              <span>Need custom website development for your brand?</span>
              <a
                href={mainBusinessUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-slate-800 hover:text-emerald-600 inline-flex items-center gap-0.5 underline decoration-slate-300"
              >
                <span>Visit bennietay.com</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
