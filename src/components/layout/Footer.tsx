import React from 'react';
import { ExternalLink, ShieldCheck, Mail, ArrowUpRight } from 'lucide-react';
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
      {/* Upper Footer: Separation notice */}
      <div className="border-b border-slate-800/80 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Independent educational resources for practical online business building.</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Need help building your business website?</span>
            <a
              href={siteConfig.mainBusinessUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-emerald-400 font-semibold inline-flex items-center gap-1 transition-colors underline decoration-slate-600"
            >
              <span>Visit bennietay.com</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-sm">
                B
              </div>
              <span className="font-bold text-white text-lg tracking-tight">
                Bennie Tay <span className="text-slate-400 font-normal">Resources</span>
              </span>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Practical guides and tutorials for building online businesses, print-on-demand stores, Etsy workflows, and creator tools.
            </p>

            <div className="pt-2 text-xs text-slate-400 flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <a href={`mailto:${siteConfig.contactEmail}`} className="hover:text-white underline decoration-slate-700 underline-offset-2 transition-colors">Contact: {siteConfig.contactEmail}</a>
            </div>
          </div>

          {/* Print on Demand Hub */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Print on Demand
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => handleNav('/pod-profit-calculator')} className="text-emerald-300 hover:text-white font-semibold transition-colors">Free Live Profit Calculator</button>
              </li>
              <li>
                <button onClick={() => handleNav('/free-pod-resources')} className="text-emerald-300 hover:text-white font-semibold transition-colors">
                  Free POD Starter Kits
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/products')} className="text-sky-300 hover:text-white font-semibold transition-colors">
                  Digital Product Catalog
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/toolkit')} className="text-sky-300 hover:text-white font-semibold transition-colors">
                  POD Launch & Profit Toolkit
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/print-on-demand')} className="hover:text-white transition-colors">
                  Complete POD Guide
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/print-on-demand/printify-review')} className="hover:text-white transition-colors">
                  Printify Review (2026)
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/print-on-demand/printify-tutorial')} className="hover:text-white transition-colors">
                  Printify Beginner Tutorial
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/print-on-demand/etsy-printify')} className="hover:text-white transition-colors">
                  Connecting Printify to Etsy
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/print-on-demand/canva-to-printify')} className="hover:text-white transition-colors">
                  Canva to Printify Workflow
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/print-on-demand/best-products')} className="hover:text-white transition-colors">
                  Best POD Products to Start
                </button>
              </li>
            </ul>
          </div>

          {/* Topics & Experiments */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Topics & Case Studies
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => handleNav('/ecommerce')} className="hover:text-white transition-colors">
                  Ecommerce & Etsy
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/creator-tools')} className="hover:text-white transition-colors">
                  Creator & Design Tools
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/website-tools')} className="hover:text-white transition-colors">
                  Website & Hosting Tools
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/case-studies/printify-desk-mat')} className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
                  Desk Mat Case Study
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/ecommerce/etsy-pricing-strategy')} className="hover:text-white transition-colors">
                  Etsy Pricing Formula
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/guides')} className="hover:text-white transition-colors">
                  All Guides & Tutorials
                </button>
              </li>
            </ul>
          </div>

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
