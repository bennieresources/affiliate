import { merchantApprovalState, normalizeApprovalEvidence } from './merchantEligibility.ts';

export const CLICKBANK_OFFER_STATUSES = [
  'research_candidate', 'under_review', 'approved_for_promotion', 'active', 'paused', 'rejected', 'expired',
] as const;
export type ClickBankOfferStatus = typeof CLICKBANK_OFFER_STATUSES[number];
export type ClickBankSourceConfidence = 'low' | 'medium' | 'high';

export interface ClickBankEvidence {
  url: string;
  title: string;
  claim: string;
  verifiedAt: string;
  confidence: ClickBankSourceConfidence;
}

export interface ClickBankScoreBreakdown {
  audienceFit: number;
  productCredibility: number;
  salesPageQuality: number;
  commissionEconomics: number;
  contentOpportunity: number;
  complianceSuitability: number;
}

export interface ClickBankOfferRecord {
  slug: string;
  network: 'clickbank';
  accountNickname: string;
  name: string;
  vendor: string;
  category: string;
  offerIdentifier: string;
  officialLandingPage: string;
  hopLink: string;
  commissionModel: string;
  landingPageVariants: string[];
  promotionalMaterials: string[];
  allowedTrafficSources: string[];
  geographicRestrictions: string[];
  status: ClickBankOfferStatus;
  approvalStatus: 'not_applied' | 'pending' | 'approved' | 'rejected' | 'unknown';
  approvalEvidence: ReturnType<typeof normalizeApprovalEvidence>;
  termsVerifiedAt: string;
  linkVerifiedAt: string;
  dateLastVerified: string;
  editorialNotes: string;
  sourceEvidence: ClickBankEvidence[];
  complianceFlags: string[];
  qualityReview: string;
  marketplaceMetrics: {
    cvr?: number;
    epc?: number;
    gravity?: number;
    averageCommission?: number;
    capturedAt?: string;
    sourceUrl?: string;
  };
  scoreBreakdown: ClickBankScoreBreakdown;
  score: number;
  scoreConfidence: ClickBankSourceConfidence;
  showPublicPage: boolean;
  publicSummary: string;
  publicBestFor: string;
  publicKeyFeatures: string[];
  publicPricingSummary: string;
  revision: number;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export const CLICKBANK_SCORE_WEIGHTS: ClickBankScoreBreakdown = {
  audienceFit: 25,
  productCredibility: 20,
  salesPageQuality: 15,
  commissionEconomics: 15,
  contentOpportunity: 15,
  complianceSuitability: 10,
};

const dateValue = (value: unknown) => {
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) return '';
  return new Date(value).toISOString();
};
const boundedText = (value: unknown, max: number) => String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const cleanStringArray = (value: unknown, maxItems: number, maxLength = 200) => Array.isArray(value)
  ? [...new Set(value.map(item => boundedText(item, maxLength)).filter(Boolean))].slice(0, maxItems)
  : [];

export function validateClickBankHopLink(value: unknown): { valid: boolean; reason?: string; normalized?: string } {
  const raw = boundedText(value, 2048);
  if (!raw) return { valid: false, reason: 'A ClickBank generated HopLink is required before activation.' };
  let url: URL;
  try { url = new URL(raw); } catch { return { valid: false, reason: 'HopLink must be a complete HTTPS URL.' }; }
  if (url.protocol !== 'https:' || url.username || url.password || url.hash) {
    return { valid: false, reason: 'HopLink must use HTTPS and cannot include credentials or a fragment.' };
  }
  const host = url.hostname.toLowerCase();
  if (!/^(?:[a-z0-9-]+\.)?hop\.clickbank\.net$/.test(host)) {
    return { valid: false, reason: 'Use a genuine ClickBank HopLink on hop.clickbank.net.' };
  }
  const seen = new Set<string>();
  for (const key of url.searchParams.keys()) {
    const normalized = key.toLowerCase();
    if (seen.has(normalized)) return { valid: false, reason: `HopLink contains duplicate query parameter: ${normalized}.` };
    seen.add(normalized);
  }
  return { valid: true, normalized: url.toString() };
}

export function validateClickBankEvidence(value: unknown): ClickBankEvidence[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 30).flatMap((entry: any) => {
    if (!entry || typeof entry !== 'object') return [];
    const title = boundedText(entry.title, 200);
    const claim = boundedText(entry.claim, 500);
    const verifiedAt = dateValue(entry.verifiedAt);
    const confidence: ClickBankSourceConfidence = ['low', 'medium', 'high'].includes(entry.confidence) ? entry.confidence : 'low';
    let url: URL;
    try { url = new URL(String(entry.url || '')); } catch { return []; }
    if (url.protocol !== 'https:' || url.username || url.password || !title || !claim || !verifiedAt) return [];
    return [{ url: url.toString(), title, claim, verifiedAt, confidence }];
  });
}

export function normalizeClickBankScores(value: unknown): ClickBankScoreBreakdown {
  const raw = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  const take = (key: keyof ClickBankScoreBreakdown) => {
    const n = Number(raw[key]);
    return Number.isFinite(n) ? Math.max(0, Math.min(CLICKBANK_SCORE_WEIGHTS[key], Math.round(n))) : 0;
  };
  return {
    audienceFit: take('audienceFit'),
    productCredibility: take('productCredibility'),
    salesPageQuality: take('salesPageQuality'),
    commissionEconomics: take('commissionEconomics'),
    contentOpportunity: take('contentOpportunity'),
    complianceSuitability: take('complianceSuitability'),
  };
}

export function scoreClickBankOffer(scoresInput: unknown, evidence: ClickBankEvidence[], metrics: ClickBankOfferRecord['marketplaceMetrics']) {
  const scoreBreakdown = normalizeClickBankScores(scoresInput);
  const score = Object.values(scoreBreakdown).reduce((sum, value) => sum + value, 0);
  const evidenceCount = evidence.length;
  const hasMetrics = Object.keys(metrics || {}).some(key => key !== 'capturedAt' && key !== 'sourceUrl');
  const verifiedEvidenceCount = evidence.filter(item => item.confidence === 'high' && Date.parse(item.verifiedAt) <= Date.now()).length;
  const scoreConfidence: ClickBankSourceConfidence = evidenceCount >= 3 && verifiedEvidenceCount >= 2 && hasMetrics ? 'high'
    : evidenceCount >= 1 && verifiedEvidenceCount >= 1 ? 'medium' : 'low';
  return { score, scoreBreakdown, scoreConfidence };
}

export function normalizeClickBankMetrics(value: unknown): ClickBankOfferRecord['marketplaceMetrics'] {
  const raw = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  const number = (key: string, min: number, max: number) => {
    const n = Number(raw[key]);
    return Number.isFinite(n) && n >= min && n <= max ? n : undefined;
  };
  let sourceUrl: string | undefined;
  try {
    const parsed = new URL(String(raw.sourceUrl || ''));
    if (parsed.protocol === 'https:' && !parsed.username && !parsed.password) sourceUrl = parsed.toString();
  } catch {}
  const capturedAt = dateValue(raw.capturedAt) || undefined;
  return {
    ...(number('cvr', 0, 100) !== undefined ? { cvr: number('cvr', 0, 100) } : {}),
    ...(number('epc', 0, 1_000_000) !== undefined ? { epc: number('epc', 0, 1_000_000) } : {}),
    ...(number('gravity', 0, 10_000) !== undefined ? { gravity: number('gravity', 0, 10_000) } : {}),
    ...(number('averageCommission', 0, 1_000_000) !== undefined ? { averageCommission: number('averageCommission', 0, 1_000_000) } : {}),
    ...(capturedAt ? { capturedAt } : {}),
    ...(sourceUrl ? { sourceUrl } : {}),
  };
}

export function normalizeClickBankOfferInput(input: any, now = new Date()) {
  const slug = boundedText(input?.slug, 80).toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Offer slug must contain lowercase letters, numbers, and hyphens only.');
  const name = boundedText(input?.name, 160);
  const accountNickname = boundedText(input?.accountNickname, 80);
  const vendor = boundedText(input?.vendor, 160);
  const category = boundedText(input?.category, 100);
  const offerIdentifier = boundedText(input?.offerIdentifier, 160);
  if (!name || !vendor || !category) throw new Error('Product name, seller, and category are required.');
  let officialLandingPage = '';
  try {
    const parsed = new URL(String(input?.officialLandingPage || ''));
    if (parsed.protocol === 'https:' && !parsed.username && !parsed.password) officialLandingPage = parsed.toString();
  } catch {}
  if (!officialLandingPage) throw new Error('Official landing page must be a verified HTTPS URL.');
  const hopLinkValidation = validateClickBankHopLink(input?.hopLink);
  const hopLink = hopLinkValidation.valid ? hopLinkValidation.normalized! : '';
  const sourceEvidence = validateClickBankEvidence(input?.sourceEvidence);
  const marketplaceMetrics = normalizeClickBankMetrics(input?.marketplaceMetrics);
  const scoring = scoreClickBankOffer(input?.scoreBreakdown, sourceEvidence, marketplaceMetrics);
  const approvalStatus = ['not_applied', 'pending', 'approved', 'rejected', 'unknown'].includes(input?.approvalStatus) ? input.approvalStatus : 'unknown';
  const approvalEvidence = normalizeApprovalEvidence(input?.approvalEvidence);
  const requestedStatus = CLICKBANK_OFFER_STATUSES.includes(input?.status) ? input.status as ClickBankOfferStatus : 'research_candidate';
  const dateLastVerified = dateValue(input?.dateLastVerified) || '';
  const termsVerifiedAt = dateValue(input?.termsVerifiedAt) || '';
  const linkVerifiedAt = dateValue(input?.linkVerifiedAt) || '';
  const ageDays = (date: string) => date ? (now.getTime() - Date.parse(date)) / 86_400_000 : Infinity;
  const approval = merchantApprovalState({ approvalStatus, approvalEvidence }, now);
  if (requestedStatus === 'approved_for_promotion' || requestedStatus === 'active') {
    if (!approval.eligible) throw new Error('Seller approval evidence must be verified before approving this offer for promotion.');
    if (!dateLastVerified || ageDays(dateLastVerified) > 90) throw new Error('Recheck ClickBank offer terms and record the verification date within the last 90 days.');
    if (sourceEvidence.length === 0) throw new Error('Add at least one dated source for offer claims before promotion approval.');
  }
  if (requestedStatus === 'active') {
    if (!accountNickname) throw new Error('Enter your ClickBank account nickname before activation.');
    if (!hopLink) throw new Error(hopLinkValidation.reason || 'A valid generated HopLink is required before activation.');
    const hopAffiliate = new URL(hopLink).searchParams.get('affiliate');
    if (hopAffiliate?.toLowerCase() !== accountNickname.toLowerCase()) throw new Error('HopLink affiliate nickname does not match the configured ClickBank account.');
    if (!termsVerifiedAt || ageDays(termsVerifiedAt) > 90) throw new Error('Confirm current terms before activation.');
    if (!linkVerifiedAt || ageDays(linkVerifiedAt) > 90) throw new Error('Test and verify the HopLink redirect before activation.');
    if (cleanStringArray(input?.complianceFlags, 30, 200).some(flag => flag.toLowerCase().startsWith('critical:'))) {
      throw new Error('Critical compliance flags must be resolved before activation.');
    }
  }
  if (input?.showPublicPage === true && (requestedStatus !== 'active' || boundedText(input?.publicSummary, 1500).length < 30)) {
    throw new Error('A public offer page requires an active offer and an editorial summary of at least 30 characters.');
  }
  return {
    slug, network: 'clickbank' as const, accountNickname, name, vendor, category, offerIdentifier,
    officialLandingPage, hopLink,
    commissionModel: boundedText(input?.commissionModel, 500),
    landingPageVariants: cleanStringArray(input?.landingPageVariants, 20, 500),
    promotionalMaterials: cleanStringArray(input?.promotionalMaterials, 30, 500),
    allowedTrafficSources: cleanStringArray(input?.allowedTrafficSources, 30, 120),
    geographicRestrictions: cleanStringArray(input?.geographicRestrictions, 50, 120),
    status: requestedStatus,
    approvalStatus,
    approvalEvidence,
    termsVerifiedAt,
    linkVerifiedAt,
    dateLastVerified,
    editorialNotes: boundedText(input?.editorialNotes, 5000),
    sourceEvidence,
    complianceFlags: cleanStringArray(input?.complianceFlags, 30, 200),
    qualityReview: boundedText(input?.qualityReview, 5000),
    marketplaceMetrics,
    publicSummary: boundedText(input?.publicSummary, 1500),
    publicBestFor: boundedText(input?.publicBestFor, 500),
    publicKeyFeatures: cleanStringArray(input?.publicKeyFeatures, 8, 200),
    publicPricingSummary: boundedText(input?.publicPricingSummary, 300),
    ...scoring,
    showPublicPage: input?.showPublicPage === true,
  };
}

const ALLOWED_TRANSITIONS: Record<ClickBankOfferStatus, ClickBankOfferStatus[]> = {
  research_candidate: ['under_review', 'rejected'],
  under_review: ['approved_for_promotion', 'rejected'],
  approved_for_promotion: ['active', 'paused', 'expired'],
  active: ['paused', 'expired'],
  paused: ['active', 'expired'],
  rejected: ['under_review'],
  expired: ['under_review'],
};

export async function listClickBankOffers(db: any): Promise<ClickBankOfferRecord[]> {
  const snapshot = await db.collection('clickbank_offers').get();
  return (snapshot.docs || []).map((doc: any) => ({ ...doc.data(), slug: doc.id } as ClickBankOfferRecord))
    .sort((a: ClickBankOfferRecord, b: ClickBankOfferRecord) => a.name.localeCompare(b.name));
}

export async function getClickBankOffer(db: any, slug: string): Promise<ClickBankOfferRecord | null> {
  const snap = await db.collection('clickbank_offers').doc(slug).get();
  return snap.exists ? ({ ...snap.data(), slug } as ClickBankOfferRecord) : null;
}

export async function saveClickBankOffer(db: any, input: any, actor = 'admin', now = new Date()) {
  const slug = boundedText(input?.slug, 80).toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Offer slug is invalid.');
  const ref = db.collection('clickbank_offers').doc(slug);
  let saved: ClickBankOfferRecord | null = null;
  await db.runTransaction(async (tx: any) => {
    const snap = await tx.get(ref);
    const prior = snap.exists ? snap.data() : null;
    const expectedRevision = Number(input?.revision || 0);
    if ((prior?.revision || 0) !== expectedRevision) throw new Error('Offer changed since it was loaded. Refresh and retry.');
    const proposed = normalizeClickBankOfferInput({ ...input, status: prior?.status || 'research_candidate' }, now);
    const next = {
      ...proposed,
      status: (prior?.status || 'research_candidate') as ClickBankOfferStatus,
      revision: expectedRevision + 1,
      createdAt: prior?.createdAt || now.toISOString(),
      updatedAt: now.toISOString(),
      updatedBy: boundedText(actor, 200) || 'admin',
    } as ClickBankOfferRecord;
    tx.set(ref, next);
    const auditRef = db.collection('clickbank_offer_audit').doc(`${slug}_${next.revision}`);
    tx.set(auditRef, { slug, revision: next.revision, action: prior ? 'updated' : 'created', actor: next.updatedBy, at: next.updatedAt, status: next.status });
    saved = next;
  });
  return saved;
}

export async function transitionClickBankOffer(db: any, slug: string, nextStatus: ClickBankOfferStatus, actor = 'admin', now = new Date()) {
  if (!CLICKBANK_OFFER_STATUSES.includes(nextStatus)) throw new Error('Unknown ClickBank offer status.');
  const ref = db.collection('clickbank_offers').doc(slug);
  let saved: ClickBankOfferRecord | null = null;
  await db.runTransaction(async (tx: any) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new Error('ClickBank offer was not found.');
    const prior = { ...snap.data(), slug } as ClickBankOfferRecord;
    if (!ALLOWED_TRANSITIONS[prior.status]?.includes(nextStatus)) throw new Error(`Cannot move an offer from ${prior.status} to ${nextStatus}.`);
    const next = normalizeClickBankOfferInput({ ...prior, status: nextStatus }, now);
    const updated = { ...next, revision: prior.revision + 1, createdAt: prior.createdAt, updatedAt: now.toISOString(), updatedBy: boundedText(actor, 200) || 'admin' } as ClickBankOfferRecord;
    tx.set(ref, updated);
    const auditRef = db.collection('clickbank_offer_audit').doc(`${slug}_${updated.revision}`);
    tx.set(auditRef, { slug, revision: updated.revision, action: 'status_changed', actor: updated.updatedBy, at: updated.updatedAt, from: prior.status, to: updated.status });
    saved = updated;
  });
  return saved;
}

const CLICKBANK_PARAM_LIMITS: Record<string, number> = {
  traffic_source: 100, traffic_type: 100, offer: 100, campaign: 100, creative: 150, unique_aff_sub1: 100,
};

function trackingValue(value: unknown, max: number) {
  const raw = boundedText(value, max);
  return /^[\p{L}\p{N} ._:/@+-]*$/u.test(raw) ? raw : '';
}

export function appendClickBankTrackingParameters(hopLink: string, values: Record<string, unknown>) {
  const validated = validateClickBankHopLink(hopLink);
  if (!validated.valid) throw new Error(validated.reason);
  const url = new URL(validated.normalized!);
  const existing = new Set([...url.searchParams.keys()].map(key => key.toLowerCase()));
  for (const [key, max] of Object.entries(CLICKBANK_PARAM_LIMITS)) {
    if (existing.has(key)) continue;
    const value = trackingValue(values[key], max);
    if (value) url.searchParams.set(key, value);
  }
  return url.toString();
}

export function selectClickBankClickParameter(hopLink: string) {
  const validated = validateClickBankHopLink(hopLink);
  if (!validated.valid) throw new Error(validated.reason);
  const url = new URL(validated.normalized!);
  const existing = new Set([...url.searchParams.keys()].map(key => key.toLowerCase()));
  const slot = ['unique_aff_sub1', 'unique_aff_sub2', 'unique_aff_sub3', 'unique_aff_sub4', 'unique_aff_sub5']
    .find(key => !existing.has(key));
  if (!slot) throw new Error('HopLink uses all ClickBank unique attribution slots; replace it with a HopLink that leaves one slot available.');
  return slot;
}

export function canUseClickBankOfferForPromotion(offer: any, now = new Date()) {
  if (!offer || offer.network !== 'clickbank' || offer.status !== 'active') return { eligible: false, reason: 'offer_not_active' };
  const approval = merchantApprovalState(offer, now);
  if (!approval.eligible) return { eligible: false, reason: approval.reason || 'seller_approval_unverified' };
  const hopLink = validateClickBankHopLink(offer.hopLink);
  if (!hopLink.valid) return { eligible: false, reason: 'hoplink_invalid' };
  const hopAffiliate = new URL(hopLink.normalized!).searchParams.get('affiliate');
  if (!offer.accountNickname || hopAffiliate?.toLowerCase() !== String(offer.accountNickname).toLowerCase()) return { eligible: false, reason: 'hoplink_affiliate_mismatch' };
  if (!Array.isArray(offer.sourceEvidence) || offer.sourceEvidence.length === 0) return { eligible: false, reason: 'source_evidence_missing' };
  const fresh = (value: unknown) => typeof value === 'string' && Number.isFinite(Date.parse(value)) && Date.parse(value) <= now.getTime() && now.getTime() - Date.parse(value) <= 90 * 86_400_000;
  if (!fresh(offer.dateLastVerified) || !fresh(offer.termsVerifiedAt) || !fresh(offer.linkVerifiedAt)) return { eligible: false, reason: 'verification_stale_or_missing' };
  if ((offer.complianceFlags || []).some((flag: unknown) => String(flag).toLowerCase().startsWith('critical:'))) return { eligible: false, reason: 'critical_compliance_flag' };
  return { eligible: true, reason: null };
}
