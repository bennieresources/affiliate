import type { AffiliateOSFeatureDefinition, AffiliateOSMode, AffiliateOSOpportunity } from '../src/types/affiliateOS.ts';

export const modeRank: Record<AffiliateOSMode, number> = {
  off: 0,
  observe: 1,
  assist: 2,
  active: 3,
  autonomous: 4,
};

export const affiliateOSFeatures: AffiliateOSFeatureDefinition[] = [
  { key: 'revenueAnalytics', label: 'Revenue analytics', phase: 1, purpose: 'Measure revenue, EPC, RPV and conversion performance from real events.', defaultMode: 'active', risk: 'low' },
  { key: 'affiliateProgramDatabase', label: 'Affiliate program database', phase: 1, purpose: 'Maintain merchant economics, program status and destination URLs.', defaultMode: 'active', risk: 'low' },
  { key: 'affiliateLinkManager', label: 'Affiliate link manager', phase: 1, purpose: 'Centralize tracked outbound affiliate destinations and sub-ID attribution.', defaultMode: 'active', risk: 'medium' },
  { key: 'conversionAttribution', label: 'Conversion attribution', phase: 1, purpose: 'Reconcile commissions back to clicks, pages, offers and campaigns.', defaultMode: 'active', risk: 'low' },

  { key: 'opportunityDiscovery', label: 'Opportunity discovery', phase: 2, purpose: 'Discover buyer-intent queries and commercial content gaps.', defaultMode: 'observe', risk: 'low' },
  { key: 'opportunityScoring', label: 'Opportunity scoring', phase: 2, purpose: 'Prioritize opportunities using commercial and affiliate economics.', defaultMode: 'active', risk: 'low' },
  { key: 'merchantEconomics', label: 'Merchant economics', phase: 2, purpose: 'Compare commissions, EPC, recurrence and program fit.', defaultMode: 'observe', risk: 'low' },
  { key: 'queryClustering', label: 'Query clustering', phase: 2, purpose: 'Group adjacent buying questions into defensible topic clusters.', defaultMode: 'observe', risk: 'low' },

  { key: 'contentResearch', label: 'Content research', phase: 3, purpose: 'Prepare evidence requirements and competitive research packs.', defaultMode: 'assist', risk: 'low', dependsOn: [{ key: 'opportunityScoring', minMode: 'active' }] },
  { key: 'contentBriefs', label: 'Content briefs', phase: 3, purpose: 'Create decision-oriented briefs linked to merchants and monetization.', defaultMode: 'assist', risk: 'low', dependsOn: [{ key: 'contentResearch', minMode: 'assist' }] },
  { key: 'aiDrafting', label: 'AI drafting', phase: 3, purpose: 'Prepare structured draft skeletons without claiming unverified evidence.', defaultMode: 'assist', risk: 'medium', dependsOn: [{ key: 'contentBriefs', minMode: 'assist' }] },
  { key: 'internalLinking', label: 'Internal linking', phase: 3, purpose: 'Recommend and apply topical internal links.', defaultMode: 'assist', risk: 'medium' },
  { key: 'schemaGeneration', label: 'Schema generation', phase: 3, purpose: 'Generate page-appropriate structured data from the content model.', defaultMode: 'active', risk: 'low' },
  { key: 'contentQA', label: 'Content QA', phase: 3, purpose: 'Enforce evidence, disclosure, duplication, schema and monetization checks.', defaultMode: 'assist', risk: 'low' },
  { key: 'autoPublishing', label: 'Auto publishing', phase: 3, purpose: 'Publish only approved and validated content payloads.', defaultMode: 'off', risk: 'high', dependsOn: [{ key: 'contentQA', minMode: 'active' }, { key: 'schemaGeneration', minMode: 'active' }] },

  { key: 'conversionTracking', label: 'Conversion tracking', phase: 4, purpose: 'Track CTA impressions, clicks, merchant conversions and revenue.', defaultMode: 'active', risk: 'low' },
  { key: 'ctaOptimization', label: 'CTA optimization', phase: 4, purpose: 'Recommend better placements and copy using measured performance.', defaultMode: 'assist', risk: 'medium', dependsOn: [{ key: 'conversionTracking', minMode: 'active' }] },
  { key: 'abTesting', label: 'A/B testing', phase: 4, purpose: 'Run controlled CTA and decision-component experiments.', defaultMode: 'assist', risk: 'medium', dependsOn: [{ key: 'conversionTracking', minMode: 'active' }] },
  { key: 'decisionTools', label: 'Decision tools', phase: 4, purpose: 'Operate calculators, selectors and decision assets that drive qualified clicks.', defaultMode: 'active', risk: 'low' },
  { key: 'adaptiveMerchandising', label: 'Adaptive merchandising', phase: 4, purpose: 'Prioritize offers based on measured revenue efficiency.', defaultMode: 'observe', risk: 'high', dependsOn: [{ key: 'conversionAttribution', minMode: 'active' }] },

  { key: 'refreshMonitoring', label: 'Refresh monitoring', phase: 5, purpose: 'Detect stale content, pricing drift and decaying performance.', defaultMode: 'observe', risk: 'low' },
  { key: 'rankingDecayDetection', label: 'Ranking decay detection', phase: 5, purpose: 'Identify pages losing search visibility and queue refresh work.', defaultMode: 'observe', risk: 'low' },
  { key: 'staleOfferDetection', label: 'Stale offer detection', phase: 5, purpose: 'Flag old offers, broken destinations and outdated merchant economics.', defaultMode: 'observe', risk: 'low' },
  { key: 'automaticRefresh', label: 'Automatic refresh', phase: 5, purpose: 'Apply approved refresh payloads through the publishing engine.', defaultMode: 'off', risk: 'high', dependsOn: [{ key: 'refreshMonitoring', minMode: 'active' }, { key: 'contentQA', minMode: 'active' }] },

  { key: 'programmaticSEO', label: 'Programmatic SEO', phase: 6, purpose: 'Generate differentiated candidate pages from proven commercial templates.', defaultMode: 'off', risk: 'high', dependsOn: [{ key: 'opportunityScoring', minMode: 'active' }, { key: 'contentQA', minMode: 'active' }] },
  { key: 'autonomousExpansion', label: 'Autonomous expansion', phase: 6, purpose: 'Expand only proven query and merchant patterns under guardrails.', defaultMode: 'off', risk: 'high', dependsOn: [{ key: 'programmaticSEO', minMode: 'active' }, { key: 'revenueBasedAllocation', minMode: 'active' }] },
  { key: 'validatedTemplatePublishing', label: 'Validated-template publishing', phase: 6, purpose: 'Publish approved template instances after duplication and evidence checks.', defaultMode: 'off', risk: 'high', dependsOn: [{ key: 'autoPublishing', minMode: 'active' }, { key: 'programmaticSEO', minMode: 'active' }] },
  { key: 'aiCitationMonitoring', label: 'AI citation monitoring', phase: 6, purpose: 'Store and compare imported AI citation observations.', defaultMode: 'observe', risk: 'low' },
  { key: 'revenueBasedAllocation', label: 'Revenue-based allocation', phase: 6, purpose: 'Allocate content effort toward measured RPV, EPC and profitable clusters.', defaultMode: 'observe', risk: 'medium', dependsOn: [{ key: 'conversionAttribution', minMode: 'active' }] },
];

export const defaultFeatureModes = affiliateOSFeatures.reduce((acc, feature) => {
  acc[feature.key] = feature.defaultMode;
  return acc;
}, {} as Record<string, AffiliateOSMode>);

export const defaultKillSwitches = {
  contentGeneration: false,
  autoPublishing: false,
  automaticEdits: false,
  externalRequests: false,
  affiliateLinkChanges: false,
  maintenanceMode: false,
};

export function classifyContentType(query: string): AffiliateOSOpportunity['contentType'] {
  const q = query.toLowerCase();
  if (q.includes(' vs ') || q.includes(' versus ')) return 'comparison';
  if (q.includes('alternative')) return 'alternatives';
  if (q.includes('review')) return 'review';
  if (q.includes('pricing') || q.includes('price') || q.includes('cost')) return 'pricing';
  if (q.includes('worth it') || q.includes('should i') || q.includes('which ')) return 'decision';
  if (q.includes('calculator') || q.includes('selector') || q.includes('finder')) return 'tool';
  return 'supporting';
}

export function scoreOpportunity(input: Partial<AffiliateOSOpportunity> & { query: string }): number {
  const weighted =
    Number(input.demandScore || 0) * 0.15 +
    Number(input.commercialIntentScore || 0) * 0.20 +
    Number(input.affiliateEconomicsScore || 0) * 0.20 +
    Number(input.feasibilityScore || 0) * 0.15 +
    Number(input.contentGapScore || 0) * 0.10 +
    Number(input.evidenceScore || 0) * 0.10 +
    Number(input.conversionScore || 0) * 0.10;
  return Math.max(0, Math.min(100, Math.round(weighted)));
}

export function dependencyViolations(featureKey: string, requestedMode: AffiliateOSMode, current: Record<string, AffiliateOSMode>): string[] {
  if (modeRank[requestedMode] < modeRank.active) return [];
  const feature = affiliateOSFeatures.find((item) => item.key === featureKey);
  if (!feature?.dependsOn?.length) return [];
  return feature.dependsOn
    .filter((dep) => modeRank[current[dep.key] || 'off'] < modeRank[dep.minMode])
    .map((dep) => dep.key + ' must be at least ' + dep.minMode);
}

export function isEnabled(mode: AffiliateOSMode, minimum: AffiliateOSMode = 'observe'): boolean {
  return modeRank[mode] >= modeRank[minimum];
}
