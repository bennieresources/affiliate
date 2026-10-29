import crypto from 'node:crypto';

/** Decrypt ClickBank INS v8 notifications using the algorithm in ClickBank's
 * official integration guide. Only the compact affiliate-safe fields needed
 * for attribution are returned to the ledger; customer data is discarded. */
export function decryptClickBankIns(input: any, secretKey: string) {
  const notification = String(input?.notification || '').trim();
  const ivText = String(input?.iv || '').trim();
  const secret = String(secretKey || '').trim();
  if (!secret || secret.length > 16) throw new Error('ClickBank INS secret key must be configured (up to 16 characters).');
  if (!notification || notification.length > 200_000 || !ivText) throw new Error('ClickBank INS notification is incomplete or too large.');
  const iv = Buffer.from(ivText, 'base64');
  const ciphertext = Buffer.from(notification, 'base64');
  if (iv.length !== 16 || !ciphertext.length || ciphertext.length % 16 !== 0) throw new Error('ClickBank INS encrypted payload is malformed.');
  const key = crypto.createHash('sha1').update(secret, 'utf8').digest('hex').slice(0, 32);
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(key, 'utf8'), iv);
  const cleartext = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('latin1');
  const parsed = JSON.parse(cleartext);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('ClickBank INS decrypted payload is not an object.');
  return parsed;
}

function findSiteClickId(parameters: any) {
  if (!parameters || typeof parameters !== 'object') return '';
  for (const [key, value] of Object.entries(parameters)) {
    if (/^uniqueAffSub[1-5]$/i.test(key) && /^clk_[a-z0-9-]+_\d+_[a-f0-9]+$/i.test(String(value || ''))) return String(value);
  }
  return '';
}

/** Normalizes affiliate-role INS v8 into an auditable commission event.
 * ClickBank's SALE/BILL notifications are pending until the owner confirms
 * commission status in ClickBank reporting; only RFND/CGBK/INSF reverse. */
export function normalizeClickBankIns(input: any, expectedAffiliate: string) {
  if (String(input?.version || '') !== '8') throw new Error('ClickBank INS v8 is required.');
  const type = String(input?.transactionType || '').toUpperCase();
  if (type.startsWith('TEST')) return { ignored: true as const, reason: 'ClickBank test event received; no revenue record created.' };
  if (String(input?.role || '').toUpperCase() !== 'AFFILIATE') throw new Error('ClickBank INS notification is not for the affiliate role.');
  if (String(input?.affiliate || '').toLowerCase() !== String(expectedAffiliate || '').toLowerCase()) throw new Error('ClickBank INS affiliate nickname does not match the configured account.');
  const transactionId = String(input?.receipt || '').trim();
  if (!transactionId || transactionId.length > 40) throw new Error('ClickBank INS receipt is missing or invalid.');
  const status: 'reversed' | 'pending' | null = ['RFND', 'CGBK', 'INSF'].includes(type)
    ? 'reversed'
    : ['SALE', 'BILL'].includes(type) ? 'pending' : null;
  if (!status) return { ignored: true as const, reason: `ClickBank event ${type || 'unknown'} is not a commission event.` };
  const amount = Number(input?.totalAccountAmount);
  if (!Number.isFinite(amount) || amount < 0) throw new Error('ClickBank INS account amount is invalid.');
  const tracking = input?.affiliateTrackingParameters || {};
  const clickId = findSiteClickId(tracking);
  const programSlug = String(tracking.offer || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80) || `clickbank-${String(input?.vendor || 'offer').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60)}`;
  return {
    ignored: false as const,
    payload: {
      network: 'clickbank' as const,
      transactionId,
      clickId,
      programSlug,
      amount,
      currency: 'USD',
      status,
      rawPayload: {
        transactionType: type,
        transactionTime: String(input?.transactionTime || '').slice(0, 50),
        vendor: String(input?.vendor || '').slice(0, 20),
        affiliate: String(input?.affiliate || '').slice(0, 20),
        totalAccountAmount: amount,
        currency: 'USD',
        tracking: {
          offer: String(tracking.offer || '').slice(0, 100),
          campaign: String(tracking.campaign || '').slice(0, 100),
          trafficSource: String(tracking.trafficSource || '').slice(0, 100),
          trafficType: String(tracking.trafficType || '').slice(0, 100),
          creative: String(tracking.creative || '').slice(0, 150),
          uniqueAffSub1: String(tracking.uniqueAffSub1 || '').slice(0, 100),
          uniqueAffSub2: String(tracking.uniqueAffSub2 || '').slice(0, 100),
          uniqueAffSub3: String(tracking.uniqueAffSub3 || '').slice(0, 100),
          uniqueAffSub4: String(tracking.uniqueAffSub4 || '').slice(0, 100),
          uniqueAffSub5: String(tracking.uniqueAffSub5 || '').slice(0, 100),
        },
      },
    },
  };
}
