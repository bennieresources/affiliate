import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Check, Sparkles, Layers, Palette, ShoppingBag, Globe, Copy } from 'lucide-react';
import { ToolConfig } from '../../types';
import { getEffectiveToolUrl } from '../../config/affiliateConfig';
import { trackAffiliateClick } from '../../utils/tracking';
import { usePartnerAvailability } from '../../hooks/usePartnerAvailability';

interface ToolCardProps {
  tool: ToolConfig;
  trackingPlacement?: string;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool, trackingPlacement = 'tool-card' }) => {
  const [copied, setCopied] = useState(false);
  const { active: hasVerifiedPartner } = usePartnerAvailability(tool.slug);
  const destinationUrl = getEffectiveToolUrl(tool.slug, trackingPlacement);

  const handleClick = () => {
    trackAffiliateClick(tool.slug, trackingPlacement, undefined, hasVerifiedPartner);
  };

  const handleCopyLink = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(destinationUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div 
      id={`tool-card-${tool.slug}`}
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      whileHover={{ y: -5, transition: { duration: 0.25, ease: 'easeOut' } }}
      className="flex flex-col justify-between p-6 sm:p-7 bg-white border border-slate-200/90 rounded-3xl shadow-2xs hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/5 transition-all group relative overflow-hidden"
    >
      {/* Ambient hover glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full blur-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3.5">
            <motion.div 
              whileHover={{ rotate: 4, scale: 1.05 }}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white flex items-center justify-center font-black text-base shadow-sm group-hover:from-indigo-600 group-hover:to-purple-600 transition-all"
            >
              {tool.logoText ? tool.logoText.slice(0, 2).toUpperCase() : tool.name.slice(0, 2)}
            </motion.div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {tool.name}
                </h3>
                {tool.badge && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100/80">
                    {tool.badge}
                  </span>
                )}
              </div>
              <span className="text-xs font-semibold text-slate-400 capitalize">
                {tool.category.replace('-', ' ')}
              </span>
            </div>
          </div>

          <button
            onClick={handleCopyLink}
            title="Copy clean referral link"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors opacity-0 group-hover:opacity-100"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        {/* Tagline & Description */}
        <p className="text-sm font-bold text-slate-900 mb-2 leading-snug">
          {tool.tagline}
        </p>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
          {tool.description}
        </p>

        {/* Best For Box */}
        <div className="p-3.5 bg-slate-50 border border-slate-100/90 rounded-2xl mb-4 text-xs text-slate-700 leading-relaxed">
          <span className="font-bold text-slate-900 block mb-0.5">Best For:</span>
          {tool.bestFor}
        </div>

        {/* Key Features */}
        {tool.keyFeatures && tool.keyFeatures.length > 0 && (
          <div className="mb-6 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Key Highlights</span>
            {tool.keyFeatures.slice(0, 3).map((feat, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                <div className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
                <span className="font-medium">{feat}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer & CTA */}
      <div className="pt-4 border-t border-slate-100 flex flex-col gap-2 relative z-10">
        <motion.a
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          href={destinationUrl}
          target="_blank"
          rel={hasVerifiedPartner ? 'sponsored nofollow noopener noreferrer' : 'noopener noreferrer'}
          onClick={handleClick}
          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
            hasVerifiedPartner
              ? 'bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white shadow-xs hover:shadow-indigo-500/10' 
              : 'bg-slate-100 hover:bg-slate-200 text-slate-900'
          }`}
        >
          <span>{tool.ctaText}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </motion.a>

        <div className="flex items-center justify-between text-[11px] text-slate-400 px-1 font-medium">
          <span>{tool.pricingSummary.split('.')[0]}</span>
          <span className="text-slate-500 font-semibold">{hasVerifiedPartner ? 'Verified affiliate referral' : 'Official direct link unless a partner is verified'}</span>
        </div>
      </div>
    </motion.div>
  );
};
