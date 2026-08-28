import { google } from 'googleapis';
import type { TrafficOpportunity, ContentBrief, PinterestPin } from '../src/types/index.ts';
import { programsRegistry } from '../src/config/programsConfig.ts';
import { allGuides } from '../src/data/guidesData.ts';

/**
 * Connects to the real Google Search Console API using service account or API credentials.
 * If credentials are not present, returns a structured development benchmark dataset flagged explicitly.
 */
export async function getLiveSearchConsoleData(siteUrlOverride?: string): Promise<{
  isLiveGsc: boolean;
  source: 'google_search_console_api' | 'development_fallback';
  siteUrl: string;
  opportunities: TrafficOpportunity[];
  message?: string;
}> {
  const targetSiteUrl = (
    siteUrlOverride ||
    process.env.GSC_SITE_URL ||
    'https://resources.bennietay.com'
  ).trim();

  // Check if GSC service account credentials are provided
  const clientEmail = process.env.GSC_CLIENT_EMAIL || process.env.GOOGLE_CLIENT_EMAIL;
  let privateKey = process.env.GSC_PRIVATE_KEY || process.env.GOOGLE_PRIVATE_KEY;

  if (clientEmail && privateKey) {
    try {
      if (privateKey.includes('\\n')) {
        privateKey = privateKey.replace(/\\n/g, '\n');
      }

      const auth = new google.auth.JWT({
        email: clientEmail,
        key: privateKey,
        scopes: ['https://www.googleapis.com/auth/webmasters.readonly']
      });

      const searchconsole = google.searchconsole({ version: 'v1', auth });

      // Compute last 28 days date range
      const endDate = new Date();
      endDate.setDate(endDate.getDate() - 3); // GSC data has ~3 day lag
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 31);

      const endDateStr = endDate.toISOString().split('T')[0];
      const startDateStr = startDate.toISOString().split('T')[0];

      const response = await searchconsole.searchanalytics.query({
        siteUrl: targetSiteUrl,
        requestBody: {
          startDate: startDateStr,
          endDate: endDateStr,
          dimensions: ['query', 'page'],
          rowLimit: 50,
          startRow: 0
        }
      });

      const rows = response.data.rows || [];

      if (rows.length > 0) {
        const liveOpportunities: TrafficOpportunity[] = rows.map((row: any) => {
          const query = (row.keys?.[0] || '').toLowerCase().trim();
          const page = row.keys?.[1] || '/';
          const clicks = Math.round(row.clicks || 0);
          const impressions = Math.round(row.impressions || 0);
          const ctr = parseFloat(((row.ctr || 0) * 100).toFixed(2));
          const position = parseFloat((row.position || 0).toFixed(1));

          let opportunity = 'NARROW_INTENT';
          let recommendation = 'Monitor keyword performance and user search intent.';
          let potentialUpside = 'Moderate incremental traffic';

          if (position >= 4.0 && position <= 15.0 && impressions >= 300) {
            opportunity = 'HIGH_INTENT_STRIKING_DISTANCE';
            recommendation = `Striking distance (Position ${position}). Add side-by-side comparison tables, custom calculations, and clear H2/H3 coverage to move to Top 3.`;
            potentialUpside = `+${Math.round(impressions * 0.15)} monthly clicks if pushed to Top 3`;
          } else if (position <= 3.0) {
            opportunity = 'FIRST_PAGE_WINNER';
            recommendation = `Top position holder (#${position}). Protect rank with fresh 2026 pricing updates and sticky comparison CTA widgets.`;
            potentialUpside = 'Defend high commercial conversion traffic';
          } else if (ctr < 3.0 && impressions >= 1000) {
            opportunity = 'LOW_CTR_HIGH_IMP';
            recommendation = `High impression volume (${impressions}) with low CTR (${ctr}%). Optimize title tag and meta description with clear action hook and pricing brackets.`;
            potentialUpside = `+${Math.round(impressions * 0.04)} monthly clicks with title rewrite`;
          }

          return {
            query,
            page,
            clicks,
            impressions,
            ctr,
            position,
            opportunity,
            opportunityType: opportunity,
            potentialUpside,
            recommendation
          };
        });

        // Sort by commercial opportunity impact: striking distance first, then impressions
        liveOpportunities.sort((a, b) => {
          if (a.opportunity === 'HIGH_INTENT_STRIKING_DISTANCE' && b.opportunity !== 'HIGH_INTENT_STRIKING_DISTANCE') return -1;
          if (b.opportunity === 'HIGH_INTENT_STRIKING_DISTANCE' && a.opportunity !== 'HIGH_INTENT_STRIKING_DISTANCE') return 1;
          return b.impressions - a.impressions;
        });

        return {
          isLiveGsc: true,
          source: 'google_search_console_api',
          siteUrl: targetSiteUrl,
          opportunities: liveOpportunities
        };
      }
    } catch (gscErr: any) {
      console.warn('[SearchConsole] Live GSC API query note:', gscErr.message);
    }
  }

  // Explicit development fallback dataset when live service account is not yet configured
  return {
    isLiveGsc: false,
    source: 'development_fallback',
    siteUrl: targetSiteUrl,
    message: 'Displaying development SEO benchmark dataset. To stream live GSC queries, configure GSC_CLIENT_EMAIL and GSC_PRIVATE_KEY in Settings.',
    opportunities: getDevelopmentBenchmarkOpportunities()
  };
}

/**
 * Development baseline benchmark opportunities (used when GSC API keys are not in env)
 */
function getDevelopmentBenchmarkOpportunities(): TrafficOpportunity[] {
  return [
    {
      query: 'printify review pricing and print quality',
      page: '/print-on-demand/printify-tutorial',
      clicks: 142,
      impressions: 4850,
      ctr: 2.9,
      position: 7.4,
      opportunity: 'HIGH_INTENT_STRIKING_DISTANCE',
      opportunityType: 'HIGH_INTENT_STRIKING_DISTANCE',
      potentialUpside: '+520 monthly clicks if moved to Top 3',
      recommendation: 'Striking distance (Position 7.4). Add side-by-side print quality analysis and itemized production cost tables to improve search ranking and CTR.'
    },
    {
      query: 'best print on demand for etsy profit margins',
      page: '/ecommerce/etsy-pricing-strategy',
      clicks: 88,
      impressions: 3900,
      ctr: 2.2,
      position: 8.1,
      opportunity: 'LOW_CTR_HIGH_IMP',
      opportunityType: 'LOW_CTR_HIGH_IMP',
      potentialUpside: '+160 monthly clicks with title rewrite',
      recommendation: 'High impression search intent. Embed the interactive margin calculator above the fold and include clear fee breakdown steps.'
    },
    {
      query: 'printify vs printful quality comparison',
      page: '/print-on-demand',
      clicks: 215,
      impressions: 2900,
      ctr: 7.4,
      position: 3.2,
      opportunity: 'FIRST_PAGE_WINNER',
      opportunityType: 'FIRST_PAGE_WINNER',
      potentialUpside: 'Defend top ranking and conversion volume',
      recommendation: 'Top performing comparison query. Position direct feature and pricing comparison matrix prominently at the top of the guide.'
    },
    {
      query: 'shopify starter plan vs basic fee breakdown',
      page: '/ecommerce',
      clicks: 65,
      impressions: 2100,
      ctr: 3.0,
      position: 6.8,
      opportunity: 'HIGH_INTENT_STRIKING_DISTANCE',
      opportunityType: 'HIGH_INTENT_STRIKING_DISTANCE',
      potentialUpside: '+240 monthly clicks upon Top 3 ranking',
      recommendation: 'Commercial buyer intent query. Include a clear breakdown of transaction fee differences between Shopify Starter and Basic plans.'
    },
    {
      query: 'leadpages pricing vs unbounce landing page builder',
      page: '/leadpages',
      clicks: 42,
      impressions: 1750,
      ctr: 2.4,
      position: 9.3,
      opportunity: 'LOW_CTR_HIGH_IMP',
      opportunityType: 'LOW_CTR_HIGH_IMP',
      potentialUpside: '+95 monthly clicks with revised value angle',
      recommendation: 'Position 9.3 comparison query. Add speed benchmarks and direct workflow comparison to target top 3 search positions.'
    }
  ];
}

/**
 * Generates an actionable Content Brief for target keywords conforming to shared TypeScript interfaces
 */
export function generateContentBrief(keyword: string): ContentBrief {
  const cleanKeyword = (keyword || 'print on demand profit guide').toLowerCase().trim();
  const formattedTitle = cleanKeyword.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  let targetAffiliate = 'Printify';
  let primaryAffiliateProgram = 'printify';
  let recommendedLeadMagnet = 'pod-launch-checklist';

  if (cleanKeyword.includes('shopify') || cleanKeyword.includes('store') || cleanKeyword.includes('ecommerce')) {
    targetAffiliate = 'Shopify';
    primaryAffiliateProgram = 'shopify';
    recommendedLeadMagnet = 'ecommerce-margin-calculator';
  } else if (cleanKeyword.includes('leadpages') || cleanKeyword.includes('landing') || cleanKeyword.includes('funnel')) {
    targetAffiliate = 'Leadpages';
    primaryAffiliateProgram = 'leadpages';
    recommendedLeadMagnet = 'affiliate-conversion-toolkit';
  } else if (cleanKeyword.includes('printful')) {
    targetAffiliate = 'Printful';
    primaryAffiliateProgram = 'printful';
    recommendedLeadMagnet = 'pod-launch-checklist';
  } else if (cleanKeyword.includes('hosting') || cleanKeyword.includes('bluehost') || cleanKeyword.includes('wordpress')) {
    targetAffiliate = 'Bluehost';
    primaryAffiliateProgram = 'bluehost';
    recommendedLeadMagnet = 'affiliate-conversion-toolkit';
  }

  const outline = [
    {
      heading: '1. Executive Summary & Quick Decision Verdict',
      subtopics: ['Direct recommendation for 2026', 'Who should choose this tool vs primary alternatives', 'Bottom-line pricing evaluation'],
      evidenceRequired: 'Summary callout box with transparent affiliate disclosure and key feature recap.'
    },
    {
      heading: '2. Firsthand Workflow & Operational Testing',
      subtopics: ['Account setup walkthrough', 'Catalog customization experience', 'Etsy / Shopify synchronization reliability'],
      evidenceRequired: 'Detailed step-by-step screenshots and actual order routing logs.'
    },
    {
      heading: '3. Real Pricing, Platform Fees & Margin Economics',
      subtopics: ['Base production costs', 'Domestic & international shipping structures', 'Etsy transaction fee subtraction', 'Net take-home profit calculations'],
      evidenceRequired: 'Interactive margin calculation table with verified fee percentages.'
    },
    {
      heading: '4. Direct Head-to-Head Competitor Comparison',
      subtopics: ['Production speed vs competitor', 'Print quality & material consistency', 'Customer support responsiveness'],
      evidenceRequired: 'Side-by-side comparison matrix with clear pros and cons.'
    },
    {
      heading: '5. Actionable Implementation Checklist & Resource Download',
      subtopics: ['Step 1: Partner account activation', 'Step 2: Integration connection', 'Step 3: First product publish'],
      evidenceRequired: 'Direct link to download the free PDF checklist.'
    }
  ];

  return {
    id: `brief-${Date.now()}`,
    targetKeyword: cleanKeyword,
    h1: `${formattedTitle}: The Complete 2026 Analysis & Fee Breakdown`,
    suggestedTitle: `${formattedTitle} (2026 Review & Pricing Breakdown)`,
    pageUrl: `/${primaryAffiliateProgram}`,
    recommendedSlug: cleanKeyword.replace(/[^a-z0-9]+/g, '-'),
    searchIntent: 'commercial',
    targetAffiliate,
    primaryAffiliateProgram,
    targetWordCount: 2600,
    recommendedLeadMagnet,
    metaDescription: `Comprehensive, firsthand review of ${cleanKeyword}. We breakdown real product costs, fee structures, shipping times, and alternatives with interactive calculations.`,
    estimatedSearchVolume: 'High Commercial Intent',
    firstHandTestingRequirements: [
      'Original sample order photos showing print detail, seam quality, and packaging',
      'Real production turnaround logs tracking order date to delivery confirmation',
      'Side-by-side fee calculation comparing advertised base price to final invoice'
    ],
    ftcComplianceChecklist: [
      'Conspicuous, clear affiliate disclosure positioned above the first outbound partner link',
      'Balanced appraisal documenting realistic drawbacks, shipping limitations, and cost considerations',
      'Clear author credentials and editorial independence guarantee'
    ],
    googleComplianceChecklist: [
      'Visible, conspicuous FTC affiliate disclosure placed above the first outbound link',
      'Original analysis, verified pricing formulas, and firsthand workflow insights',
      'Balanced evaluation addressing realistic limitations and trade-offs',
      'No unverified marketing or PR claims',
      'Clear author bio and transparent editorial methodology'
    ],
    outline,
    outlineSections: outline.map(o => ({
      heading: o.heading,
      keyTalkingPoints: o.subtopics,
      originalTestingPrompt: o.evidenceRequired
    })),
    createdAt: new Date().toISOString()
  };
}

/**
 * Dynamically generates viral, high-CTR Pinterest pins derived from active guides and programs
 */
export function generatePinterestPins(): PinterestPin[] {
  const pins: PinterestPin[] = [];

  // Generate dynamic pins from active programs
  for (const [slug, prog] of Object.entries(programsRegistry)) {
    if (slug === 'printify') {
      pins.push({
        id: `pin-${slug}-checklist`,
        title: 'Step-by-Step Printify Store Launch Checklist (Free PDF)',
        pinTitle: 'Step-by-Step Printify Store Launch Checklist (Free PDF)',
        description: 'Thinking of starting a Print on Demand business in 2026? Follow this tested 10-step launch blueprint to pick winning products, avoid low-quality print providers, and price for profit. Click to download the free PDF guide!',
        pinDescription: 'Thinking of starting a Print on Demand business in 2026? Follow this tested 10-step launch blueprint to pick winning products, avoid low-quality print providers, and price for profit. Click to download the free PDF guide!',
        format: 'CHECKLIST_CARD',
        target: `/print-on-demand/printify-tutorial`,
        boardCategory: 'Print on Demand Business Tips',
        boardName: 'Print on Demand Business Tips',
        destinationUrl: `/print-on-demand/printify-tutorial`,
        overlayText: 'DON\'T Launch a POD Store Until You Check These 10 Steps',
        visualHook: 'High-contrast 2:3 graphic with bold dark typography: "DON\'T Launch a POD Store Until You Check These 10 Steps"',
        colorPalette: ['#4F46E5', '#0F172A', '#F8FAFC', '#10B981'],
        tags: ['#printondemand', '#printify', '#etsyseller', '#passiveincome', '#ecommerce'],
        aspectRatio: '2:3',
        status: 'published',
        createdAt: new Date().toISOString()
      });
    } else if (slug === 'shopify') {
      pins.push({
        id: `pin-${slug}-margin`,
        title: 'How to Price Etsy & Shopify Products for 40%+ Profit Margins',
        pinTitle: 'How to Price Etsy & Shopify Products for 40%+ Profit Margins',
        description: 'Stop losing money to hidden listing, transaction, and shipping fees. Use our free Ecommerce Pricing Matrix to calculate your exact net take-home profit before listing your first product.',
        pinDescription: 'Stop losing money to hidden listing, transaction, and shipping fees. Use our free Ecommerce Pricing Matrix to calculate your exact net take-home profit before listing your first product.',
        format: 'SPLIT_COMPARISON',
        target: `/ecommerce/etsy-pricing-strategy`,
        boardCategory: 'Ecommerce Selling & Marketing',
        boardName: 'Ecommerce Selling & Marketing',
        destinationUrl: `/ecommerce/etsy-pricing-strategy`,
        overlayText: 'Amateur Pricing ($3 profit) vs Smart Pricing ($14.50 profit)',
        visualHook: 'Comparison chart showing: "Amateur Pricing ($3 profit) vs Smart Pricing ($14.50 profit)" with high contrast callout.',
        colorPalette: ['#10B981', '#0F172A', '#F1F5F9', '#6366F1'],
        tags: ['#shopify', '#etsytips', '#ecommercetips', '#pricingstrategy', '#sidehustle'],
        aspectRatio: '2:3',
        status: 'published',
        createdAt: new Date().toISOString()
      });
    } else if (slug === 'leadpages') {
      pins.push({
        id: `pin-${slug}-cro`,
        title: 'High-Converting Landing Page Blueprint for Affiliate Sites',
        pinTitle: 'High-Converting Landing Page Blueprint for Affiliate Sites',
        description: 'Discover the 5 essential above-the-fold elements that double opt-in rates and boost affiliate click-throughs without being spammy. Download free wireframe template.',
        pinDescription: 'Discover the 5 essential above-the-fold elements that double opt-in rates and boost affiliate click-throughs without being spammy. Download free wireframe template.',
        format: 'BENTO_GRID',
        target: `/leadpages`,
        boardCategory: 'Online Marketing & Conversion',
        boardName: 'Online Marketing & Conversion',
        destinationUrl: `/leadpages`,
        overlayText: '5 Wireframe Secrets of 20%+ Conversion Landing Pages',
        visualHook: 'Modern UI wireframe breakdown with floating badges and conversion rate badges.',
        colorPalette: ['#6366F1', '#1E293B', '#FFFFFF', '#38BDF8'],
        tags: ['#leadpages', '#cro', '#digitalmarketing', '#affiliatemarketing', '#landingpages'],
        aspectRatio: '2:3',
        status: 'published',
        createdAt: new Date().toISOString()
      });
    }
  }

  // Generate dynamic pins from active guides in allGuides
  for (const guide of allGuides.slice(0, 3)) {
    if (!pins.some(p => p.destinationUrl.includes(guide.slug))) {
      pins.push({
        id: `pin-guide-${guide.id}`,
        title: `${guide.title} (2026 Guide)`,
        pinTitle: `${guide.title} (2026 Guide)`,
        description: guide.metaDescription,
        pinDescription: guide.metaDescription,
        format: 'STAT_CALLOUT',
        target: `/${guide.slug}`,
        boardCategory: 'Online Business Strategy',
        boardName: 'Online Business Strategy',
        destinationUrl: `/${guide.slug}`,
        overlayText: `The No-BS Guide to ${guide.title.split(':')[0]}`,
        visualHook: `Clean card with read time badge and key takeaway highlight.`,
        colorPalette: ['#0F172A', '#38BDF8', '#F8FAFC', '#4F46E5'],
        tags: guide.tags.map(t => `#${t.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}`),
        aspectRatio: '2:3',
        status: 'published',
        createdAt: new Date().toISOString()
      });
    }
  }

  return pins;
}
