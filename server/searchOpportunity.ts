export const SEARCH_OBSERVATION_MODES = ['early_stage', 'growth_stage', 'mature_stage'] as const;
export type SearchObservationMode = typeof SEARCH_OBSERVATION_MODES[number];
const defaultThresholds: Record<SearchObservationMode, number> = { early_stage: 1, growth_stage: 100, mature_stage: 300 };

export function searchObservationConfig(settings: any = {}) {
  const mode = SEARCH_OBSERVATION_MODES.includes(settings.observationMode) ? settings.observationMode as SearchObservationMode : 'early_stage';
  const override = Number(settings.minimumImpressions);
  const minimumImpressions = Number.isInteger(override) && override >= 1 && override <= 100000 ? override : defaultThresholds[mode];
  return { mode, minimumImpressions, defaults: defaultThresholds };
}

export function annotateSearchOpportunity(row: any, mode: SearchObservationMode, minimumImpressions: number) {
  const impressions = Math.max(0, Number(row?.impressions) || 0);
  const clicks = Math.max(0, Number(row?.clicks) || 0);
  const position = Math.max(0, Number(row?.position) || 0);
  const query = String(row?.query || '');
  const commercialIntent = /\b(best|compare|comparison|vs|versus|review|pricing|price|cost|alternative|alternatives|tool|software|provider|platform|service|buy|purchase|worth it|sign up)\b/i.test(query);
  const observedDemand = Math.min(25, Math.round(Math.log1p(impressions) / Math.log1p(300) * 25));
  const rankingOpportunity = position >= 4 && position <= 20 ? 25 : position > 20 && position <= 50 ? 12 : 0;
  const ctr = impressions ? clicks / impressions : 0;
  const ctrReviewSignal = impressions >= minimumImpressions && position >= 4 && ctr < 0.03 ? 15 : 0;
  const intentSignal = commercialIntent ? 20 : 0;
  const score = observedDemand + rankingOpportunity + ctrReviewSignal + intentSignal;
  const confidence = impressions < 100 ? 'low' : impressions < 300 ? 'moderate' : 'higher';
  return {
    ...row,
    opportunityScore: score,
    scoreType: 'heuristic_review_priority',
    scoreCoverage: ['observed_gsc_impressions', 'observed_average_position', 'query_wording', ...(impressions >= minimumImpressions ? ['observed_ctr'] : [])],
    scoreLimitations: ['approved_partner_relevance_not_scored', 'page_quality_not_scored', 'effort_not_scored', 'cannibalization_not_scored', 'third_party_volume_unavailable'],
    observationMode: mode,
    minimumImpressions,
    evidenceConfidence: confidence,
    reviewOnly: true,
    observationEligible: impressions >= minimumImpressions,
    recommendation: impressions < 100
      ? 'Low sample: review this Search Console observation only. Do not infer rank or revenue impact.'
      : row?.recommendation,
  };
}

export function selectSearchReviewOpportunities(rows: any[], settings: any = {}) {
  const config = searchObservationConfig(settings);
  const annotated = rows.map(row => annotateSearchOpportunity(row, config.mode, config.minimumImpressions));
  return { ...config, annotated, eligible: annotated.filter(row => row.observationEligible) };
}
