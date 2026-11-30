import { auth } from '../services/firebaseClient';
import React, { lazy, Suspense, useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Link2,
  FileText,
  Activity,
  Settings,
  Plus,
  Search,
  ExternalLink,
  Copy,
  Check,
  Trash2,
  Edit3,
  Eye,
  RefreshCw,
  Download,
  Upload,
  ArrowUpRight,
  TrendingUp,
  MousePointerClick,
  DollarSign,
  Layers,
  Sparkles,
  ShieldCheck,
  Sliders,
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock,
  Globe,
  Tag,
  ArrowLeft,
  Lock,
  Unlock,
  Key,
  BarChart3,
  Calendar,
  Target,
  X,
  ArrowUpDown,
  FileSpreadsheet,
  Zap,
  Image as ImageIcon,
  Send,
  Server,
  EyeOff,
  LogOut
} from 'lucide-react';
import { ToolConfig, GuideArticle, ClickTrackingEvent, CategoryId, LeadSubscriber, LeadMagnetItem, CommissionEntry, Sequence } from '../types';
import { adminDataService, getAuthHeaders, SiteSettings } from '../services/adminDataService';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { SeoHead } from '../components/common/SeoHead';
import { getAllPrograms } from '../services/programService';
import { Mail, Users, Compass } from 'lucide-react';
import { HostingerReferralSettings } from '../components/admin/HostingerReferralSettings';

const SequenceEditorModal = lazy(() => import('../components/admin/SequenceEditorModal').then(({ SequenceEditorModal }) => ({ default: SequenceEditorModal })));
const AutomatedAffiliateHub = lazy(() => import('../components/admin/AutomatedAffiliateHub').then(({ AutomatedAffiliateHub }) => ({ default: AutomatedAffiliateHub })));
const OrganicTrafficPanel = lazy(() => import('../components/admin/OrganicTrafficPanel').then(({ OrganicTrafficPanel }) => ({ default: OrganicTrafficPanel })));
const AffiliateOSControlCenter = lazy(() => import('../components/admin/AffiliateOSControlCenter').then(({ AffiliateOSControlCenter }) => ({ default: AffiliateOSControlCenter })));
const TrafficAutopilotPanel = lazy(() => import('../components/admin/TrafficAutopilotPanel').then(({ TrafficAutopilotPanel }) => ({ default: TrafficAutopilotPanel })));

const AdminPanelLoading = () => <div role="status" className="p-6 text-sm text-slate-400">Loading panel…</div>;

interface AdminViewProps {
  onNavigate: (path: string) => void;
}

type AdminTab = 'overview' | 'affiliate-os' | 'automated' | 'organic' | 'programs' | 'affiliates' | 'leads' | 'pipeline' | 'sequences' | 'cms' | 'analytics' | 'traffic' | 'commissions' | 'settings' | 'email';

function parseCommissionCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    if (char === '"') {
      if (quoted && input[i + 1] === '"') { field += '"'; i += 1; }
      else quoted = !quoted;
    } else if (char === ',' && !quoted) {
      row.push(field); field = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && input[i + 1] === '\n') i += 1;
      row.push(field); field = '';
      if (row.some(value => value.trim())) rows.push(row);
      row = [];
    } else field += char;
  }
  row.push(field);
  if (row.some(value => value.trim())) rows.push(row);
  return rows;
}

function isVerifiedCommissionEvidence(item: CommissionEntry): boolean {
  const source = String(item.source || '').toLowerCase();
  if(source === 'network_webhook') {
    return item.verificationStatus === 'merchant_confirmed' || item.verificationStatus === 'merchant_verified';
  }
  if(source === 'merchant_report_csv') {
    return item.verificationStatus === 'merchant_verified' &&
      item.verificationMethod === 'admin_review_of_merchant_portal' &&
      String(item.verificationEvidence || '').trim().length >= 20 &&
      Boolean(item.verifiedBy) && Boolean(item.verifiedAt);
  }
  return false;
}
function isConfirmedCommission(item: CommissionEntry): boolean {
  return ['approved','paid'].includes(String(item.status || '').toLowerCase()) &&
    String(item.currency || 'UNKNOWN').toUpperCase() === 'USD' &&
    isVerifiedCommissionEvidence(item);
}

export const AdminView: React.FC<AdminViewProps> = ({ onNavigate }) => {
  // Navigation & UI State
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ title: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Live Data States
  const [tools, setTools] = useState<Record<string, ToolConfig>>({});
  const [guides, setGuides] = useState<GuideArticle[]>([]);
  const [clickEvents, setClickEvents] = useState<ClickTrackingEvent[]>([]);
  const [pageviews, setPageviews] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [commissions, setCommissions] = useState<CommissionEntry[]>([]);
  const [leadMagnets, setLeadMagnets] = useState<LeadMagnetItem[]>([]);
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [serviceApplications, setServiceApplications] = useState<any[]>([]);
  const [contentQueue, setContentQueue] = useState<any[]>([]);
  const [emailEvents, setEmailEvents] = useState<any[]>([]);
  const [automationRuns, setAutomationRuns] = useState<any[]>([]);
  const [isSequenceModalOpen, setIsSequenceModalOpen] = useState(false);
  const [editingSequence, setEditingSequence] = useState<Sequence | null>(null);
  const [isMagnetModalOpen, setIsMagnetModalOpen] = useState(false);
  const [editingMagnet, setEditingMagnet] = useState<LeadMagnetItem | null>(null);
  const [settings, setSettings] = useState<SiteSettings>({} as SiteSettings);
  const [leadSearchQuery, setLeadSearchQuery] = useState('');

  // -------------------------------------------------------------
  // ADVANCED SEARCH & FILTERING STATES
  // -------------------------------------------------------------
  // Affiliate Tools Tab
  const [toolSearchQuery, setToolSearchQuery] = useState('');
  const [toolCategoryFilter, setToolCategoryFilter] = useState<string>('all');
  const [toolStatusFilter, setToolStatusFilter] = useState<'all' | 'affiliate-on' | 'affiliate-off'>('all');
  const [toolSortBy, setToolSortBy] = useState<'name-asc' | 'name-desc' | 'category' | 'clicks-desc'>('name-asc');
  const [affiliateImportText, setAffiliateImportText] = useState('');
  const [isImportingAffiliates, setIsImportingAffiliates] = useState(false);

  // CMS Articles Tab
  const [guideSearchQuery, setGuideSearchQuery] = useState('');
  const [guideCategoryFilter, setGuideCategoryFilter] = useState<string>('all');
  const [guideStatusFilter, setGuideStatusFilter] = useState<'all' | 'featured' | 'standard'>('all');
  const [guideTagFilter, setGuideTagFilter] = useState<string>('all');
  const [guideSortBy, setGuideSortBy] = useState<'updated-desc' | 'updated-asc' | 'title-asc' | 'readtime-desc'>('updated-desc');

  // Analytics Click Streams Tab
  const [logSearchQuery, setLogSearchQuery] = useState('');
  const [logTypeFilter, setLogTypeFilter] = useState<'all' | 'affiliate' | 'standard'>('all');

  // Modals & Editors
  const [editingTool, setEditingTool] = useState<ToolConfig | null>(null);
  const [isToolModalOpen, setIsToolModalOpen] = useState(false);
  
  const [editingGuide, setEditingGuide] = useState<GuideArticle | null>(null);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [guideEditorTab, setGuideEditorTab] = useState<'metadata' | 'content'>('metadata');

  // UTM Generator State
  const [utmSource, setUtmSource] = useState('bennietay-resources');
  const [utmMedium, setUtmMedium] = useState('affiliate-button');
  const [utmCampaign, setUtmCampaign] = useState('pod-starter');

  // Secret Visibility Toggles
  const [showSmtpPass, setShowSmtpPass] = useState(false);
  const [showSchedulerSecret, setShowSchedulerSecret] = useState(false);
  const [showImpactSecret, setShowImpactSecret] = useState(false);
  const [showShareasaleToken, setShowShareasaleToken] = useState(false);
  const [showCjSecret, setShowCjSecret] = useState(false);
  const [showConversionSecret, setShowConversionSecret] = useState(false);
  const [showEmailSecret, setShowEmailSecret] = useState(false);

  // SMTP Live Verification Tool State
  const [testEmailAddress, setTestEmailAddress] = useState('bennietayhanhau@gmail.com');
  const [isSendingTestEmail, setIsSendingTestEmail] = useState(false);
  const [testEmailResult, setTestEmailResult] = useState<{ success: boolean; message: string; source?: string; host?: string; port?: number } | null>(null);

  // Toast Helper
  const showToast = (title: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ title, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleTriggerTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testEmailAddress) {
      showToast('Please enter a recipient email address', 'error');
      return;
    }
    setIsSendingTestEmail(true);
    setTestEmailResult(null);
    try {
      const res = await adminDataService.sendTestEmail(testEmailAddress);
      setTestEmailResult(res);
      if (res.success) {
        showToast(res.message || 'Test email sent successfully!', 'success');
      } else {
        showToast(res.error || res.message || 'Failed to dispatch test email', 'error');
      }
    } catch (err: any) {
      setTestEmailResult({ success: false, message: err?.message || 'Network error' });
      showToast('Network error triggering test email', 'error');
    } finally {
      setIsSendingTestEmail(false);
    }
  };

  // Refresh live data
  
  const refreshData = async () => {
    try {
      const data = await adminDataService.loadAdminData();
      if (data) {
        if (data.tools) setTools(data.tools);
        if (data.guides) setGuides(data.guides);
        if (data.clicks) setClickEvents(data.clicks);
        if (Array.isArray(data.pageviews)) setPageviews(data.pageviews);
        if (data.leads) setLeads(data.leads);
        if (data.commissions) setCommissions(data.commissions);
        if (data.leadMagnets && Array.isArray(data.leadMagnets)) {
          const uniqueMagnets = Array.from(new Map(data.leadMagnets.filter(Boolean).map((m: any) => [m.id, m])).values());
          setLeadMagnets(uniqueMagnets);
        }
        if (data.sequences) setSequences(data.sequences);
        if (data.settings) setSettings(data.settings);
        if (data.serviceApplications) setServiceApplications(data.serviceApplications);
        if (data.contentQueue) setContentQueue(data.contentQueue);
        if (data.emailEvents) setEmailEvents(data.emailEvents);
        if (data.automationRuns) setAutomationRuns(data.automationRuns);
      }
    } catch (e) {
      console.error('Failed to load admin data', e);
    }
  };

  const updateApplication = async (id: string, changes: Record<string, unknown>) => {
    const response = await fetch('/api/service-application-update', { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...(await getAuthHeaders()) }, body: JSON.stringify({ id, ...changes }) });
    if (!response.ok) return showToast('Could not update application', 'error');
    setServiceApplications((items) => items.map((item) => item.id === id ? { ...item, ...changes } : item));
    showToast('Pipeline updated');
  };

  useEffect(() => {
    if (isAuthenticated) {
      refreshData();
    }
  }, [isAuthenticated]);


  // Copy helper
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(text);
    showToast(`Copied ${label} to clipboard!`);
    setTimeout(() => setCopiedLink(null), 2000);
  };

  // -------------------------------------------------------------
  // ANALYTICS CALCULATIONS
  // -------------------------------------------------------------
  const analyticsSummary = useMemo(() => {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const inCurrentMonth = (value?: string | Date) => {
      if (!value) return false;
      const date = new Date(value);
      return !Number.isNaN(date.getTime()) && date >= monthStart;
    };
    const monthClicks = clickEvents.filter(c => inCurrentMonth(c.timestamp));
    const monthAffiliateClicks = monthClicks.filter(c => c.isAffiliate);
    const monthLeads = leads.filter(l => inCurrentMonth(l.createdAt || l.timestamp));
    const totalClicks = clickEvents.length;
    const affiliateClicks = clickEvents.filter(c => c.isAffiliate).length;
    const leadsCaptured = leads.length;
    const confirmedCommissions = commissions.filter(isConfirmedCommission);
    const pendingCommissions = commissions.filter(c => c.status === 'pending' && isVerifiedCommissionEvidence(c) && String(c.currency || 'UNKNOWN').toUpperCase() === 'USD');
    const verifiedNonUsd = commissions.filter(c => ['approved','paid'].includes(c.status) && isVerifiedCommissionEvidence(c) && String(c.currency || 'UNKNOWN').toUpperCase() !== 'USD');
    const monthConfirmedCommissions = confirmedCommissions.filter(c => inCurrentMonth(c.date || c.timestamp));
    const monthPendingCommissions = pendingCommissions.filter(c => inCurrentMonth(c.date || c.timestamp));
    const excludedCurrencies = [...new Set(verifiedNonUsd.map(c=>String(c.currency || '').toUpperCase()))].sort();
    const confirmedRevenue = confirmedCommissions.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
    const pendingRevenue = pendingCommissions.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
    const monthConfirmedRevenue = monthConfirmedCommissions.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
    const monthPendingRevenue = monthPendingCommissions.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
    const conversions = confirmedCommissions.length;
    
    const clicksByTool: Record<string, number> = {};
    const clicksByPlacement: Record<string, number> = {};

    clickEvents.forEach(e => {
      clicksByTool[e.toolName] = (clicksByTool[e.toolName] || 0) + 1;
      clicksByPlacement[e.ctaPosition] = (clicksByPlacement[e.ctaPosition] || 0) + 1;
    });

    const topTools = Object.entries(clicksByTool)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const topPlacements = Object.entries(clicksByPlacement)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const ctr = totalClicks > 0 ? ((affiliateClicks / totalClicks) * 100).toFixed(1) : "0.0";

    return {
      totalClicks,
      affiliateClicks,
      leadsCaptured,
      conversions,
      confirmedRevenue,
      pendingRevenue,
      excludedForeignCommissions: verifiedNonUsd.length,
      excludedCurrencies,
      revenuePerAffiliateClick: affiliateClicks > 0 ? confirmedRevenue / affiliateClicks : 0,
      revenuePerLead: leadsCaptured > 0 ? confirmedRevenue / leadsCaptured : 0,
      topTools,
      topPlacements,
      ctr,
      clicksByTool,
      monthAffiliateClicks: monthAffiliateClicks.length,
      monthLeads: monthLeads.length,
      monthConfirmedRevenue,
      monthPendingRevenue
    };
  }, [clickEvents, leads, commissions]);

  const trafficSummary = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    const toDate = (value: any): Date | null => {
      const raw = value?.toDate?.() || value;
      if (!raw) return null;
      if (typeof raw === 'object' && Number.isFinite(raw._seconds)) return new Date(raw._seconds * 1000);
      const date = raw instanceof Date ? raw : new Date(raw);
      return Number.isNaN(date.getTime()) ? null : date;
    };
    const inWindow = (item: any) => {
      const date = toDate(item?.timestamp || item?.createdAt || item?.serverTimestamp || item?.date);
      return date && date >= start && date <= now ? date : null;
    };
    const isLikelyBot = (item: any) =>
      /(bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|uptime|curl|wget|python-requests|postmanruntime|go-http-client)/i
        .test(String(item?.userAgent || ''));
    const isPublicView = (item: any) => {
      const path = String(item?.pagePath || '/').toLowerCase();
      return !path.startsWith('/admin') && !path.startsWith('/api') && !isLikelyBot(item);
    };
    const sourceName = (item: any) =>
      String(item?.acquisitionSource || item?.trafficSource || item?.referrerHost || item?.source || 'direct').trim().toLowerCase() || 'direct';

    const views = pageviews
      .map((item) => ({ item, date: inWindow(item) }))
      .filter((entry) => entry.date && isPublicView(entry.item)) as Array<{ item: any; date: Date }>;
    const clicks = clickEvents
      .map((item) => ({ item, date: inWindow(item) }))
      .filter((entry) => entry.date && isPublicView(entry.item)) as Array<{ item: any; date: Date }>;
    const affiliateClicks = clicks.filter(({ item }) => !!item.isAffiliate);
    const capturedLeads = leads
      .map((item) => ({ item, date: inWindow(item) }))
      .filter((entry) => entry.date) as Array<{ item: any; date: Date }>;

    const sessionFirstView = new Map<string, { item: any; date: Date }>();
    [...views].sort((a, b) => a.date.getTime() - b.date.getTime()).forEach((entry, index) => {
      const sessionKey = String(entry.item?.sessionId || '').trim() || `legacy:${entry.item?.id || entry.item?.serverTimestamp || entry.item?.timestamp || index}`;
      if (!sessionFirstView.has(sessionKey)) sessionFirstView.set(sessionKey, entry);
    });

    const sourceStats = new Map<string, { source: string; sessions: number; pageviews: number; affiliateClicks: number }>();
    const ensureSource = (source: string) => {
      const key = source || 'direct';
      if (!sourceStats.has(key)) sourceStats.set(key, { source: key, sessions: 0, pageviews: 0, affiliateClicks: 0 });
      return sourceStats.get(key)!;
    };
    views.forEach(({ item }) => ensureSource(sourceName(item)).pageviews++);
    sessionFirstView.forEach(({ item }) => ensureSource(sourceName(item)).sessions++);
    affiliateClicks.forEach(({ item }) => {
      const sessionKey = String(item?.sessionId || '').trim();
      const firstView = sessionKey ? sessionFirstView.get(sessionKey) : undefined;
      const source = String(item?.trafficSource || (firstView ? sourceName(firstView.item) : '') || 'unknown').toLowerCase();
      ensureSource(source).affiliateClicks++;
    });
    const sourceRows = [...sourceStats.values()]
      .map((row) => ({
        ...row,
        clickRate: row.sessions > 0 ? (row.affiliateClicks / row.sessions) * 100 : 0,
      }))
      .sort((a, b) => b.sessions - a.sessions || b.pageviews - a.pageviews);

    const landingStats = new Map<string, { page: string; sessions: number; pageviews: number; affiliateClicks: number }>();
    const ensureLanding = (page: string) => {
      const key = page || '/';
      if (!landingStats.has(key)) landingStats.set(key, { page: key, sessions: 0, pageviews: 0, affiliateClicks: 0 });
      return landingStats.get(key)!;
    };
    views.forEach(({ item }) => ensureLanding(String(item?.pagePath || '/')).pageviews++);
    sessionFirstView.forEach(({ item }) => ensureLanding(String(item?.landingPage || item?.pagePath || '/')).sessions++);
    affiliateClicks.forEach(({ item }) => ensureLanding(String(item?.sourcePage || item?.sourceArticle || item?.pagePath || '/')).affiliateClicks++);
    const landingRows = [...landingStats.values()]
      .sort((a, b) => b.sessions - a.sessions || b.affiliateClicks - a.affiliateClicks)
      .slice(0, 12);

    const sourceForClick = (item: any) => {
      if (item?.trafficSource) return String(item.trafficSource).toLowerCase();
      const sessionKey = String(item?.sessionId || '').trim();
      const firstView = sessionKey ? sessionFirstView.get(sessionKey) : undefined;
      return firstView ? sourceName(firstView.item) : 'unknown';
    };
    const recentClicks = [...affiliateClicks]
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 25)
      .map(({ item, date }) => ({
        ...item,
        _date: date,
        _source: sourceForClick(item),
        _sourcePage: String(item?.sourcePage || item?.sourceArticle || item?.pagePath || '/'),
        _destination: String(item?.destinationHost || (() => {
          try { return new URL(String(item?.targetUrl || ''), window.location.origin).hostname; } catch { return ''; }
        })() || item?.targetUrl || 'unknown'),
      }));

    const days = Array.from({ length: 7 }, (_, offset) => {
      const day = new Date(start);
      day.setDate(start.getDate() + offset);
      const key = day.toISOString().slice(0, 10);
      return {
        name: day.toLocaleDateString(undefined, { weekday: 'short' }),
        pageviews: views.filter(({ date }) => date.toISOString().slice(0, 10) === key).length,
        sessions: [...sessionFirstView.values()].filter(({ date }) => date.toISOString().slice(0, 10) === key).length,
        affiliateClicks: affiliateClicks.filter(({ date }) => date.toISOString().slice(0, 10) === key).length,
        leads: capturedLeads.filter(({ date }) => date.toISOString().slice(0, 10) === key).length,
      };
    });

    return {
      views: views.length,
      sessions: sessionFirstView.size,
      affiliateClicks: affiliateClicks.length,
      leads: capturedLeads.length,
      days,
      sourceRows,
      landingRows,
      recentClicks,
      topSource: sourceRows[0] || null,
    };
  }, [pageviews, clickEvents, leads]);

  // -------------------------------------------------------------
  // FILTERED TOOLS COMPUTATION
  // -------------------------------------------------------------
  const filteredToolsList = useMemo(() => {
    let list = Object.values(tools) as ToolConfig[];

    // 1. Search Query
    if (toolSearchQuery.trim()) {
      const q = toolSearchQuery.toLowerCase().trim();
      list = list.filter(t => 
        t.name.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.bestFor.toLowerCase().includes(q) ||
        (t.affiliateUrl && t.affiliateUrl.toLowerCase().includes(q)) ||
        (t.standardUrl && t.standardUrl.toLowerCase().includes(q))
      );
    }

    // 2. Category Filter
    if (toolCategoryFilter !== 'all') {
      list = list.filter(t => t.category === toolCategoryFilter);
    }

    // 3. Status Filter
    if (toolStatusFilter === 'affiliate-on') {
      list = list.filter(t => t.isAffiliate);
    } else if (toolStatusFilter === 'affiliate-off') {
      list = list.filter(t => !t.isAffiliate);
    }

    // 4. Sorting
    list = [...list].sort((a, b) => {
      if (toolSortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (toolSortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (toolSortBy === 'category') return a.category.localeCompare(b.category);
      if (toolSortBy === 'clicks-desc') {
        const clicksA = analyticsSummary.clicksByTool[a.name] || 0;
        const clicksB = analyticsSummary.clicksByTool[b.name] || 0;
        return clicksB - clicksA;
      }
      return 0;
    });

    return list;
  }, [tools, toolSearchQuery, toolCategoryFilter, toolStatusFilter, toolSortBy, analyticsSummary]);

  // -------------------------------------------------------------
  // FILTERED GUIDES COMPUTATION
  // -------------------------------------------------------------
  const allGuideTags = useMemo(() => {
    const set = new Set<string>();
    guides.forEach(g => g.tags?.forEach(t => set.add(t)));
    return Array.from(set);
  }, [guides]);

  const filteredGuidesList = useMemo(() => {
    let list = [...guides];

    // 1. Search Query
    if (guideSearchQuery.trim()) {
      const q = guideSearchQuery.toLowerCase().trim();
      list = list.filter(g => 
        g.title.toLowerCase().includes(q) ||
        g.slug.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.excerpt.toLowerCase().includes(q) ||
        g.metaDescription.toLowerCase().includes(q) ||
        g.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    // 2. Category Filter
    if (guideCategoryFilter !== 'all') {
      list = list.filter(g => g.category === guideCategoryFilter);
    }

    // 3. Status Filter
    if (guideStatusFilter === 'featured') {
      list = list.filter(g => g.featured);
    } else if (guideStatusFilter === 'standard') {
      list = list.filter(g => !g.featured);
    }

    // 4. Tag Filter
    if (guideTagFilter !== 'all') {
      list = list.filter(g => g.tags.includes(guideTagFilter));
    }

    // 5. Sorting
    list.sort((a, b) => {
      if (guideSortBy === 'updated-desc') return b.updatedDate.localeCompare(a.updatedDate);
      if (guideSortBy === 'updated-asc') return a.updatedDate.localeCompare(b.updatedDate);
      if (guideSortBy === 'title-asc') return a.title.localeCompare(b.title);
      if (guideSortBy === 'readtime-desc') return b.readTimeMinutes - a.readTimeMinutes;
      return 0;
    });

    return list;
  }, [guides, guideSearchQuery, guideCategoryFilter, guideStatusFilter, guideTagFilter, guideSortBy]);

  // -------------------------------------------------------------
  // FILTERED CLICK EVENTS COMPUTATION
  // -------------------------------------------------------------
  const filteredClickEvents = useMemo(() => {
    let list = [...clickEvents];

    if (logSearchQuery.trim()) {
      const q = logSearchQuery.toLowerCase().trim();
      list = list.filter(e => 
        e.toolName.toLowerCase().includes(q) ||
        e.ctaPosition.toLowerCase().includes(q) ||
        e.targetUrl.toLowerCase().includes(q) ||
        e.pagePath.toLowerCase().includes(q)
      );
    }

    if (logTypeFilter === 'affiliate') {
      list = list.filter(e => e.isAffiliate);
    } else if (logTypeFilter === 'standard') {
      list = list.filter(e => !e.isAffiliate);
    }

    return list;
  }, [clickEvents, logSearchQuery, logTypeFilter]);

  // CSV Export for Click Events
  const handleExportClicksCSV = () => {
    const currentClicks = clickEvents || [];
    if (currentClicks.length === 0) {
      showToast('No click logs to export', 'info');
      return;
    }
    const headers = ['Timestamp', 'Tool Slug', 'Tool Name', 'Placement', 'Page Path', 'Is Affiliate', 'Target URL'];
    const rows = clickEvents.map(e => [
      `"${new Date(e.timestamp).toISOString()}"`,
      `"${e.toolSlug}"`,
      `"${e.toolName}"`,
      `"${e.ctaPosition}"`,
      `"${e.pagePath}"`,
      e.isAffiliate ? 'true' : 'false',
      `"${e.targetUrl}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `affiliate-clicks-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Click logs CSV exported successfully!');
  };

  const handleExportLeadsCSV = () => {
    const currentLeads = leads;
    if (currentLeads.length === 0) {
      showToast('No email leads to export yet.', 'info');
      return;
    }
    const headers = ['Email', 'Resource ID', 'Resource Title', 'Timestamp', 'Source Path'];
    const rows = currentLeads.map(l => [
      `"${l.email}"`,
      `"${l.leadMagnetId}"`,
      `"${adminDataService.getLeadMagnets().find((m: any) => m.id === l.leadMagnetId)?.title || 'Unknown'}"`,
      `"${l.createdAt}"`,
      `"${l.sourcePage}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bennietay-email-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${currentLeads.length} leads to CSV!`);
  };


  const [newCommission, setNewCommission] = useState({ date: new Date().toISOString().split('T')[0], amount: '', platform: 'Shopify' });

  const handleAddCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommission.amount || isNaN(Number(newCommission.amount))) return;
    
    const entry: CommissionEntry = {
      id: Math.random().toString(36).substring(7),
      date: newCommission.date,
      amount: Number(newCommission.amount),
      platform: newCommission.platform,
      program: newCommission.platform.toLowerCase(),
      transactionId: `TX_${Date.now()}`,
      status: 'unverified',
      source: 'manual_entry',
      verificationStatus: 'unverified'
    };

    try {
      await adminDataService.saveCommissions([entry]);
      await refreshData();
      setNewCommission({ ...newCommission, amount: '' });
      showToast('Entry saved as unverified. It will not count as earned commission.');
    } catch (err: any) {
      showToast(err?.message || 'Commission entry was not saved.', 'error');
    }
  };

  const handleReviewMerchantReport = async (entry: CommissionEntry) => {
    if(entry.source !== 'merchant_report_csv' || !entry.transactionId) return;
    const evidence=window.prompt('Verify this transaction in the actual merchant portal first. Enter a non-secret reference, review date and observed status (at least 20 characters):');
    if(!evidence || evidence.trim().length < 20)return showToast('Evidence review was not completed.','error');
    if(!window.confirm('Confirm you checked the original merchant portal for transaction '+entry.transactionId+' and that its reported status is accurate?'))return;
    try {
      await adminDataService.verifyMerchantCommission({
        network:String(entry.network||'custom'),transactionId:entry.transactionId,verificationEvidence:evidence.trim()
      });
      await refreshData();
      showToast('Merchant report reviewed. Audit record saved.');
    }catch(error:any){showToast(error.message || 'Verification failed.','error');}
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const rows = parseCommissionCsv(text);
        if (rows.length < 2) throw new Error('The CSV is empty.');
        const normalize = (value: string) => value.replace(/^\uFEFF/, '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
        const headers = rows[0].map(normalize);
        const col = (...names: string[]) => headers.findIndex(h => names.includes(h));
        const dateCol = col('date','commissiondate','transactiondate','createdat');
        const amountCol = col('commission','commissionamount','payout','payoutamount','earnings','amount');
        const programCol = col('program','platform','merchant','partner');
        const txCol = col('transactionid','transaction','orderid','conversionid','referralid');
        const statusCol = col('status','commissionstatus','payoutstatus');
        const currencyCol = col('currency','currencycode');
        const networkCol = col('network','affiliateprogram','partnernetwork');
        const clickCol = col('clickid','subid','subid1','afftrack','sid');
        if ([dateCol,amountCol,programCol,txCol,currencyCol].some(index => index < 0)) {
          throw new Error('Required CSV columns: date, commission amount, program, merchant transaction ID and currency.');
        }
        const newEntries: CommissionEntry[] = [];
        const known = new Set(commissions.map(item => `${String(item.network || 'custom').toLowerCase()}|${item.transactionId}`));
        const sourceFile = file.name.replace(/[\r\n]/g, '').slice(0, 160);
        rows.slice(1).forEach(cols => {
          const amount = Number(String(cols[amountCol] || '').replace(/[$,\s]/g, ''));
          const platform = String(cols[programCol] || '').trim();
          const transactionId = String(cols[txCol] || '').trim();
          const network = networkCol >= 0 ? String(cols[networkCol] || 'custom').trim().toLowerCase() : 'custom';
          const dedupeKey = `${network}|${transactionId}`;
          const date = dateCol >= 0 ? String(cols[dateCol] || '').trim() : new Date().toISOString();
          const parsedDate = Date.parse(date);
          const rawStatus = statusCol >= 0 ? String(cols[statusCol] || '').trim().toLowerCase() : '';
          const status = ['approved','paid','pending','reversed'].includes(rawStatus) ? rawStatus as CommissionEntry['status'] : 'unverified';
          const currency = currencyCol >= 0 ? String(cols[currencyCol] || '').trim().toUpperCase() : '';
          if (platform && transactionId && transactionId.length <= 240 && Number.isFinite(amount) && amount >= 0 && Number.isFinite(parsedDate) && /^[A-Z]{3}$/.test(currency) && !known.has(dedupeKey)) {
            newEntries.push({
              id: `${platform.toLowerCase()}_${transactionId}`,
              date: new Date(parsedDate).toISOString(),
              amount, platform, program: platform.toLowerCase(), transactionId, currency,
              network,
              clickId: clickCol >= 0 ? String(cols[clickCol] || '').trim() : undefined,
              status: 'unverified',
              merchantStatus: status,
              source: 'merchant_report_csv',
              verificationStatus: 'merchant_reported',
              rawPayload: { sourceFile },
            });
            known.add(dedupeKey);
          }
        });
        if (newEntries.length > 0) {
          const importResult=await adminDataService.importCommissions(newEntries);
          await refreshData();
          showToast(`Imported ${importResult.imported} merchant-reported rows; ${importResult.duplicates} duplicates ignored. Evidence review is required before revenue counts.`);
        } else showToast('No new valid transaction rows found.', 'info');
      } catch (err: any) {
        showToast(err?.message || 'Failed to parse CSV.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };





  const handleTestEmail = async () => {
    const testEmail = prompt('Enter a test email address to verify SMTP:');
    if (!testEmail) return;
    
    showToast('Sending test email...', 'success');
    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch('/api/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ email: testEmail })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Test email sent successfully!', 'success');
      } else {
        showToast('Failed to send test email: ' + (data.error || 'Unknown error'), 'error');
      }
    } catch (e) {
      showToast('Error triggering test email.', 'error');
    }
  };

  const handleClearLeads = async () => {
    if (window.confirm('Are you sure you want to clear all collected email leads? This action cannot be undone.')) {
      await adminDataService.clearLeads();
      setLeads([]);
      showToast('Email leads database cleared.', 'info');
    }
  };

  const handleUnsubscribeLead = async (email: string) => {
    adminDataService.unsubscribeLead(email);
    setLeads(leads.map(l => l.email === email ? { ...l, status: 'unsubscribed' } : l));
    showToast(`Unsubscribed lead ${email}`, 'info');
  };
  
  const handleHardDeleteLead = async (email: string) => {
    if (!window.confirm('Delete this lead permanently?')) return;
    adminDataService.hardDeleteLead(email);
    setLeads(leads.filter(l => l.email !== email));
    showToast(`Permanently deleted lead ${email}`, 'info');
  };

  // -------------------------------------------------------------
  // TOOL ACTIONS
  // -------------------------------------------------------------
  const handleSaveTool = (tool: ToolConfig) => {
    adminDataService.updateTool(tool);
    setTools(adminDataService.getTools());
    setIsToolModalOpen(false);
    setEditingTool(null);
    showToast(`Saved tool "${tool.name}" successfully!`);
  };

  const handleDeleteTool = (slug: string) => {
    if (window.confirm(`Are you sure you want to delete the tool "${slug}"?`)) {
      adminDataService.deleteTool(slug);
      setTools(adminDataService.getTools());
      showToast(`Deleted tool "${slug}"`, 'info');
    }
  };

  const handleToggleToolAffiliate = (tool: ToolConfig) => {
    const updated = { ...tool, isAffiliate: !tool.isAffiliate };
    adminDataService.updateTool(updated);
    setTools(adminDataService.getTools());
    showToast(`Switched "${tool.name}" affiliate mode to ${updated.isAffiliate ? 'ACTIVE' : 'STANDARD'}`);
  };

  const handleImportAffiliates = async () => {
    const rows = affiliateImportText.split(/\r?\n/).map(line => {
      const parts = line.split(/\t|\s*\|\s*/).map(value => value.trim()).filter(Boolean);
      return parts.length >= 2 ? { name: parts[0], affiliateUrl: parts[1] } : null;
    }).filter(Boolean) as Array<{ name: string; affiliateUrl: string }>;
    if (!rows.length) return showToast('Add one partner per line as: Name | Affiliate URL', 'error');
    setIsImportingAffiliates(true);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/affiliate-import', {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify({ rows })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Import failed');
      const refreshed = await adminDataService.loadAdminData();
      if (refreshed.tools) { setTools(refreshed.tools); adminDataService.init(); }
      setAffiliateImportText('');
      showToast(`Imported ${result.imported?.length || 0} affiliate links${result.rejected?.length ? `; rejected ${result.rejected.length}` : ''}.`);
    } catch (error: any) {
      showToast(error?.message || 'Affiliate import failed.', 'error');
    } finally { setIsImportingAffiliates(false); }
  };


  // -------------------------------------------------------------
  // GUIDE ACTIONS
  // -------------------------------------------------------------
  const handleSaveGuide = (guide: GuideArticle) => {
    adminDataService.saveGuide(guide);
    setGuides(adminDataService.getGuides());
    setIsGuideModalOpen(false);
    setEditingGuide(null);
    showToast(`Saved article "${guide.title}" successfully!`);
  };

  const handleDeleteGuide = (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete the article "${title}"?`)) {
      adminDataService.deleteGuide(id);
      setGuides(adminDataService.getGuides());
      showToast(`Deleted article "${title}"`, 'info');
    }
  };

  // -------------------------------------------------------------
  // SETTINGS & BACKUP ACTIONS
  // -------------------------------------------------------------
  
  const handleSaveMagnet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMagnet) return;
    const newMagnets = [...leadMagnets];
    const existingIndex = newMagnets.findIndex(m => m.id === editingMagnet.id);
    if (existingIndex >= 0) {
      newMagnets[existingIndex] = editingMagnet;
    } else {
      newMagnets.push({ ...editingMagnet, id: editingMagnet.id || Math.random().toString(36).substring(7) });
    }
    adminDataService.saveLeadMagnets(newMagnets);
    setLeadMagnets(newMagnets);
    setIsMagnetModalOpen(false);
    setEditingMagnet(null);
    showToast('Lead Magnet saved successfully!');
  };

  const handleDeleteMagnet = (id: string) => {
    if (window.confirm('Are you sure you want to delete this Lead Magnet?')) {
      const newMagnets = leadMagnets.filter(m => m.id !== id);
      adminDataService.saveLeadMagnets(newMagnets);
      setLeadMagnets(newMagnets);
      showToast('Lead Magnet deleted.', 'info');
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    adminDataService.saveSettings(settings)
      .then(() => showToast('Site settings updated successfully!'))
      .catch((error: any) => showToast(error?.message || 'Could not save site settings.', 'error'));
  };

  const handleSaveAnalyticsSettings = async () => {
    try {
      const saved = {
        ga4MeasurementId: (settings.ga4MeasurementId || '').trim().toUpperCase(),
        googleSearchConsoleCode: (settings.googleSearchConsoleCode || '').trim(),
        indexNowKey: (settings.indexNowKey || '').trim(),
      };
      if (saved.ga4MeasurementId && !/^G-[A-Z0-9]{5,20}$/.test(saved.ga4MeasurementId)) {
        throw new Error('Enter a GA4 web stream Measurement ID beginning with G-.');
      }
      if (saved.indexNowKey && !/^[A-Za-z0-9_-]{8,128}$/.test(saved.indexNowKey)) {
        throw new Error('Enter a valid IndexNow key (8–128 letters, numbers, underscores, or hyphens).');
      }
      if (saved.googleSearchConsoleCode && !/^[A-Za-z0-9_-]{20,200}$/.test(saved.googleSearchConsoleCode)) {
        throw new Error('Enter the verification token or leave the field blank.');
      }
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await getAuthHeaders()) },
        body: JSON.stringify(saved),
      });
      if (!response.ok) throw new Error('Could not save analytics settings.');
      setSettings(current => ({ ...current, ...saved }));
      showToast('Analytics settings saved.');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save analytics settings.', 'error');
    }
  };

  const configuredOffers = settings.serviceOffers || [];
  const updateServiceOffer = (index: number, changes: Record<string, unknown>) => {
    const serviceOffers = configuredOffers.map((offer, offerIndex) => offerIndex === index ? { ...offer, ...changes } : offer);
    setSettings({ ...settings, serviceOffers });
  };

  const addServiceOffer = () => {
    const nextOrder = configuredOffers.length + 1;
    setSettings({
      ...settings,
      serviceOffers: [...configuredOffers, {
        id: `service-${Date.now()}`,
        name: 'New Service Offer',
        price: 'From $0',
        description: 'Describe the outcome this service delivers.',
        includes: ['Define the first deliverable'],
        tone: 'indigo',
        icon: 'settings',
        active: true,
        sortOrder: nextOrder
      }]
    });
  };

  const removeServiceOffer = (index: number) => {
    if (!window.confirm('Remove this service offer from the public services page?')) return;
    setSettings({ ...settings, serviceOffers: configuredOffers.filter((_, offerIndex) => offerIndex !== index) });
  };

  const handleExportBackup = async () => {
    try {
      const data = await adminDataService.loadAdminData();
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bennietay-resources-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup JSON file downloaded!');
    } catch (e) {
      showToast('Failed to export backup', 'error');
    }
  };

  const monthlyRevenueTarget = Math.max(Number(settings.monthlyRevenueTarget) || 10000, 1);
  const monthlyLeadTarget = Math.max(Number(settings.monthlyLeadTarget) || 500, 1);
  const monthlyAffiliateClickTarget = Math.max(Number(settings.monthlyAffiliateClickTarget) || 300, 1);
  const revenueProgress = Math.min((analyticsSummary.monthConfirmedRevenue / monthlyRevenueTarget) * 100, 100);
  const leadProgress = Math.min((analyticsSummary.monthLeads / monthlyLeadTarget) * 100, 100);
  const clickProgress = Math.min((analyticsSummary.monthAffiliateClicks / monthlyAffiliateClickTarget) * 100, 100);
  const revenueGap = Math.max(monthlyRevenueTarget - analyticsSummary.monthConfirmedRevenue, 0);

  

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      <SeoHead
        title="Admin Control Center & CMS | Bennie Tay Resources"
        description="Affiliate link configuration, CMS content editing, and outbound click analytics."
        canonicalPath="/admin"
      />

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 border text-xs font-bold ${
              toastMessage.type === 'success'
                ? 'bg-emerald-950 border-emerald-700 text-emerald-200'
                : toastMessage.type === 'error'
                ? 'bg-rose-950 border-rose-700 text-rose-200'
                : 'bg-slate-900 border-slate-700 text-slate-200'
            }`}
          >
            {toastMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-400" />
            )}
            <span>{toastMessage.title}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Admin Navigation Bar */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('/')}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              title="Return to Public Site"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => auth.signOut()}
              className="p-2 rounded-xl bg-rose-950/50 hover:bg-rose-900 text-rose-300 hover:text-white text-xs flex items-center gap-1.5 transition-colors"
              title="Sign out of the admin session"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-black text-white text-xs">
                BT
              </div>
              <div>
                <span className="text-sm font-bold text-white block leading-tight">Admin Control Center</span>
                <span className="text-[10px] text-slate-400 font-mono">resources.bennietay.com</span>
              </div>
            </div>
            <div className="hidden xl:block max-w-[220px] truncate text-[10px] text-slate-500" title={auth.currentUser?.email || ''}>
              {auth.currentUser?.email || 'Authenticated admin'}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={refreshData}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs flex items-center gap-1.5 transition-colors"
              title="Sync & Refresh Storage"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sync</span>
            </button>

            <button
              onClick={handleExportBackup}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs flex items-center gap-1.5 transition-colors"
              title="Export Full Project Backup"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export JSON</span>
            </button>

            
          </div>
        </div>
      </header>

      {/* Main Admin Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-2">
          <div className="p-2 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
            
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard Overview</span>
            </button>

            <button
              onClick={() => setActiveTab('affiliate-os')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'affiliate-os' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'}`}
            >
              <div className="flex items-center gap-3">
                <Sliders className="w-4 h-4 text-emerald-300" />
                <span>Affiliate OS V1–V6</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[9px] bg-emerald-950 text-emerald-300 border border-emerald-800 font-black">NEW</span>
            </button>

            <button
              onClick={() => setActiveTab('automated')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'automated'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>Automated Engine</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                Auto
              </span>
            </button>

            <button
              onClick={() => setActiveTab('organic')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold ${activeTab === 'organic' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              <TrendingUp className="w-4 h-4" /> Organic Traffic
            </button>

            <button
              onClick={() => setActiveTab('programs')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'programs'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Compass className="w-4 h-4" />
                <span>Dedicated Programs</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono">
                {Object.keys(getAllPrograms()).length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('affiliates')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'affiliates'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Link2 className="w-4 h-4" />
                <span>Affiliate Links & UTM</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300 font-mono">
                {Object.keys(tools).length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('leads')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'leads'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4" />
                <span>Email Leads & Subscribers</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono">
                {leads.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('sequences')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'sequences'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Layers className="w-4 h-4" />
                <span>Sequences & Drips</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300 font-mono">
                {sequences.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('pipeline')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'pipeline' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-800/60'}`}
            >
              <div className="flex items-center gap-3"><Target className="w-4 h-4" /><span>Service Pipeline</span></div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-violet-950 text-violet-300 border border-violet-800 font-mono">{serviceApplications.length}</span>
            </button>

            <button
              onClick={() => setActiveTab('cms')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'cms'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4" />
                <span>CMS Articles & Guides</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300 font-mono">
                {guides.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Activity className="w-4 h-4" />
                <span>Click Telemetry Logs</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono">
                {clickEvents.length}
              </span>
            </button>


            <button
              onClick={() => setActiveTab('traffic')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'traffic'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <BarChart3 className="w-4 h-4" />
                <span>Traffic Analytics</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('commissions')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'commissions'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <DollarSign className="w-4 h-4" />
                <span>Commission Tracker</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Platform Settings & SEO</span>
            </button>

            <button
              onClick={() => setActiveTab('email')}
              className={`w-full flex items-center justify-start gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'email'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Mail className="w-4 h-4" />
              <span>Email Configuration</span>
            </button>
          </div>

          {/* Quick Stats Panel */}
          <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-3">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Live Health</span>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Active Partner Tools</span>
                <span className="font-mono text-white font-bold">{(Object.values(tools) as ToolConfig[]).filter(t => t.isAffiliate).length}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Total Content Guides</span>
                <span className="font-mono text-white font-bold">{guides.length}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Total Clicks Logged</span>
                <span className="font-mono text-emerald-400 font-bold">{clickEvents.length}</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="lg:col-span-9 space-y-6">

          {/* =====================================================================
              TAB: AUTOMATED AFFILIATE ENGINE HUB
              ===================================================================== */}
          {activeTab === 'affiliate-os' && <Suspense fallback={<AdminPanelLoading />}><AffiliateOSControlCenter /></Suspense>}
          {activeTab === 'organic' && <Suspense fallback={<AdminPanelLoading />}><OrganicTrafficPanel /></Suspense>}
          {activeTab === 'automated' && (
            <Suspense fallback={<AdminPanelLoading />}>
              <AutomatedAffiliateHub
                tools={tools}
                clickEvents={clickEvents}
                commissions={commissions}
                sequences={sequences}
                leads={leads}
                onRefreshData={refreshData}
                showToast={showToast}
              />
            </Suspense>
          )}
          
          {/* =====================================================================
              TAB 1: OVERVIEW DASHBOARD
              ===================================================================== */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Top Banner */}
              <div className="p-6 sm:p-8 bg-gradient-to-br from-indigo-900/40 via-slate-900 to-slate-900 border border-indigo-500/20 rounded-3xl relative overflow-hidden">
                <div className="max-w-xl space-y-3 relative z-10">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    <Sparkles className="w-3 h-3 text-indigo-400" />
                    <span>Control Station</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    Affiliate Revenue & Content Dashboard
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Manage referral link destinations, track outbound engagement, generate custom campaign UTM tags, and author new tutorial guides.
                  </p>
                </div>
              </div>

              {/* Revenue operating metrics */}
              <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl mb-4">
                <p className="text-amber-200/80 text-[11px] font-medium">
                  <span className="font-bold text-amber-400">Operator note:</span> Revenue is counted only from approved or paid commissions. Pending commissions remain visible separately so growth decisions use cash-realistic numbers.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-semibold">Total Clicks</span>
                    <MousePointerClick className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div className="text-2xl font-black text-white font-mono">
                    {analyticsSummary.totalClicks}
                  </div>
                  <span className="text-[11px] text-slate-500 mt-1 block">Live telemetry logs</span>
                </div>

                <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-semibold">Affiliate Clicks</span>
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-black text-emerald-400 font-mono">
                    {analyticsSummary.affiliateClicks}
                  </div>
                  <span className="text-[11px] text-slate-500 mt-1 block">Monetized outbound links</span>
                </div>

                <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-semibold">Active Partners</span>
                    <Link2 className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="text-2xl font-black text-white font-mono">
                    {(Object.values(tools) as ToolConfig[]).filter(t => t.isAffiliate).length}
                  </div>
                  <span className="text-[11px] text-slate-500 mt-1 block">Of {Object.keys(tools).length} total tools</span>
                </div>

                <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-semibold">Captured Leads</span>
                    <Users className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="text-2xl font-black text-white font-mono">{analyticsSummary.leadsCaptured}</div>
                  <span className="text-[11px] text-slate-500 mt-1 block">Owned audience, not rented traffic</span>
                </div>

                <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-semibold">Confirmed Revenue</span>
                    <DollarSign className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-black text-emerald-400 font-mono">${analyticsSummary.confirmedRevenue.toFixed(2)}</div>
                  <span className="text-[11px] text-slate-500 mt-1 block">{analyticsSummary.conversions} approved/paid conversions</span>
                </div>

                <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-semibold">Revenue / Affiliate Click</span>
                    <TrendingUp className="w-4 h-4 text-violet-400" />
                  </div>
                  <div className="text-2xl font-black text-violet-300 font-mono">${analyticsSummary.revenuePerAffiliateClick.toFixed(2)}</div>
                  <span className="text-[11px] text-slate-500 mt-1 block">Pending: ${analyticsSummary.pendingRevenue.toFixed(2)}</span>
                </div>
              </div>

              {/* Monthly operating target */}
              <div className="mt-6 p-6 bg-gradient-to-br from-indigo-950/70 to-slate-900 border border-indigo-800/60 rounded-2xl space-y-5">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Target className="w-4 h-4 text-indigo-300" />
                      <span>Monthly Operating Target</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">Month-to-date pacing toward your configured revenue goal. Use approved/paid commissions for the cash-realistic view.</p>
                  </div>
                  <button type="button" onClick={() => setActiveTab('settings')} className="text-xs font-semibold text-indigo-300 hover:text-white transition-colors">Adjust targets →</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {[
                    { label: 'Confirmed revenue', value: `$${analyticsSummary.monthConfirmedRevenue.toFixed(0)}`, target: `$${monthlyRevenueTarget.toFixed(0)}`, progress: revenueProgress, tone: 'bg-emerald-400', note: revenueGap > 0 ? `$${revenueGap.toFixed(0)} gap to target` : 'Target reached' },
                    { label: 'Owned leads', value: String(analyticsSummary.monthLeads), target: String(monthlyLeadTarget), progress: leadProgress, tone: 'bg-cyan-400', note: `${Math.max(monthlyLeadTarget - analyticsSummary.monthLeads, 0)} leads to target` },
                    { label: 'Affiliate clicks', value: String(analyticsSummary.monthAffiliateClicks), target: String(monthlyAffiliateClickTarget), progress: clickProgress, tone: 'bg-violet-400', note: `${Math.max(monthlyAffiliateClickTarget - analyticsSummary.monthAffiliateClicks, 0)} clicks to target` }
                  ].map(metric => (
                    <div key={metric.label}>
                      <div className="flex items-end justify-between gap-2 mb-2">
                        <span className="text-xs text-slate-300 font-semibold">{metric.label}</span>
                        <span className="text-[11px] text-slate-500">/ {metric.target}</span>
                      </div>
                      <div className="text-2xl font-black text-white font-mono">{metric.value}</div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden mt-3"><div className={`h-full rounded-full ${metric.tone}`} style={{ width: `${metric.progress}%` }} /></div>
                      <span className="text-[10px] text-slate-500 mt-1 block">{metric.progress.toFixed(0)}% paced · {metric.note}</span>
                    </div>
                  ))}
                </div>
                <div className="text-[11px] text-indigo-200/70 border-t border-indigo-800/50 pt-3">Recommended model: affiliate commissions create baseline cash flow; service CTAs and owned products close the gap when affiliate volume is still developing.</div>
              </div>

              {/* Quick Actions Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Top Performing Tools */}
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-indigo-400" />
                    <span>Top Performing Partner Tools</span>
                  </h3>
                  <div className="space-y-2">
                    {analyticsSummary.topTools.length === 0 ? (
                      <p className="text-xs text-slate-500 py-4 text-center font-mono">
                        No click events recorded yet.
                      </p>
                    ) : (
                      analyticsSummary.topTools.map(([toolName, count]) => (
                        <div key={toolName} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
                          <span className="text-xs font-bold text-white">{toolName}</span>
                          <span className="text-xs font-mono font-bold text-indigo-400">{count} clicks</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Top CTA Placements */}
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-emerald-400" />
                    <span>Top CTA Placements</span>
                  </h3>
                  <div className="space-y-2">
                    {analyticsSummary.topPlacements.length === 0 ? (
                      <p className="text-xs text-slate-500 py-4 text-center font-mono">
                        No placement events recorded yet.
                      </p>
                    ) : (
                      analyticsSummary.topPlacements.map(([placement, count]) => (
                        <div key={placement} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
                          <span className="text-xs font-mono text-slate-300">{placement}</span>
                          <span className="text-xs font-mono font-bold text-emerald-400">{count} clicks</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* =====================================================================
              TAB: DEDICATED AFFILIATE PROGRAM LANDING PAGES
              ===================================================================== */}
          {activeTab === 'programs' && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-black text-white tracking-tight">
                    Dedicated Program Landing Pages
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400">
                    High-converting standalone landing pages for our 6 core recommended partner programs.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-950/80 border border-emerald-800 px-3 py-1.5 rounded-xl font-bold">
                    6 Active Programs
                  </span>
                </div>
              </div>

              {/* Programs Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {Object.values(getAllPrograms()).map((prog) => {
                  const hasAffiliate = Boolean(prog.affiliateUrl && prog.affiliateUrl.trim().length > 0);
                  const effectiveUrl = hasAffiliate ? prog.affiliateUrl! : prog.standardUrl;

                  return (
                    <div
                      key={prog.slug}
                      className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all shadow-sm"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800">
                            /{prog.slug}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            hasAffiliate ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {hasAffiliate ? 'Affiliate Active' : 'Standard Link'}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-base font-bold text-white">{prog.name}</h3>
                          <p className="text-xs text-slate-400 mt-1 line-clamp-2">{prog.tagline}</p>
                        </div>

                        <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 text-[11px] font-mono text-slate-300 space-y-1">
                          <span className="text-[10px] text-slate-400 block uppercase font-sans font-bold">Outbound Destination:</span>
                          <span className="text-indigo-400 truncate block">{effectiveUrl}</span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-800/80 space-y-2">
                        <button
                          onClick={() => onNavigate(`/${prog.slug}`)}
                          className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Live Landing Page</span>
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCopy(`https://resources.bennietay.com/${prog.slug}`, `/${prog.slug}`)}
                            className="flex-1 py-1.5 px-2 bg-slate-950 hover:bg-slate-800 text-slate-300 text-[11px] font-semibold rounded-lg flex items-center justify-center gap-1 border border-slate-800 transition-colors cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            <span>Copy URL</span>
                          </button>

                          <a
                            href={effectiveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg border border-slate-800 transition-colors"
                            title="Visit Destination"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}

          {/* =====================================================================
              TAB: EMAIL LEADS & SUBSCRIBERS
              ===================================================================== */}
          {activeTab === 'pipeline' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div><h2 className="text-xl font-black text-white">Service revenue pipeline</h2><p className="text-xs text-slate-400 mt-1">Move enquiries through qualification, sales, delivery, and completion. Values feed the operating view.</p></div>
              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {[
                  ['Applications', serviceApplications.length],
                  ['Booked', serviceApplications.filter((item) => item.status === 'booked').length],
                  ['Won', serviceApplications.filter((item) => ['won', 'delivering', 'completed'].includes(item.status)).length],
                  ['Close rate', `${serviceApplications.length ? Math.round((serviceApplications.filter((item) => ['won', 'delivering', 'completed'].includes(item.status)).length / serviceApplications.length) * 100) : 0}%`],
                  ['Pipeline value', `$${serviceApplications.filter((item) => !['lost', 'completed'].includes(item.status)).reduce((sum, item) => sum + (Number(item.estimatedValue) || 0), 0).toLocaleString()}`],
                  ['Collected', `$${serviceApplications.reduce((sum, item) => sum + (Number(item.collectedRevenue) || 0), 0).toLocaleString()}`],
                  ['Delivery hours', serviceApplications.reduce((sum, item) => sum + (Number(item.deliveryHours) || 0), 0)]
                ].map(([label, value]) => <div key={String(label)} className="rounded-2xl border border-slate-800 bg-slate-900 p-4"><p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">{label}</p><p className="text-2xl font-black text-white mt-2">{value}</p></div>)}
              </div>
              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {[
                  ['Email deliveries', emailEvents.filter((item) => item.event === 'delivered').length],
                  ['Email opens', emailEvents.filter((item) => item.event === 'open').length],
                  ['Email clicks', emailEvents.filter((item) => item.event === 'click').length],
                  ['Automation runs', automationRuns.length]
                ].map(([label, value]) => <div key={String(label)} className="rounded-2xl border border-slate-800 bg-slate-900 p-4"><p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">{label}</p><p className="text-2xl font-black text-white mt-2">{value}</p></div>)}
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden">
                {serviceApplications.length === 0 ? <p className="p-8 text-sm text-slate-400">No applications yet. The form is live at <a href="/services#apply" className="text-indigo-400">/services#apply</a>.</p> : serviceApplications.map((item) => (
                  <div key={item.id} className="p-5 border-b border-slate-800 last:border-0 grid lg:grid-cols-12 gap-4 items-start">
                    <div className="lg:col-span-4"><p className="text-sm font-bold text-white">{item.name}</p><a href={`mailto:${item.email}`} className="text-xs text-indigo-400">{item.email}</a><p className="text-xs text-slate-500 mt-1">{item.business || 'No business name'} · {item.service}</p></div>
                    <p className="lg:col-span-4 text-xs text-slate-300 leading-relaxed line-clamp-3">{item.goal}</p>
                    <div className="lg:col-span-2"><label className="text-[10px] text-slate-500 uppercase font-bold">Status</label><select value={item.status || 'new'} onChange={(e) => updateApplication(item.id, { status: e.target.value })} className="mt-1 w-full rounded-lg bg-slate-800 border border-slate-700 px-2 py-2 text-xs text-white">{['new', 'qualified', 'booked', 'won', 'lost', 'delivering', 'completed'].map((status) => <option key={status}>{status}</option>)}</select></div>
                    <div className="lg:col-span-2 space-y-2"><label className="text-[10px] text-slate-500 uppercase font-bold">Value / collected / hours</label><input aria-label="Estimated project value" type="number" defaultValue={item.estimatedValue || 0} onBlur={(e) => updateApplication(item.id, { estimatedValue: Number(e.target.value) })} className="w-full rounded-lg bg-slate-800 border border-slate-700 px-2 py-2 text-xs text-white" /><div className="grid grid-cols-2 gap-1"><input aria-label="Collected service revenue" title="Collected revenue" type="number" defaultValue={item.collectedRevenue || 0} onBlur={(e) => updateApplication(item.id, { collectedRevenue: Number(e.target.value) })} className="w-full rounded-lg bg-slate-800 border border-slate-700 px-2 py-2 text-xs text-white" /><input aria-label="Delivery hours" title="Delivery hours" type="number" defaultValue={item.deliveryHours || 0} onBlur={(e) => updateApplication(item.id, { deliveryHours: Number(e.target.value) })} className="w-full rounded-lg bg-slate-800 border border-slate-700 px-2 py-2 text-xs text-white" /></div></div>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><p className="text-sm font-bold text-white">This week’s content queue</p><div className="mt-3 space-y-2">{contentQueue.length ? contentQueue.slice(0, 4).map((item) => <div key={item.id} className="flex justify-between gap-3 text-xs"><span className="text-slate-300">{item.title}</span><span className="text-amber-400">{item.status} · approval required</span></div>) : <p className="text-xs text-slate-500">The scheduler creates two approval-ready content tasks each week.</p>}</div></div>
            </motion.div>
          )}

          {activeTab === 'leads' && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-black text-white tracking-tight">
                    Captured Email Leads & Magnet Downloads
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400">
                    Subscribers who requested the Free POD Launch & Profit Checklist across program landing pages and tutorials.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExportLeadsCSV}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-xs font-bold text-emerald-300 border border-emerald-800 transition-colors cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Export Leads CSV</span>
                  </button>

                  <button
                    onClick={handleClearLeads}
                    className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-rose-950 text-xs font-semibold text-slate-300 hover:text-rose-200 border border-slate-800 transition-colors cursor-pointer"
                  >
                    Clear All Leads
                  </button>
                </div>
              </div>

              
              {/* Lead Magnets Management */}
              <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-400" />
                    <span>Lead Magnets / Downloadable Resources</span>
                  </h2>

                  <div className="flex gap-2">
                    <button
                      onClick={handleTestEmail}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>SMTP Test</span>
                    </button>
                    <button
                      onClick={() => {
                        setEditingMagnet({ id: '', title: '', tagline: '', description: '', badge: '', format: '', pages: 0, features: [], downloadUrl: '' });
                        setIsMagnetModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Resource</span>
                    </button>
                  </div>

                </div>

                {leadMagnets.length === 0 ? (
                  <div className="text-center py-6 text-slate-500 text-xs">
                    No lead magnets configured. Add one to start collecting leads.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {leadMagnets.map((magnet, idx) => (
                      <div key={`${magnet.id}-${idx}`} className="p-4 bg-slate-950 border border-slate-800 rounded-xl relative group flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-bold text-white text-sm">{magnet.title}</h3>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => { setEditingMagnet(magnet); setIsMagnetModalOpen(true); }} className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white cursor-pointer"><Edit3 className="w-3 h-3" /></button>
                              <button onClick={() => handleDeleteMagnet(magnet.id)} className="p-1 hover:bg-rose-950 rounded text-slate-400 hover:text-rose-400 cursor-pointer"><Trash2 className="w-3 h-3" /></button>
                            </div>
                          </div>
                          <p className="text-[10px] text-slate-400 mb-2 line-clamp-2">{magnet.description}</p>
                          <div className="text-[10px] text-indigo-400 font-mono truncate">{magnet.downloadUrl || 'No URL configured'}</div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-slate-800 flex justify-between text-[10px] text-slate-500">
                          <span>{leads.filter(l => l.resourceId === magnet.id).length} Leads</span>
                          <span className="uppercase">{magnet.format || 'PDF'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>


              {/* Search & Counter Bar */}
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={leadSearchQuery}
                    onChange={(e) => setLeadSearchQuery(e.target.value)}
                    placeholder="Search by email address or resource title..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="text-xs text-slate-400 font-mono flex items-center gap-2">
                  <span>Total Leads: <strong className="text-emerald-400">{leads.length}</strong></span>
                </div>
              </div>

              {/* Leads Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                {leads.length === 0 ? (
                  <div className="p-12 text-center space-y-3">
                    <Mail className="w-8 h-8 text-slate-600 mx-auto" />
                    <h4 className="text-sm font-bold text-slate-300">No Email Leads Collected Yet</h4>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      When visitors download the free Print on Demand checklist or sign up on landing pages, their emails and timestamps will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                        <tr>
                          <th className="p-3.5">Email Address</th>
                          <th className="p-3.5">Resource Downloaded</th>
                          <th className="p-3.5">Source Page</th>
                          <th className="p-3.5">Timestamp</th>
                          <th className="p-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-mono">
                        {leads
                          .filter(l => 
                            !leadSearchQuery.trim() ||
                            l.email.toLowerCase().includes(leadSearchQuery.toLowerCase().trim()) ||
                            l.resourceTitle.toLowerCase().includes(leadSearchQuery.toLowerCase().trim())
                          )
                          .map((lead, idx) => (
                            <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                              <td className="p-3.5 font-bold text-white font-sans">{lead.email}</td>
                              <td className="p-3.5 text-slate-300 font-sans">{lead.resourceTitle}</td>
                              <td className="p-3.5 text-indigo-400">{lead.sourcePath || '/'}</td>
                              <td className="p-3.5 text-slate-400">
                                {new Date(lead.timestamp).toLocaleString()}
                              </td>
                              <td className="p-3.5 text-right">
                                <div className="flex items-center justify-end gap-1.5 font-sans">
                                  <button
                                    onClick={() => handleCopy(lead.email, 'Email')}
                                    className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                                    title="Copy Email"
                                  >
                                    <Copy className="w-3.5 h-3.5" />
                                  </button>
                                  {lead.status === 'subscribed' && (
                                    <button
                                      onClick={() => handleUnsubscribeLead(lead.email)}
                                      className="p-1.5 bg-slate-950 hover:bg-amber-950 text-slate-400 hover:text-amber-300 rounded-lg transition-colors cursor-pointer"
                                      title="Unsubscribe Lead"
                                    >
                                      <span className="text-[10px] font-bold uppercase">Unsub</span>
                                    </button>
                                  )}
                                  <button
                                    onClick={() => handleHardDeleteLead(lead.email)}
                                    className="p-1.5 bg-slate-950 hover:bg-rose-950 text-slate-400 hover:text-rose-300 rounded-lg transition-colors cursor-pointer"
                                    title="Hard Delete Lead"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* =====================================================================
              TAB 2: AFFILIATE LINKS & TOOL MANAGEMENT (WITH ENHANCED SEARCH & FILTERS)
              ===================================================================== */}
          {activeTab === 'affiliates' && (
            <div className="space-y-6">
              
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-black text-white tracking-tight">
                    Affiliate Partner Links & Tracking
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400">
                    Manage referral URLs, toggles, UTM tags, and conversion redirects.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setEditingTool({
                      slug: '',
                      name: '',
                      category: 'print-on-demand',
                      tagline: '',
                      description: '',
                      bestFor: '',
                      standardUrl: 'https://',
                      affiliateUrl: '',
                      isAffiliate: true,
                      ctaText: 'Visit Partner',
                      trackingPrefix: 'partner',
                      keyFeatures: [],
                      pricingSummary: 'Free tier available'
                    });
                    setIsToolModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-all shadow-md self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Partner Tool</span>
                </button>
              </div>

              <HostingerReferralSettings value={settings.primaryHostingerReferral}
                onSaved={value => setSettings(current => ({ ...current, primaryHostingerReferral: value }))} />

              <div className="p-5 bg-indigo-950/30 border border-indigo-800/60 rounded-2xl space-y-3">
                <div>
                  <h2 className="text-sm font-bold text-white">Bulk import partner links</h2>
                  <p className="text-xs text-indigo-200/70 mt-1">Paste one partner per line using <span className="font-mono">Name | Affiliate URL</span>. URLs are validated and stored privately; visitors only see the cloaked redirect.</p>
                </div>
                <textarea
                  value={affiliateImportText}
                  onChange={(e) => setAffiliateImportText(e.target.value)}
                  placeholder="Printify | https://partner.example/your-link"
                  rows={4}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-indigo-900 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-mono"
                  aria-label="Bulk affiliate partner import"
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400">HTTPS links with a non-root tracking path or parameter are accepted.</span>
                  <button onClick={handleImportAffiliates} disabled={isImportingAffiliates} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-bold text-white">
                    {isImportingAffiliates ? 'Importing…' : 'Import affiliate links'}
                  </button>
                </div>
              </div>

              {/* ADVANCED MULTI-FIELD SEARCH & FILTERING BAR */}
              <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 shadow-sm">
                
                {/* Search and Sort controls */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  
                  {/* Search Input (7 cols) */}
                  <div className="sm:col-span-7 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search tools by name, slug, tagline, URL, features..."
                      value={toolSearchQuery}
                      onChange={(e) => setToolSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-9 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                    {toolSearchQuery && (
                      <button
                        onClick={() => setToolSearchQuery('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Sort Selector (5 cols) */}
                  <div className="sm:col-span-5 flex items-center gap-2">
                    <div className="relative flex-1">
                      <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        value={toolSortBy}
                        onChange={(e) => setToolSortBy(e.target.value as any)}
                        className="w-full pl-8 pr-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="name-asc">Sort: Name (A to Z)</option>
                        <option value="name-desc">Sort: Name (Z to A)</option>
                        <option value="category">Sort: Category</option>
                        <option value="clicks-desc">Sort: Most Clicked</option>
                      </select>
                    </div>

                    {(toolSearchQuery || toolCategoryFilter !== 'all' || toolStatusFilter !== 'all') && (
                      <button
                        onClick={() => {
                          setToolSearchQuery('');
                          setToolCategoryFilter('all');
                          setToolStatusFilter('all');
                        }}
                        className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-rose-300 rounded-xl border border-slate-700 transition-colors shrink-0"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {/* Category & Status Filter Pills */}
                <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                  
                  {/* Category Filter */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Category:</span>
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'print-on-demand', label: 'POD' },
                      { id: 'ecommerce', label: 'Ecommerce' },
                      { id: 'creator-tools', label: 'Creator' },
                      { id: 'website-tools', label: 'Website' },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setToolCategoryFilter(cat.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                          toolCategoryFilter === cat.id
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Affiliate Status Filter */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Status:</span>
                    <button
                      onClick={() => setToolStatusFilter('all')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                        toolStatusFilter === 'all'
                          ? 'bg-slate-700 text-white'
                          : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setToolStatusFilter('affiliate-on')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                        toolStatusFilter === 'affiliate-on'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      Affiliate ON
                    </button>
                    <button
                      onClick={() => setToolStatusFilter('affiliate-off')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                        toolStatusFilter === 'affiliate-off'
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      Standard
                    </button>
                  </div>
                </div>

                {/* Subid / UTM Parameters Bar */}
                <div className="pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">UTM Source</label>
                    <input
                      type="text"
                      value={utmSource}
                      onChange={(e) => setUtmSource(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">UTM Medium</label>
                    <input
                      type="text"
                      value={utmMedium}
                      onChange={(e) => setUtmMedium(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">UTM Campaign</label>
                    <input
                      type="text"
                      value={utmCampaign}
                      onChange={(e) => setUtmCampaign(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200"
                    />
                  </div>
                </div>
              </div>

              {/* Status Header */}
              <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                <span>Showing <strong className="text-white">{filteredToolsList.length}</strong> of {Object.keys(tools).length} partner tools</span>
                {filteredToolsList.length === 0 && (
                  <span className="text-amber-400">No tools match your current filter parameters</span>
                )}
              </div>

              {/* Tools Data Grid */}
              <div className="grid grid-cols-1 gap-4">
                {filteredToolsList.map((tool) => {
                  const effectiveUrl = tool.isAffiliate && tool.affiliateUrl ? tool.affiliateUrl : tool.standardUrl;
                  const utmFullUrl = `${effectiveUrl}${effectiveUrl.includes('?') ? '&' : '?'}utm_source=${encodeURIComponent(utmSource)}&utm_medium=${encodeURIComponent(utmMedium)}&utm_campaign=${encodeURIComponent(utmCampaign)}`;
                  const clicksCount = analyticsSummary.clicksByTool[tool.name] || 0;

                  return (
                    <motion.div
                      key={tool.slug}
                      whileHover={{ y: -2 }}
                      className="p-5 bg-slate-900 border border-slate-800 rounded-2xl hover:border-slate-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-sm"
                    >
                      <div className="space-y-2 max-w-xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-white">{tool.name}</h3>
                          <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-slate-950 text-slate-300 border border-slate-800">
                            {tool.category}
                          </span>
                          {tool.badge && (
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                              {tool.badge}
                            </span>
                          )}
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                            tool.isAffiliate 
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-slate-800 text-slate-400'
                          }`}>
                            {tool.isAffiliate ? 'Affiliate Active' : 'Standard Link'}
                          </span>
                          <span className="text-[10px] font-mono font-bold text-slate-400 px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                            {clicksCount} Clicks
                          </span>
                        </div>

                        <p className="text-xs text-slate-400 line-clamp-1">
                          {tool.tagline}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 font-mono">
                          <span className="truncate max-w-xs text-slate-300">
                            URL: {tool.affiliateUrl || tool.standardUrl}
                          </span>
                        </div>
                      </div>

                      {/* Right Action Buttons */}
                      <div className="flex flex-wrap items-center gap-2 self-start md:self-auto shrink-0">
                        <button
                          onClick={() => handleToggleToolAffiliate(tool)}
                          title="Toggle Affiliate Mode"
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            tool.isAffiliate
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-800 hover:bg-emerald-900'
                              : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                          }`}
                        >
                          {tool.isAffiliate ? 'Affiliate ON' : 'Affiliate OFF'}
                        </button>

                        <button
                          onClick={() => handleCopy(utmFullUrl, `${tool.name} UTM Link`)}
                          title="Copy Full UTM Tracking Link"
                          className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors cursor-pointer"
                        >
                          {copiedLink === utmFullUrl ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>

                        <button
                          onClick={() => {
                            setEditingTool(tool);
                            setIsToolModalOpen(true);
                          }}
                          className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDeleteTool(tool.slug)}
                          className="p-2 rounded-xl bg-slate-950 hover:bg-rose-950 text-slate-400 hover:text-rose-300 border border-slate-800 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

            </div>
          )}

          {/* =====================================================================
              TAB 3: CMS ARTICLES & CASE STUDIES (WITH ENHANCED SEARCH & FILTERS)
              ===================================================================== */}
          {activeTab === 'cms' && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-black text-white tracking-tight">
                    Content Management System (CMS)
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400">
                    Write, edit, and optimize guides, tutorials, and experiment case studies.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setEditingGuide({
                      id: `guide-${Date.now()}`,
                      slug: `guide-${Date.now()}`,
                      category: 'print-on-demand',
                      title: '',
                      seoTitle: '',
                      metaDescription: '',
                      excerpt: '',
                      publishedDate: new Date().toISOString().slice(0, 10),
                      updatedDate: new Date().toISOString().slice(0, 10),
                      readTimeMinutes: 8,
                      featured: false,
                      author: { name: settings.authorName, role: settings.authorRole },
                      tags: ['Print on Demand', 'Guide'],
                      primaryToolSlug: 'printify'
                    });
                    setGuideEditorTab('metadata');
                    setIsGuideModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-all shadow-md self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create New Article</span>
                </button>
              </div>

              {/* ADVANCED CMS SEARCH & FILTERING BAR */}
              <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 shadow-sm">
                
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  
                  {/* Search Input (7 cols) */}
                  <div className="sm:col-span-7 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search articles by title, slug, excerpt, tags..."
                      value={guideSearchQuery}
                      onChange={(e) => setGuideSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-9 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                    {guideSearchQuery && (
                      <button
                        onClick={() => setGuideSearchQuery('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Sort Selector (5 cols) */}
                  <div className="sm:col-span-5 flex items-center gap-2">
                    <div className="relative flex-1">
                      <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        value={guideSortBy}
                        onChange={(e) => setGuideSortBy(e.target.value as any)}
                        className="w-full pl-8 pr-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="updated-desc">Sort: Newest Updated</option>
                        <option value="updated-asc">Sort: Oldest Updated</option>
                        <option value="title-asc">Sort: Title (A to Z)</option>
                        <option value="readtime-desc">Sort: Read Time (Longest)</option>
                      </select>
                    </div>

                    {(guideSearchQuery || guideCategoryFilter !== 'all' || guideStatusFilter !== 'all' || guideTagFilter !== 'all') && (
                      <button
                        onClick={() => {
                          setGuideSearchQuery('');
                          setGuideCategoryFilter('all');
                          setGuideStatusFilter('all');
                          setGuideTagFilter('all');
                        }}
                        className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-rose-300 rounded-xl border border-slate-700 transition-colors shrink-0"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {/* Category & Status Filter Pills */}
                <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                  
                  {/* Category Filter */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Category:</span>
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'print-on-demand', label: 'POD' },
                      { id: 'ecommerce', label: 'Ecommerce' },
                      { id: 'creator-tools', label: 'Creator' },
                      { id: 'website-tools', label: 'Website' },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setGuideCategoryFilter(cat.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                          guideCategoryFilter === cat.id
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Flagship Feature Filter */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Status:</span>
                    <button
                      onClick={() => setGuideStatusFilter('all')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                        guideStatusFilter === 'all'
                          ? 'bg-slate-700 text-white'
                          : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setGuideStatusFilter('featured')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                        guideStatusFilter === 'featured'
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      Flagship Only
                    </button>
                    <button
                      onClick={() => setGuideStatusFilter('standard')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                        guideStatusFilter === 'standard'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      Standard
                    </button>
                  </div>
                </div>

                {/* Tag Quick Filter Chips */}
                {allGuideTags.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Filter Tag:</span>
                    <button
                      onClick={() => setGuideTagFilter('all')}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                        guideTagFilter === 'all' ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      All Tags
                    </button>
                    {allGuideTags.map(tag => (
                      <button
                        key={tag}
                        onClick={() => setGuideTagFilter(tag === guideTagFilter ? 'all' : tag)}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                          guideTagFilter === tag ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                        }`}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Status Header */}
              <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                <span>Showing <strong className="text-white">{filteredGuidesList.length}</strong> of {guides.length} published articles</span>
              </div>

              {/* Guides List */}
              <div className="space-y-3">
                {filteredGuidesList.map((guide) => (
                  <motion.div
                    key={guide.id}
                    whileHover={{ y: -2 }}
                    className="p-5 bg-slate-900 border border-slate-800 rounded-2xl hover:border-slate-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800 font-mono">
                          {guide.category}
                        </span>
                        {guide.featured && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Flagship Pillar
                          </span>
                        )}
                        <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3" /> {guide.readTimeMinutes}m read
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-white">{guide.title}</h3>
                      
                      <p className="text-xs text-slate-400 line-clamp-2">
                        {guide.excerpt}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 font-mono pt-1">
                        <span>Slug: /{guide.slug}</span>
                        <span>•</span>
                        <span>Updated: {guide.updatedDate}</span>
                        {guide.tags && (
                          <>
                            <span>•</span>
                            <span className="text-slate-500">[{guide.tags.join(', ')}]</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 shrink-0 self-start md:self-auto">
                      <button
                        onClick={() => onNavigate(`/${guide.slug}`)}
                        title="View Live Article"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white border border-slate-800 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Preview</span>
                      </button>

                      <button
                        onClick={() => {
                          setEditingGuide(guide);
                          setGuideEditorTab('metadata');
                          setIsGuideModalOpen(true);
                        }}
                        className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDeleteGuide(guide.id, guide.title)}
                        className="p-2 rounded-xl bg-slate-950 hover:bg-rose-950 text-slate-400 hover:text-rose-300 border border-slate-800 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

            </div>
          )}

          {/* =====================================================================
              TAB 4: CLICK LOGS & STREAM ANALYTICS (WITH SEARCH & CSV EXPORT)
              ===================================================================== */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-black text-white tracking-tight">
                    Outbound Click Streams & Logs
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400">
                    Live telemetry of each outbound click, placement location, partner type, and timestamp.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExportClicksCSV}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-xs font-semibold text-emerald-300 border border-emerald-800 transition-colors cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>

                  <button
                    onClick={() => {
                      if (window.confirm('Are you sure you want to clear all click logs?')) {
                        adminDataService.clearClickEvents();
                        setClickEvents([]);
                        showToast('Click logs cleared', 'info');
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-950 text-xs font-semibold text-slate-300 hover:text-rose-200 border border-slate-800 transition-colors cursor-pointer"
                  >
                    Clear Logs
                  </button>
                </div>
              </div>

              {/* SEARCH & FILTER BAR FOR LOGS */}
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search logs by tool name, placement CTA, page path, destination..."
                    value={logSearchQuery}
                    onChange={(e) => setLogSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-9 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  {logSearchQuery && (
                    <button
                      onClick={() => setLogSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Type:</span>
                  <button
                    onClick={() => setLogTypeFilter('all')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      logTypeFilter === 'all' ? 'bg-slate-700 text-white' : 'bg-slate-950 text-slate-400 border border-slate-800'
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setLogTypeFilter('affiliate')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      logTypeFilter === 'affiliate' ? 'bg-emerald-600 text-white' : 'bg-slate-950 text-slate-400 border border-slate-800'
                    }`}
                  >
                    Affiliate
                  </button>
                  <button
                    onClick={() => setLogTypeFilter('standard')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      logTypeFilter === 'standard' ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 border border-slate-800'
                    }`}
                  >
                    Standard
                  </button>
                </div>
              </div>

              {/* Status Header */}
              <div className="text-xs text-slate-400 px-1">
                Showing <strong className="text-white">{filteredClickEvents.length}</strong> of {clickEvents.length} recorded click events
              </div>

              {/* Logs Data Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 font-mono uppercase tracking-wider border-b border-slate-800">
                      <tr>
                        <th className="p-3.5">Time</th>
                        <th className="p-3.5">Tool Target</th>
                        <th className="p-3.5">CTA Position / Placement</th>
                        <th className="p-3.5">Page Path</th>
                        <th className="p-3.5">Partner Type</th>
                        <th className="p-3.5">Destination URL</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-300">
                      {filteredClickEvents.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-slate-400 font-mono">
                            No click events matching current query.
                          </td>
                        </tr>
                      ) : (
                        filteredClickEvents.map((event, idx) => (
                          <tr key={idx} className="hover:bg-slate-800/50 transition-colors">
                            <td className="p-3.5 font-mono text-slate-400 whitespace-nowrap">
                              {new Date(event.timestamp).toLocaleString()}
                            </td>
                            <td className="p-3.5 font-bold text-white whitespace-nowrap">
                              {event.toolName}
                            </td>
                            <td className="p-3.5 font-mono text-indigo-300">
                              {event.ctaPosition}
                            </td>
                            <td className="p-3.5 text-slate-300 font-mono">
                              {event.pagePath}
                            </td>
                            <td className="p-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                event.isAffiliate
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-slate-800 text-slate-400'
                              }`}>
                                {event.isAffiliate ? 'Affiliate' : 'Standard'}
                              </span>
                            </td>
                            <td className="p-3.5 font-mono text-slate-400 truncate max-w-xs">
                              {event.targetUrl}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* =====================================================================
              TAB 5: SITE CONFIG & SETTINGS
              ===================================================================== */}
          
          {activeTab === 'traffic' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-black text-white tracking-tight">
                  Traffic & Affiliate Attribution
                </h1>
                <p className="text-xs sm:text-sm text-slate-400">
                  First-party measured traffic for the last 7 days, with admin routes and known automated user agents excluded.
                </p>
                <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-800 bg-emerald-950/40 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5" /> Session + source + outbound link attribution
                </div>
              </div>

              <Suspense fallback={<AdminPanelLoading />}><TrafficAutopilotPanel /></Suspense>

              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
                  <div className="text-slate-400 text-xs font-semibold mb-1">Pageviews (7d)</div>
                  <div className="text-2xl font-bold text-white">{trafficSummary.views}</div>
                  <div className="text-xs text-slate-500 mt-1">Public pages only</div>
                </div>
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
                  <div className="text-slate-400 text-xs font-semibold mb-1">Sessions (7d)</div>
                  <div className="text-2xl font-bold text-white">{trafficSummary.sessions}</div>
                  <div className="text-xs text-slate-500 mt-1">Distinct first-party sessions</div>
                </div>
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
                  <div className="text-slate-400 text-xs font-semibold mb-1">Affiliate clicks (7d)</div>
                  <div className="text-2xl font-bold text-white">{trafficSummary.affiliateClicks}</div>
                  <div className="text-xs text-slate-500 mt-1">Recorded redirects and direct partner clicks</div>
                </div>
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
                  <div className="text-slate-400 text-xs font-semibold mb-1">Leads captured (7d)</div>
                  <div className="text-2xl font-bold text-white">{trafficSummary.leads}</div>
                  <div className="text-xs text-slate-500 mt-1">
                    Top source: {trafficSummary.topSource ? trafficSummary.topSource.source : 'No measured source yet'}
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-indigo-400" />
                  <span>7-Day Traffic & Affiliate Activity</span>
                </h2>
                <div className="h-72 w-full mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trafficSummary.days}>
                      <defs>
                        <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                      <RechartsTooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '0.75rem', fontSize: '12px' }}
                        itemStyle={{ color: '#e2e8f0' }}
                      />
                      <Area type="monotone" dataKey="pageviews" name="Pageviews" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" />
                      <Area type="monotone" dataKey="sessions" name="Sessions" stroke="#38bdf8" strokeWidth={2} fillOpacity={0} />
                      <Area type="monotone" dataKey="affiliateClicks" name="Affiliate clicks" stroke="#34d399" strokeWidth={3} fillOpacity={0} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div>
                      <h2 className="text-base font-bold text-white">Where traffic comes from</h2>
                      <p className="text-xs text-slate-500 mt-1">First-touch acquisition source, with affiliate clicks joined back to the visitor session.</p>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-left text-slate-500 border-b border-slate-800">
                          <th className="py-2 pr-3">Source</th>
                          <th className="py-2 pr-3 text-right">Sessions</th>
                          <th className="py-2 pr-3 text-right">Views</th>
                          <th className="py-2 pr-3 text-right">Aff. clicks</th>
                          <th className="py-2 text-right">Click rate</th>
                        </tr>
                      </thead>
                      <tbody>
                        {trafficSummary.sourceRows.length ? trafficSummary.sourceRows.map((row) => (
                          <tr key={row.source} className="border-b border-slate-800/70 text-slate-300">
                            <td className="py-2.5 pr-3 font-bold text-white">{row.source}</td>
                            <td className="py-2.5 pr-3 text-right">{row.sessions}</td>
                            <td className="py-2.5 pr-3 text-right">{row.pageviews}</td>
                            <td className="py-2.5 pr-3 text-right text-emerald-300">{row.affiliateClicks}</td>
                            <td className="py-2.5 text-right">{row.clickRate.toFixed(1)}%</td>
                          </tr>
                        )) : (
                          <tr><td colSpan={5} className="py-6 text-center text-slate-500">No measured acquisition traffic yet.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                  <div className="mb-4">
                    <h2 className="text-base font-bold text-white">Top landing & source pages</h2>
                    <p className="text-xs text-slate-500 mt-1">Shows which pages start sessions and which pages send visitors to affiliate merchants.</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-left text-slate-500 border-b border-slate-800">
                          <th className="py-2 pr-3">Page</th>
                          <th className="py-2 pr-3 text-right">Sessions</th>
                          <th className="py-2 pr-3 text-right">Views</th>
                          <th className="py-2 text-right">Aff. clicks</th>
                        </tr>
                      </thead>
                      <tbody>
                        {trafficSummary.landingRows.length ? trafficSummary.landingRows.map((row) => (
                          <tr key={row.page} className="border-b border-slate-800/70 text-slate-300">
                            <td className="py-2.5 pr-3 max-w-[280px] truncate font-mono text-[11px]" title={row.page}>{row.page}</td>
                            <td className="py-2.5 pr-3 text-right">{row.sessions}</td>
                            <td className="py-2.5 pr-3 text-right">{row.pageviews}</td>
                            <td className="py-2.5 text-right text-emerald-300">{row.affiliateClicks}</td>
                          </tr>
                        )) : (
                          <tr><td colSpan={4} className="py-6 text-center text-slate-500">No landing-page data yet.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="mb-4">
                  <h2 className="text-base font-bold text-white">Recent affiliate links clicked</h2>
                  <p className="text-xs text-slate-500 mt-1">Exact measured outbound journey: acquisition source → source page → CTA → merchant destination.</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs min-w-[900px]">
                    <thead>
                      <tr className="text-left text-slate-500 border-b border-slate-800">
                        <th className="py-2 pr-3">Time</th>
                        <th className="py-2 pr-3">Traffic source</th>
                        <th className="py-2 pr-3">Source page</th>
                        <th className="py-2 pr-3">Program / link</th>
                        <th className="py-2 pr-3">CTA position</th>
                        <th className="py-2">Destination</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trafficSummary.recentClicks.length ? trafficSummary.recentClicks.map((click, index) => (
                        <tr key={click.clickId || index} className="border-b border-slate-800/70 text-slate-300 align-top">
                          <td className="py-2.5 pr-3 whitespace-nowrap">{click._date.toLocaleString()}</td>
                          <td className="py-2.5 pr-3 font-bold text-sky-300">{click._source}</td>
                          <td className="py-2.5 pr-3 max-w-[240px] font-mono text-[11px]">
                            <div className="truncate" title={click._sourcePage}>{click._sourcePage}</div>
                          </td>
                          <td className="py-2.5 pr-3">
                            <div className="font-bold text-white">{click.toolName || click.toolSlug || 'Affiliate link'}</div>
                            <div className="text-[10px] text-slate-500 font-mono">{click.clickId || ''}</div>
                          </td>
                          <td className="py-2.5 pr-3">{click.ctaPosition || 'general'}</td>
                          <td className="py-2.5 max-w-[280px]">
                            <div className="font-semibold text-emerald-300">{click._destination}</div>
                            <div className="text-[10px] text-slate-500 truncate" title={click.targetUrl || ''}>{click.targetUrl || ''}</div>
                          </td>
                        </tr>
                      )) : (
                        <tr><td colSpan={6} className="py-8 text-center text-slate-500">No affiliate link clicks measured in the last 7 days.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {!trafficSummary.views && !trafficSummary.affiliateClicks && !trafficSummary.leads && (
                <p className="text-xs text-slate-500">No cleaned first-party traffic events have been recorded in the last 7 days. This is an empty state, not an estimate.</p>
              )}
            </div>
          )}


          {activeTab === 'commissions' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-black text-white tracking-tight">
                    Commission Tracker
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400">
                    Review source reports against the merchant portal. Only verified USD approved and paid entries count as earned revenue.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-xs font-bold text-emerald-300 border border-emerald-800 transition-colors cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Upload CSV</span>
                    <input type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} />
                  </label>
                </div>
              </div>
              <p className="text-xs text-slate-500">CSV headers: date, commission amount, program, transaction ID, status, currency. Imported rows are unverified until an administrator checks the matching transaction in the merchant portal. CSV status by itself never confirms a commission.</p>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    <span>Earnings Over Time</span>
                  </h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={commissions.filter(isConfirmedCommission)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                        <RechartsTooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '0.75rem', fontSize: '12px' }}
                          formatter={(value) => [`${Number(value).toFixed(2)}`, 'Amount']}
                        />
                        <Line type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Plus className="w-4 h-4 text-indigo-400" />
                    <span>Log New Commission</span>
                  </h2>
                  <form onSubmit={handleAddCommission} className="space-y-4">
                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">Booking / fit-call URL</label>
                      <input
                        type="url"
                        value={settings.serviceBookingUrl || ''}
                        onChange={(e) => setSettings({ ...settings, serviceBookingUrl: e.target.value })}
                        placeholder="https://cal.com/your-name/fit-call"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">Shown after applications. Leave blank to use email follow-up.</p>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">Date</label>
                      <input
                        required
                        type="date"
                        value={newCommission.date}
                        onChange={(e) => setNewCommission({ ...newCommission, date: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">Platform / Source</label>
                      <select
                        value={newCommission.platform}
                        onChange={(e) => setNewCommission({ ...newCommission, platform: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                      >
                        <option value="HighLevel">HighLevel</option>
                        <option value="Systeme.io">Systeme.io</option>
                        <option value="Shopify">Shopify</option>
                        <option value="Printify">Printify</option>
                        <option value="Printful">Printful</option>
                        <option value="Bluehost">Bluehost</option>
                        <option value="Etsy">Etsy</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">Commission amount (USD)</label>
                      <input
                        required
                        type="number"
                        step="0.01"
                        min="0"
                        value={newCommission.amount}
                        onChange={(e) => setNewCommission({ ...newCommission, amount: e.target.value })}
                        placeholder="e.g. 45.50"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-colors"
                    >
                      Save Entry
                    </button>
                  </form>
                  
                  <div className="pt-4 mt-4 border-t border-slate-800 space-y-2">
                    <p className="text-xs font-semibold text-amber-200">Merchant report evidence review</p>
                    <p className="text-[11px] text-slate-400">A report upload is not independent verification. Confirm each transaction and status in the real merchant portal before approving it. Only USD earnings contribute to targets.</p>
                    {[...commissions].filter(c=>c.source==='merchant_report_csv' && !isVerifiedCommissionEvidence(c)).slice(0,15).map(c=>(
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-950 p-2" key={c.id+'-'+c.transactionId}>
                        <span className="text-[11px] text-slate-300 min-w-0 break-all">{c.platform} · {c.transactionId} · {c.currency||'USD'} {Number(c.amount||0).toFixed(2)} · Reported: {c.merchantStatus||c.status}</span>
                        <button type="button" onClick={()=>handleReviewMerchantReport(c)} className="shrink-0 rounded bg-amber-800 px-2 py-1 text-[11px] text-white">Review</button>
                      </div>
                    ))}
                    {commissions.some(c=>c.source==='merchant_report_csv' && !isVerifiedCommissionEvidence(c)) && <p className="text-[11px] text-amber-200">Only the first 15 unreviewed records are displayed. Export or reload the ledger to inspect older items.</p>}
                    <p className="text-[11px] text-slate-400">Foreign currency verified records excluded: {analyticsSummary.excludedForeignCommissions || 0}{analyticsSummary.excludedCurrencies?.length ? ' ('+analyticsSummary.excludedCurrencies.join(', ')+')':''}.</p>
                  </div>
                  <div className="pt-4 mt-4 border-t border-slate-800">
                    <div className="text-xs font-semibold text-slate-400 mb-2">Recent Entries</div>
                    <div className="space-y-2 max-h-32 overflow-y-auto custom-scrollbar">
                      {[...commissions].reverse().slice(0, 5).map(c => (
                        <div key={c.id} className="flex justify-between items-center text-xs">
                          <span className="text-slate-300">{c.platform}</span>
                          <span className="font-mono text-slate-300 font-bold">{c.currency||'USD'} {Number(c.amount||0).toFixed(2)} · {isConfirmedCommission(c) ? c.status : (c.verificationStatus||'unverified')}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}


          {activeTab === 'settings' && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                    <Settings className="w-6 h-6 text-indigo-400" />
                    <span>Platform Settings & Environment Configuration</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Manage runtime settings, domain URLs, affiliate webhook secrets, and admin access control without rebuilding the container.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer border border-slate-700"
                  >
                    <Download className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Export Backup JSON</span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-6">
                
                {/* General Platform & Canonical URLs */}
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Globe className="w-4 h-4 text-indigo-400" />
                      <span>Site Identity & Canonical URLs</span>
                    </h2>
                    <span className="text-[11px] font-mono text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-800/60">
                      Settings Configured
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">Site Brand Name</label>
                      <input
                        type="text"
                        value={settings.siteName || ''}
                        onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                        placeholder="Bennie Tay Resources"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">
                        Canonical Public URL <span className="text-slate-500 font-normal">(Used in SEO & Webhooks)</span>
                      </label>
                      <input
                        type="text"
                        value={settings.publicUrl || settings.siteUrl || ''}
                        onChange={(e) => setSettings({ ...settings, publicUrl: e.target.value, siteUrl: e.target.value })}
                        placeholder="https://resources.bennietay.com"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs text-slate-300 font-semibold block mb-1">Global Meta Description</label>
                      <textarea
                        rows={2}
                        value={settings.siteDescription || ''}
                        onChange={(e) => setSettings({ ...settings, siteDescription: e.target.value })}
                        placeholder="High-converting tools, automation guides, and exclusive resources curated by Bennie Tay."
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Service CTAs & Lead External URLs */}
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <ExternalLink className="w-4 h-4 text-emerald-400" />
                      <span>Custom External & Service Call-To-Action URLs</span>
                    </h2>
                    <span className="text-[11px] font-mono text-slate-500">
                      Replaces SERVICE_CTA_URL, LEAD_CAPTURE_URL
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">
                        Primary Portfolio / Agency CTA URL
                      </label>
                      <input
                        type="text"
                        value={settings.serviceCtaUrl || ''}
                        onChange={(e) => setSettings({ ...settings, serviceCtaUrl: e.target.value })}
                        placeholder="https://bennietay.com"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">Links visitors to your main agency/consulting services.</p>
                    </div>

                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">
                        External Lead Magnet / Newsletter Signup URL
                      </label>
                      <input
                        type="text"
                        value={settings.leadCaptureUrl || ''}
                        onChange={(e) => setSettings({ ...settings, leadCaptureUrl: e.target.value })}
                        placeholder="https://resources.bennietay.com"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">Optional override for third-party landing page opt-ins.</p>
                    </div>
                  </div>
                </div>

                {/* Public service catalogue */}
                <div className="p-6 bg-slate-900 border border-violet-800/60 rounded-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-white flex items-center gap-2"><Sliders className="w-4 h-4 text-violet-400" />Public Service Catalogue</h2>
                      <p className="text-xs text-slate-400 mt-1">Configure the offers, prices, descriptions, and deliverables shown on <span className="font-mono text-violet-300">/services</span>. Inactive offers are hidden but remain saved.</p>
                    </div>
                    <button type="button" onClick={addServiceOffer} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white"><Plus className="w-3.5 h-3.5" />Add service</button>
                  </div>
                  <div className="space-y-4">
                    {configuredOffers.length === 0 ? <p className="text-sm text-slate-500">No services configured. Add the first offer to populate the public catalogue.</p> : configuredOffers.map((offer, index) => (
                      <div key={offer.id || index} className="p-4 rounded-2xl border border-slate-800 bg-slate-950/70 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-bold text-violet-300">Offer {index + 1}</span>
                          <div className="flex items-center gap-3">
                            <label className="flex items-center gap-2 text-[11px] text-slate-400"><input type="checkbox" checked={offer.active} onChange={(e) => updateServiceOffer(index, { active: e.target.checked })} className="rounded bg-slate-900 text-violet-600" /> Visible</label>
                            <button type="button" onClick={() => removeServiceOffer(index)} className="text-[11px] text-rose-400 hover:text-rose-300">Remove</button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input aria-label="Service name" value={offer.name} onChange={(e) => updateServiceOffer(index, { name: e.target.value })} placeholder="Service name" className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white" />
                          <input aria-label="Service price" value={offer.price} onChange={(e) => updateServiceOffer(index, { price: e.target.value })} placeholder="From $1,500" className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white" />
                          <input aria-label="Service ID" value={offer.id} onChange={(e) => updateServiceOffer(index, { id: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} placeholder="service-id" className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white font-mono" />
                        </div>
                        <textarea aria-label="Service description" rows={2} value={offer.description} onChange={(e) => updateServiceOffer(index, { description: e.target.value })} placeholder="What outcome does this service deliver?" className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white" />
                        <input aria-label="Service inclusions" value={offer.includes.join(' | ')} onChange={(e) => updateServiceOffer(index, { includes: e.target.value.split('|').map((item) => item.trim()).filter(Boolean) })} placeholder="Deliverable one | Deliverable two | Deliverable three" className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white" />
                        <p className="text-[10px] text-slate-500">Separate deliverables with <span className="font-mono">|</span>. Save the settings below to publish.</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Revenue operating targets */}
                <div className="p-6 bg-slate-900 border border-indigo-800/60 rounded-2xl space-y-4">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Target className="w-4 h-4 text-indigo-400" />
                      <span>Revenue Operating Targets</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">These targets power the Overview pacing panel. Set realistic numbers for the next 30 days, then review weekly.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">Monthly revenue target ($)</label>
                      <input type="number" min="1" step="100" value={settings.monthlyRevenueTarget ?? 10000} onChange={(e) => setSettings({ ...settings, monthlyRevenueTarget: Number(e.target.value) || 0 })} className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono" />
                    </div>
                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">Monthly lead target</label>
                      <input type="number" min="1" step="25" value={settings.monthlyLeadTarget ?? 500} onChange={(e) => setSettings({ ...settings, monthlyLeadTarget: Number(e.target.value) || 0 })} className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono" />
                    </div>
                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">Monthly affiliate-click target</label>
                      <input type="number" min="1" step="25" value={settings.monthlyAffiliateClickTarget ?? 300} onChange={(e) => setSettings({ ...settings, monthlyAffiliateClickTarget: Number(e.target.value) || 0 })} className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 font-semibold block mb-1">Primary audience</label>
                    <input type="text" value={settings.primaryAudience || ''} onChange={(e) => setSettings({ ...settings, primaryAudience: e.target.value })} placeholder="Creators and small businesses building online revenue" className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white" />
                  </div>
                </div>

                {/* Open Graph (OG) Meta Tags */}
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-pink-400" />
                    <span>Open Graph (Social Sharing) Meta Tags</span>
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">OG Title</label>
                      <input
                        type="text"
                        value={settings.ogTitle || ''}
                        onChange={(e) => setSettings({ ...settings, ogTitle: e.target.value })}
                        placeholder="Default falls back to Site Title"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">OG Image URL</label>
                      <input
                        type="text"
                        value={settings.ogImage || ''}
                        onChange={(e) => setSettings({ ...settings, ogImage: e.target.value })}
                        placeholder="https://yoursite.com/og-image.jpg"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs text-slate-300 font-semibold block mb-1">OG Description</label>
                      <textarea
                        rows={2}
                        value={settings.ogDescription || ''}
                        onChange={(e) => setSettings({ ...settings, ogDescription: e.target.value })}
                        placeholder="Default falls back to Meta Description"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                  </div>
                </div>


                {/* Advanced SEO & GEO Targeting */}
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Globe className="w-4 h-4 text-emerald-400" />
                    <span>Advanced SEO & Geographic Targeting</span>
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">Target Geographic Region</label>
                      <select
                        value={settings.targetGeoRegion || 'Global'}
                        onChange={(e) => setSettings({ ...settings, targetGeoRegion: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                      >
                        <option value="Global">Global (Default)</option>
                        <option value="US">United States (US)</option>
                        <option value="UK">United Kingdom (UK)</option>
                        <option value="CA">Canada (CA)</option>
                        <option value="AU">Australia (AU)</option>
                      </select>
                      <p className="text-[10px] text-slate-500 mt-1">Sets the hreflang tags to target specific regions for better local rankings.</p>
                    </div>

                    <div className="flex items-center gap-3 mt-4 sm:mt-0">
                      <div className="flex-1">
                        <label className="text-xs text-slate-300 font-semibold block mb-1">Local Business Schema</label>
                        <p className="text-[10px] text-slate-500">Inject LocalBusiness JSON-LD markup into the homepage for Google Rich Results.</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.localBusinessSchema || false}
                          onChange={(e) => setSettings({ ...settings, localBusinessSchema: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
                      </label>
                    </div>
                  </div>
                </div>


                



                {/* Tracking & Analytics IDs */}
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <span>Analytics & SEO Verification</span>
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">GA4 Measurement ID</label>
                      <input type="text" placeholder="G-XXXXXXXXXX" className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono" value={settings.ga4MeasurementId || ''} onChange={(e) => setSettings({ ...settings, ga4MeasurementId: e.target.value })} />
                    </div>

                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">Pinterest Tag ID</label>
                      <input type="text" placeholder="261XXXXXXXX" className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono" value={settings.pinterestTagId || ''} onChange={(e) => setSettings({ ...settings, pinterestTagId: e.target.value })} />
                    </div>

                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">Google Search Console Tag</label>
                      <input type="text" placeholder="verification string" className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono" value={settings.googleSearchConsoleCode || ''} onChange={(e) => setSettings({ ...settings, googleSearchConsoleCode: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">IndexNow Key</label>
                      <input type="text" placeholder="Key served at /indexnow-key.txt" className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono" value={settings.indexNowKey || ''} onChange={(e) => setSettings({ ...settings, indexNowKey: e.target.value })} />
                    </div>
                  </div>
                  <button type="button" onClick={handleSaveAnalyticsSettings} className="px-4 py-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-500">
                    Save GA4 and Search Console settings
                  </button>
                </div>

                
                {/* Webhook & Automation Security Secrets */}
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Key className="w-4 h-4 text-amber-400" />
                      <span>Webhook & Network Security Secrets</span>
                    </h2>
                    <span className="text-[11px] font-mono text-slate-500">
                      Replaces SCHEDULER_SECRET, IMPACT_WEBHOOK_SECRET, etc.
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Authentication keys required for incoming webhook postbacks from affiliate networks and cloud schedulers. Configured here in Firestore to override raw environment variables securely.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {/* Cloud Scheduler */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-slate-300 font-semibold">
                          Cloud Scheduler Token <span className="text-slate-500 font-normal">(SCHEDULER_SECRET)</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowSchedulerSecret(!showSchedulerSecret)}
                          className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                        >
                          {showSchedulerSecret ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          <span>{showSchedulerSecret ? 'Hide' : 'Show'}</span>
                        </button>
                      </div>
                      <input
                        type={showSchedulerSecret ? 'text' : 'password'}
                        value={settings.schedulerSecret || ''}
                        onChange={(e) => setSettings({ ...settings, schedulerSecret: e.target.value })}
                        placeholder="••••••••••••••••"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                    </div>

                    {/* Impact Radius */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-slate-300 font-semibold">
                          Impact Radius Webhook Secret <span className="text-slate-500 font-normal">(IMPACT_WEBHOOK_SECRET)</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowImpactSecret(!showImpactSecret)}
                          className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                        >
                          {showImpactSecret ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          <span>{showImpactSecret ? 'Hide' : 'Show'}</span>
                        </button>
                      </div>
                      <input
                        type={showImpactSecret ? 'text' : 'password'}
                        value={settings.impactWebhookSecret || ''}
                        onChange={(e) => setSettings({ ...settings, impactWebhookSecret: e.target.value })}
                        placeholder="••••••••••••••••"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                    </div>

                    {/* ShareASale */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-slate-300 font-semibold">
                          ShareASale Webhook Token <span className="text-slate-500 font-normal">(SHAREASALE_TOKEN)</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowShareasaleToken(!showShareasaleToken)}
                          className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                        >
                          {showShareasaleToken ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          <span>{showShareasaleToken ? 'Hide' : 'Show'}</span>
                        </button>
                      </div>
                      <input
                        type={showShareasaleToken ? 'text' : 'password'}
                        value={settings.shareasaleToken || ''}
                        onChange={(e) => setSettings({ ...settings, shareasaleToken: e.target.value })}
                        placeholder="••••••••••••••••"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                    </div>

                    {/* CJ Affiliate */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-slate-300 font-semibold">
                          CJ Affiliate Webhook Secret <span className="text-slate-500 font-normal">(CJ_WEBHOOK_SECRET)</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowCjSecret(!showCjSecret)}
                          className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                        >
                          {showCjSecret ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          <span>{showCjSecret ? 'Hide' : 'Show'}</span>
                        </button>
                      </div>
                      <input
                        type={showCjSecret ? 'text' : 'password'}
                        value={settings.cjWebhookSecret || ''}
                        onChange={(e) => setSettings({ ...settings, cjWebhookSecret: e.target.value })}
                        placeholder="••••••••••••••••"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                    </div>

                    {/* Conversion Webhook */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-slate-300 font-semibold">
                          Generic Conversion Postback Secret <span className="text-slate-500 font-normal">(CONVERSION_WEBHOOK_SECRET)</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowConversionSecret(!showConversionSecret)}
                          className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                        >
                          {showConversionSecret ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          <span>{showConversionSecret ? 'Hide' : 'Show'}</span>
                        </button>
                      </div>
                      <input
                        type={showConversionSecret ? 'text' : 'password'}
                        value={settings.conversionWebhookSecret || ''}
                        onChange={(e) => setSettings({ ...settings, conversionWebhookSecret: e.target.value })}
                        placeholder="••••••••••••••••"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                    </div>

                    {/* Email Webhook */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-slate-300 font-semibold">
                          Inbound Email Delivery Webhook Secret <span className="text-slate-500 font-normal">(EMAIL_WEBHOOK_SECRET)</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowEmailSecret(!showEmailSecret)}
                          className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                        >
                          {showEmailSecret ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          <span>{showEmailSecret ? 'Hide' : 'Show'}</span>
                        </button>
                      </div>
                      <input
                        type={showEmailSecret ? 'text' : 'password'}
                        value={settings.emailWebhookSecret || ''}
                        onChange={(e) => setSettings({ ...settings, emailWebhookSecret: e.target.value })}
                        placeholder="••••••••••••••••"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  {/* Copyable Webhook Endpoints */}
                  <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2 mt-4">
                    <p className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      <span>Live Registered Webhook Endpoints for Partner Networks:</span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono text-slate-400">
                      <div className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800">
                        <span className="truncate mr-2">/api/webhook-impact</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(`${settings.publicUrl || 'https://resources.bennietay.com'}/api/webhook-impact`);
                            showToast('Impact webhook URL copied!');
                          }}
                          className="text-indigo-400 hover:text-indigo-300 p-1 cursor-pointer"
                          title="Copy Full URL"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800">
                        <span className="truncate mr-2">/api/webhook-shareasale</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(`${settings.publicUrl || 'https://resources.bennietay.com'}/api/webhook-shareasale`);
                            showToast('ShareASale webhook URL copied!');
                          }}
                          className="text-indigo-400 hover:text-indigo-300 p-1 cursor-pointer"
                          title="Copy Full URL"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800">
                        <span className="truncate mr-2">/api/webhook-cj</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(`${settings.publicUrl || 'https://resources.bennietay.com'}/api/webhook-cj`);
                            showToast('CJ webhook URL copied!');
                          }}
                          className="text-indigo-400 hover:text-indigo-300 p-1 cursor-pointer"
                          title="Copy Full URL"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800">
                        <span className="truncate mr-2">/api/scheduler</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(`${settings.publicUrl || 'https://resources.bennietay.com'}/api/scheduler`);
                            showToast('Scheduler URL copied!');
                          }}
                          className="text-indigo-400 hover:text-indigo-300 p-1 cursor-pointer"
                          title="Copy Full URL"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Admin Access Control */}
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Admin Access Control & Authorized Google Accounts</span>
                    </h2>
                    <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
                      Firebase Auth Controlled
                    </span>
                  </div>

                  <div>
                    <label className="text-xs text-slate-300 font-semibold block mb-1">
                      Authorized Admin Emails <span className="text-slate-500 font-normal">(Comma-separated)</span>
                    </label>
                    <input
                      type="text"
                      value={settings.adminEmails || ''}
                      onChange={(e) => setSettings({ ...settings, adminEmails: e.target.value })}
                      placeholder="bennietayhanhau@gmail.com, admin@bennietay.com"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Admin access is authenticated and verified via Firebase Authentication (Google Sign-In). Only authenticated accounts matching these email addresses are granted access to this Control Panel and protected APIs.
                    </p>
                  </div>
                </div>

                {/* Affiliate Disclosure Notice Settings */}
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    <span>Global FTC Compliance Disclosure</span>
                  </h2>

                  <div>
                    <label className="text-xs text-slate-300 font-semibold block mb-1">Disclaimer Text</label>
                    <textarea
                      rows={3}
                      value={settings.affiliateDisclosureText || ''}
                      onChange={(e) => setSettings({ ...settings, affiliateDisclosureText: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end">
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md transition-all cursor-pointer inline-flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save All Platform Settings</span>
                  </button>
                </div>

              </form>

            </div>
          )}


          
          {activeTab === 'sequences' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-black text-white tracking-tight">Sequence Manager</h1>
                  <p className="text-xs sm:text-sm text-slate-400">Automate email follow-ups with dynamic affiliate links.</p>
                </div>
                <button
                  onClick={() => {
                    setEditingSequence({
                      id: '',
                      name: '',
                      isActive: true,
                      steps: [{ delayDays: 0, subject: '', emailContent: '', affiliateProgram: '' }]
                    });
                    setIsSequenceModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Sequence</span>
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-800/50 border-b border-slate-700/50">
                        <th className="px-4 py-3 text-xs font-semibold text-slate-400">Name</th>
                        <th className="px-4 py-3 text-xs font-semibold text-slate-400">Steps</th>
                        <th className="px-4 py-3 text-xs font-semibold text-slate-400">Status</th>
                        <th className="px-4 py-3 text-xs font-semibold text-slate-400 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {sequences.map(seq => (
                        <tr key={seq.id} className="hover:bg-slate-800/20 transition-colors">
                          <td className="px-4 py-3 text-sm font-medium text-white">{seq.name}</td>
                          <td className="px-4 py-3 text-xs text-slate-400">{seq.steps?.length || 0} Emails</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex px-2 py-1 rounded-full text-[10px] font-bold ${seq.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                              {seq.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => {
                                  setEditingSequence({ ...seq });
                                  setIsSequenceModalOpen(true);
                                }}
                                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition-colors cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  if (window.confirm('Delete sequence?')) {
                                    const newSeqs = sequences.filter(s => s.id !== seq.id);
                                    adminDataService.saveSequences(newSeqs);
                                    setSequences(newSeqs);
                                    showToast('Sequence deleted');
                                  }
                                }}
                                className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {sequences.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-4 py-8 text-center text-slate-500 text-sm">
                            No sequences built yet. Create one to automate lead follow-ups.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}


          {activeTab === 'email' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                    <Mail className="w-6 h-6 text-indigo-400" />
                    <span>Email Server & Hostinger Mail SMTP</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Hardcoded defaults are optimized for Hostinger Mail (smtp.hostinger.com:465 SSL). Configure or override your credentials below.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSettings({
                      ...settings,
                      smtpHost: 'smtp.hostinger.com',
                      smtpPort: 465,
                      smtpSecure: true,
                      smtpUser: settings.smtpUser || 'support@bennietay.com',
                      smtpFrom: settings.smtpFrom || 'Bennie Tay <support@bennietay.com>',
                      emailFromName: settings.emailFromName || 'Bennie Tay'
                    });
                    showToast('Applied Hostinger Mail Presets!', 'info');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer shadow-sm w-fit"
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  <span>Apply Hostinger Defaults</span>
                </button>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-6">
                
                {/* SMTP Credentials */}
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Server className="w-4 h-4 text-indigo-400" />
                      <span>Hostinger SMTP Server Parameters</span>
                    </h2>
                    <span className="text-[11px] font-mono text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                      Hostinger Mail (Port 465 SSL)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">
                        SMTP Host / Server <span className="text-slate-500 font-normal">(Hostinger Default: smtp.hostinger.com)</span>
                      </label>
                      <input
                        type="text"
                        value={settings.smtpHost ?? 'smtp.hostinger.com'}
                        onChange={(e) => setSettings({ ...settings, smtpHost: e.target.value })}
                        placeholder="smtp.hostinger.com"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">
                        SMTP Port <span className="text-slate-500 font-normal">(SSL: 465, TLS: 587)</span>
                      </label>
                      <input
                        type="number"
                        value={settings.smtpPort ?? 465}
                        onChange={(e) => setSettings({ ...settings, smtpPort: parseInt(e.target.value, 10) || 465 })}
                        placeholder="465"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">
                        Hostinger Email / Account
                      </label>
                      <input
                        type="text"
                        value={settings.smtpUser ?? 'support@bennietay.com'}
                        onChange={(e) => setSettings({ ...settings, smtpUser: e.target.value })}
                        placeholder="support@bennietay.com"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-slate-300 font-semibold">
                          Hostinger Email Password
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowSmtpPass(!showSmtpPass)}
                          className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                        >
                          {showSmtpPass ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          <span>{showSmtpPass ? 'Hide' : 'Show'}</span>
                        </button>
                      </div>
                      <input
                        type={showSmtpPass ? 'text' : 'password'}
                        value={settings.smtpPass || ''}
                        onChange={(e) => setSettings({ ...settings, smtpPass: e.target.value })}
                        placeholder="••••••••••••••••"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <div className="flex items-center gap-3">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settings.smtpSecure ?? true}
                            onChange={(e) => setSettings({ ...settings, smtpSecure: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                        <div>
                          <label className="text-xs text-slate-300 font-semibold block">Use Direct SSL (Port 465 — Recommended for Hostinger)</label>
                          <p className="text-[10px] text-slate-500">Enabled for Hostinger Port 465 SSL. Disable if using Port 587 STARTTLS.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sender Identity */}
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Mail className="w-4 h-4 text-emerald-400" />
                      <span>Sender Display & Reply-To Identity</span>
                    </h2>
                    <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
                      Settings Configured
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">
                        From Email Address
                      </label>
                      <input
                        type="email"
                        value={settings.smtpFrom ?? 'Bennie Tay <support@bennietay.com>'}
                        onChange={(e) => setSettings({ ...settings, smtpFrom: e.target.value })}
                        placeholder="Bennie Tay <support@bennietay.com>"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">
                        Sender Display Name <span className="text-slate-500 font-normal">(EMAIL_FROM_NAME)</span>
                      </label>
                      <input
                        type="text"
                        value={settings.emailFromName ?? 'Bennie Tay'}
                        onChange={(e) => setSettings({ ...settings, emailFromName: e.target.value })}
                        placeholder="Bennie Tay"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-sm font-bold text-white transition-colors cursor-pointer shadow-md"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save Hostinger Email Configuration</span>
                  </button>
                </div>
              </form>

              {/* Test Email Dispatcher Card */}
              <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Send className="w-4 h-4 text-cyan-400" />
                    <span>Test SMTP Configuration</span>
                  </h2>
                  <span className="text-xs text-slate-400">Verifies live server connectivity</span>
                </div>
                <p className="text-xs text-slate-400">
                  Send a test email through the server's effective SMTP credentials to verify everything is working without waiting for real subscriber activity.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <input
                    type="email"
                    value={testEmailAddress}
                    onChange={(e) => setTestEmailAddress(e.target.value)}
                    placeholder="Enter destination email address..."
                    className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                  />
                  <button
                    type="button"
                    disabled={isSendingTestEmail}
                    onClick={handleTriggerTestEmail}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isSendingTestEmail ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>{isSendingTestEmail ? 'Sending...' : 'Send Test Email'}</span>
                  </button>
                </div>
              </div>

            </div>
          )}

        </main>
      </div>

      {/* =========================================================================
          MODAL: EDIT / CREATE TOOL CONFIG
          ========================================================================= */}
      {isToolModalOpen && editingTool && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl">
            
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">
                {editingTool.name ? `Edit Tool: ${editingTool.name}` : 'Add New Partner Tool'}
              </h2>
              <button
                onClick={() => setIsToolModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">Tool Name *</label>
                <input
                  type="text"
                  value={editingTool.name}
                  onChange={(e) => setEditingTool({ ...editingTool, name: e.target.value })}
                  placeholder="e.g. Printify"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">Slug Identifier *</label>
                <input
                  type="text"
                  value={editingTool.slug}
                  onChange={(e) => setEditingTool({ ...editingTool, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                  placeholder="e.g. printify"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">Category</label>
                <select
                  value={editingTool.category}
                  onChange={(e) => setEditingTool({ ...editingTool, category: e.target.value as CategoryId })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                >
                  <option value="print-on-demand">Print on Demand</option>
                  <option value="ecommerce">Ecommerce</option>
                  <option value="creator-tools">Creator Tools</option>
                  <option value="website-tools">Website Tools</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">Badge Tag</label>
                <input
                  type="text"
                  value={editingTool.badge || ''}
                  onChange={(e) => setEditingTool({ ...editingTool, badge: e.target.value })}
                  placeholder="e.g. Primary POD Partner"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-slate-300 font-semibold block mb-1">Affiliate Referral URL</label>
                <input
                  type="text"
                  value={editingTool.affiliateUrl || ''}
                  onChange={(e) => setEditingTool({ ...editingTool, affiliateUrl: e.target.value })}
                  placeholder="https://printify.grsm.io/bennietay"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-emerald-300 font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-slate-300 font-semibold block mb-1">Standard Fallback URL</label>
                <input
                  type="text"
                  value={editingTool.standardUrl}
                  onChange={(e) => setEditingTool({ ...editingTool, standardUrl: e.target.value })}
                  placeholder="https://printify.com"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-slate-300 font-semibold block mb-1">Short Tagline</label>
                <input
                  type="text"
                  value={editingTool.tagline}
                  onChange={(e) => setEditingTool({ ...editingTool, tagline: e.target.value })}
                  placeholder="e.g. Create and fulfill POD products without holding inventory."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-slate-300 font-semibold block mb-1">Full Description</label>
                <textarea
                  rows={2}
                  value={editingTool.description}
                  onChange={(e) => setEditingTool({ ...editingTool, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-slate-300 font-semibold block mb-1">Best For</label>
                <input
                  type="text"
                  value={editingTool.bestFor}
                  onChange={(e) => setEditingTool({ ...editingTool, bestFor: e.target.value })}
                  placeholder="e.g. Beginners wanting large catalogue and Etsy sync"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>

              <div className="flex items-center gap-2 sm:col-span-2">
                <input
                  type="checkbox"
                  id="modal-is-affiliate"
                  checked={editingTool.isAffiliate}
                  onChange={(e) => setEditingTool({ ...editingTool, isAffiliate: e.target.checked })}
                  className="rounded bg-slate-950 text-indigo-600 focus:ring-0"
                />
                <label htmlFor="modal-is-affiliate" className="text-xs text-white font-semibold cursor-pointer">
                  Enable Affiliate Mode for this tool (Uses Referral Link with SubID)
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsToolModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveTool(editingTool)}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md cursor-pointer"
              >
                Save Tool Config
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: EDIT / CREATE ARTICLE IN CMS
          ========================================================================= */}
      {isGuideModalOpen && editingGuide && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl">
            
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {editingGuide.title ? `Edit: ${editingGuide.title}` : 'Create New Guide / Article'}
                </h2>
                <span className="text-xs text-slate-400">Content Management Editor</span>
              </div>
              <button
                onClick={() => setIsGuideModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sub Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
              <button
                onClick={() => setGuideEditorTab('metadata')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  guideEditorTab === 'metadata' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                SEO & Meta Details
              </button>
              <button
                onClick={() => setGuideEditorTab('content')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  guideEditorTab === 'content' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Tags & Settings
              </button>
            </div>

            {guideEditorTab === 'metadata' ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-slate-300 font-semibold block mb-1">Article Title *</label>
                  <input
                    type="text"
                    value={editingGuide.title}
                    onChange={(e) => setEditingGuide({ ...editingGuide, title: e.target.value })}
                    placeholder="e.g. Print on Demand: The Complete Beginner’s Guide"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-300 font-semibold block mb-1">URL Path / Slug *</label>
                    <input
                      type="text"
                      value={editingGuide.slug}
                      onChange={(e) => setEditingGuide({ ...editingGuide, slug: e.target.value.toLowerCase().replace(/^\//, '') })}
                      placeholder="print-on-demand/printify-tutorial"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-300 font-semibold block mb-1">Category</label>
                    <select
                      value={editingGuide.category}
                      onChange={(e) => setEditingGuide({ ...editingGuide, category: e.target.value as CategoryId })}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                    >
                      <option value="print-on-demand">Print on Demand</option>
                      <option value="ecommerce">Ecommerce</option>
                      <option value="creator-tools">Creator Tools</option>
                      <option value="website-tools">Website Tools</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-300 font-semibold block mb-1">Excerpt Summary *</label>
                  <textarea
                    rows={2}
                    value={editingGuide.excerpt}
                    onChange={(e) => setEditingGuide({ ...editingGuide, excerpt: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-300 font-semibold block mb-1">Meta Description (SEO)</label>
                  <textarea
                    rows={2}
                    value={editingGuide.metaDescription}
                    onChange={(e) => setEditingGuide({ ...editingGuide, metaDescription: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-300 font-semibold block mb-1">Est. Read Time (Minutes)</label>
                    <input
                      type="number"
                      value={editingGuide.readTimeMinutes}
                      onChange={(e) => setEditingGuide({ ...editingGuide, readTimeMinutes: Number(e.target.value) || 5 })}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-300 font-semibold block mb-1">Primary Affiliate Tool Hook</label>
                    <select
                      value={editingGuide.primaryToolSlug || 'printify'}
                      onChange={(e) => setEditingGuide({ ...editingGuide, primaryToolSlug: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                    >
                      {(Object.values(tools) as ToolConfig[]).map(t => (
                        <option key={t.slug} value={t.slug}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-300 font-semibold block mb-1">Tags (Comma Separated)</label>
                  <input
                    type="text"
                    value={editingGuide.tags.join(', ')}
                    onChange={(e) => setEditingGuide({ ...editingGuide, tags: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="modal-featured-guide"
                    checked={editingGuide.featured || false}
                    onChange={(e) => setEditingGuide({ ...editingGuide, featured: e.target.checked })}
                    className="rounded bg-slate-950 text-indigo-600 focus:ring-0"
                  />
                  <label htmlFor="modal-featured-guide" className="text-xs text-white font-semibold cursor-pointer">
                    Set as Flagship Feature Article on Homepage & Pillar Hub
                  </label>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsGuideModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveGuide(editingGuide)}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md cursor-pointer"
              >
                Save Article
              </button>
            </div>

          </div>
        </div>
      )}

    
      {/* Lead Magnet Editor Modal */}
      <AnimatePresence>
        {isMagnetModalOpen && editingMagnet && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
              onClick={() => setIsMagnetModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 shadow-2xl rounded-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/50">
                <h2 className="text-sm font-bold text-white">
                  {editingMagnet.id ? 'Edit Lead Magnet' : 'Create Lead Magnet'}
                </h2>
                <button
                  onClick={() => setIsMagnetModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto custom-scrollbar">
                <form id="magnet-form" onSubmit={handleSaveMagnet} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="text-xs font-semibold text-slate-300 block mb-1">Title</label>
                      <input
                        required
                        type="text"
                        value={editingMagnet.title}
                        onChange={(e) => setEditingMagnet({ ...editingMagnet, title: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                        placeholder="e.g. Etsy SEO Checklist"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-xs font-semibold text-slate-300 block mb-1">Download URL</label>
                      <input
                        type="url"
                        value={editingMagnet.downloadUrl || ''}
                        onChange={(e) => setEditingMagnet({ ...editingMagnet, downloadUrl: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                        placeholder="https://..."
                      />
                    </div>

                    <div className="col-span-1">
                      <label className="text-xs font-semibold text-slate-300 block mb-1">Assigned Sequence</label>
                      <select
                        value={editingMagnet.sequenceId || ''}
                        onChange={(e) => setEditingMagnet({ ...editingMagnet, sequenceId: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                      >
                        <option value="">No Sequence</option>
                        {sequences.map(seq => (
                          <option key={seq.id} value={seq.id}>{seq.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-1">
                      <label className="text-xs font-semibold text-slate-300 block mb-1">Affiliate Mapping</label>
                      <select
                        value={editingMagnet.associatedAffiliateProgram || ''}
                        onChange={(e) => setEditingMagnet({ ...editingMagnet, associatedAffiliateProgram: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                      >
                        <option value="">None</option>
                        {Object.values(tools).map((t: any) => (
                          <option key={t.slug} value={t.slug}>{t.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-span-2">
                      <label className="text-xs font-semibold text-slate-300 block mb-1">Description</label>
                      <textarea
                        required
                        rows={3}
                        value={editingMagnet.description}
                        onChange={(e) => setEditingMagnet({ ...editingMagnet, description: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                  </div>
                </form>
              </div>

              <div className="p-4 border-t border-slate-800 bg-slate-900/50 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsMagnetModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="magnet-form"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-colors flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Lead Magnet</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {isSequenceModalOpen && editingSequence && (
        <Suspense fallback={<AdminPanelLoading />}>
        <SequenceEditorModal
          sequence={editingSequence}
          isOpen={isSequenceModalOpen}
          onClose={() => setIsSequenceModalOpen(false)}
          tools={tools}
          onSave={(seq) => {
            const newSeqs = [...sequences];
            const idx = newSeqs.findIndex(s => s.id === seq.id);
            if (idx >= 0) newSeqs[idx] = seq;
            else newSeqs.push(seq);
            adminDataService.saveSequences(newSeqs);
            setSequences(newSeqs);
            setIsSequenceModalOpen(false);
            showToast('Sequence saved!');
          }}
        />
        </Suspense>
      )}
    </div>
  );
};
