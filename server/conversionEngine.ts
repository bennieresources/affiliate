import { FieldValue } from 'firebase-admin/firestore';
import { programsRegistry } from '../src/config/programsConfig.ts';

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
  return `${fallbackPrefix}_${Date.now()}`;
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
  return clickId;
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
    const currency = (data.Currency || data.currency || 'USD').toUpperCase();
    const rawState = (data.State || data.state || data.Status || data.status || 'APPROVED').toUpperCase();
    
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
    const currency = (data.currency || 'USD').toUpperCase();
    const action = (data.action || data.status || data.State || 'sale').toLowerCase();
    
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
    const currency = (data.currency || 'USD').toUpperCase();
    const actionStatus = (data.actionStatus || data.status || data.state || 'closed').toLowerCase();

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
  const currency = (data.currency || 'USD').toUpperCase();
  const statusStr = (data.status || data.state || 'approved').toLowerCase();
  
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
  const isEarning = isEarningStatus(status);

  // Verify program exists or match against known slugs
  let matchedProgram = programSlug;
  const knownSlugs = Object.keys(programsRegistry);
  const foundSlug = knownSlugs.find(s => programSlug.includes(s) || s.includes(programSlug));
  if (foundSlug) {
    matchedProgram = foundSlug;
  }

  const commissionDocRef = db.collection('commissions').doc(`tx_${transactionId}`);

  // Run atomic Firestore transaction
  return await db.runTransaction(async (transaction: any) => {
    const commSnap = await transaction.get(commissionDocRef);

    if (commSnap.exists) {
      const prevData = commSnap.data();
      const prevStatus = prevData?.status || 'pending';
      const prevAmount = typeof prevData?.amount === 'number' ? prevData.amount : (parseFloat(prevData?.amount) || amount);
      const assocLeadId = prevData?.leadId || '';
      const assocClickId = prevData?.clickId || clickId || '';
      const wasEarning = isEarningStatus(prevStatus);

      // Check if this is a strict duplicate (same status and same amount)
      if (prevStatus === status && Math.abs(prevAmount - amount) < 0.001) {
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
        currency,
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
      currency,
      status,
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
