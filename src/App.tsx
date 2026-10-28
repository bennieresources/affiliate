import { lazy, Suspense, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { gsap } from 'gsap';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { SearchModal } from './components/common/SearchModal';
import { CookieConsent } from './components/common/CookieConsent';
import { HomeView } from './views/HomeView';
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
import { ClickBankOffersReviewView } from './views/ClickBankOffersReviewView';
import { ProgramLandingPageView } from './views/ProgramLandingPageView';
import { ToolsDirectoryView } from './views/ToolsDirectoryView';
import { ServicesView } from './views/ServicesView';
import { ToolkitView } from './views/ToolkitView';
import { FreePODKitsView } from './views/FreePODKitsView';
import { DigitalProductsView, MiniProductDetailView } from './views/DigitalProductsView';
import { PODProfitCalculatorView } from './views/PODProfitCalculatorView';
import { adminDataService } from './services/adminDataService';
import { getGuideBySlug as getBuiltInGuide, getCaseStudyBySlug } from './data/guidesData';
import { getProgramConfig } from './services/programService';
import { trackingService } from './services/trackingService';
const AdminPortal = lazy(() => import('./views/AdminPortal'));

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });
  const [searchOpen, setSearchOpen] = useState(false);

  // Synchronize browser history
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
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
    // Normalize path
    let normalized = path.startsWith('/') ? path : `/${path}`;
    if (normalized.length > 1 && normalized.endsWith('/')) {
      normalized = normalized.slice(0, -1);
    }

    if (normalized !== currentPath) {
      window.history.pushState({}, '', normalized);
      setCurrentPath(normalized);
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
    const path = currentPath.toLowerCase();
    const cleanSlug = path.replace(/^\//, '');

    // 0. Admin Portal
    if (path === '/admin') {
      
      return (
        <Suspense fallback={<div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">Loading admin…</div>}>
          <AdminPortal onNavigate={navigate} />
        </Suspense>
      );
    }

    if (path === '/clickbank-offers-review') {
      return <ClickBankOffersReviewView />;
    }

    // 1. Home
    if (path === '/' || path === '') {
      return <HomeView onNavigate={navigate} />;
    }

    // 2. Tools & Programs Directory
    if (path === '/tools' || path === '/programs' || path === '/software') {
      return <ToolsDirectoryView onNavigate={navigate} />;
    }

    if (path === '/services') {
      return <ServicesView onNavigate={navigate} />;
    }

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
            key={currentPath}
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
