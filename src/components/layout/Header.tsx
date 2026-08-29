import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Menu, 
  X, 
  Layers, 
  ShoppingBag, 
  Palette, 
  Globe, 
  BookOpen, 
  User, 
  ChevronRight,
  ExternalLink,
  Shield
} from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenSearch: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentPath, onNavigate, onOpenSearch }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Print on Demand', path: '/print-on-demand', badge: 'Hub' },
    { label: 'Tools', path: '/tools' },
    { label: 'Services', path: '/services' },
    { label: 'Ecommerce', path: '/ecommerce' },
    { label: 'Creator Tools', path: '/creator-tools' },
    { label: 'Website Tools', path: '/website-tools' },
    { label: 'Guides', path: '/guides' },
    { label: 'About', path: '/about' },
  ];

  const handleNav = (path: string) => {
    onNavigate(path);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-2xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand Logo */}
          <button
            id="nav-brand-logo"
            onClick={() => handleNav('/')}
            className="flex items-center gap-2.5 text-left group focus:outline-none"
          >
            <motion.div 
              whileHover={{ rotate: 5, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center font-black text-base shadow-sm group-hover:shadow-indigo-500/20 transition-all"
            >
              B
            </motion.div>
            <div className="flex flex-col">
              <span className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight tracking-tight group-hover:text-indigo-600 transition-colors truncate max-w-[140px] sm:max-w-none">
                Bennie Tay <span className="font-medium text-slate-500">Resources</span>
              </span>
              <span className="hidden sm:block text-[10px] font-mono font-medium text-slate-500 tracking-wider">
                resources.bennietay.com
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5" aria-label="Main Navigation">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <button
                  key={link.path}
                  onClick={() => handleNav(link.path)}
                  className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all relative ${
                    active
                      ? 'text-indigo-600 bg-indigo-50/90 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }`}
                >
                  <span className="relative z-10">{link.label}</span>
                  {link.badge && (
                    <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 rounded-md">
                      {link.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Actions: Search + Admin Quick Link + Mobile Menu Button */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              id="header-search-btn"
              onClick={onOpenSearch}
              aria-label="Search resources"
              className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium text-slate-500 bg-slate-100/90 hover:bg-slate-200/80 rounded-full border border-slate-200/80 transition-all shadow-2xs cursor-pointer hover:border-slate-300"
            >
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Search resources...</span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white rounded-full border border-slate-200 text-slate-400">
                ⌘K
              </kbd>
            </button>

            <button
              onClick={() => handleNav('/admin')}
              title="Open Admin Control Room (Firebase Auth Protected)"
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-indigo-700 bg-slate-100/90 hover:bg-indigo-50 rounded-full border border-slate-200/80 transition-all cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-indigo-600" />
              <span>Admin</span>
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu with AnimatePresence */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden border-t border-slate-200 bg-white/95 backdrop-blur-xl shadow-xl overflow-hidden"
          >
            <div className="px-4 pt-3 pb-6 space-y-1">
              {navLinks.map((link) => {
                const active = isActive(link.path);
                return (
                  <button
                    key={link.path}
                    onClick={() => handleNav(link.path)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                      active
                        ? 'bg-indigo-50 text-indigo-800 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span>{link.label}</span>
                      {link.badge && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 rounded">
                          {link.badge}
                        </span>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                );
              })}

              <button
                onClick={() => handleNav('/admin')}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold text-indigo-700 bg-indigo-50/50 border border-indigo-100"
              >
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-indigo-600" />
                  <span>Admin Panel (Firebase Auth)</span>
                </div>
                <ChevronRight className="w-4 h-4 text-indigo-400" />
              </button>

              {/* Main Agency business link notice */}
              <div className="pt-4 mt-4 border-t border-slate-100">
                <a
                  href={siteConfig.mainBusinessUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-4 py-2.5 text-xs text-slate-500 hover:text-slate-800 bg-slate-50 rounded-xl"
                >
                  <span>Looking for custom website services?</span>
                  <span className="font-semibold text-slate-700 flex items-center gap-1">
                    bennietay.com <ExternalLink className="w-3 h-3" />
                  </span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
