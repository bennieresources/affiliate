export type AffiliateOSMode = 'off' | 'observe' | 'assist' | 'active' | 'autonomous';

export type AffiliateOSPhase = 1 | 2 | 3 | 4 | 5 | 6;

export interface AffiliateOSDependency {
  key: string;
  minMode: AffiliateOSMode;
}

export interface AffiliateOSFeatureDefinition {
  key: string;
  label: string;
  phase: AffiliateOSPhase;
  purpose: string;
  defaultMode: AffiliateOSMode;
  dependsOn?: AffiliateOSDependency[];
  risk: 'low' | 'medium' | 'high';
}

export interface AffiliateOSControl {
  version: number;
  features: Record<string, AffiliateOSMode>;
  killSwitches: {
    contentGeneration: boolean;
    autoPublishing: boolean;
    automaticEdits: boolean;
    externalRequests: boolean;
    affiliateLinkChanges: boolean;
    maintenanceMode: boolean;
  };
  updatedAt?: string;
  updatedBy?: string;
}

export interface AffiliateOSMetrics {
  pageviews: number;
  affiliateClicks: number;
  verifiedConversions: number;
  confirmedRevenue: number;
  monthRevenue: number;
  reportingCurrency: 'USD';
  paidRevenue: number;
  excludedForeignCommissions: number;
  excludedCurrencies: string[];
  pendingConversions: number;
  reversedConversions: number;
  epc: number;
  rpv: number;
  conversionRate: number;
  activePrograms: number;
  configuredPrograms: number;
  commercialPages: number;
  profitablePrograms: number;
  profitablePages: number;
  trackedDays: number;
  attributionCoverage: number;
  opportunityCount: number;
  refreshCandidateCount: number;
}

export interface AffiliateOSGate {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface AffiliateOSStage {
  phase: AffiliateOSPhase;
  name: string;
  readiness: number;
  recommendedMode: AffiliateOSMode;
  gates: AffiliateOSGate[];
}

export interface AffiliateOSOpportunity {
  id: string;
  query: string;
  program?: string;
  source: 'gsc' | 'seed' | 'manual';
  page?: string;
  impressions?: number;
  clicks?: number;
  position?: number;
  demandScore: number;
  commercialIntentScore: number;
  affiliateEconomicsScore: number;
  feasibilityScore: number;
  contentGapScore: number;
  evidenceScore: number;
  conversionScore: number;
  score: number;
  contentType: 'comparison' | 'review' | 'decision' | 'alternatives' | 'pricing' | 'tool' | 'supporting';
  rationale: string;
}

export interface AffiliateOSOverview {
  aiBudget?: { limits: {monthlyMicros:number; dailyMicros:number; monthlyCalls:number; dailyCalls:number; maxPromptBytes:number; maxOutputTokens:number; reservationMicros:number}; day:string; month:string; daily:{reservedMicros:number;calls:number}; monthly:{reservedMicros:number;calls:number}; currency:string; accounting:string } | null;
  control: AffiliateOSControl;
  features: AffiliateOSFeatureDefinition[];
  metrics: AffiliateOSMetrics;
  stages: AffiliateOSStage[];
  opportunities: AffiliateOSOpportunity[];
  refreshQueue: any[];
  intelligence: {
    merchantEconomics: any[];
    merchantReadiness: any[];
    queryClusters: any[];
    conversionInsights: any[];
    staleOffers: any[];
    rankingDecay: any[];
    queues: {
      content: any[];
      programmatic: any[];
      experiments: any[];
      citations: any[];
    };
  };
  recommendations: string[];
  audit: any[];
  generatedAt: string;
  dataStatus?: 'live' | 'partial' | 'unavailable';
  warnings?: string[];
}
