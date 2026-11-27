import crypto from 'node:crypto';

/** Never assume an unknown historical currency is USD. Unlabeled records
 * must be reconciled against their original merchant evidence first. */
export const REPORTING_CURRENCY = 'USD' as const;
export function commissionCurrency(row: any): string {
  return String(row?.currency || 'UNKNOWN').toUpperCase().trim();
}
export function isApprovedCommission(row: any): boolean {
  const status=String(row?.status||'').toLowerCase().trim();
  if(status!=='approved' && status!=='paid')return false;
  const source=String(row?.source||'').toLowerCase().trim();
  const verification=String(row?.verificationStatus||'').toLowerCase().trim();
  if(source==='network_webhook'){
    return verification==='merchant_confirmed' || verification==='merchant_verified';
  }
  if(source==='merchant_report_csv'){
    if(row.pendingMerchantStatus||row.reportConflict===true)return false;
    // CSV statuses are claims until an authenticated admin checks the source portal.
    return verification==='merchant_verified' &&
      row?.verificationMethod==='admin_review_of_merchant_portal' &&
      String(row?.verificationEvidence||'').trim().length>=20 &&
      Boolean(String(row?.verifiedBy||'').trim()) &&
      Boolean(String(row?.verifiedAt||'').trim());
  }
  // Manual rows and historical unknown-provenance records cannot become earnings.
  return false;
}
export function reportableCommission(row: any): boolean {
  return isApprovedCommission(row) && commissionCurrency(row) === REPORTING_CURRENCY;
}
export function approvedUsdAmount(row: any): number {
  if (!reportableCommission(row)) return 0;
  const amount = Number(row?.amount ?? row?.commission ?? 0);
  return Number.isFinite(amount) && amount > 0 ? amount : 0;
}
export function summarizeCommissionLedger(rows: any[]) {
  const confirmed = rows.filter(isApprovedCommission);
  const unconverted = confirmed.filter((row) => commissionCurrency(row) !== REPORTING_CURRENCY);
  const currencies = [...new Set(unconverted.map(commissionCurrency))].sort();
  const approvedUsd = confirmed.reduce((total, row) => total + approvedUsdAmount(row), 0);
  const paidUsd = rows
    .filter((row) => String(row?.status || '').toLowerCase() === 'paid')
    .reduce((total, row) => total + approvedUsdAmount(row), 0);
  return {
    reportingCurrency: REPORTING_CURRENCY,
    approvedUsd: Number(approvedUsd.toFixed(2)),
    paidUsd: Number(paidUsd.toFixed(2)),
    approvedConversions: confirmed.filter((row) => commissionCurrency(row) === REPORTING_CURRENCY).length,
    excludedForeignCurrencyConversions: unconverted.length,
    excludedCurrencies: currencies,
    pendingConversions: rows.filter((row) => String(row?.status || '').toLowerCase() === 'pending').length,
    reversedConversions: rows.filter((row) => String(row?.status || '').toLowerCase() === 'reversed').length,
  };
}

/** Network-scoped key prevents different providers from overwriting each
 * other's transaction IDs; hashing prevents unsafe Firestore document paths. */
export function commissionDocumentId(network: string, transactionId: string): string {
  const safeNetwork = String(network || 'custom').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 40);
  const fingerprint = crypto.createHash('sha256').update(String(transactionId)).digest('hex');
  return 'tx_' + safeNetwork + '_' + fingerprint;
}

/** A live Checkout Session ID is required; a missing ID cannot establish revenue. */
export function isLiveCheckoutOrder(row:any):boolean {
  return typeof row?.id==='string' && /^cs_live_[A-Za-z0-9_]+$/.test(row.id) && row.livemode!==false;
}
export function validGrossCents(value:unknown):value is number {
  return typeof value==='number'&&Number.isSafeInteger(value)&&value>=0;
}

/** New merchant reports can update status only after explicit review.
 * Signed network records and immutable financial mismatches are never overwritten. */
export function commissionReportUpdate(existing:any,incoming:any):'duplicate'|'review'|'conflict'|'ignore'{
 if(existing?.source!=='merchant_report_csv')return 'ignore';
 const normalize=(v:any)=>String(v||'').trim().toLowerCase().replace(/[^a-z0-9]/g,'');
 if(normalize(existing.programSlug||existing.program||existing.platform)!==normalize(incoming.program)||Number(existing.amount??existing.commission)!==incoming.amount||String(existing.currency||'').toUpperCase()!==incoming.currency)return 'conflict';
 const reported=String(existing.merchantStatus||existing.status||'unverified').toLowerCase();
 if(existing.pendingMerchantStatus===incoming.merchantStatus||reported===incoming.merchantStatus)return 'duplicate';
 return 'review';
}
