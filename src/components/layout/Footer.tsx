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
              Practical guides for people building an online business. Research, worked examples, useful tools and editable workbooks.
            </p>

            <div className="pt-2 text-xs text-slate-400 flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <a href={`mailto:${siteConfig.contactEmail}`} className="hover:text-white underline decoration-slate-700 underline-offset-2 transition-colors">Contact: {siteConfig.contactEmail}</a>
            </div>
          </div>

          {/* Commercial software decision pages */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Business Software</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="/compare?pair=highlevel-systeme" className="hover:text-white">HighLevel vs Systeme.io</a></li>
              <li><a href="/compare?pair=pod-platforms" className="hover:text-white">Printify vs Printful</a></li>
              <li><a href="/tools" className="hover:text-white">Software Directory</a></li><li><a href="/find-tools">Software finder</a></li><li><a href="/compare-tools">Compare tools</a></li><li><a href="/stacks">Business stacks</a></li><li><a href="/deals">Verified offers</a></li>
              <li><a href="/decisions" className="hover:text-white">Software Buying Guides</a></li>
              <li><a href="/guides" className="hover:text-white">All Guides</a></li><li><a href="/learn">Published playbooks</a></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Free Planning Tools</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="/stack-calculator" className="text-emerald-300 hover:text-white">Software Cost Calculator</a></li>
              <li><a href="/downloads/software-stack-planner.csv" className="hover:text-white">Download Software Budget Sheet</a></li>
              <li><a href="/pod-profit-calculator" className="hover:text-white">POD Profit Calculator</a></li>
              <li><a href="/launch-kits">Business launch kits</a></li><li><a href="/resource-centre">Free resource workbench</a></li><li><a href="/free-pod-resources" className="hover:text-white">POD Starter Resources</a></li>
              <li><a href="/products" className="hover:text-white">Seller Workbooks</a></li>
              <li><a href="/toolkit" className="hover:text-white">POD Operating Kit</a></li>
            </ul>
          </div>

          {/* About & policies */}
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
            <p className="text-[11px]"><a href="/admin">Publisher sign-in</a> · resources.bennietay.com</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
