import crypto from 'node:crypto';

/** Revenue can only be aggregated in a single currency. Legacy records without
 * a currency are interpreted as USD to preserve existing USD-reporting behavior. */
export const REPORTING_CURRENCY = 'USD' as const;
export function commissionCurrency(row: any): string {
  return String(row?.currency || REPORTING_CURRENCY).toUpperCase().trim();
}
export function isApprovedCommission(row: any): boolean {
  const status = String(row?.status || '').toLowerCase();
  const verification = String(row?.verificationStatus || '').toLowerCase();
  const source = String(row?.source || '').toLowerCase();
  const transactionId = String(row?.transactionId || row?.id || '');
  if (verification === 'unverified' || verification === 'manual_projection' || source === 'manual_entry') return false;
  // Legacy admin forms generated synthetic transaction IDs and marked rows
  // approved. Without merchant evidence those rows cannot be reported as earned.
  if (!source && /^(?:CSV_TX_|TX_)/i.test(transactionId)) return false;
  return ['approved', 'paid'].includes(status);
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
