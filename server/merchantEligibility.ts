export const MERCHANT_APPROVAL_STATUSES = [
  'not_applied', 'applied', 'pending', 'approved', 'rejected', 'suspended', 'expired', 'unknown',
] as const;

export type MerchantApprovalStatus = typeof MERCHANT_APPROVAL_STATUSES[number];
export type ApprovalEvidenceSource = 'network_dashboard' | 'approval_email' | 'network_statement';

export interface ApprovalEvidence {
  source: ApprovalEvidenceSource;
  reference: string;
  url?: string;
  verifiedAt: string;
  reverifyAt: string;
  verifiedBy?: string;
}

const isValidDate = (value: unknown) => typeof value === 'string' && Number.isFinite(Date.parse(value));

export function normalizeApprovalStatus(value: unknown): MerchantApprovalStatus {
  const status = String(value || 'unknown').trim().toLowerCase();
  if (MERCHANT_APPROVAL_STATUSES.includes(status as MerchantApprovalStatus)) return status as MerchantApprovalStatus;
  if (status === 'unverified') return 'unknown';
  if (status === 'paused') return 'suspended';
  return 'unknown';
}

export function normalizeApprovalEvidence(value: unknown): ApprovalEvidence | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const evidence = value as Partial<ApprovalEvidence>;
  const sources: ApprovalEvidenceSource[] = ['network_dashboard', 'approval_email', 'network_statement'];
  const source = sources.includes(evidence.source as ApprovalEvidenceSource) ? evidence.source as ApprovalEvidenceSource : null;
  const reference = String(evidence.reference || '').trim();
  if (!source || reference.length < 6 || reference.length > 160 || !isValidDate(evidence.verifiedAt) || !isValidDate(evidence.reverifyAt)) return null;
  const verifiedAt = new Date(evidence.verifiedAt!).toISOString();
  const reverifyAt = new Date(evidence.reverifyAt!).toISOString();
  if (Date.parse(reverifyAt) <= Date.parse(verifiedAt)) return null;
  let url: string | undefined;
  if (evidence.url) {
    try {
      const parsed = new URL(evidence.url);
      if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return null;
      url = parsed.toString();
    } catch { return null; }
  }
  return { source, reference, ...(url ? { url } : {}), verifiedAt, reverifyAt,
    ...(evidence.verifiedBy ? { verifiedBy: String(evidence.verifiedBy).slice(0, 200) } : {}) };
}

export function merchantApprovalState(record: any, now = new Date()) {
  let status = normalizeApprovalStatus(record?.approvalStatus);
  const evidence = normalizeApprovalEvidence(record?.approvalEvidence);
  if (status === 'approved' && !evidence) status = 'unknown';
  if (status === 'approved' && evidence && Date.parse(evidence.reverifyAt) <= now.getTime()) status = 'expired';
  const eligible = status === 'approved' && !!evidence && Date.parse(evidence.verifiedAt) <= now.getTime();
  const reason = eligible ? null : status === 'approved' && evidence && Date.parse(evidence.verifiedAt) > now.getTime() ? 'approval_not_yet_valid'
    : status === 'approved' ? 'approval_evidence_invalid'
    : status === 'expired' ? 'approval_reverification_due'
    : status === 'unknown' ? 'approval_not_verified' : 'program_not_approved';
  return { status, evidence, eligible, reason } as const;
}

export function affiliateEligibility(record: any, now = new Date()) {
  const approval = merchantApprovalState(record, now);
  const url = String(record?.affiliateUrl || '').trim();
  return { ...approval, eligible: approval.eligible && !!url, reason: !url ? 'affiliate_destination_unconfigured' : approval.reason };
}
