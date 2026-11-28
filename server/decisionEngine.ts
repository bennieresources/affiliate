import { programsRegistry } from '../src/config/programsConfig.ts';
import { serverDataStore } from './dataStore.ts';
import { reportableCommission, approvedUsdAmount } from './monetizationIntegrity.ts';
import {acquisitionChannel,distinctAttributedClicks} from './revenueAttribution.ts';
import type {
  DecisionEngineReport,
  OfferDecision,
  PageDecision,
  CampaignDecision,
  LeadMagnetDecision,
  SequenceDecision,
  ActionableTask,
  DecisionLabel
} from '../src/types/index.ts';

/**
 * Calculates complete decision engine report ranking offers, pages, campaigns, lead magnets, and email sequences
 */
export async function generateDecisionReport(db: any): Promise<DecisionEngineReport> {
  const { clicks:rawClicks, commissions: allCommissions, pageviews, leads } = await serverDataStore.getDecisionEngineData(db);
  const clicks=rawClicks.filter(c=>c.isAffiliate!==false);
  // Report USD only; foreign-currency commissions remain in the ledger for reconciliation.
  const commissions = allCommissions.filter(reportableCommission);
  const clicksById = new Map(clicks.map((c: any) => [String(c.clickId || c.id || ''), c]));
  const leadsById = new Map(leads.map((lead: any) => [String(lead.id || ''), lead]));
  const conversionClick = (commission: any): any => {
    const id=String(commission?.clickId||commission?.subid||'');return id?clicksById.get(id)||null:null;
  };
  const attributedToSource = (commission: any, source: string): boolean => {
    const click = conversionClick(commission);
    return !!click&&acquisitionChannel(click)===source;
  };
  const attributedToEmail = (commission: any): boolean => {
    const click = conversionClick(commission);
    return !!click&&acquisitionChannel(click)==='email';
  };
  const attributedToMagnet = (commission: any, magnet: string): boolean => {
    const leadId = commission?.leadId || conversionClick(commission)?.leadId;
    const lead: any = leadsById.get(String(leadId || ''));
    return !!lead && (lead.leadMagnet === magnet || lead.downloads?.includes(magnet));
  };

  const totalClicks = clicks.length;
  const totalLeads = leads.length;
  const totalViews = pageviews.length;
  const totalConversions = commissions.filter(c => c.status === 'approved' || c.status === 'paid').length;
  const totalRevenue = commissions
    .filter(c => c.status === 'approved' || c.status === 'paid')
    .reduce((sum, c) => sum + approvedUsdAmount(c), 0);

  const overallEPC = totalClicks > 0 ? totalRevenue / totalClicks : 0;
  const overallCTR = totalViews > 0 ? (totalClicks / totalViews) * 100 : 0;
  const visitorToLeadRate = totalViews > 0 ? (totalLeads / totalViews) * 100 : 0;
  const leadToClickRate = totalLeads > 0 ? (clicks.filter(c => c.leadId).length / totalLeads) * 100 : 0;
  const clickToSaleRate = totalClicks > 0 ? (distinctAttributedClicks(commissions,clicks) / totalClicks) * 100 : 0;
  const revenuePerLead = totalLeads > 0 ? totalRevenue / totalLeads : 0;

  const tasks: ActionableTask[] = [];

  // --- 1. Evaluate & Rank Offers ---
  const offerDecisions: OfferDecision[] = [];

  for (const [slug, prog] of Object.entries(programsRegistry)) {
    const progClicks = clicks.filter(c => c.toolSlug === slug);
    const progComms = commissions.filter(c => (c.program === slug || c.platform === slug) && (c.status === 'approved' || c.status === 'paid'));
    const progLeads = leads.filter(l => l.affiliateProgram === slug || l.programsViewed?.includes(slug));

    const clickCount = progClicks.length;
    const commCount = progComms.length;
    const rev = progComms.reduce((sum, c) => sum + approvedUsdAmount(c), 0);
    const epc = clickCount > 0 ? rev / clickCount : 0;
    const attributed=distinctAttributedClicks(progComms,progClicks);
    const convRate = clickCount > 0 ? (attributed / clickCount) * 100 : 0;

    let label: DecisionLabel = 'WATCH';
    let recommendation = clickCount === 0
      ? 'No tracked outbound clicks yet. Keep this offer in the test queue until real click data is collected.'
      : 'Monitor tracked clicks and verified conversions before changing allocation.';
    let actionTrigger = clickCount === 0 ? 'No measured click data' : 'Measured data below an action threshold';

    if (clickCount >= 20 && attributed >= 3 && (epc >= 1.50 || convRate >= 3.5)) {
      label = 'SCALE';
      recommendation = `High EPC ($${epc.toFixed(2)}) and healthy conversion (${convRate.toFixed(1)}%). Scale Pinterest pins, feature in primary email sequences, and increase prominent banner placements.`;
      actionTrigger = 'High EPC threshold exceeded (EPC > $1.50)';

      tasks.push({
        id: `scale-${slug}`,
        priority: 'high',
        category: 'Offer',
        title: `Scale Traffic to ${prog.name}`,
        description: `This program is delivering $${epc.toFixed(2)} EPC. Add 3 new Pinterest pins and highlight as the featured recommendation in the Day 1 welcome sequence.`,
        target: `/tools/${slug}`,
        expectedImpact: 'Potential upside is not estimated until a larger measured sample is available'
      });
    } else if (clickCount >= 20 && rev === 0) {
      label = 'OPTIMIZE';
      recommendation = `20+ clicks without conversion. Test hero CTA phrasing, emphasize free trial advantages, or add a dedicated tutorial video.`;
      actionTrigger = 'High click interest with 0 sales';

      tasks.push({
        id: `optimize-${slug}`,
        priority: 'medium',
        category: 'Offer',
        title: `Optimize CTA & Landing Copy for ${prog.name}`,
        description: `Traffic is clicking but not purchasing. Split-test the primary button copy from "${prog.primaryCtaText}" to "Claim Free Trial & Get Started".`,
        target: `/${slug}`,
        expectedImpact: 'Convert existing traffic into first commission'
      });
    } else if (clickCount >= 100 && epc < 0.20) {
      label = 'KILL';
      recommendation = `Low EPC ($${epc.toFixed(2)}) over high sample size (100+ clicks). Demote this tool and replace hero banners with higher-paying partner offers.`;
      actionTrigger = '100+ clicks with EPC under $0.20';

      tasks.push({
        id: `kill-${slug}`,
        priority: 'high',
        category: 'Offer',
        title: `Re-evaluate / Demote ${prog.name}`,
        description: `100+ clicks generated only $${rev.toFixed(2)}. Replace hero banners with higher-performing offers.`,
        target: `/tools/${slug}`,
        expectedImpact: 'Prevent wasted traffic on non-monetizing merchants'
      });
    } else {
      label = 'WATCH';
      recommendation = `Growing sample size (${clickCount} clicks). Continue monitoring lead-to-click attribution.`;
      actionTrigger = 'Sample size building';
    }

    offerDecisions.push({
      programSlug: slug,
      programName: prog.name,
      network: prog.network || 'custom',
      clicks: clickCount,
      leads: progLeads.length,
      conversions: commCount,
      conversionRate: parseFloat(convRate.toFixed(2)),
      revenue: parseFloat(rev.toFixed(2)),
      epc: parseFloat(epc.toFixed(2)),
      label,
      recommendation,
      actionTrigger
    });
  }

  // Sort offers by EPC desc, then revenue desc
  offerDecisions.sort((a, b) => b.epc - a.epc || b.revenue - a.revenue);

  // --- 2. Evaluate & Rank Pages ---
  const standardPages = [
    { path: '/print-on-demand', title: 'Print on Demand Hub' },
    { path: '/print-on-demand/printify-tutorial', title: 'Printify Complete Tutorial' },
    { path: '/ecommerce', title: 'Ecommerce Storefronts' },
    { path: '/ecommerce/etsy-pricing-strategy', title: 'Etsy POD Pricing Strategy' },
    { path: '/website-tools/essential-stack', title: 'Essential Tech Stack' },
    { path: '/creator-tools', title: 'Creator Tools Hub' },
    { path: '/printify', title: 'Printify Review & Guide' },
    { path: '/shopify', title: 'Shopify Storefront Guide' },
    { path: '/leadpages', title: 'Leadpages Landing Guide' },
    { path: '/printful', title: 'Printful Review & Guide' },
    { path: '/bluehost', title: 'Bluehost Web Hosting Guide' },
    { path: '/namecheap', title: 'Namecheap Domains Guide' }
  ];

  const pageDecisions: PageDecision[] = [];

  for (const page of standardPages) {
    const pageViewsCount = pageviews.filter(pv => pv.pagePath === page.path || pv.pagePath?.startsWith(page.path)).length;
    const pageClicksCount = clicks.filter(c => c.sourceArticle === page.path || c.pagePath === page.path).length;
    const pageLeadsCount = leads.filter(l => l.sourceArticle === page.path || l.sourcePage === page.path).length;
    const pageComms = commissions.filter(c => {
      if (c.status !== 'approved' && c.status !== 'paid') return false;
      const click = conversionClick(c);
      return click && (click.sourceArticle === page.path || click.pagePath === page.path);
    });

    const pageRevenue = pageComms.reduce((sum, c) => sum + approvedUsdAmount(c), 0);
    const ctr = pageViewsCount > 0 ? (pageClicksCount / pageViewsCount) * 100 : 0;
    const epc = pageClicksCount > 0 ? pageRevenue / pageClicksCount : 0;

    let label: DecisionLabel = 'WATCH';
    let recommendation = pageViewsCount === 0
      ? 'No tracked page views yet. Connect analytics/page-view tracking before making a traffic decision.'
      : 'Monitor measured page views, outbound clicks, and verified conversions.';
    let actionTrigger = pageViewsCount === 0 ? 'No measured page-view data' : 'Measured data below an action threshold';

    if (ctr >= 8.0 && pageClicksCount >= 10) {
      label = 'SCALE';
      recommendation = `High intent page (${ctr.toFixed(1)}% CTR). Build backlinks, create Pinterest infographic pins, and publish related case study.`;
      actionTrigger = 'High click-through engagement (>8% CTR)';
    } else if (pageViewsCount >= 30 && pageClicksCount === 0) {
      label = 'OPTIMIZE';
      recommendation = `Page receives readers but zero clicks. Add sticky bottom CTA bar and embed a targeted lead magnet form in the first 30% of content.`;
      actionTrigger = 'Views without CTA interaction';

      tasks.push({
        id: `page-opt-${page.path.replace(/[^a-zA-Z0-9]/g, '-')}`,
        priority: 'high',
        category: 'Page',
        title: `Add In-Content Lead Capture to ${page.title}`,
        description: `Page receives traffic but low outbound action. Embed the related lead magnet PDF checklist above the fold.`,
        target: page.path,
        expectedImpact: 'Measure opt-in change after a controlled experiment; no lift is assumed'
      });
    }

    pageDecisions.push({
      pagePath: page.path,
      pageTitle: page.title,
      impressions: pageViewsCount,
      clicks: pageClicksCount,
      ctr: parseFloat(ctr.toFixed(2)),
      leads: pageLeadsCount,
      revenue: parseFloat(pageRevenue.toFixed(2)),
      epc: parseFloat(epc.toFixed(2)),
      label,
      recommendation,
      actionTrigger
    });
  }

  pageDecisions.sort((a, b) => b.revenue - a.revenue || b.ctr - a.ctr);

  // --- 3. Evaluate & Rank Campaigns / Sources ---
  const organicClicks=clicks.filter(c=>acquisitionChannel(c)==='organic_search');
  const organicCommissions=commissions.filter(c=>attributedToSource(c,'organic_search'));
  const organicRevenue=organicCommissions.reduce((sum,c)=>sum+approvedUsdAmount(c),0);
  const campaignDecisions: CampaignDecision[] = [
    {
      campaignName: 'Organic Search (attributed events)',
      source: 'organic_search',
      clicks: organicClicks.length,
      leads: leads.filter(l=>acquisitionChannel(l)==='organic_search').length,
      conversions: organicCommissions.length,
      revenue: organicRevenue,
      epc: organicClicks.length?organicRevenue/organicClicks.length:0,
      label: organicClicks.length>=20&&distinctAttributedClicks(organicCommissions,organicClicks)>=3?'SCALE':'WATCH',
      recommendation: 'Target high-intent striking distance queries in Top 4-15 with structured comparison tables.'
    },
    {
      campaignName: 'Pinterest Traffic Machine',
      source: 'pinterest',
      clicks: clicks.filter(c=>acquisitionChannel(c)==='pinterest').length,
      leads: leads.filter(l => l.source === 'pinterest').length,
      conversions: commissions.filter(c => attributedToSource(c, 'pinterest')).length,
      revenue: commissions.filter(c => attributedToSource(c, 'pinterest')).reduce((sum, c) => sum + approvedUsdAmount(c), 0),
      epc: 0,
      label: 'WATCH',
      recommendation: 'Manual publishing plan only. Measure Pinterest clicks and leads after posts are published; no traffic is assumed here.'
    },
    {
      campaignName: 'Automated Email Nurture',
      source: 'email_sequence',
      clicks: clicks.filter(c=>acquisitionChannel(c)==='email').length,
      leads: leads.filter(l=>acquisitionChannel(l)==='email').length,
      conversions: commissions.filter(attributedToEmail).length,
      revenue: commissions.filter(attributedToEmail).reduce((sum, c) => sum + approvedUsdAmount(c), 0),
      epc: 0,
      label: 'WATCH',
      recommendation: 'Maintain lead-score routing (<30 educational, 30-59 comparison, 60-89 buyer-intent, 90+ conversion CTA).'
    }
  ];

  // --- 4. Evaluate & Rank Lead Magnets ---
  const leadMagnetDecisions: LeadMagnetDecision[] = [
    {
      magnetId: 'pod-launch-checklist',
      title: 'POD Launch Checklist (Printify)',
      downloads: leads.filter(l => l.leadMagnet === 'pod-launch-checklist' || !l.leadMagnet).length,
      leads: leads.filter(l => l.leadMagnet === 'pod-launch-checklist' || !l.leadMagnet).length,
      affiliateClicks: clicks.filter(c => c.toolSlug === 'printify').length,
      conversions: commissions.filter(c => attributedToMagnet(c, 'pod-launch-checklist')).length,
      revenue: commissions.filter(c => attributedToMagnet(c, 'pod-launch-checklist')).reduce((sum, c) => sum + approvedUsdAmount(c), 0),
      revenuePerLead: leads.filter(l => l.leadMagnet === 'pod-launch-checklist').length
        ? commissions.filter(c => attributedToMagnet(c, 'pod-launch-checklist')).reduce((sum, c) => sum + approvedUsdAmount(c), 0) /
          leads.filter(l => l.leadMagnet === 'pod-launch-checklist').length : 0,
      label: 'WATCH',
      recommendation: 'Primary converting asset. Embed in all POD articles and top header navigation.'
    },
    {
      magnetId: 'ecommerce-margin-calculator',
      title: 'Ecommerce Margin & Fee Calculator (Shopify)',
      downloads: leads.filter(l => l.leadMagnet === 'ecommerce-margin-calculator').length,
      leads: leads.filter(l => l.leadMagnet === 'ecommerce-margin-calculator').length,
      affiliateClicks: clicks.filter(c => c.toolSlug === 'shopify').length,
      conversions: commissions.filter(c => attributedToMagnet(c, 'ecommerce-margin-calculator')).length,
      revenue: commissions.filter(c => attributedToMagnet(c, 'ecommerce-margin-calculator')).reduce((sum, c) => sum + approvedUsdAmount(c), 0),
      revenuePerLead: 0,
      label: 'WATCH',
      recommendation: 'High utility interactive tool. Pin to ecommerce guides and case studies.'
    },
    {
      magnetId: 'affiliate-conversion-toolkit',
      title: 'Affiliate Conversion Toolkit (Leadpages / Kit)',
      downloads: leads.filter(l => l.leadMagnet === 'affiliate-conversion-toolkit').length,
      leads: leads.filter(l => l.leadMagnet === 'affiliate-conversion-toolkit').length,
      affiliateClicks: clicks.filter(c => c.toolSlug === 'leadpages' || c.toolSlug === 'kit').length,
      conversions: commissions.filter(c => attributedToMagnet(c, 'affiliate-conversion-toolkit')).length,
      revenue: commissions.filter(c => attributedToMagnet(c, 'affiliate-conversion-toolkit')).reduce((sum, c) => sum + approvedUsdAmount(c), 0),
      revenuePerLead: 0,
      label: 'OPTIMIZE',
      recommendation: 'Target intermediate creators and marketers seeking conversion rate optimization blueprints.'
    }
  ];

  // --- 5. Evaluate & Rank Sequences ---
  const sequenceDecisions: SequenceDecision[] = [
    {
      sequenceId: 'pod-nurture',
      name: 'Print on Demand Welcome & Conversion Sequence',
      leadsEnrolled: leads.filter(l => l.sequenceId === 'pod-nurture' || !l.sequenceId).length,
      activeLeads: leads.filter(l => (l.sequenceId === 'pod-nurture' || !l.sequenceId) && l.status === 'subscribed').length,
      completedLeads: leads.filter(l => l.status === 'sequence_completed').length,
      clicksGenerated: clicks.filter(c => c.source?.includes('seq_pod') || c.ctaPosition?.includes('email')).length,
      conversions: commissions.filter(c => attributedToEmail(c) && conversionClick(c)?.sourceArticle?.includes('pod-nurture')).length,
      revenue: commissions.filter(c => attributedToEmail(c) && conversionClick(c)?.sourceArticle?.includes('pod-nurture')).reduce((sum, c) => sum + approvedUsdAmount(c), 0),
      revenuePerLead: 0,
      label: 'WATCH',
      recommendation: 'Sequence delivery is automated. Review measured email clicks and verified conversions before scaling.'
    },
    {
      sequenceId: 'shopify-nurture',
      name: 'Shopify Storefront Strategy & Fee Sequence',
      leadsEnrolled: leads.filter(l => l.sequenceId === 'shopify-nurture').length,
      activeLeads: leads.filter(l => l.sequenceId === 'shopify-nurture' && l.status === 'subscribed').length,
      completedLeads: 0,
      clicksGenerated: clicks.filter(c => c.source?.includes('seq_shopify')).length,
      conversions: commissions.filter(c => attributedToEmail(c) && conversionClick(c)?.sourceArticle?.includes('shopify-nurture')).length,
      revenue: commissions.filter(c => attributedToEmail(c) && conversionClick(c)?.sourceArticle?.includes('shopify-nurture')).reduce((sum, c) => sum + approvedUsdAmount(c), 0),
      revenuePerLead: 0,
      label: 'WATCH',
      recommendation: 'Delivers fee analysis and promotional store creation link.'
    }
  ];

  // Default tasks fallback
  if (tasks.length === 0) {
    tasks.push({
      id: 'task-initial-traffic',
      priority: 'high',
      category: 'Traffic',
      title: 'Distribute Printify POD Checklist Pins',
      description: 'Pin the high-contrast 2:3 Pinterest graphics for the Printify tutorial to drive initial organic buyer traffic.',
      target: '/print-on-demand/printify-tutorial',
      expectedImpact: 'Measure qualified visits after manual publication; no visit volume is projected here'
    });
    tasks.push({
      id: 'task-initial-email',
      priority: 'medium',
      category: 'Email',
      title: 'Verify Day 0 & Day 1 Email Sequence Triggers',
      description: 'Test the automated email delivery for newly subscribed leads downloading the Ecommerce Margin Calculator.',
      target: '/admin',
      expectedImpact: 'Verify delivery and measure opens/clicks from the email provider; no rate is assumed here'
    });
  }

  return {
    timestamp: new Date().toISOString(),
    metrics: {
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      totalClicks,
      totalLeads,
      totalConversions,
      overallEPC: parseFloat(overallEPC.toFixed(2)),
      overallCTR: parseFloat(overallCTR.toFixed(2)),
      visitorToLeadRate: parseFloat(visitorToLeadRate.toFixed(2)),
      leadToClickRate: parseFloat(leadToClickRate.toFixed(2)),
      clickToSaleRate: parseFloat(clickToSaleRate.toFixed(2)),
      revenuePerLead: parseFloat(revenuePerLead.toFixed(2)),
      activeProgramsCount: Object.keys(programsRegistry).length
    },
    dataQuality: {
      source: 'firestore_tracking_and_conversion_events',
      measuredOnly: true,
      note: 'Metrics are calculated from stored page views, outbound clicks, leads, and verified commission events. Commission transactions may include recurring renewals. Click-to-sale rates use distinct matched click IDs, not transaction counts. Unknown channels are not credited to organic. Planning recommendations are not traffic or revenue forecasts.'
    },
    offerDecisions,
    pageDecisions,
    campaignDecisions,
    leadMagnetDecisions,
    sequenceDecisions,
    actionableTasks: tasks
  };
}
