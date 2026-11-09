Warning: truncated output (original token count: 56915)
Total output lines: 4174

import { SequenceEditorModal } from '../components/admin/SequenceEditorModal';
import { AutomatedAffiliateHub } from '../components/admin/AutomatedAffiliateHub';
import { OrganicTrafficPanel } from '../components/admin/OrganicTrafficPanel';
import { IntegrationReadinessPanel } from '../components/admin/IntegrationReadinessPanel';
import { AffiliateOSControlCenter } from '../components/admin/AffiliateOSControlCenter';
import { TrafficAutopilotPanel } from '../components/admin/TrafficAutopilotPanel';
import { ContactInboxPanel } from '../components/admin/ContactInboxPanel';
import { auth } from '../services/firebaseAuth';
import React, { useState, useEffect, useMemo } from 'react';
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

interface AdminViewProps {
  onNavigate: (path: string) => void;
}

type AdminTab = 'overview' | 'affiliate-os' | 'automated' | 'organic' | 'programs' | 'affiliates' | 'leads' | 'contacts' | 'pipeline' | 'sequences' | 'cms' | 'analytics' | 'traffic' | 'commissions' | 'settings' | 'email';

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
    const confirmedCommissions = commissions.filter(c => c.status === 'approved' || c.status === 'paid');
    const pendingCommissions = commissions.filter(c => c.status === 'pending');
    const monthConfirmedCommissions = confirmedCommissions.filter(c => inCurrentMonth(c.date || c.timestamp));
    const monthPendingCommissions = pendingCommissions.filter(c => inCurrentMonth(c.date || c.timestamp));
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
      .filter((entry) => entry.date && !isLikelyBot(entry.item)) as Array<{ item: any; date: Date }>;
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

  const handleAddCommission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommission.amount || isNaN(Number(newCommission.amount))) return;
    
    const entry: CommissionEntry = {
      id: Math.random().toString(36).substring(7),
      date: newCommission.date,
      amount: Number(newCommission.amount),
      platform: newCommission.platform,
      program: newCommission.platform.toLowerCase(),
      transactionId: `TX_${Date.now()}`,
      status: 'approved'
    };
    
    const updated = [...commissions, entry].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    adminDataService.saveCommissions(updated);
    setCommissions(updated);
    setNewCommission({ ...newCommission, amount: '' });
    showToast('Commission recorded successfully!');
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const rows = text.split('\n').slice(1); // skip header
        const newEntries: CommissionEntry[] = [];
        rows.forEach(row => {
          const cols = row.split(',');
          if (cols.length >= 3) {
            const date = cols[0].trim();
            const amount = parseFloat(cols[1].trim());
            const platform = cols[2].trim();
            if (date && !isNaN(amount) && platform) {
              newEntries.push({ 
                id: Math.random().toString(36).substring(7), 
                date, 
                amount, 
                platform,
                program: platform.toLowerCase(),
                transactionId: `CSV_TX_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                status: 'approved'
              });
            }
          }
        });
        if (newEntries.length > 0) {
          const updated = [...commissions, ...newEntries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
          adminDataService.saveCommissions(updated);
          setCommissions(updated);
          showToast(`Imported ${newEntries.length} commissions.`);
        }
      } catch (err) {
        showToast('Failed to parse CSV.', 'error');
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
  const handleSaveGuide = async (guide: GuideArticle) => {
    if (!guide.title.trim() || !guide.slug.trim() || !guide.excerpt.trim()) {
      return showToast('Add an article title, URL slug, and excerpt before saving.', 'error');
    }
    if (!guide.contentMarkdown?.trim()) {
      setGuideEditorTab('content');
      return showToast('Add the article body before saving.', 'error');
    }
    try {
      await adminDataService.saveGuide({ ...guide, updatedDate: new Date().toISOString().slice(0, 10) });
      setGuides(adminDataService.getGuides());
      setIsGuideModalOpen(false);
      setEditingGuide(null);
      showToast(`Saved article "${guide.title}" successfully!`);
    } catch (error: any) {
      showToast(error?.message || 'Article could not be saved. Please try again.', 'error');
    }
  };

  const handleDeleteGuide = async (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete the article "${title}"?`)) {
      try {
        await adminDataService.deleteGuide(id);
        setGuides(adminDataService.getGuides());
        showToast(`Deleted article "${title}"`, 'info');
      } catch (error: any) {
        showToast(error?.message || 'Article could not be deleted. Please try again.', 'error');
      }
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
              onClick={() => setActiveTab('contacts')}
              className={'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ' +
                (activeTab === 'contacts' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-800/60')}
            >
              <Mail className="w-4 h-4" />
              <span>Contact Inbox</span>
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
                <span>Affiliate-tagged tools</span>
                <span className="font-mono text-white font-bold">{(Object.values(tools) as ToolConfig[]).filter(t => t.isAffiliate).length}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>CMS guide entries</span>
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
          {activeTab === 'affiliate-os' && <AffiliateOSControlCenter />}
          {activeTab === 'organic' && <OrganicTrafficPanel />}
          {activeTab === 'automated' && (
            <AutomatedAffiliateHub
              tools={tools}
              clickEvents={clickEvents}
              commissions={commissions}
              sequences={sequences}
              leads={leads}
              onRefreshData={refreshData}
              showToast={showToast}
            />
          )}
          
          {/* =====================================================================
              TAB 1: OVERVIEW DASHBOARD
              ===================================================================== */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <IntegrationReadinessPanel />
              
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
                  <span className="t…26915 tokens truncated…ed-xl text-xs text-white font-mono" value={settings.ga4MeasurementId || ''} onChange={(e) => setSettings({ ...settings, ga4MeasurementId: e.target.value })} />
                    </div>

                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">Pinterest Tag ID</label>
                      <input type="text" placeholder="261XXXXXXXX" className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono" value={settings.pinterestTagId || ''} onChange={(e) => setSettings({ ...settings, pinterestTagId: e.target.value })} />
                    </div>

                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">Google Search Console Tag</label>
                      <input type="text" placeholder="verification string" className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono" value={settings.googleSearchConsoleCode || ''} onChange={(e) => setSettings({ ...settings, googleSearchConsoleCode: e.target.value })} />
                    </div>
                  </div>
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
                    Authentication keys required for incoming webhook postbacks from affiliate networks and cloud schedulers. Configured here in Neon to override raw environment variables securely.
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
                Article Body & Settings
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
                <div>
                  <label className="text-xs text-slate-300 font-semibold block mb-1">Article Body (Markdown) *</label>
                  <p className="text-[11px] text-slate-400 mb-2">Use headings with ##, lists with - or 1., links as [text](/go/partner-slug), and bold with **text**. Do not paste HTML.</p>
                  <textarea
                    rows={16}
                    value={editingGuide.contentMarkdown || ''}
                    onChange={(e) => setEditingGuide({ ...editingGuide, contentMarkdown: e.target.value })}
                    placeholder={'## Start with the problem\n\nExplain the reader’s goal and what this guide will help them decide.\n\n- First step\n- Second step\n\n[Compare the offer](/go/partner-slug)'}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono leading-relaxed"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">{(editingGuide.contentMarkdown || '').trim().split(/\s+/).filter(Boolean).length} words</p>
                </div>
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
      )}
    </div>
  );
};
