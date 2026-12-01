import React, { lazy, Suspense, useState, useEffect, useCallback, startTransition } from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
const loadSearchModal = memoRoute(() => import('./components/common/SearchModal').then(m => ({default:m.SearchModal})));
const SearchModal = lazy(loadSearchModal);
import { CookieConsent } from './components/common/CookieConsent';
const loadMarketplaceView = memoRoute(() => import('./views/MarketplaceView').then(m => ({ default: m.MarketplaceView })));
const MarketplaceView = lazy(loadMarketplaceView);
import { marketplacePages, normalizeMarketplacePath } from './data/marketplaceCatalog.js';
import { HomeView } from './views/HomeView';
const loadBusinessLaunchView = memoRoute(() => import('./views/BusinessLaunchView').then(m=>({default:m.BusinessLaunchView})));
const BusinessLaunchView = lazy(loadBusinessLaunchView);
const loadResourceWorkbenchView = memoRoute(() => import('./views/ResourceWorkbenchView').then(m=>({default:m.ResourceWorkbenchView})));
const ResourceWorkbenchView = lazy(loadResourceWorkbenchView);
const loadHostingerView = memoRoute(() => import('./views/HostingerView').then(m => ({ default: m.HostingerView })));
const HostingerView = lazy(loadHostingerView);
const loadDecisionHubView = memoRoute(() => import('./views/DecisionHubView').then(m => ({ default: m.DecisionHubView })));
const DecisionHubView = lazy(loadDecisionHubView);
const loadBuyingGuidesView = memoRoute(() => import('./views/BuyingGuidesView').then(m => ({ default: m.BuyingGuidesView })));
const BuyingGuidesView = lazy(loadBuyingGuidesView);
const loadPrintOnDemandHubView = memoRoute(() => import('./views/PrintOnDemandHubView').then(m => ({ default: m.PrintOnDemandHubView })));
const PrintOnDemandHubView = lazy(loadPrintOnDemandHubView);
const loadCategoryView = memoRoute(() => import('./views/CategoryView').then(m => ({ default: m.CategoryView })));
const CategoryView = lazy(loadCategoryView);
const loadArticleView = memoRoute(() => import('./views/ArticleView').then(m => ({ default: m.ArticleView })));
const ArticleView = lazy(loadArticleView);
const loadCaseStudyView = memoRoute(() => import('./views/CaseStudyView').then(m => ({ default: m.CaseStudyView })));
const CaseStudyView = lazy(loadCaseStudyView);
const loadAboutView = memoRoute(() => import('./views/AboutView').then(m => ({ default: m.AboutView })));
const AboutView = lazy(loadAboutView);
const loadContactView = memoRoute(() => import('./views/ContactView').then(m => ({ default: m.ContactView })));
const ContactView = lazy(loadContactView);
const loadAffiliateDisclosureView = memoRoute(() => import('./views/AffiliateDisclosureView').then(m => ({ default: m.AffiliateDisclosureView })));
const AffiliateDisclosureView = lazy(loadAffiliateDisclosureView);
const loadPrivacyPolicyView = memoRoute(() => import('./views/PrivacyPolicyView').then(m => ({ default: m.PrivacyPolicyView })));
const PrivacyPolicyView = lazy(loadPrivacyPolicyView);
const loadTermsOfServiceView = memoRoute(() => import('./views/TermsOfServiceView').then(m => ({ default: m.TermsOfServiceView })));
const TermsOfServiceView = lazy(loadTermsOfServiceView);
const loadCookiePolicyView = memoRoute(() => import('./views/CookiePolicyView').then(m => ({ default: m.CookiePolicyView })));
const CookiePolicyView = lazy(loadCookiePolicyView);
const loadSitemapView = memoRoute(() => import('./views/SitemapView').then(m => ({ default: m.SitemapView })));
const SitemapView = lazy(loadSitemapView);
const loadNotFoundView = memoRoute(() => import('./views/NotFoundView').then(m => ({ default: m.NotFoundView })));
const NotFoundView = lazy(loadNotFoundView);
const loadAdminAuth = memoRoute(() => import('./components/admin/AdminAuth').then(m => ({default:m.AdminAuth})));
const AdminAuth = lazy(loadAdminAuth);
const loadAdminView = memoRoute(() => import('./views/AdminView').then(({ AdminView }) => ({ default: AdminView })));
const AdminView = lazy(loadAdminView);
const loadProgramLandingPageView = memoRoute(() => import('./views/ProgramLandingPageView').then(m => ({ default: m.ProgramLandingPageView })));
const ProgramLandingPageView = lazy(loadProgramLandingPageView);
const loadToolsDirectoryView = memoRoute(() => import('./views/ToolsDirectoryView').then(m => ({ default: m.ToolsDirectoryView })));
const ToolsDirectoryView = lazy(loadToolsDirectoryView);
const loadServicesView = memoRoute(() => import('./views/ServicesView').then(m => ({ default: m.ServicesView })));
const ServicesView = lazy(loadServicesView);
const loadToolkitView = memoRoute(() => import('./views/ToolkitView').then(m => ({ default: m.ToolkitView })));
const ToolkitView = lazy(loadToolkitView);
const loadFreePODKitsView = memoRoute(() => import('./views/FreePODKitsView').then(m => ({ default: m.FreePODKitsView })));
const FreePODKitsView = lazy(loadFreePODKitsView);
const loadDigitalProductsView = memoRoute(() => import('./views/DigitalProductsView').then(m => ({ default: m.DigitalProductsView })));
const DigitalProductsView = lazy(loadDigitalProductsView);
const loadMiniProductDetailView = memoRoute(() => import('./views/DigitalProductsView').then(m => ({ default: m.MiniProductDetailView })));
const MiniProductDetailView = lazy(loadMiniProductDetailView);
const loadPODProfitCalculatorView = memoRoute(() => import('./views/PODProfitCalculatorView').then(m => ({ default: m.PODProfitCalculatorView })));
const PODProfitCalculatorView = lazy(loadPODProfitCalculatorView);
import { calculatorDefinitions } from './data/calculatorDefinitions';
const loadCommercialCalculatorsView = memoRoute(() => import('./views/CommercialCalculatorsView').then(m => ({ default: m.CommercialCalculatorsView })));
const CommercialCalculatorsView = lazy(loadCommercialCalculatorsView);
import { adminDataService } from './services/adminDataService';
import { getGuideBySlug as getBuiltInGuide, getCaseStudyBySlug } from './data/guidesData';
import { getProgramConfig } from './services/programService';
import { trackingService } from './services/trackingService';

// Cache successful imports and allow a later retry if the network failed.
function memoRoute<T>(load:()=>Promise<T>){let pending:Promise<T>|undefined;return()=>pending||(pending=load().catch(error=>{pending=undefined;throw error;}));}
const marketplacePaths=new Set(marketplacePages().map(p=>'/'+p.path));
const categoryPaths=new Set(['/ecommerce','/creator-tools','/website-tools','/guides']);
const staticRouteLoaders:Record<string,()=>Promise<unknown>>={
 '/launch-kits':loadBusinessLaunchView,'/resource-centre':loadResourceWorkbenchView,'/hostinger':loadHostingerView,
 '/decisions':loadBuyingGuidesView,'/compare':loadDecisionHubView,'/business-software':loadDecisionHubView,'/stack-calculator':loadDecisionHubView,
 '/tools':loadToolsDirectoryView,'/programs':loadToolsDirectoryView,'/software':loadToolsDirectoryView,
 '/services':loadServicesView,'/calculators':loadCommercialCalculatorsView,'/pod-profit-calculator':loadPODProfitCalculatorView,
 '/products':loadDigitalProductsView,'/toolkit':loadToolkitView,'/free-pod-resources':loadFreePODKitsView,
 '/print-on-demand':loadPrintOnDemandHubView,'/about':loadAboutView,'/contact':loadContactView,
 '/affiliate-disclosure':loadAffiliateDisclosureView,'/sitemap':loadSitemapView,'/privacy':loadPrivacyPolicyView,
 '/terms':loadTermsOfServiceView,'/cookie-policy':loadCookiePolicyView
};
function publicRouteLoader(pathname:string,search=''):undefined|(()=>Promise<unknown>){
 const p=normalizeMarketplacePath(pathname),slug=p.slice(1);
 if(marketplacePaths.has(p))return loadMarketplaceView;
 if((p==='/compare'||p==='/business-software')&&new URLSearchParams(search).get('pair')&&new URLSearchParams(search).get('pair')!=='highlevel-systeme')return loadMarketplaceView;
 if(staticRouteLoaders[p])return staticRouteLoaders[p];
 if(categoryPaths.has(p))return loadCategoryView;
 if(p.startsWith('/launch-kits/'))return loadBusinessLaunchView;
 if(p.startsWith('/decisions/'))return loadBuyingGuidesView;
 if(p.startsWith('/products/'))return loadMiniProductDetailView;
 if(calculatorDefinitions.some(d=>d.slug===slug))return loadCommercialCalculatorsView;
 if(getProgramConfig(slug))return loadProgramLandingPageView;
 if(p.startsWith('/case-studies/')&&getCaseStudyBySlug(slug))return loadCaseStudyView;
 if(adminDataService.getGuideBySlug(slug)||getBuiltInGuide(slug))return loadArticleView;
 return undefined;
}
export function preloadPublicRoute(pathname:string,search=''){return publicRouteLoader(pathname,search)?.()||Promise.resolve();}
function publicLink(anchor:HTMLAnchorElement|null){
 if(!anchor||anchor.hasAttribute('download')||(anchor.target&&anchor.target!=='_self')||anchor.rel.split(' ').includes('external'))return null;
 const url=new URL(anchor.href,window.location.href);
 if(url.origin!==window.location.origin||url.protocol!==window.location.protocol)return null;
 if(url.pathname===window.location.pathname&&url.search===window.location.search)return null;
 // Never intercept payment/receipt, downloads, referral, admin or dynamic server routes.
 if(url.searchParams.has('session_id')||url.searchParams.has('checkout')||url.pathname.startsWith('/admin')||url.pathname.startsWith('/api/')||url.pathname.startsWith('/go/')||url.pathname.startsWith('/r/')||url.pathname.startsWith('/learn')||url.pathname.startsWith('/download'))return null;
 if(normalizeMarketplacePath(url.pathname)!=='/'&&!publicRouteLoader(url.pathname,url.search))return null;
 return url;
}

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

  const navigate = useCallback((path: string) => {
    const destination = new URL(path.startsWith('/') ? path : '/'+path,window.location.origin);
    if(destination.origin!==window.location.origin)return;
    const normalized=normalizeMarketplacePath(destination.pathname);
    const next=normalized+destination.search+destination.hash;
    if(next!==window.location.pathname+window.location.search+window.location.hash){
      window.history.pushState({},'',next);
      void preloadPublicRoute(normalized,destination.search).catch(()=>{});
      startTransition(()=>{setCurrentPath(normalized);setRouteSearch(destination.search);});
      if(destination.hash){requestAnimationFrame(()=>document.getElementById(destination.hash.slice(1))?.scrollIntoView());}
      else window.scrollTo({top:0,behavior:'instant'});
    }
  }, []);
  // Intercept only known public SPA destinations; downloads and server routes
  // retain native navigation. Warm the lazy bundle on real navigation intent.
  useEffect(()=>{
    const find=(target:EventTarget|null)=>target instanceof Element?target.closest<HTMLAnchorElement>('a[href]'):null;
    const warm=(event:Event)=>{const url=publicLink(find(event.target));if(url)void preloadPublicRoute(url.pathname,url.search).catch(()=>{});};
    const click=(event:MouseEvent)=>{if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const url=publicLink(find(event.target));if(!url)return;event.preventDefault();navigate(url.pathname+url.search+url.hash);};
    document.addEventListener('pointerover',warm);document.addEventListener('focusin',warm);document.addEventListener('click',click);
    return()=>{document.removeEventListener('pointerover',warm);document.removeEventListener('focusin',warm);document.removeEventListener('click',click);};
  },[navigate]);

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

    if (marketplacePaths.has(path)) return <MarketplaceView path={path}/>;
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
