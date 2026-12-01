import React, { lazy, Suspense, useState, useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
const SearchModal = lazy(() => import('./components/common/SearchModal').then(m => ({default:m.SearchModal})));
import { CookieConsent } from './components/common/CookieConsent';
const MarketplaceView = lazy(() => import('./views/MarketplaceView').then(m => ({ default: m.MarketplaceView })));
import { marketplacePages, normalizeMarketplacePath } from './data/marketplaceCatalog.js';
import { HomeView } from './views/HomeView';
const BusinessLaunchView = lazy(() => import('./views/BusinessLaunchView').then(m=>({default:m.BusinessLaunchView})));
const ResourceWorkbenchView = lazy(() => import('./views/ResourceWorkbenchView').then(m=>({default:m.ResourceWorkbenchView})));
const HostingerView = lazy(() => import('./views/HostingerView').then(m => ({ default: m.HostingerView })));
const DecisionHubView = lazy(() => import('./views/DecisionHubView').then(m => ({ default: m.DecisionHubView })));
const BuyingGuidesView = lazy(() => import('./views/BuyingGuidesView').then(m => ({ default: m.BuyingGuidesView })));
const PrintOnDemandHubView = lazy(() => import('./views/PrintOnDemandHubView').then(m => ({ default: m.PrintOnDemandHubView })));
const CategoryView = lazy(() => import('./views/CategoryView').then(m => ({ default: m.CategoryView })));
const ArticleView = lazy(() => import('./views/ArticleView').then(m => ({ default: m.ArticleView })));
const CaseStudyView = lazy(() => import('./views/CaseStudyView').then(m => ({ default: m.CaseStudyView })));
const AboutView = lazy(() => import('./views/AboutView').then(m => ({ default: m.AboutView })));
const ContactView = lazy(() => import('./views/ContactView').then(m => ({ default: m.ContactView })));
const AffiliateDisclosureView = lazy(() => import('./views/AffiliateDisclosureView').then(m => ({ default: m.AffiliateDisclosureView })));
const PrivacyPolicyView = lazy(() => import('./views/PrivacyPolicyView').then(m => ({ default: m.PrivacyPolicyView })));
const TermsOfServiceView = lazy(() => import('./views/TermsOfServiceView').then(m => ({ default: m.TermsOfServiceView })));
const CookiePolicyView = lazy(() => import('./views/CookiePolicyView').then(m => ({ default: m.CookiePolicyView })));
const SitemapView = lazy(() => import('./views/SitemapView').then(m => ({ default: m.SitemapView })));
const NotFoundView = lazy(() => import('./views/NotFoundView').then(m => ({ default: m.NotFoundView })));
const AdminAuth = lazy(() => import('./components/admin/AdminAuth').then(m => ({default:m.AdminAuth})));
const AdminView = lazy(() => import('./views/AdminView').then(({ AdminView }) => ({ default: AdminView })));
const ProgramLandingPageView = lazy(() => import('./views/ProgramLandingPageView').then(m => ({ default: m.ProgramLandingPageView })));
const ToolsDirectoryView = lazy(() => import('./views/ToolsDirectoryView').then(m => ({ default: m.ToolsDirectoryView })));
const ServicesView = lazy(() => import('./views/ServicesView').then(m => ({ default: m.ServicesView })));
const ToolkitView = lazy(() => import('./views/ToolkitView').then(m => ({ default: m.ToolkitView })));
const FreePODKitsView = lazy(() => import('./views/FreePODKitsView').then(m => ({ default: m.FreePODKitsView })));
const DigitalProductsView = lazy(() => import('./views/DigitalProductsView').then(m => ({ default: m.DigitalProductsView })));
const MiniProductDetailView = lazy(() => import('./views/DigitalProductsView').then(m => ({ default: m.MiniProductDetailView })));
const PODProfitCalculatorView = lazy(() => import('./views/PODProfitCalculatorView').then(m => ({ default: m.PODProfitCalculatorView })));
import { calculatorDefinitions } from './data/calculatorDefinitions';
const CommercialCalculatorsView = lazy(() => import('./views/CommercialCalculatorsView').then(m => ({ default: m.CommercialCalculatorsView })));
import { adminDataService } from './services/adminDataService';
import { getGuideBySlug as getBuiltInGuide, getCaseStudyBySlug } from './data/guidesData';
import { getProgramConfig } from './services/programService';
import { trackingService } from './services/trackingService';

function RouteLoading({admin=false}:{admin?:boolean}) {
 return <div role="status" aria-live="polite" className={'route-loading'+(admin?' route-loading-admin':'')}><span className="route-loading-spinner" aria-hidden="true"/>Loading page…</div>;
}
class RouteErrorBoundary extends React.Component<{children:React.ReactNode},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(error:unknown){console.error('Unable to load route',error);}
 render(){return this.state.failed?<section className="route-loading" role="alert"><h2>Unable to load this page.</h2><p>Check your connection and reload to try again.</p><button type="button" className="market-primary" onClick={()=>window.location.reload()}>Reload page</button></section>:this.props.children;}
}
export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return normalizeMarketplacePath(window.location.pathname);
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [,refreshSettings]=useState(0);
  useEffect(()=>{const refresh=()=>refreshSettings(v=>v+1);window.addEventListener('public-settings-ready',refresh);return()=>window.removeEventListener('public-settings-ready',refresh);},[]);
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
    if (path === '/launch-kits') return <BusinessLaunchView />;
    if (path.startsWith('/launch-kits/')) return <BusinessLaunchView key={path} slug={path.slice('/launch-kits/'.length)} />;
    if (path === '/resource-centre') return <ResourceWorkbenchView />;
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
      
      {!isAdminRoute && <a href="#main-content" className="public-skip-link">Skip to content</a>}
      {/* Top Navigation (hidden in full admin mode for clean console aesthetic) */}
      {!isAdminRoute && (
        <Header
          currentPath={currentPath}
          onNavigate={navigate}
          onOpenSearch={() => setSearchOpen(true)}
        />
      )}

      {/* Main Animated Content Area */}
      <main className="flex-1 w-full relative" id="main-content" tabIndex={-1}>
        <RouteErrorBoundary key={currentPath+routeSearch}>
          <Suspense fallback={<RouteLoading admin={isAdminRoute}/>}>
            <div className="w-full h-full route-enter" key={currentPath+routeSearch} data-page-content>
              {renderCurrentView()}
            </div>
          </Suspense>
        </RouteErrorBoundary>
      </main>

      {/* Footer (hidden in admin mode) */}
      {!isAdminRoute && <Footer onNavigate={navigate} />}

      <CookieConsent onNavigate={navigate} />
      {/* Search Modal */}
      {searchOpen && <RouteErrorBoundary key="search"><Suspense fallback={<div className="route-search-loading" role="status"><button type="button" onClick={()=>setSearchOpen(false)}>Loading search… · Close</button></div>}><SearchModal isOpen onClose={() => setSearchOpen(false)} onNavigate={navigate}/></Suspense></RouteErrorBoundary>}
    </div>
  );
}
