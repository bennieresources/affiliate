import React, { lazy, Suspense, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { gsap } from 'gsap';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { SearchModal } from './components/common/SearchModal';
import { CookieConsent } from './components/common/CookieConsent';
import { MarketplaceView } from './views/MarketplaceView';
import { marketplacePages, normalizeMarketplacePath } from './data/marketplaceCatalog.js';
import { HomeView } from './views/HomeView';
import { HostingerView } from './views/HostingerView';
import { DecisionHubView } from './views/DecisionHubView';
import { BuyingGuidesView } from './views/BuyingGuidesView';
import { PrintOnDemandHubView } from './views/PrintOnDemandHubView';
import { CategoryView } from './views/CategoryView';
import { ArticleView } from './views/ArticleView';
import { CaseStudyView } from './views/CaseStudyView';
import { AboutView } from './views/AboutView';
import { ContactView } from './views/ContactView';
import { AffiliateDisclosureView } from './views/AffiliateDisclosureView';
import { PrivacyPolicyView } from './views/PrivacyPolicyView';
import { TermsOfServiceView } from './views/TermsOfServiceView';
import { CookiePolicyView } from './views/CookiePolicyView';
import { SitemapView } from './views/SitemapView';
import { NotFoundView } from './views/NotFoundView';
const AdminView = lazy(() => import('./views/AdminView').then(({ AdminView }) => ({ default: AdminView })));
import { ProgramLandingPageView } from './views/ProgramLandingPageView';
import { ToolsDirectoryView } from './views/ToolsDirectoryView';
import { ServicesView } from './views/ServicesView';
import { ToolkitView } from './views/ToolkitView';
import { FreePODKitsView } from './views/FreePODKitsView';
import { DigitalProductsView, MiniProductDetailView } from './views/DigitalProductsView';
import { PODProfitCalculatorView } from './views/PODProfitCalculatorView';
import { CommercialCalculatorsView, calculatorDefinitions } from './views/CommercialCalculatorsView';
import { adminDataService } from './services/adminDataService';
import { getGuideBySlug as getBuiltInGuide, getCaseStudyBySlug } from './data/guidesData';
import { getProgramConfig } from './services/programService';
import { trackingService } from './services/trackingService';
import { Shield } from 'lucide-react';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged } from 'firebase/auth';
import { auth } from './services/firebaseClient';

const AdminAuth = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // The server is the source of truth for admin authorization. Do not
        // trust a client-side email allowlist, even as a convenience check.
        try {
          const token = await user.getIdToken();
          // Authorization should not wait for the full admin dataset or hang indefinitely.
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 15000);
          let res: Response;
          try {
            res = await fetch('/api/admin/verify', {
              headers: { 'Authorization': 'Bearer ' + token },
              signal: controller.signal,
              cache: 'no-store',
            });
          } finally {
            clearTimeout(timeout);
          }
          const body = await res.json().catch(() => ({}));
          if (res.ok) {
            setIsAuthenticated(true);
            setError('');
          } else {
            setIsAuthenticated(false);
            if (res.status === 401) {
              await auth.signOut();
              setError('Your admin session expired or is invalid. Sign in again.');
            } else if (res.status === 403) {
              await auth.signOut();
              setError('This Google account is not authorized for the admin portal.');
            } else if (res.status === 503) {
              setError(body?.error || 'The backend database/authentication service is unavailable. Check Firebase Admin configuration.');
            } else {
              setError(body?.error || `Admin verification failed with server status ${res.status}.`);
            }
          }
        } catch (e: any) {
          setIsAuthenticated(false);
          setError(e?.message || 'Unable to verify admin access. Please retry.');
        }
      } else {
        setIsAuthenticated(false);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
      setLoading(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-slate-900 flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full" /></div>;

  if (isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-slate-900 p-4">
      <form onSubmit={handleLogin} className="bg-white p-8 rounded-3xl shadow-xl max-w-sm w-full space-y-6">
        <div className="text-center space-y-2">
          <Shield className="w-10 h-10 text-indigo-600 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-900">Admin Access Required</h2>
          <p className="text-xs text-slate-500">Authorized Google account required</p>
        </div>
        <div className="space-y-4">
          
          {error && <p className="text-xs text-red-500 font-medium text-center">{error}</p>}
          <button type="submit" disabled={loading} className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-bold text-sm transition-colors cursor-pointer">
            {loading ? 'Authenticating...' : 'Secure Login'}
          </button>
        </div>
      </form>
    </div>
  );
};


export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return normalizeMarketplacePath(window.location.pathname);
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [routeSearch,setRouteSearch]=useState(()=>window.location.search);

  // Synchronize browser history
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizeMarketplacePath(window.location.pathname));
      setRouteSearch(window.location.search);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // GA4 Initialization & Page View Tracking
  useEffect(() => {
    trackingService.initGA4();
  }, []);

  useEffect(() => {
    trackingService.initAnalytics();
    if (!currentPath.toLowerCase().startsWith('/admin')) {
      trackingService.trackPageView(currentPath);
    }
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const page = document.querySelector('[data-page-content]');
      if (page) gsap.fromTo(page, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .42, ease: 'power2.out', overwrite: true });
    }
  }, [currentPath]);

  const navigate = (path: string) => {
    const destination = new URL(path.startsWith('/') ? path : '/'+path,window.location.origin);
    if(destination.origin!==window.location.origin)return;
    const normalized=normalizeMarketplacePath(destination.pathname);
    const next=normalized+destination.search+destination.hash;
    if(next!==window.location.pathname+window.location.search+window.location.hash){
      window.history.pushState({},'',next);
      setCurrentPath(normalized);setRouteSearch(destination.search);
      if(destination.hash){requestAnimationFrame(()=>document.getElementById(destination.hash.slice(1))?.scrollIntoView());}
      else window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    }
  };

  // Keyboard shortcut for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isAdminRoute = currentPath.toLowerCase() === '/admin';

  // Router logic
  const renderCurrentView = () => {
    const path = normalizeMarketplacePath(currentPath);
    const cleanSlug = path.replace(/^\//, '');

    // 0. Admin Portal
    if (path === '/admin') {
      
      return <AdminAuth><Suspense fallback={<div role="status" className="min-h-screen bg-slate-900 text-slate-300 flex items-center justify-center">Loading admin control center…</div>}><AdminView onNavigate={navigate} /></Suspense></AdminAuth>;
    }

    // 1. Home
    if (path === '/' || path === '') {
      return <HomeView onNavigate={navigate} />;
    }

    if (marketplacePages().some(p=>'/'+p.path===path)) return <MarketplaceView path={path}/>;
    if (path === '/hostinger') return <HostingerView onNavigate={navigate} />;
    if (path === '/decisions') return <BuyingGuidesView />;
    if (path.startsWith('/decisions/')) return <BuyingGuidesView slug={path.slice('/decisions/'.length)} />;
    if (path === '/compare' || path === '/business-software') { const pair=new URLSearchParams(window.location.search).get('pair'); return pair&&pair!=='highlevel-systeme' ? <MarketplaceView path="/compare-tools"/> : <DecisionHubView onNavigate={navigate} mode="compare" />; }
    if (path === '/stack-calculator') return <DecisionHubView onNavigate={navigate} mode="calculator" />;

    // 2. Tools & Programs Directory
    if (path === '/tools' || path === '/programs' || path === '/software') {
      return <ToolsDirectoryView onNavigate={navigate} />;
    }

    if (path === '/services') {
      return <ServicesView onNavigate={navigate} />;
    }

    if (path === '/calculators') return <CommercialCalculatorsView />;
    if (calculatorDefinitions.some(d => d.slug === cleanSlug)) return <CommercialCalculatorsView slug={cleanSlug} />;
    if (path === '/pod-profit-calculator') {
      return <PODProfitCalculatorView onNavigate={navigate} />;
    }
    if (path === '/products') {
      return <DigitalProductsView onNavigate={navigate} />;
    }
    if (path.startsWith('/products/')) {
      return <MiniProductDetailView slug={path.slice('/products/'.length)} onNavigate={navigate} />;
    }
    if (path === '/toolkit') {
      return <ToolkitView onNavigate={navigate} />;
    }
    if (path === '/free-pod-resources') {
      return <FreePODKitsView onNavigate={navigate} />;
    }

    // 3. Dedicated Affiliate Program Landing Pages (/printify, /canva, /etsy, /placeit, /erank, /shopify)
    const program = getProgramConfig(cleanSlug);
    if (program) {
      return <ProgramLandingPageView program={program} onNavigate={navigate} />;
    }

    // 4. Print on Demand Pillar Hub
    if (path === '/print-on-demand') {
      return <PrintOnDemandHubView onNavigate={navigate} />;
    }

    // 5. Category Views
    if (path === '/ecommerce') {
      return <CategoryView categoryId="ecommerce" onNavigate={navigate} />;
    }
    if (path === '/creator-tools') {
      return <CategoryView categoryId="creator-tools" onNavigate={navigate} />;
    }
    if (path === '/website-tools') {
      return <CategoryView categoryId="website-tools" onNavigate={navigate} />;
    }
    if (path === '/guides') {
      return <CategoryView categoryId="all" onNavigate={navigate} />;
    }

    // 6. Case Studies
    if (path.startsWith('/case-studies/')) {
      const csSlug = path.replace(/^\/+/, '');
      if (getCaseStudyBySlug(csSlug)) {
        return <CaseStudyView onNavigate={navigate} />;
      }
    }

    // 7. Static & Legal Pages
    if (path === '/about') {
      return <AboutView onNavigate={navigate} />;
    }
    if (path === '/contact') {
      return <ContactView onNavigate={navigate} />;
    }
    if (path === '/affiliate-disclosure') {
      return <AffiliateDisclosureView onNavigate={navigate} />;
    }
    if (path === '/sitemap') {
      return <SitemapView onNavigate={navigate} />;
    }
    if (path === '/privacy') {
      return <PrivacyPolicyView onNavigate={navigate} />;
    }
    if (path === '/terms') {
      return <TermsOfServiceView onNavigate={navigate} />;
    }
    if (path === '/cookie-policy') {
      return <CookiePolicyView onNavigate={navigate} />;
    }

    // 8. Article/Guide pages by Slug (dynamically checks storage)
    const guide = adminDataService.getGuideBySlug(cleanSlug) || getBuiltInGuide(cleanSlug);
    if (guide) {
      return <ArticleView slug={cleanSlug} onNavigate={navigate} />;
    }

    // 9. Fallback: Not found
    return <NotFoundView onNavigate={navigate} />;
  };

  return (
    <div className={`min-h-screen flex flex-col relative ${isAdminRoute ? 'site-admin bg-slate-900 text-slate-100' : 'site-public'}`}>
      
      {/* Top Navigation (hidden in full admin mode for clean console aesthetic) */}
      {!isAdminRoute && (
        <Header
          currentPath={currentPath}
          onNavigate={navigate}
          onOpenSearch={() => setSearchOpen(true)}
        />
      )}

      {/* Main Animated Content Area */}
      <main className="flex-1 w-full relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPath+routeSearch}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full"
            data-page-content
          >
            {renderCurrentView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer (hidden in admin mode) */}
      {!isAdminRoute && <Footer onNavigate={navigate} />}

      <CookieConsent onNavigate={navigate} />
      {/* Search Modal */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
      />
    </div>
  );
}
