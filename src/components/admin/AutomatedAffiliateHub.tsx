import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Zap,
  Link2,
  ExternalLink,
  Copy,
  Check,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  DollarSign,
  TrendingUp,
  Mail,
  Send,
  CheckCircle2,
  Activity,
  Code2,
  Sliders,
  Layers,
  ArrowRight,
  Filter,
  Search,
  Sparkles,
  HelpCircle,
  Play,
  Target,
  Compass,
  FileText,
  Pin,
  ChevronRight,
  Award,
  BarChart3,
  Flame,
  CheckSquare
} from 'lucide-react';
import { ToolConfig, Sequence, CommissionEntry, ClickTrackingEvent } from '../../types';
import { programsRegistry } from '../../config/programsConfig';
import { getAuthHeaders } from '../../services/adminDataService';

interface AutomatedAffiliateHubProps {
  tools: Record<string, ToolConfig>;
  clickEvents: ClickTrackingEvent[];
  commissions: CommissionEntry[];
  sequences: Sequence[];
  leads: any[];
  conversionWebhookSecret?: string;
  onRefreshData: () => Promise<void>;
  showToast: (title: string, type?: 'success' | 'info' | 'error') => void;
}

type SubTab = 'decision' | 'traffic' | 'cloaked' | 'webhooks' | 'sequences';

export const AutomatedAffiliateHub: React.FC<AutomatedAffiliateHubProps> = ({
  tools,
  clickEvents,
  commissions,
  sequences,
  leads,
  conversionWebhookSecret,
  onRefreshData,
  showToast
}) => {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('decision');
  const [gscStatus, setGscStatus] = useState<{isLiveGsc:boolean;message?:string}>({isLiveGsc:false,message:'Refresh to check the Search Console connection.'});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedProgram, setSelectedProgram] = useState<string>('printify');
  const [testSubId, setTestSubId] = useState<string>('test_campaign_01');
  const [testAmount, setTestAmount] = useState<number>(29.50);
  const [isSendingTestWebhook, setIsSendingTestWebhook] = useState<boolean>(false);
  const [isTriggeringScheduler, setIsTriggeringScheduler] = useState<boolean>(false);
  const [schedulerStatus, setSchedulerStatus] = useState<any>(null);
  const [linkSearch, setLinkSearch] = useState<string>('');
  const [healthStatus, setHealthStatus] = useState<Record<string, { status: 'healthy' | 'warning' | 'missing'; message: string }>>({});
  const [isRunningHealthCheck, setIsRunningHealthCheck] = useState<boolean>(false);

  // Decision Engine State
  const [decisionReport, setDecisionReport] = useState<any>(null);
  const [isLoadingDecision, setIsLoadingDecision] = useState<boolean>(false);

  // Traffic Machine State
  const [trafficOpportunities, setTrafficOpportunities] = useState<any[]>([]);
  const [selectedKeywordBrief, setSelectedKeywordBrief] = useState<string>('best print on demand for shopify');
  const [contentBrief, setContentBrief] = useState<any>(null);
  const [pinterestPins, setPinterestPins] = useState<any[]>([]);
  const [isLoadingTraffic, setIsLoadingTraffic] = useState<boolean>(false);

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://resources.bennietay.com';

  const copyToClipboard = (text: string, key: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast(`Copied ${label} to clipboard!`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Run the authoritative server-side health check. A /go/ path alone is
  // not considered healthy unless it resolves to a valid production affiliate destination.
  const runHealthCheck = async () => {
    setIsRunningHealthCheck(true);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/affiliates/health-check', { headers: { ...authHeaders } });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Health check failed (${res.status})`);

      const newHealth: Record<string, { status: 'healthy' | 'warning' | 'missing'; message: string }> = {};
      Object.entries(data?.programs || {}).forEach(([slug, value]: [string, any]) => {
        if (value?.isConfigured) {
          newHealth[slug] = {
            status: 'healthy',
            message: `Verified production destination via ${value.configSource || 'runtime configuration'}.`
          };
        } else {
          newHealth[slug] = {
            status: 'missing',
            message: 'No valid production affiliate destination configured. This link cannot generate commission yet.'
          };
        }
      });
      setHealthStatus(newHealth);
    } catch (e: any) {
      const failed: Record<string, { status: 'healthy' | 'warning' | 'missing'; message: string }> = {};
      Object.keys(programsRegistry).forEach((slug) => {
        failed[slug] = { status: 'warning', message: e?.message || 'Unable to verify affiliate destination.' };
      });
      setHealthStatus(failed);
    } finally {
      setIsRunningHealthCheck(false);
    }
  };

  const fetchDecisionReport = async () => {
    setIsLoadingDecision(true);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/decision-engine-overview', { headers: { ...authHeaders } });
      if (res.ok) {
        const data = await res.json();
        setDecisionReport(data);
      }
    } catch (e) {
      console.error('Failed to load decision report:', e);
    } finally {
      setIsLoadingDecision(false);
    }
  };

  const evaluateNightlyDecisions = async () => {
    setIsLoadingDecision(true);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/decision-engine-evaluate', { method: 'POST', headers: { ...authHeaders } });
      if (res.ok) {
        const data = await res.json();
        setDecisionReport(data.report);
        showToast('Nightly Decision Engine run complete! Evaluated all offers and pages.', 'success');
      }
    } catch (e: any) {
      showToast('Decision Engine error: ' + e.message, 'error');
    } finally {
      setIsLoadingDecision(false);
    }
  };

  const fetchTrafficMachineData = async () => {
    setIsLoadingTraffic(true);
    try {
      const authHeaders = await getAuthHeaders();
      const [gscRes, pinsRes] = await Promise.all([
        fetch('/api/traffic-gsc-analysis', { headers: { ...authHeaders } }),
        fetch('/api/traffic-pinterest-pins', { headers: { ...authHeaders } })
      ]);
      if (gscRes.ok) {
        const gscData = await gscRes.json();
        setGscStatus(gscData);
        setTrafficOpportunities(gscData.opportunities || []);
      }
      if (pinsRes.ok) {
        const pinsData = await pinsRes.json();
        setPinterestPins(pinsData.pins || []);
      }
    } catch (e) {
      console.error('Failed to load traffic machine data:', e);
    } finally {
      setIsLoadingTraffic(false);
    }
  };

  const generateBrief = async (kw: string) => {
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/traffic-content-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ keyword: kw })
      });
      if (res.ok) {
        const data = await res.json();
        setContentBrief(data.brief);
        showToast(`Generated comprehensive content brief for "${kw}"`, 'success');
      }
    } catch (e: any) {
      showToast('Brief generation failed: ' + e.message, 'error');
    }
  };

  useEffect(() => {
    runHealthCheck();
    fetchDecisionReport();
    fetchTrafficMachineData();
  }, []);

  // Trigger manual webhook conversion test via secure admin test endpoint
  const handleSendTestWebhook = async () => {
    setIsSendingTestWebhook(true);
    try {
      const payload = {
        program: selectedProgram,
        subid: testSubId,
        amount: testAmount,
        commission: (testAmount * 0.2).toFixed(2),
        currency: 'USD',
        transactionId: `TEST_TX_${Date.now()}`,
        status: 'approved'
      };

      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/admin-test-conversion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Test conversion of $${testAmount} recorded and reconciled!`, 'success');
        await onRefreshData();
        await fetchDecisionReport();
      } else {
        showToast(`Test conversion error: ${data.error || data.message || 'Failed'}`, 'error');
      }
    } catch (e: any) {
      showToast(`Test conversion failed: ${e.message}`, 'error');
    } finally {
      setIsSendingTestWebhook(false);
    }
  };

  // Trigger automated email sequence processor
  const handleTriggerScheduler = async () => {
    setIsTriggeringScheduler(true);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/scheduler-trigger-manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders }
      });
      const data = await res.json();
      if (res.ok) {
        setSchedulerStatus(data);
        showToast(`Automated Sequence Engine executed: ${data.result?.processed || 0} emails processed!`, 'success');
        await onRefreshData();
      } else {
        showToast(`Scheduler failed: ${data.error || 'Failed'}`, 'error');
      }
    } catch (e: any) {
      showToast(`Scheduler execution error: ${e.message}`, 'error');
    } finally {
      setIsTriggeringScheduler(false);
    }
  };

  // Performance calculations
  const totalClicks = clickEvents.length;
  const affiliateClicks = clickEvents.filter(c => c.isAffiliate).length;
  const verifiedCommissions = commissions.filter(c => c.status === 'approved' || c.status === 'paid');
  const totalRevenue = verifiedCommissions.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
  const epc = affiliateClicks > 0 ? (totalRevenue / affiliateClicks).toFixed(2) : '0.00';
  const conversionRate = affiliateClicks > 0 ? ((verifiedCommissions.length / affiliateClicks) * 100).toFixed(1) : '0.0';

  // Filtered Programs list
  const programSlugs = Object.keys(programsRegistry).filter(slug => {
    const p = programsRegistry[slug];
    const q = linkSearch.toLowerCase().trim();
    if (!q) return true;
    return slug.includes(q) || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-8">
      {/* Engine Header */}
      <div className="p-6 sm:p-8 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border border-indigo-500/20 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 fill-current text-indigo-400" />
              Automated Affiliate Machine v3.0
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Revenue Decision Engine & Traffic Hub
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Measured offer scoring, cloaked-link attribution, email automation, and Search Console intelligence. No traffic or revenue is estimated.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={evaluateNightlyDecisions}
              disabled={isLoadingDecision}
              className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-slate-950 font-black text-xs flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-amber-600/20"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isLoadingDecision ? 'animate-spin' : ''}`} />
              <span>Evaluate Decision Engine</span>
            </button>

            <button
              onClick={handleTriggerScheduler}
              disabled={isTriggeringScheduler}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-indigo-600/20"
            >
              <Play className={`w-3.5 h-3.5 ${isTriggeringScheduler ? 'animate-spin' : ''}`} />
              <span>Run Automated Sequences</span>
            </button>
          </div>
        </div>

        {/* Engine KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800">
          <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
              <span>Total Outbound Clicks</span>
              <Activity className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-black text-white font-mono">{affiliateClicks}</div>
            <span className="text-[10px] text-slate-400 mt-1 block">Measured /go and /r events only</span>
          </div>

          <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
              <span>Reconciled Revenue</span>
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400 font-mono">${totalRevenue.toFixed(2)}</div>
            <span className="text-[10px] text-slate-400 mt-1 block">{verifiedCommissions.length} verified conversions</span>
          </div>

          <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
              <span>Overall EPC</span>
              <TrendingUp className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-400 font-mono">${epc}</div>
            <span className="text-[10px] text-slate-400 mt-1 block">{conversionRate}% Conversion Rate</span>
          </div>

          <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
              <span>Active Drip Leads</span>
              <Mail className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl font-black text-white font-mono">{leads.length}</div>
            <span className="text-[10px] text-purple-300 mt-1 block">{sequences.length} Active Sequences</span>
          </div>
        </div>
      </div>

      {/* SubTab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('decision')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'decision'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Target className="w-4 h-4" />
          <span>Decision Engine</span>
        </button>

        <button
          onClick={() => setActiveSubTab('traffic')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'traffic'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Traffic Machine (GSC & Briefs)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('cloaked')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'cloaked'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Link2 className="w-4 h-4" />
          <span>Cloaked Links & Health</span>
        </button>

        <button
          onClick={() => setActiveSubTab('webhooks')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'webhooks'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>Postback & Webhooks</span>
        </button>

        <button
          onClick={() => setActiveSubTab('sequences')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'sequences'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Sequence Engine</span>
        </button>
      </div>

      {/* SUBTAB 1: DECISION ENGINE */}
      {activeSubTab === 'decision' && (
        <div className="space-y-8">
          {/* Actionable Recommendations Banner */}
          {decisionReport?.actionableTasks && decisionReport.actionableTasks.length > 0 && (
            <div className="p-6 bg-slate-900 border border-amber-500/30 rounded-3xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Prioritized Revenue Actions (Nightly Run)</h3>
                  <p className="text-xs text-slate-400">
                    Calculated from stored events. Planning recommendations are not traffic or revenue forecasts.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {decisionReport.actionableTasks.map((task: any, idx: number) => (
                  <div key={idx} className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          task.priority === 'HIGH' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}>
                          {task.priority} Priority
                        </span>
                        <span className="text-xs font-bold text-white">{task.target}</span>
                      </div>
                      <p className="text-xs text-slate-300">{task.action}</p>
                      <p className="text-[11px] text-slate-500 italic">Impact: {task.impact}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Offer Evaluation Table */}
          <div className="p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Offer Scoring (Measured Events Only)</h3>
                <p className="text-xs text-slate-400">
                  Decisions use stored clicks and verified conversions. Empty programs remain Watch; they are not treated as winners.
                </p>
              </div>
              <button
                onClick={fetchDecisionReport}
                disabled={isLoadingDecision}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3 h-3 ${isLoadingDecision ? 'animate-spin' : ''}`} />
                <span>Refresh Decisions</span>
              </button>
            </div>

            <div className="border border-slate-800 rounded-2xl overflow-hidden overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800 font-bold">
                  <tr>
                    <th className="px-5 py-3.5">Partner Offer</th>
                    <th className="px-5 py-3.5">Decision</th>
                    <th className="px-5 py-3.5">Clicks</th>
                    <th className="px-5 py-3.5">Conversions</th>
                    <th className="px-5 py-3.5">EPC</th>
                    <th className="px-5 py-3.5">Revenue</th>
                    <th className="px-5 py-3.5">Rationale & Next Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                  {(decisionReport?.offerDecisions || []).map((offer: any, idx: number) => {
                    const offerSlug = offer.programSlug ?? offer.slug ?? `offer-${idx}`;
                    const offerName = offer.programName ?? offer.name ?? offerSlug;
                    const offerDecision = offer.label ?? offer.decision ?? 'WATCH';
                    const offerEpc = Number(offer.epc ?? offer.revenuePerClick ?? 0);
                    const offerRevenue = Number(offer.revenue ?? 0);
                    const offerAction = offer.recommendation ?? offer.action ?? 'Continue monitoring performance.';
                    const offerRationale = offer.actionTrigger ?? offer.rationale ?? '';

                    return (
                    <tr key={offerSlug} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-5 py-4 font-bold text-white">
                        {offerName}
                        <span className="block text-[10px] font-mono text-slate-500">/{offerSlug}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase inline-flex items-center gap-1 ${
                          offerDecision === 'SCALE'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                            : offerDecision === 'OPTIMIZE'
                            ? 'bg-amber-950 text-amber-300 border border-amber-700'
                            : offerDecision === 'KILL'
                            ? 'bg-rose-950 text-rose-300 border border-rose-700'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}>
                          {offerDecision === 'SCALE' && <TrendingUp className="w-3 h-3 text-emerald-400" />}
                          {offerDecision === 'OPTIMIZE' && <Sliders className="w-3 h-3 text-amber-400" />}
                          {offerDecision}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-mono">{offer.clicks}</td>
                      <td className="px-5 py-4 font-mono text-emerald-400 font-bold">{offer.conversions}</td>
                      <td className="px-5 py-4 font-mono font-bold text-amber-300">${offerEpc.toFixed(2)}</td>
                      <td className="px-5 py-4 font-mono text-white font-bold">${offerRevenue.toFixed(2)}</td>
                      <td className="px-5 py-4 text-slate-300 text-[11px] max-w-xs">
                        <span className="block font-medium text-slate-200">{offerAction}</span>
                        <span className="text-slate-500 text-[10px]">{offerRationale}</span>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Page Decisions Table */}
          <div className="p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-5">
            <h3 className="text-lg font-bold text-white">Content Page Traffic Allocation</h3>
            <div className="border border-slate-800 rounded-2xl overflow-hidden overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800 font-bold">
                  <tr>
                    <th className="px-5 py-3.5">Page Path</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Clicks</th>
                    <th className="px-5 py-3.5">Revenue</th>
                    <th className="px-5 py-3.5">Rev / Click</th>
                    <th className="px-5 py-3.5">Optimization Directives</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                  {(decisionReport?.pageDecisions || []).map((page: any, idx: number) => {
                    const pagePath = page.pagePath ?? page.path ?? `page-${idx}`;
                    const pageDecision = page.label ?? page.decision ?? 'WATCH';
                    const pageRevenue = Number(page.revenue ?? 0);
                    const pageRevenuePerClick = Number(page.revenuePerClick ?? page.epc ?? 0);
                    const pageAction = page.recommendation ?? page.action ?? 'Continue monitoring performance.';

                    return (
                    <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-5 py-4 font-mono text-indigo-300">{pagePath}</td>
                      <td className="px-5 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          pageDecision === 'SCALE' ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' : 'bg-slate-800 text-slate-300'
                        }`}>
                          {pageDecision}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-mono">{page.clicks}</td>
                      <td className="px-5 py-4 font-mono text-emerald-400 font-bold">${pageRevenue.toFixed(2)}</td>
                      <td className="px-5 py-4 font-mono text-amber-300">${pageRevenuePerClick.toFixed(2)}</td>
                      <td className="px-5 py-4 text-[11px] text-slate-300">{pageAction}</td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: TRAFFIC MACHINE */}
      {activeSubTab === 'traffic' && (
        <div className="space-y-8">
          {/* Search Console High-Intent Queries */}
          <div className="p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-lg font-bold text-white">Search Console High-Intent Query Visualizer</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {gscStatus.isLiveGsc ? 'Live Search Console' : 'Not connected'}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {gscStatus.message || 'Real search queries from your connected property. Manage scheduled playbooks in Organic Traffic.'}
                </p>
              </div>
              <button
                onClick={fetchTrafficMachineData}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1.5 self-start sm:self-auto"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Refresh GSC</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {trafficOpportunities.map((opp: any, idx: number) => {
                const oppType = opp.opportunity || opp.opportunityType || 'OPPORTUNITY';
                const posStr = typeof opp.position === 'number' ? opp.position.toFixed(1) : (opp.position || '0.0');
                const ctrStr = typeof opp.ctr === 'number' ? opp.ctr.toFixed(1) : (opp.ctr || '0.0');

                return (
                  <div key={idx} className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                        oppType === 'HIGH_INTENT_STRIKING_DISTANCE'
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : oppType === 'FIRST_PAGE_WINNER'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}>
                        {oppType.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs font-mono text-slate-400">Pos #{posStr}</span>
                    </div>

                    <h4 className="text-sm font-bold text-white">{opp.query}</h4>

                    <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-800 text-center font-mono">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Clicks</span>
                        <span className="text-xs text-white font-bold">{opp.clicks ?? 0}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Impressions</span>
                        <span className="text-xs text-white font-bold">{opp.impressions ?? 0}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">CTR</span>
                        <span className="text-xs text-amber-400 font-bold">{ctrStr}%</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedKeywordBrief(opp.query);
                        generateBrief(opp.query);
                      }}
                      className="w-full py-2 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Generate Content Brief</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dynamic Content Brief Generator */}
          {contentBrief && (
            <div className="p-6 sm:p-8 bg-slate-900 border border-indigo-500/30 rounded-3xl space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-[11px] font-bold uppercase mb-2">
                    <Award className="w-3.5 h-3.5 text-indigo-400" />
                    E-E-A-T Firsthand Testing & Compliance Brief
                  </div>
                  <h3 className="text-xl font-bold text-white">{contentBrief.h1}</h3>
                  <p className="text-xs text-slate-400">Search Intent: <span className="text-indigo-300 font-bold">{contentBrief.searchIntent}</span> · Target Affiliate: <span className="text-emerald-400 font-bold">{contentBrief.targetAffiliate}</span></p>
                </div>

                <div className="text-right">
                  <span className="text-xs font-mono text-slate-400">Target Word Count</span>
                  <span className="text-lg font-black text-white block">{contentBrief.targetWordCount} words</span>
                </div>
              </div>

              {/* Firsthand Requirements */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5" />
                    Mandatory Firsthand Evidence
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {contentBrief.firstHandTestingRequirements.map((req: string, i: number) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold text-rose-300 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    FTC Compliance Checklist
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {contentBrief.ftcComplianceChecklist.map((chk: string, i: number) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                        <span>{chk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Pinterest publishing plan */}
          <div className="p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-5">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Pin className="w-5 h-5 text-rose-400" />
                Pinterest Publishing Plan (Draft Concepts)
              </h3>
              <p className="text-xs text-slate-400">
                These are manual publishing drafts. They are not published automatically and do not represent traffic or performance data.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pinterestPins.map((pin: any, idx: number) => (
                <div key={idx} className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800 font-mono">
                      {pin.format}
                    </span>
                    <span className="text-[11px] text-slate-500">{pin.target}</span>
                  </div>

                  <h4 className="text-sm font-bold text-white">{pin.title}</h4>
                  
                  <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-amber-400 uppercase font-bold block mb-1">Visual Text Overlay:</span>
                    <p className="text-xs text-slate-200 font-medium">{pin.overlayText}</p>
                  </div>

                  <p className="text-xs text-slate-400">{pin.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: CLOAKED LINKS */}
      {activeSubTab === 'cloaked' && (
        <div className="p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                <Link2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Automated Cloaked Link Matrix (`/go/:slug`)</h3>
                <p className="text-xs text-slate-400">
                  Clean outbound redirection routes with automatic subID stamping and click logging.
                </p>
              </div>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search partner links..."
                value={linkSearch}
                onChange={(e) => setLinkSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="border border-slate-800 rounded-2xl overflow-hidden overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800 font-bold">
                <tr>
                  <th className="px-5 py-3.5">Partner Program</th>
                  <th className="px-5 py-3.5">Cloaked Short Link</th>
                  <th className="px-5 py-3.5">Destination Status</th>
                  <th className="px-5 py-3.5">SubID Stamping</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                {programSlugs.map((slug) => {
                  const prog = programsRegistry[slug];
                  const cloakedUrl = `${baseUrl}/go/${slug}`;
                  const health = healthStatus[slug] || { status: 'healthy', message: 'Ready' };
                  const programClicks = clickEvents.filter(c => c.toolSlug === slug).length;

                  return (
                    <tr key={slug} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 flex items-center justify-center font-bold text-xs">
                            {prog.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-bold text-white block">{prog.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">/{slug}</span>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-mono text-[11px]">
                        <div className="flex items-center gap-2">
                          <code className="text-indigo-300 bg-indigo-950/40 px-2 py-1 rounded-md border border-indigo-800/40">
                            /go/{slug}
                          </code>
                          <button
                            onClick={() => copyToClipboard(cloakedUrl, `cloaked_${slug}`, `/go/${slug}`)}
                            className="p-1 text-slate-400 hover:text-white rounded transition-colors"
                            title="Copy Full Cloaked URL"
                          >
                            {copiedKey === `cloaked_${slug}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        {health.status === 'healthy' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-800">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            Live Affiliate Link
                          </span>
                        ) : health.status === 'warning' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-950/60 text-amber-300 border border-amber-800">
                            <AlertTriangle className="w-3 h-3 text-amber-400" />
                            Formatting Warning
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                            <HelpCircle className="w-3 h-3" />
                            Standard Fallback
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-[11px] text-slate-400 font-mono">
                          ?subid=auto_[src]_[id]
                        </span>
                        <span className="block text-[10px] text-emerald-400 font-medium mt-0.5">
                          {programClicks} clicks logged
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <a
                          href={cloakedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                        >
                          <span>Test</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 4: POSTBACK & WEBHOOKS */}
      {activeSubTab === 'webhooks' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                <Code2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Network Postback & Webhook Builder</h3>
                <p className="text-xs text-slate-400">
                  Generate real-time conversion webhooks for Impact, ShareASale, CJ, Refersion, or PartnerStack.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  Impact Radius Webhook Adapter:
                </label>
                <div className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800 font-mono text-[11px] text-purple-300">
                  <span className="truncate flex-1">
                    {baseUrl}/api/webhook-impact?program=printify&subid={'{subId}'}&amount={'{amount}'}&currency=USD&txid={'{actionId}'}
                  </span>
                  <button
                    onClick={() => copyToClipboard(`${baseUrl}/api/webhook-impact?program=printify&subid={subId}&amount={amount}&currency=USD&txid={actionId}`, 'impact_webhook', 'Impact Postback')}
                    className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
                  >
                    {copiedKey === 'impact_webhook' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  ShareASale Webhook Adapter:
                </label>
                <div className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800 font-mono text-[11px] text-purple-300">
                  <span className="truncate flex-1">
                    {baseUrl}/api/webhook-shareasale?program=leadpages&subid=!!affsub!!&amount=!!amount!!&txid=!!transid!!
                  </span>
                  <button
                    onClick={() => copyToClipboard(`${baseUrl}/api/webhook-shareasale?program=leadpages&subid=!!affsub!!&amount=!!amount!!&txid=!!transid!!`, 'sas_webhook', 'ShareASale Postback')}
                    className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
                  >
                    {copiedKey === 'sas_webhook' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  General Postback / JSON Webhook:
                </label>
                <div className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800 font-mono text-[11px] text-indigo-300">
                  <span className="truncate flex-1">
                    POST {baseUrl}/api/webhook-conversion
                  </span>
                  <button
                    onClick={() => copyToClipboard(`${baseUrl}/api/webhook-conversion`, 'generic_webhook', 'JSON Webhook')}
                    className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
                  >
                    {copiedKey === 'generic_webhook' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  ClickBank Affiliate S2S Postback:
                </label>
                {conversionWebhookSecret ? (
                  <div className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800 font-mono text-[11px] text-emerald-300">
                    <span className="truncate flex-1">
                      {baseUrl}/api/webhook-conversion?secret=••••••••&program={'{vendor}'}&tid={'{tid}'}&amount={'{affiliate_earnings}'}&currency=USD&txid={'{event_id}'}&status={'{event_type}'}
                    </span>
                    <button
                      onClick={() => copyToClipboard(`${baseUrl}/api/webhook-conversion?secret=${encodeURIComponent(conversionWebhookSecret)}&program={vendor}&tid={tid}&amount={affiliate_earnings}&currency=USD&txid={event_id}&status={event_type}`, 'clickbank_webhook', 'ClickBank Postback URL')}
                      className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
                    >
                      {copiedKey === 'clickbank_webhook' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                ) : (
                  <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-200">
                    Set and save the Generic Conversion Postback Secret in Admin → Settings first. Then copy this URL into ClickBank → Integrations → Postback/Pixels, choose the Affiliate role, and enable purchase, upsell, rebill, refund, and chargeback events.
                  </p>
                )}
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Keep this URL private. It contains the postback credential. ClickBank must be configured while signed in to your account.
                </p>
              </div>
            </div>
          </div>

          {/* Live Conversion Simulator */}
          <div className="lg:col-span-5 p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Conversion Simulator</h3>
                <p className="text-xs text-slate-400">
                  Test attribution & commission recording in 1 click.
                </p>
              </div>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1">Partner Program:</label>
                <select
                  value={selectedProgram}
                  onChange={(e) => setSelectedProgram(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {Object.keys(programsRegistry).map((slug) => (
                    <option key={slug} value={slug}>{programsRegistry[slug].name} ({slug})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 font-medium block mb-1">SubID Tag:</label>
                  <input
                    type="text"
                    value={testSubId}
                    onChange={(e) => setTestSubId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 font-medium block mb-1">Sale Amount ($):</label>
                  <input
                    type="number"
                    step="1"
                    value={testAmount}
                    onChange={(e) => setTestAmount(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                onClick={handleSendTestWebhook}
                disabled={isSendingTestWebhook}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
              >
                <Send className={`w-3.5 h-3.5 ${isSendingTestWebhook ? 'animate-pulse' : ''}`} />
                <span>Simulate Verified Conversion</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 5: SEQUENCE ENGINE */}
      {activeSubTab === 'sequences' && (
        <div className="p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Automated Lead Sequence Engine</h3>
                <p className="text-xs text-slate-400">
                  Standardized template tags and automated cloaked affiliate links.
                </p>
              </div>
            </div>

            <button
              onClick={handleTriggerScheduler}
              disabled={isTriggeringScheduler}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTriggeringScheduler ? 'animate-spin' : ''}`} />
              <span>Process Pending Queue ({leads.filter(l => l.status === 'subscribed').length} active)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
              <code className="text-xs font-bold text-indigo-400 block mb-1">{`{{name}}`}</code>
              <p className="text-xs text-slate-400">Subscriber's first name or friendly fallback ('there').</p>
            </div>

            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
              <code className="text-xs font-bold text-emerald-400 block mb-1">{`{{affiliate_url}}`}</code>
              <p className="text-xs text-slate-400">Automatically resolves the step's specific partner cloaked URL with subID.</p>
            </div>

            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
              <code className="text-xs font-bold text-purple-400 block mb-1">{`{{unsubscribe_url}}`}</code>
              <p className="text-xs text-slate-400">Cryptographically secure 1-click tokenized unsubscribe link.</p>
            </div>

            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
              <code className="text-xs font-bold text-amber-400 block mb-1">{`{{resource_title}}`}</code>
              <p className="text-xs text-slate-400">Title of the downloaded lead magnet asset.</p>
            </div>
          </div>

          {schedulerStatus && (
            <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-800/60 text-xs text-indigo-200">
              <span className="font-bold block mb-1">Last Scheduler Execution Output:</span>
              <pre className="font-mono text-[11px] text-slate-300 overflow-x-auto">{JSON.stringify(schedulerStatus, null, 2)}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
