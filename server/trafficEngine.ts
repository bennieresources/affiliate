import { google } from 'googleapis';
import type { TrafficOpportunity, ContentBrief, PinterestPin } from '../src/types/index.ts';
import { programsRegistry } from '../src/config/programsConfig.ts';
import { allGuides } from '../src/data/guidesData.ts';

/**
 * Connects to the real Google Search Console API using service account or API credentials.
 * Missing permissions or empty data must never be replaced with synthetic traffic.
 */
export async function getLiveSearchConsoleData(siteUrlOverride?: string): Promise<{
  isLiveGsc: boolean;
  source: 'google_search_console_api' | 'not_connected' | 'connection_error';
  serviceAccountEmail?: string;
  siteUrl: string;
  opportunities: TrafficOpportunity[];
  period?: {startDate:string;endDate:string};
  totals?: {clicks:number;impressions:number;ctr:number;position:number} | null;
  pages?: Array<{page:string;clicks:number;impressions:number;ctr:number;position:number}>;
  message?: string;
}> {
  const targetSiteUrl = (
    siteUrlOverride ||
    process.env.GSC_SITE_URL ||
    'https://resources.bennietay.com/'
  ).trim();

  // Check if GSC service account credentials are provided
  let firebaseAccount: {client_email?:string; private_key?:string} = {};
  try { firebaseAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY || '{}'); } catch { /* Report missing credentials, never their contents. */ }
  const explicitEmail = process.env.GSC_CLIENT_EMAIL || process.env.GOOGLE_CLIENT_EMAIL;
  const explicitKey = process.env.GSC_PRIVATE_KEY || process.env.GOOGLE_PRIVATE_KEY;
  const clientEmail = explicitEmail || (!explicitKey ? firebaseAccount.client_email : undefined);
  let privateKey = explicitKey || (!explicitEmail ? firebaseAccount.private_key : undefined);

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
          // A domain property may include the main blog and other subdomains.
          // Never attribute their traffic to the resources app.
          dimensionFilterGroups: [{groupType:'and',filters:[{dimension:'page',operator:'includingRegex',expression:'^https://resources\\.bennietay\\.com/'}]}],
          rowLimit: 200,
          startRow: 0
        }
      }, {timeout: 15000, retry: false});

      const rows = response.data.rows || [];

      // Separate site totals from query/page rows. Summing only the top
      // queries understates impressions/clicks because GSC omits some queries.
      // If either optional query fails, report the metric as unavailable.
      const scopedFilters = [{groupType:'and' as const,filters:[
        {dimension:'page' as const,operator:'includingRegex' as const,
          expression:'^https://resources\\.bennietay\\.com/'}
      ]}];
      const reportArgs = {siteUrl:targetSiteUrl,requestBody:{
        startDate:startDateStr,endDate:endDateStr,dimensionFilterGroups:scopedFilters
      }};
      const [totalResult,pageResult] = await Promise.allSettled([
        searchconsole.searchanalytics.query({...reportArgs,requestBody:{
          ...reportArgs.requestBody,dimensions:[] as string[],rowLimit:1
        }},{timeout:15000,retry:false}),
        searchconsole.searchanalytics.query({...reportArgs,requestBody:{
          ...reportArgs.requestBody,dimensions:['page'],rowLimit:100
        }},{timeout:15000,retry:false})
      ]);
      const totalRow: any = totalResult.status==='fulfilled'
        ? totalResult.value.data.rows?.[0] : null;
      const totals = totalRow ? {
        clicks:Number(totalRow.clicks||0), impressions:Number(totalRow.impressions||0),
        ctr:Number((Number(totalRow.ctr||0)*100).toFixed(2)),
        position:Number(Number(totalRow.position||0).toFixed(1))
      } : null;
      const pages = pageResult.status==='fulfilled'
        ? (pageResult.value.data.rows||[]).map((row:any)=>({
          page:String(row.keys?.[0]||''),clicks:Number(row.clicks||0),
          impressions:Number(row.impressions||0),
          ctr:Number((Number(row.ctr||0)*100).toFixed(2)),
          position:Number(Number(row.position||0).toFixed(1))
        })).filter(row=>row.page.startsWith('https://resources.bennietay.com/'))
        : [];
      const period={startDate:startDateStr,endDate:endDateStr};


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
          let potentialUpside = 'Test this change and compare measured clicks in Search Console.';

          if (position >= 4.0 && position <= 15.0 && impressions >= 300) {
            opportunity = 'HIGH_INTENT_STRIKING_DISTANCE';
            recommendation = `Striking distance (Position ${position}). Add side-by-side comparison tables, custom calculations, and clear H2/H3 coverage to move to Top 3.`;
            potentialUpside = 'Test stronger comparison coverage and re-check measured clicks/position.';
          } else if (position <= 3.0) {
            opportunity = 'FIRST_PAGE_WINNER';
            recommendation = `Top position holder (#${position}). Protect rank with fresh 2026 pricing updates and sticky comparison CTA widgets.`;
            potentialUpside = 'Protect the page with verified pricing, comparisons and clear disclosures.';
          } else if (ctr < 3.0 && impressions >= 1000) {
            opportunity = 'LOW_CTR_HIGH_IMP';
            recommendation = `High impression volume (${impressions}) with low CTR (${ctr}%). Optimize title tag and meta description with clear action hook and pricing brackets.`;
            potentialUpside = 'Test a clearer title/meta promise and re-check measured CTR.';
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
          opportunities: liveOpportunities,
          period, totals, pages,
          serviceAccountEmail: clientEmail
        };
      }
      return {isLiveGsc:true, source:'google_search_console_api', siteUrl:targetSiteUrl, opportunities:[], period, totals, pages, serviceAccountEmail:clientEmail, message:'Connected. No query data for this property in the reporting window yet. Search Console data is delayed; zero rows is not an error.'};
    } catch (gscErr: any) {
      const code = Number(gscErr.code || gscErr.response?.status || 0);
      return {isLiveGsc:false, source:'connection_error', siteUrl:targetSiteUrl, opportunities:[], serviceAccountEmail:clientEmail,
        message: code === 403 || code === 401 ? 'Search Console access denied. Enable the Search Console API and grant this service account access to the exact verified property.' : 'Search Console could not be reached. Check the property URL and API setup, then retry.'};
    }
  }

  return {
    isLiveGsc: false,
    source: 'not_connected',
    siteUrl: targetSiteUrl,
    message: 'Search Console is not connected. Configure a service account and grant it access to your verified property. No sample traffic is displayed.',
    opportunities: []
  };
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

  if (cleanKeyword.includes('everbee') || cleanKeyword.includes('etsy research') || cleanKeyword.includes('product research')) {
    targetAffiliate = 'EverBee';
    primaryAffiliateProgram = 'everbee';
    recommendedLeadMagnet = 'ecommerce-margin-calculator';
  } else if (cleanKeyword.includes('erank') || cleanKeyword.includes('etsy seo') || cleanKeyword.includes('etsy keyword')) {
    targetAffiliate = 'eRank';
    primaryAffiliateProgram = 'erank';
    recommendedLeadMagnet = 'affiliate-conversion-toolkit';
  } else if (cleanKeyword.includes('hostinger')) {
    targetAffiliate = 'Hostinger';
    primaryAffiliateProgram = 'hostinger';
    recommendedLeadMagnet = 'website-stack-blueprint';
  } else if (cleanKeyword.includes('shopify') || cleanKeyword.includes('store') || cleanKeyword.includes('ecommerce')) {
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
 * Generates manual Pinterest publishing drafts derived from active guides and programs.
 * These are planning assets only; they are never presented as published posts or traffic.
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
        status: 'draft',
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
        status: 'draft',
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
        status: 'draft',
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
        status: 'draft',
        createdAt: new Date().toISOString()
      });
    }
  }

  return pins;
}
