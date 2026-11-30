
import { ToolConfig, GuideArticle, CaseStudyData, ClickTrackingEvent, CategoryId, LeadMagnetItem, CommissionEntry, Sequence, Lead, SiteSettings, ServiceOffer } from '../types';
export type { SiteSettings };

import { programsRegistry } from '../config/programsConfig';

const defaultToolsMap: Record<string, ToolConfig> = Object.values(programsRegistry).reduce((acc, p) => {
  acc[p.slug] = {
    slug: p.slug,
    name: p.name,
    category: p.categorySlug || 'creator-tools',
    tagline: p.tagline,
    description: p.description,
    bestFor: p.bestFor,
    standardUrl: p.standardUrl,
    affiliateUrl: p.affiliateUrl,
    isAffiliate: p.isAffiliate,
    ctaText: p.primaryCtaText,
    trackingPrefix: p.slug,
    logoText: p.name,
    pricingSummary: p.pricingSummary,
    badge: p.badge || '',
    keyFeatures: p.features?.map(f => f.title) || []
  };
  return acc;
}, {} as Record<string, ToolConfig>);


export const getAuthHeaders = async (): Promise<Record<string, string>> => {
  const {auth}=await import('./firebaseClient');
  if (!auth.currentUser) return {};
  const token = await auth.currentUser.getIdToken();
  return { 'Authorization': `Bearer ${token}` };
};

export const defaultLeadMagnets: LeadMagnetItem[] = [
  {
    id: 'pod-profit-starter-kit',
    title: 'Free POD Profit Calculator Starter Kit',
    tagline: 'Real unit economics before you commit to a listing',
    description: 'A practical pricing mini-kit with an editable 3-sheet Excel model, worked contribution-margin example, discount stress test, real cost-evidence checklist and a 30-minute step-by-step clinic.',
    badge: 'Free Excel Mini-Kit',
    format: 'ZIP: 3-sheet Excel workbook + CSV templates + guided manual',
    pages: 4,
    features: ['Live margin and discount formulas with clearly labelled DEMO inputs','Supplier quote, fulfilment, fee and refund validation','A proceed/revise/stop decision you can make in 30 minutes'],
    downloadUrl: '/download/pod-profit-starter-kit',
    associatedAffiliateProgram: 'printify',
    sequenceId: 'pod-profit-starter-nurture',
  },
  {
    id: 'pod-7-day-launch-plan',
    title: 'Free 7-Day POD Launch Action Plan',
    tagline: 'Seven useful days, 35 checks and an honest launch decision',
    description: 'Your day-by-day execution kit: seven tasks with proof to collect, a 35-point launch QA checklist, a supplier evidence scorecard, editable Excel sheets and an actionable printable guide.',
    badge: 'Free Launch Mini-Kit',
    format: 'ZIP: 3-sheet Excel workbook + CSV templates + 7-day playbook',
    pages: 10,
    features: ['Seven practical milestones and proof-based quality gates','35 detailed checks covering buyers, margins, suppliers, listings and policy','Supplier scorecard and GO / FIX / HOLD launch decision'],
    downloadUrl: '/download/pod-7-day-launch-plan',
    associatedAffiliateProgram: 'printify',
    sequenceId: 'pod-7-day-launch-nurture',
  },
  {
    id: 'pod-pinterest-traffic-kit',
    title: 'Free POD Pinterest Traffic Starter Kit',
    tagline: 'Twelve authentic Pin concepts and seven days of publishing ideas',
    description: 'Create your next seven useful Pinterest posts from a curated 12-idea brief library, an editable 7-day calendar and a measurement tracker with working CTR and sales formulas.',
    badge: 'Free Pinterest Mini-Kit',
    format: 'ZIP: 3-sheet Excel workbook + CSV templates + Pinterest playbook',
    pages: 6,
    features: ['Twelve distinct buyer-intent ideas with real-photo suggestions','A practical seven-day publishing and review calendar','Traffic and sales tracker separating saves, clicks, leads and paid orders'],
    downloadUrl: '/download/pod-pinterest-traffic-kit',
    associatedAffiliateProgram: 'printify',
    sequenceId: 'pod-pinterest-starter-nurture',
  },
  {
    id: 'affiliate-conversion-toolkit',
    title: 'Affiliate Conversion & Compliance Blueprint',
    tagline: 'FTC Compliance & High-CTR Review Architecture',
    description: 'Actionable printable reference blueprint covering FTC in-line disclosures, review structure, and EPC attribution tracking.',
    badge: 'Toolkit',
    format: 'Printable Reference Blueprint',
    pages: 1,
    features: [
      'FTC compliant in-line disclosure framework',
      'High-CTR review architecture & comparison table layout',
      'Automated attribution & cloaked /go/ link tracking checklist'
    ],
    downloadUrl: 'https://resources.bennietay.com/downloads/affiliate-conversion-toolkit.pdf',
    associatedAffiliateProgram: 'printify',
    sequenceId: 'default-welcome-sequence'
  },
  {
    id: 'pod-launch-checklist',
    title: 'Print-on-Demand Launch Checklist',
    tagline: 'Zero to first sale operational roadmap',
    description: 'Complete 35-point verification checklist covering niche selection, supplier vetting, product mockup creation, and store launch.',
    badge: 'Checklist',
    format: 'Printable Verification Checklist',
    pages: 1,
    features: [
      '35-point launch verification process',
      'Supplier vetting criteria & sample evaluation checklist',
      'Etsy & Shopify store launch checklist'
    ],
    downloadUrl: 'https://resources.bennietay.com/downloads/pod-launch-checklist.pdf',
    associatedAffiliateProgram: 'printify',
    sequenceId: 'default-welcome-sequence'
  },
  {
    id: 'ecommerce-profit-calculator-sheet',
    title: 'Ecommerce Margin & Profit Forecaster',
    tagline: 'Financial clarity before you launch',
    description: 'Spreadsheet template with dynamic formulas calculating exact product profit margins, break-even ROAS, and platform fees.',
    badge: 'Spreadsheet',
    format: 'Excel Spreadsheet Model (.xlsx)',
    pages: 2,
    features: [
      'Itemized COGS, shipping, and platform fee formulas',
      'Dynamic Break-Even ROAS calculator for paid traffic',
      'Multi-product margin forecaster & fee comparison sheet'
    ],
    downloadUrl: 'https://resources.bennietay.com/downloads/ecommerce-margin-calculator.xlsx',
    associatedAffiliateProgram: 'shopify',
    sequenceId: 'default-welcome-sequence'
  },
  {
    id: 'website-stack-blueprint',
    title: 'Website Stack & Domain Launch Blueprint',
    tagline: 'Launch a maintainable website without hidden infrastructure surprises',
    description: 'A printable checklist for domain, hosting, DNS, business email, analytics, backups, security, and renewal costs.',
    badge: 'Blueprint',
    format: 'Printable Web Guide',
    pages: 12,
    features: ['Domain and hosting scorecard', 'DNS and business email checklist', 'Analytics and security launch checks'],
    downloadUrl: '/downloads/website-stack-blueprint.html',
    associatedAffiliateProgram: 'bluehost',
    sequenceId: 'website-nurture'
  }
];

export const defaultServiceOffers: ServiceOffer[] = [
  { id: 'ecommerce-setup', name: 'Store Launch Sprint', price: 'From $2,000', description: 'A fixed-scope launch for creators and small brands that need a clean storefront, product workflow, and conversion-ready foundation.', includes: ['Responsive storefront setup', 'Print-on-demand or product workflow', 'Analytics and launch checklist'], tone: 'indigo', icon: 'store', active: true, sortOrder: 1 },
  { id: 'landing-pages', name: 'Landing Page Conversion Sprint', price: 'From $1,500', description: 'A focused page and offer system for turning existing traffic into subscribers, qualified enquiries, or partner-tool conversions.', includes: ['Offer and page structure', 'Mobile-first implementation', 'CTA and tracking review'], tone: 'violet', icon: 'sparkles', active: true, sortOrder: 2 },
  { id: 'seo-audit', name: 'SEO & Funnel Audit', price: 'From $750', description: 'A practical review of search intent, content architecture, conversion leaks, and the next 30 days of highest-leverage fixes.', includes: ['Technical and content audit', 'Commercial keyword opportunities', 'Prioritised action plan'], tone: 'emerald', icon: 'search', active: true, sortOrder: 3 }
];

export const defaultSequences: Sequence[] = [
  {
    id: 'default-welcome-sequence',
    name: 'Growth & Monetization Welcome Series',
    isActive: true,
    steps: [
      {
        delayDays: 1,
        subject: 'Day 1: The #1 mistake new affiliate builders make',
        emailContent: `<h2>Hey {{name}},</h2><p>Yesterday you downloaded the guide. Today I want to share the single biggest pitfall I see builders encounter...</p><p>Check out our recommended tools to streamline your process: <a href="{{affiliate_url}}">Get Started Here</a></p>`,
        affiliateProgram: 'printify'
      },
      {
        delayDays: 2,
        subject: 'Day 3: How to calculate your unit economics',
        emailContent: `<h2>Hey {{name}},</h2><p>When scaling traffic, numbers don't lie. Here is how you ensure every visitor counts...</p>`,
        affiliateProgram: 'shopify'
      }
    ]
  }
];

class AdminDataService {
  private isLoaded = false;
  private state = {
    settings: {
      siteName: 'Bennie Tay Resources',
      siteUrl: 'https://resources.bennietay.com',
      siteDescription: 'Practical tools, guides and resources for building an online business.',
      authorName: 'Bennie Tay',
      authorRole: 'Digital Builder & Ecommerce Experimenter',
      ga4MeasurementId: '',
      pinterestTagId: '',
      googleSearchConsoleCode: '',
      affiliateDisclosureText: 'Some links on this website may be affiliate links...',
      showStickyDisclosure: true,
      serviceCtaUrl: 'https://bennietay.com',
      serviceBookingUrl: '',
      leadCaptureUrl: '',
      monthlyRevenueTarget: 10000,
      monthlyLeadTarget: 500,
      monthlyAffiliateClickTarget: 300,
      primaryAudience: 'Creators and small businesses building online revenue',
      serviceOffers: defaultServiceOffers,
    } as SiteSettings,
    tools: { ...defaultToolsMap } as Record<string, ToolConfig>,
    guides: [] as GuideArticle[],
    leadMagnets: [...defaultLeadMagnets] as LeadMagnetItem[],
    sequences: [...defaultSequences] as Sequence[],
  };

  public async init() {
    if (this.isLoaded) return;
    try {
      const res = await fetch('/api/public-settings');
      if (res.ok) {
        const contentType = res.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) return;
        const data = await res.json();
        if (data.settings && Object.keys(data.settings).length > 0) this.state.settings = { ...this.state.settings, ...data.settings };
        if (data.tools && Object.keys(data.tools).length > 0) this.state.tools = { ...this.state.tools, ...data.tools };
        if (data.guides) this.state.guides = data.guides;
        if (data.leadMagnets && Array.isArray(data.leadMagnets) && data.leadMagnets.length > 0) {
          const magnetMap = new Map<string, LeadMagnetItem>();
          // Seed defaults
          defaultLeadMagnets.forEach(m => magnetMap.set(m.id, m));
          // Overlay server/firestore leadMagnets
          data.leadMagnets.forEach((m: LeadMagnetItem) => {
            if (m && m.id) {
              const existing = magnetMap.get(m.id);
              magnetMap.set(m.id, { ...existing, ...m });
            }
          });
          this.state.leadMagnets = Array.from(magnetMap.values());
        }
        if (data.sequences && data.sequences.length > 0) this.state.sequences = data.sequences;
      }
    } catch (e) {
      console.error('Failed to load public settings:', e);
    }
    this.isLoaded = true;
  }

  // Synchronous getters (safe because init is called before rendering)
  public getSettings(): SiteSettings { return this.state.settings; }
  public getTools(): Record<string, ToolConfig> { return this.state.tools; }
  public getTool(slug: string): ToolConfig | undefined { return this.state.tools[slug.toLowerCase()]; }
  public getGuides(): GuideArticle[] { return this.state.guides; }
  public getLeadMagnets(): LeadMagnetItem[] { return this.state.leadMagnets; }
  public getSequences(): Sequence[] { return this.state.sequences; }

  // Fallback for Admin Dashboard direct sync

  public async loadAdminData() {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin-data', { headers });
      if (res.ok) {
        const contentType = res.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) return { leads: [], clicks: [], views: {}, commissions: [] };
        const data = await res.json();
        return data.data || data;
      }
    } catch {}
    return { leads: [], clicks: [], views: {}, commissions: [] };
  }

  public async updateTool(tool: ToolConfig): Promise<void> {
    await this.saveTools({ ...this.state.tools, [tool.slug.toLowerCase()]: tool });
  }

  public async deleteTool(slug: string): Promise<void> {
    const tools = { ...this.state.tools };
    delete tools[slug.toLowerCase()];
    await this.saveTools(tools);
  }
  
  public async saveGuide(guide: GuideArticle): Promise<void> {
    const guides = [...this.state.guides];
    const idx = guides.findIndex(g => g.id === guide.id || g.slug === guide.slug);
    if (idx >= 0) {
      guides[idx] = guide;
    } else {
      guides.push(guide);
    }
    await this.saveGuides(guides);
  }
  
  public async deleteGuide(id: string): Promise<void> {
    await this.saveGuides(this.state.guides.filter(g => g.id !== id));
  }
  
    public async saveCommissions(c: CommissionEntry[]): Promise<void> {
    const response=await fetch('/api/commissions',{
      method:'POST',headers:{'Content-Type':'application/json',...(await getAuthHeaders())},
      body:JSON.stringify(c)
    });
    if(!response.ok)throw new Error('Manual commission entry could not be saved.');
  }
  public async importCommissions(entries: CommissionEntry[]): Promise<{imported:number;duplicates:number}> {
    const response = await fetch('/api/commissions/import', {
      method: 'POST', headers: { 'Content-Type': 'application/json', ...(await getAuthHeaders()) },
      body: JSON.stringify({ entries }),
    });
    if (!response.ok) throw new Error('Merchant report rejected. Ensure rows contain valid transaction IDs and dates, then retry.');
    const result=await response.json();
    return {imported:Number(result.imported||0),duplicates:Number(result.duplicates||0)};
  }
  public async verifyMerchantCommission(input:{network:string;transactionId:string;verificationEvidence:string}):Promise<void>{
    const response=await fetch('/api/commissions/verify',{
      method:'POST',headers:{'Content-Type':'application/json',...(await getAuthHeaders())},body:JSON.stringify(input)
    });
    if(!response.ok){const result=await response.json().catch(()=>({}));throw new Error(result.error||'Could not verify report row.');}
  }
  public async clearLeads(): Promise<void> { await fetch('/api/leads-clear', { method: 'POST', headers: { ...(await getAuthHeaders()) } }); }
  public async clearClickEvents(): Promise<void> { await fetch('/api/clicks-clear', { method: 'POST', headers: { ...(await getAuthHeaders()) } }); }
  public async unsubscribeLead(email: string): Promise<void> { await fetch('/api/leads-delete', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(await getAuthHeaders()) }, body: JSON.stringify({ email }) }); }
  public async hardDeleteLead(email: string): Promise<void> { await fetch('/api/leads-hard-delete', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(await getAuthHeaders()) }, body: JSON.stringify({ email }) }); }
      
  public async recordPageView(path: string) {
    try {
      if (!path || path.toLowerCase().startsWith('/admin')) return;
      const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
      let utmSource = urlParams.get('utm_source') || '';
      let utmMedium = urlParams.get('utm_medium') || '';
      let utmCampaign = urlParams.get('utm_campaign') || '';
      let utmContent = urlParams.get('utm_content') || '';
      let utmTerm = urlParams.get('utm_term') || '';
      const referrer = typeof document !== 'undefined' ? document.referrer : '';
      let trafficSource = utmSource;
      if (!trafficSource && referrer) {
        if (referrer.includes('google')) trafficSource = 'google';
        else if (referrer.includes('pinterest')) trafficSource = 'pinterest';
        else if (referrer.includes('youtube')) trafficSource = 'youtube';
        else trafficSource = 'referral';
      }
      if (!trafficSource) trafficSource = 'direct';

      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
      const deviceCategory = isMobile ? 'mobile' : 'desktop';

      let sessionId = '';
      let acquisitionSource = trafficSource;
      let landingPage = path;
      try {
        sessionId = sessionStorage.getItem('session_id') || '';
        if (!sessionId) {
          sessionId = `s_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
          sessionStorage.setItem('session_id', sessionId);
        }
        const storedSource = sessionStorage.getItem('traffic_source');
        const storedLandingPage = sessionStorage.getItem('landing_page');
        const firstTouchUtm = [
          ['utm_source', utmSource], ['utm_medium', utmMedium], ['utm_campaign', utmCampaign],
          ['utm_content', urlParams.get('utm_content') || ''], ['utm_term', urlParams.get('utm_term') || ''],
        ] as const;
        for (const [key, value] of firstTouchUtm) {
          if (value && !sessionStorage.getItem(`bt_${key}`)) sessionStorage.setItem(`bt_${key}`, value);
        }
        utmSource = sessionStorage.getItem('bt_utm_source') || utmSource;
        utmMedium = sessionStorage.getItem('bt_utm_medium') || utmMedium;
        utmCampaign = sessionStorage.getItem('bt_utm_campaign') || utmCampaign;
        utmContent = sessionStorage.getItem('bt_utm_content') || utmContent;
        utmTerm = sessionStorage.getItem('bt_utm_term') || utmTerm;
        if (!storedSource) sessionStorage.setItem('traffic_source', trafficSource);
        if (!storedLandingPage) sessionStorage.setItem('landing_page', path);
        acquisitionSource = storedSource || trafficSource;
        landingPage = storedLandingPage || path;
      } catch {}

      await fetch('/api/track-pageview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pagePath: path,
          timestamp: new Date().toISOString(),
          referrer,
          source: deviceCategory,
          deviceCategory,
          trafficSource: acquisitionSource,
          landingPage,
          utmSource,
          utmMedium,
          utmCampaign,
          utmContent,
          utmTerm,
          sessionId,
          userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : ''
        })
      });
    } catch(e) {
      // non-blocking
    }
  }

  // Mutations
  public async saveSettings(settings: SiteSettings): Promise<void> {
    this.state.settings = settings;
    const response = await fetch('/api/settings', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(await getAuthHeaders()) }, body: JSON.stringify(settings) });
    if (!response.ok) throw new Error('The server rejected these settings. Please retry.');
  }
  public async saveTools(tools: Record<string, ToolConfig>): Promise<void> {
    const response = await fetch('/api/tools', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(await getAuthHeaders()) }, body: JSON.stringify(tools) });
    if (!response.ok) throw new Error('The server rejected the affiliate tools. Check admin authentication and retry.');
    this.state.tools = tools;
  }
  public async saveGuides(guides: GuideArticle[]): Promise<void> {
    const response = await fetch('/api/guides', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(await getAuthHeaders()) }, body: JSON.stringify(guides) });
    if (!response.ok) throw new Error('The server rejected the guides. Check admin authentication and retry.');
    this.state.guides = guides;
  }
  public async saveLeadMagnets(magnets: LeadMagnetItem[]): Promise<void> {
    const response = await fetch('/api/lead-magnets', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(await getAuthHeaders()) }, body: JSON.stringify(magnets) });
    if (!response.ok) throw new Error('The server rejected the lead magnets. Check admin authentication and retry.');
    this.state.leadMagnets = magnets;
  }
  public async saveSequences(seqs: Sequence[]): Promise<void> {
    const response = await fetch('/api/sequences', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(await getAuthHeaders()) }, body: JSON.stringify(seqs) });
    if (!response.ok) throw new Error('The server rejected the email sequences. Check admin authentication and retry.');
    this.state.sequences = seqs;
  }

  // Click Tracking. /go/:slug remains authoritative for affiliate redirects;
  // this enriches client-side non-redirect events with the same session id.
  public async recordClick(event: ClickTrackingEvent) {
    try {
      let sessionId = event.sessionId || '';
      try {
        sessionId = sessionId || sessionStorage.getItem('session_id') || '';
      } catch {}
      let trafficSource = event.trafficSource || '';
      let utmSource = event.utmSource || '';
      let utmMedium = event.utmMedium || '';
      let utmCampaign = event.utmCampaign || event.campaign || '';
      let utmContent = event.utmContent || '';
      let utmTerm = event.utmTerm || '';
      try {
        trafficSource = trafficSource || sessionStorage.getItem('traffic_source') || '';
        utmSource = utmSource || sessionStorage.getItem('bt_utm_source') || '';
        utmMedium = utmMedium || sessionStorage.getItem('bt_utm_medium') || '';
        utmCampaign = utmCampaign || sessionStorage.getItem('bt_utm_campaign') || '';
        utmContent = utmContent || sessionStorage.getItem('bt_utm_content') || '';
        utmTerm = utmTerm || sessionStorage.getItem('bt_utm_term') || '';
      } catch {}
      const enriched = {
        ...event,
        sessionId,
        trafficSource,
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
        utmTerm,
        campaign: utmCampaign,
        pagePath: event.pagePath || (typeof window !== 'undefined' ? window.location.pathname : '/'),
        userAgent: event.userAgent || (typeof navigator !== 'undefined' ? navigator.userAgent : ''),
      };
      await fetch('/api/track-click', {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(enriched)
      });
    } catch (e) {
      console.error('Failed to track click', e);
    }
  }
  
  public getGuideBySlug(slug: string): GuideArticle | undefined {
    return this.state.guides.find(g => g.slug === slug);
  }
  
  public async sendTestEmail(recipientEmail: string): Promise<{ success: boolean; message: string; source?: string; host?: string; port?: number; error?: string }> {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ recipientEmail })
      });
      const data = await res.json();
      return data;
    } catch (e: any) {
      return { success: false, message: e?.message || 'Network error sending test email' };
    }
  }
}

export const adminDataService = new AdminDataService();
