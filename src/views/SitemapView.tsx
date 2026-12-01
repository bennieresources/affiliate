import {businessLaunchKits,launchKitPath} from '../data/businessLaunchKits.js';
import React from 'react';
import { motion } from 'motion/react';
import { FileText, ChevronRight } from 'lucide-react';
import { marketplacePages } from '../data/marketplaceCatalog.js';
import { SeoHead } from '../components/common/SeoHead';


export const SitemapView: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const links = [
    { name: 'Home', path: '/' },
    {name:'Business Launch Kits',path:'/launch-kits'},
    ...businessLaunchKits.map(k=>({name:k.title,path:launchKitPath(k.slug)})),
    { name: 'Free Resource Workbench', path: '/resource-centre' },
    { name: 'Compare Business Software', path: '/compare' },
    { name: 'Business Software Buying Guides', path: '/decisions' },
    { name: 'Software Stack Cost Calculator', path: '/stack-calculator' },
    { name: 'Print on Demand Hub', path: '/print-on-demand' },
    { name: 'All Tools Directory', path: '/tools' },
    { name: 'Compare up to four tools', path: '/compare-tools' },
    { name: 'Verified software offers', path: '/deals' },
    ...marketplacePages().filter(p=>!p.noindex).map(p=>({name:p.title,path:'/'+p.path})),
    { name: 'Ecommerce Tools', path: '/ecommerce' },
    { name: 'Creator Tools', path: '/creator-tools' },
    { name: 'Website Tools', path: '/website-tools' },
    { name: 'Hostinger Hosting Guide', path: '/hostinger' },
    { name: 'All Guides', path: '/guides' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
    { name: 'Affiliate Disclosure', path: '/affiliate-disclosure' },
    { name: 'Privacy Policy', path: '/privacy' },
    { name: 'Terms of Service', path: '/terms' },
    { name: 'Cookie Policy', path: '/cookie-policy' }
  ];

  return (
    <div className="w-full max-w-4xl mx-auto px-6 py-12 md:py-24">
      <SeoHead title="Website sitemap" canonicalPath="/sitemap" />
      <div className="mb-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-sm font-semibold mb-6">
          <FileText className="w-4 h-4 text-indigo-500" />
          <span>Navigation</span>
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 font-display tracking-tight">
          Sitemap
        </h1>
      </div>

      <div className="grid gap-4 max-w-2xl">
        {links.map((link, idx) => (
          <a
            key={idx}
            href={link.path}
            onClick={(e) => { e.preventDefault(); onNavigate(link.path); }}
            className="flex items-center justify-between p-4 bg-white rounded-xl shadow-sm border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all group"
          >
            <span className="font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">{link.name}</span>
            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
          </a>
        ))}
      </div>
    </div>
  );
};
