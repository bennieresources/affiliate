import { FieldValue } from 'firebase-admin/firestore';
import { programsRegistry } from '../src/config/programsConfig.ts';
import { commissionDocumentId } from './monetizationIntegrity.ts';

export interface WebhookPayload {
  network: 'impact' | 'shareasale' | 'cj' | 'custom';
  transactionId: string;
  clickId: string;
  leadId?: string;
  programSlug: string;
  amount: number;
  currency: string;
  status: 'pending' | 'approved' | 'reversed' | 'paid';
  rawPayload: any;
}

/**
 * Extracts a robust transaction ID from supported network payload keys
 */
function extractTransactionId(data: Record<string, any>, fallbackPrefix: string): string {
  const possibleTxId = (
    data.txid ||
    data.txId ||
    data.TXID ||
    data.transactionId ||
    data.transaction_id ||
    data.TransactionId ||
    data['transaction-id'] ||
    data.actionId ||
    data.ActionId ||
    data.action_id ||
    data['action-id'] ||
    data.transID ||
    data.transId ||
    data.trans_id ||
    data['trans-id'] ||
    data.orderID ||
    data.orderId ||
    data.order_id ||
    data.OrderId ||
    data['order-id'] ||
    data.commissionId ||
    data.commission_id ||
    data['commission-id'] ||
    data.Id ||
    data.id ||
    ''
  ).toString().trim();

  if (possibleTxId) {
    return possibleTxId;
  }
  // Unstable fallback IDs would invent duplicate payouts on repeated postbacks.
  return '';
}

/**
 * Extracts a click ID / subID from supported network payload keys
 */
function extractClickId(data: Record<string, any>): string {
  return (
    data.SubId1 ||
    data.subId1 ||
    data.subid ||
    data.subId ||
    data.sub_id ||
    data['sub-id'] ||
    data.afftrack ||
    data.aff_sub ||
    data['aff-sub'] ||
    data.sid ||
    data.SID ||
    data.clickId ||
    data.click_id ||
    data['click-id'] ||
    data.customId ||
    data.leadId ||
    data.lead_id ||
    data['lead-id'] ||
    ''
  ).toString().trim();
}

/**
 * Extracts lead ID from explicit keys or clickId/subID
 */
function extractLeadId(data: Record<string, any>, clickId: string): string {
  const explicit = (
    data.leadId ||
    data.lead_id ||
    data['lead-id'] ||
    ''
  ).toString().trim();
  if (explicit) return explicit;
  // A click identifier is not a lead identifier; resolve lead from click record.
  return '';
}

/**
 * Normalizes webhook requests from different networks into a unified format
 */
export function normalizeNetworkPayload(
  network: 'impact' | 'shareasale' | 'cj' | 'custom',
  body: any,
  query: any
): WebhookPayload {
  const data = { ...query, ...body };

  if (network === 'impact') {
    const clickId = extractClickId(data);
    const leadId = extractLeadId(data, clickId);
    const transactionId = extractTransactionId(data, 'impact');
    const amount = parseFloat(data.Payout || data.payout || data.Amount || data.amount || data.commission || data['pub-commission'] || '0') || 0;
    const currency = (data.Currency || data.currency || 'UNKNOWN').toUpperCase();
    const rawState = (data.State || data.state || data.Status || data.status || 'PENDING').toUpperCase();
    
    let status: 'pending' | 'approved' | 'reversed' | 'paid' = 'approved';
    if (rawState === 'PENDING') status = 'pending';
    if (rawState === 'REVERSED' || rawState === 'REJECTED' || rawState === 'VOID') status = 'reversed';
    if (rawState === 'PAID') status = 'paid';

    const programSlug = (data.CampaignName || data.Merchant || data.program || 'printify').toLowerCase();

    return {
      network: 'impact',
      transactionId,
      clickId,
      leadId,
      programSlug,
      amount,
      currency,
      status,
      rawPayload: data
    };
  }

  if (network === 'shareasale') {
    const clickId = extractClickId(data);
    const leadId = extractLeadId(data, clickId);
    const transactionId = extractTransactionId(data, 'sas');
    const amount = parseFloat(data.tramount || data.trAmount || data.commission || data.payout || data.amount || '0') || 0;
    const currency = (data.currency || 'UNKNOWN').toUpperCase();
    const action = (data.action || data.status || data.State || 'pending').toLowerCase();
    
    let status: 'pending' | 'approved' | 'reversed' | 'paid' = 'approved';
    if (action.includes('void') || action.includes('reversed') || action.includes('rejected')) status = 'reversed';
    if (action.includes('pending') || action.includes('locked')) status = 'pending';
    if (action.includes('paid')) status = 'paid';

    const programSlug = (data.merchant || data.program || 'leadpages').toLowerCase();

    return {
      network: 'shareasale',
      transactionId,
      clickId,
      leadId,
      programSlug,
      amount,
      currency,
      status,
      rawPayload: data
    };
  }

  if (network === 'cj') {
    const clickId = extractClickId(data);
    const leadId = extractLeadId(data, clickId);
    const transactionId = extractTransactionId(data, 'cj');
    const amount = parseFloat(data['pub-commission'] || data.pubCommission || data.commissionAmount || data.amount || data.payout || data.commission || '0') || 0;
    const currency = (data.currency || 'UNKNOWN').toUpperCase();
    const actionStatus = (data.actionStatus || data.status || data.state || 'pending').toLowerCase();

    let status: 'pending' | 'approved' | 'reversed' | 'paid' = 'approved';
    if (actionStatus === 'extended' || actionStatus === 'pending') status = 'pending';
    if (actionStatus === 'locked' || actionStatus === 'closed') status = 'approved';
    if (actionStatus === 'reversed' || actionStatus === 'void' || actionStatus === 'rejected') status = 'reversed';
    if (actionStatus === 'paid') status = 'paid';

    const programSlug = (data.advertiserName || data.program || 'bluehost').toLowerCase();

    return {
      network: 'cj',
      transactionId,
      clickId,
      leadId,
      programSlug,
      amount,
      currency,
      status,
      rawPayload: data
    };
  }

  // Custom / Generic Postback
  const clickId = extractClickId(data);
  const leadId = extractLeadId(data, clickId);
  const transactionId = extractTransactionId(data, 'custom');
  const amount = parseFloat(data.amount || data.payout || data.commission || data.tramount || '0') || 0;
  const currency = (data.currency || 'UNKNOWN').toUpperCase();
  const statusStr = (data.status || data.state || 'pending').toLowerCase();
  
  let status: 'pending' | 'approved' | 'reversed' | 'paid' = 'approved';
  if (['pending', 'approved', 'reversed', 'paid'].includes(statusStr)) {
    status = statusStr as any;
  }

  const programSlug = (data.program || data.merchant || data.toolSlug || 'unknown').toLowerCase();

  return {
    network: 'custom',
    transactionId,
    clickId,
    leadId,
    programSlug,
    amount,
    currency,
    status,
    rawPayload: data
  };
}

/**
 * Determines whether a given commission status represents realized/approved revenue
 */
export function isEarningStatus(status: string): boolean {
  return status === 'approved' || status === 'paid';
}

/**
 * Processes and reconciles a validated conversion with Firestore inside an atomic transaction.
 * Guarantees idempotency so concurrent or duplicate webhook deliveries cannot double-increment revenue or scores.
 */
export async function processConversion(
  payload: WebhookPayload,
  db: any
): Promise<{ success: boolean; message: string; commissionId?: string; isDuplicate?: boolean }> {
  if (!db) {
    throw new Error('Database service unavailable');
  }

  const { network, transactionId, clickId, programSlug, amount, currency, status, rawPayload } = payload;
  if (!transactionId || !String(transactionId).trim()) {
    throw new Error('Network conversion rejected: a stable transaction identifier is required.');
  }
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error('Network conversion rejected: commission amount must be nonnegative.');
  }
  const cleanCurrency = String(currency || 'USD').toUpperCase().trim();
  if (!/^[A-Z]{3}$/.test(cleanCurrency)) {
    throw new Error('Network conversion rejected: invalid currency code.');
  }
  const isEarning = isEarningStatus(status);

  // Match canonical merchant keys only; substring matching can misassign revenue.
  const cleanProgram = String(programSlug || '').toLowerCase().trim();
  const matchedProgram = Object.keys(programsRegistry).find((slug) =>
    cleanProgram === slug || cleanProgram.startsWith(slug + ' ') ||
    cleanProgram.startsWith(slug + '-') || cleanProgram.startsWith(slug + '.')
  ) || cleanProgram || 'unknown';

  const commissionsCollection = db.collection('commissions');
  const canonicalRef = commissionsCollection.doc(commissionDocumentId(network, transactionId));
  // Keep legacy transactions when they genuinely belong to this same network.
  const legacyId = 'tx_' + transactionId;
  const legacyRef = /^[^/]{1,500}$/.test(legacyId) ? commissionsCollection.doc(legacyId) : null;
  // Earlier CSV import used a second tx_ prefix; reconcile it rather than
  // writing a duplicate network-confirmed commission for the same transaction.
  const legacyCsvRef = commissionsCollection.doc('tx_' + commissionDocumentId(network, transactionId));

  return await db.runTransaction(async (transaction: any) => {
    const canonicalSnap = await transaction.get(canonicalRef);
    const legacySnap = legacyRef && legacyRef.id !== canonicalRef.id
      ? await transaction.get(legacyRef) : null;
    const legacyCsvSnap = await transaction.get(legacyCsvRef);
    const useLegacy = !canonicalSnap.exists && !!legacySnap?.exists &&
      String(legacySnap.data()?.network || '').toLowerCase() === network;
    const useLegacyCsv = !canonicalSnap.exists && !useLegacy && !!legacyCsvSnap?.exists &&
      String(legacyCsvSnap.data()?.network || '').toLowerCase() === network;
    const commissionDocRef = useLegacy ? legacyRef! : useLegacyCsv ? legacyCsvRef : canonicalRef;
    const commSnap = useLegacy ? legacySnap! : useLegacyCsv ? legacyCsvSnap! : canonicalSnap;

    if (commSnap.exists) {
      const prevData = commSnap.data();
      const prevStatus = prevData?.status || 'pending';
      const prevAmount = typeof prevData?.amount === 'number' ? prevData.amount : (parseFloat(prevData?.amount) || amount);
      const assocLeadId = prevData?.leadId || payload.leadId || '';
      const assocClickId = prevData?.clickId || clickId || '';
      const wasEarning = isEarningStatus(prevStatus);

      // Check if this is a strict duplicate (same status and same amount)
      if (prevStatus === status && Math.abs(prevAmount - amount) < 0.001 &&
          String(prevData?.currency || 'USD').toUpperCase() === cleanCurrency) {
        return {
          success: true,
          message: `Duplicate webhook ignored: transaction ${transactionId} already recorded with status ${status}.`,
          commissionId: commissionDocRef.id,
          isDuplicate: true
        };
      }

      // Read associated records before writes
      let clickSnap = null;
      let clickDocRef = null;
      if (assocClickId) {
        clickDocRef = db.collection('tracking_clicks').doc(assocClickId);
        clickSnap = await transaction.get(clickDocRef);
      }

      let leadSnap = null;
      let leadDocRef = null;
      if (assocLeadId) {
        leadDocRef = db.collection('leads').doc(assocLeadId);
        leadSnap = await transaction.get(leadDocRef);
      }

      // Update commission record
      transaction.update(commissionDocRef, {
        status,
        amount,
        currency: cleanCurrency,
        source: 'network_webhook',
        verificationStatus: 'merchant_confirmed',
        rawPayload,
        updatedAt: FieldValue.serverTimestamp()
      });

      // Update click record
      if (clickSnap && clickSnap.exists && clickDocRef) {
        transaction.update(clickDocRef, {
          converted: isEarning,
          status,
          commissionAmount: isEarning ? amount : 0,
          updatedAt: FieldValue.serverTimestamp()
        });
      }

      // Update lead accounting
      if (leadSnap && leadSnap.exists && leadDocRef) {
        const lData = leadSnap.data();
        const currentScore = lData?.score || 10;
        const currentConversions = lData?.conversionsCount || 0;
        const currentTotalComm = lData?.totalCommission || 0;

        if (!wasEarning && isEarning) {
          // Transition: pending/reversed -> approved/paid (+50 score, +1 conversion, +amount)
          transaction.update(leadDocRef, {
            score: currentScore + 50,
            conversionsCount: currentConversions + 1,
            totalCommission: Number((currentTotalComm + amount).toFixed(2)),
            updatedAt: FieldValue.serverTimestamp()
          });
        } else if (wasEarning && !isEarning) {
          // Transition: approved/paid -> reversed/pending (-50 score, -1 conversion, -prevAmount)
          transaction.update(leadDocRef, {
            score: Math.max(0, currentScore - 50),
            conversionsCount: Math.max(0, currentConversions - 1),
            totalCommission: Math.max(0, Number((currentTotalComm - prevAmount).toFixed(2))),
            updatedAt: FieldValue.serverTimestamp()
          });
        } else if (wasEarning && isEarning && Math.abs(prevAmount - amount) >= 0.001) {
          // Amount adjustment while remaining approved/paid
          const diff = amount - prevAmount;
          transaction.update(leadDocRef, {
            totalCommission: Math.max(0, Number((currentTotalComm + diff).toFixed(2))),
            updatedAt: FieldValue.serverTimestamp()
          });
        }
      }

      return {
        success: true,
        message: `Transaction ${transactionId} updated from ${prevStatus} to ${status}.`,
        commissionId: commissionDocRef.id,
        isDuplicate: true
      };
    }

    // New Conversion Flow
    let resolvedLeadId = payload.leadId || '';
    let clickSnap = null;
    let clickDocRef = null;

    if (clickId) {
      clickDocRef = db.collection('tracking_clicks').doc(clickId);
      clickSnap = await transaction.get(clickDocRef);
      if (clickSnap && clickSnap.exists) {
        resolvedLeadId = clickSnap.data()?.leadId || resolvedLeadId;
      }
    }

    let leadSnap = null;
    let leadDocRef = null;
    if (resolvedLeadId) {
      leadDocRef = db.collection('leads').doc(resolvedLeadId);
      leadSnap = await transaction.get(leadDocRef);
    }

    // Atomic Writes
    transaction.set(commissionDocRef, {
      transactionId,
      clickId: clickId || '',
      leadId: resolvedLeadId || '',
      network,
      platform: matchedProgram,
      program: matchedProgram,
      amount,
      currency: cleanCurrency,
      status,
      source: 'network_webhook',
      verificationStatus: 'merchant_confirmed',
      date: new Date().toISOString().slice(0, 10),
      rawPayload,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });

    if (clickSnap && clickSnap.exists && clickDocRef) {
      transaction.update(clickDocRef, {
        converted: isEarning,
        commissionAmount: isEarning ? amount : 0,
        commissionId: commissionDocRef.id,
        transactionId,
        network,
        convertedAt: new Date().toISOString(),
        status,
        updatedAt: FieldValue.serverTimestamp()
      });
    }

    if (leadSnap && leadSnap.exists && leadDocRef && isEarning) {
      const leadData = leadSnap.data();
      const currentScore = leadData?.score || 10;
      const currentConversions = leadData?.conversionsCount || 0;
      const currentTotalComm = leadData?.totalCommission || 0;

      transaction.update(leadDocRef, {
        score: currentScore + 50,
        conversionsCount: currentConversions + 1,
        totalCommission: Number((currentTotalComm + amount).toFixed(2)),
        updatedAt: FieldValue.serverTimestamp()
      });
    }

    return {
      success: true,
      message: `Conversion of $${amount.toFixed(2)} (${status}) for ${matchedProgram} (${network}) recorded successfully.`,
      commissionId: commissionDocRef.id,
      isDuplicate: false
    };
  });
}
