import React from 'react';
import { ShieldCheck, Mail } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const handleNav = (path: string) => {
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-950 text-slate-400 text-sm border-t border-slate-800">
      <div className="border-b border-slate-800 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-300">
          Practical, independent POD workbooks and provider comparisons. Choose the relevant guide or product—no required add-ons.
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-sm">
                B
              </div>
              <span className="font-bold text-white text-lg tracking-tight">
                Bennie Tay <span className="text-slate-400 font-normal">Resources</span>
              </span>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Choose one useful outcome: an editable seller workbook or a considered review of POD and ecommerce software.
            </p>

            <div className="pt-2 text-xs text-slate-400 flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <a href={`mailto:${siteConfig.contactEmail}`} className="hover:text-white underline decoration-slate-700 underline-offset-2 transition-colors">Contact: {siteConfig.contactEmail}</a>
            </div>
          </div>

          <nav aria-label="Digital product links" className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Buy a seller workbook</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="/products" className="text-sky-300 font-semibold hover:text-white">Compare all paid workbooks</a></li>
              <li><a href="/products/etsy-pod-pricing" className="hover:text-white">$29 Etsy & POD Pricing Pack</a></li>
              <li><a href="/products/pod-pinterest-system" className="hover:text-white">$39 Pinterest Conversion System</a></li>
              <li><a href="/products/pod-launch-qa" className="hover:text-white">$49 POD Launch QA System</a></li>
              <li><a href="/toolkit" className="hover:text-white">$79 Complete Operating Kit</a></li>
              <li><a href="/pod-profit-calculator" className="hover:text-white">Free profit calculator</a></li>
              <li><a href="/free-pod-resources" className="hover:text-white">Free starter kits</a></li>
            </ul>
          </nav>

          <nav aria-label="Affiliate and software review links" className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Compare software</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="/tools" className="text-sky-300 font-semibold hover:text-white">All software reviews</a></li>
              <li><a href="/printify" className="hover:text-white">Printify review</a></li>
              <li><a href="/printful" className="hover:text-white">Printful review</a></li>
              <li><a href="/shopify" className="hover:text-white">Shopify review</a></li>
              <li><a href="/print-on-demand" className="hover:text-white">Print-on-demand tutorial</a></li>
              <li><a href="/guides" className="hover:text-white">More guides and comparisons</a></li>
            </ul>
          </nav>

          {/* Trust & Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Trust & Legal
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => handleNav('/about')} className="hover:text-white transition-colors">
                  About Bennie Tay
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/contact')} className="hover:text-white transition-colors">
                  Contact & Feedback
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/affiliate-disclosure')} className="hover:text-white transition-colors">
                  Affiliate Disclosure
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/privacy')} className="hover:text-white transition-colors">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/terms')} className="hover:text-white transition-colors">
                  Terms of Service
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/sitemap')} className="hover:text-white transition-colors">
                  HTML Sitemap
                </button>
              </li>
              <li>
                <button onClick={() => {
                  localStorage.removeItem('cookie-consent');
                  window.location.reload();
                }} className="hover:text-white transition-colors">
                  Cookie Preferences
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Affiliate Disclosure callout */}
        <div className="mt-12 pt-8 border-t border-slate-800 text-xs text-slate-400 space-y-3">
          <div className="flex items-start gap-2 max-w-4xl">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <span className="font-semibold text-slate-300">Affiliate Disclaimer:</span> {siteConfig.disclaimer.short}{' '}
              Recommendations are provided for comparison and editorial context. Features, availability, terms and pricing can change; verify details with each provider. Read our{' '}
              <button
                onClick={() => handleNav('/affiliate-disclosure')}
                className="text-slate-300 underline hover:text-white"
              >
                Affiliate Disclosure Policy
              </button>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-900 text-slate-400">
            <p>© {new Date().getFullYear()} Bennie Tay. All rights reserved.</p>
            <p className="font-mono text-[11px]">resources.bennietay.com</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
