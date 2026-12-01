import {isLaunchNurture} from './launchNurture.ts';
import crypto from 'node:crypto';
import { FREE_POD_KITS, isFreePodKit, type FreePodKitId } from './freePodKits.ts';

type SmtpConfig = {
  isConfigured: boolean;
  host: string; port: number; secure: boolean;
  user: string; pass: string; from: string;
};
export type LeadDeliveryDeps = {
  smtp: () => Promise<SmtpConfig>;
  send: (smtp: SmtpConfig, message: { from: string; to: string; subject: string; html: string; text: string; messageId: string }) => Promise<void>;
  origin?: string;
  now?: () => number;
};
const getNow = (deps: LeadDeliveryDeps) => deps.now?.() ?? Date.now();
/** Existing custom email sequences retain their per-step delay semantics.
 * The three free-POD sequences express milestone days after signup: 1, 3, 6.
 */
export function nextLeadStepInterval(sequenceId: string, currentDelay: number, nextDelay: number) {
  const isFreeSeries = Object.values(FREE_POD_KITS).some((kit) => kit.sequenceId === sequenceId);
  if (!Number.isFinite(nextDelay) || nextDelay < 0) return 1;
  return (isFreeSeries||isLaunchNurture(sequenceId)||sequenceId==='software-stack-welcome') ? Math.max(0, nextDelay - (Number.isFinite(currentDelay) ? currentDelay : 0)) : nextDelay;
}
const maxAttempts = 5;
const retryMinutes = [15, 60, 240, 1440, 1440];
const textSafe = (value: unknown, max = 120) => String(value ?? '').replace(/[\r\n<>]/g, ' ').trim().slice(0, max);
const escapeHtml = (value: unknown) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export function deliveryJobId(leadId: string, assetId: FreePodKitId, dayIso: string) {
  return crypto.createHash('sha256').update(leadId + ':' + assetId + ':' + dayIso.slice(0,10)).digest('hex');
}

export async function enqueueLeadKitDelivery(db: any, leadId: string, assetId: FreePodKitId, nowMs = Date.now()) {
  if (!db || !isFreePodKit(assetId) || !/^[a-zA-Z0-9_-]{1,180}$/.test(leadId)) throw new Error('Invalid delivery job');
  const date = new Date(nowMs).toISOString();
  const id = deliveryJobId(leadId, assetId, date);
  const ref = db.collection('lead_delivery_jobs').doc(id);
  try {
    await ref.create({
      leadId, assetId, status: 'pending', attempts: 0,
      createdAt: date, updatedAt: date, nextAttemptAt: date,
      processingLockedUntil: 0, lastErrorCode: null,
    });
  } catch (error: any) {
    // One transactional delivery per lead/asset/day, even after a duplicate form post.
    if (error?.code !== 6 && error?.code !== 'already-exists') {
      const existing = await ref.get();
      if (!existing.exists) throw error;
    }
  }
  return id;
}

export function makeDeliveryMessage(input: {
  email: string; name: string; assetId: FreePodKitId; grant: string; unsubscribeToken?: string; origin?: string;
}, jobId: string) {
  const kit = FREE_POD_KITS[input.assetId];
  const origin = input.origin === 'https://resources.bennietay.com'
    ? input.origin : 'https://resources.bennietay.com';
  const url = origin + '/download/' + encodeURIComponent(input.assetId) + '?grant=' + encodeURIComponent(input.grant);
  const name = textSafe(input.name || 'there', 90);
  const title = kit.title;
  const plain = 'Hi ' + name + ',\n\nYour requested free mini-kit is ready:\n' + url +
    '\n\n' + kit.tagline +
    '\n\nThis is the resource you asked for. Promotional tutorials are sent only if you separately opted in.' +
    '\n\nBennie Tay Resources — ' + origin;
  return {
    subject: 'Your free ' + title.replace(/^Free\s+/, '') + ' is ready',
    html: '<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#182844;line-height:1.7">'
      + '<h2>Here is your free mini-kit</h2><p>Hi ' + escapeHtml(name) + ',</p>'
      + '<p>Your requested <b>' + escapeHtml(title) + '</b> contains three editable CSV worksheets, an Excel workbook and a practical guide.</p>'
      + '<p><a style="display:inline-block;padding:14px 20px;background:#2e4788;color:#fff;border-radius:9px;text-decoration:none;font-weight:bold" href="'
      + escapeHtml(url) + '">Download the complete free ZIP</a></p>'
      + '<p style="font-size:13px;color:#59687a">This private download link expires in 30 days. Save your files after downloading. No purchase is required.</p>'
      + '<p style="font-size:13px;color:#59687a">This email delivers only the resource you requested. Promotional tutorials are sent only if you separately opted in.</p>'
      + '<p style="font-size:12px;color:#64748b">Bennie Tay Resources · ' + escapeHtml(origin) + '</p></div>',
    text: plain,
    url,
    messageId: '<pod-kit-' + jobId + '@resources.bennietay.com>',
  };
}
function rejectionCode(error: any) {
  const code = String(error?.code || error?.responseCode || 'smtp_delivery_error');
  return /^[A-Za-z0-9_-]{1,50}$/.test(code) ? code : 'smtp_delivery_error';
}

/** Enforced transaction lease prevents parallel cron runs from sending twice.
 * Each retry receives a fresh random grant; no bearer token is stored in the queue.
 */
export async function processLeadKitDelivery(db: any, jobId: string, deps: LeadDeliveryDeps) {
  if (!db || !/^[a-f0-9]{64}$/.test(jobId)) throw new Error('Invalid delivery job');
  const smtp = await deps.smtp();
  if (!smtp.isConfigured) return { jobId, outcome: 'waiting_for_smtp' as const };

  const jobRef = db.collection('lead_delivery_jobs').doc(jobId);
  const nowMs = getNow(deps);
  const lock = await db.runTransaction(async (tx: any) => {
    const snap = await tx.get(jobRef);
    if (!snap.exists) return null;
    const job = snap.data();
    if (job.status !== 'pending' || Number(job.processingLockedUntil || 0) > nowMs ||
        (Date.parse(job.nextAttemptAt || '') || 0) > nowMs || Number(job.attempts || 0) >= maxAttempts) return null;
    tx.update(jobRef, { processingLockedUntil: nowMs + 5 * 60_000, updatedAt: new Date(nowMs).toISOString() });
    return job;
  });
  if (!lock) return { jobId, outcome: 'not_due' as const };

  const attempts = Number(lock.attempts || 0) + 1;
  const assetId = lock.assetId;
  const leadId = String(lock.leadId || '');
  try {
    if (!isFreePodKit(assetId) || !/^[a-zA-Z0-9_-]{1,180}$/.test(leadId)) throw new Error('invalid_lead_asset');
    const leadSnap = await db.collection('leads').doc(leadId).get();
    const lead = leadSnap.exists ? leadSnap.data() : null;
    if (!lead?.email || !Array.isArray(lead.downloads) || !lead.downloads.includes(assetId)) throw new Error('lead_unavailable');
    const suppression = await db.collection('suppressions').doc(String(lead.email)).get();
    if (suppression.exists) {
      await jobRef.update({
        status: 'suppressed', attempts, updatedAt: new Date(nowMs).toISOString(), processingLockedUntil: 0,
      });
      return { jobId, outcome: 'suppressed' as const };
    }

    const grant = crypto.randomBytes(24).toString('hex');
    const hash = crypto.createHash('sha256').update(grant).digest('hex');
    await db.collection('lead_asset_grants').doc(hash).set({
      leadId, assetId,
      createdAt: new Date(nowMs).toISOString(),
      expiresAt: new Date(nowMs + 30 * 86400_000).toISOString(),
    });
    const message = makeDeliveryMessage({
      email: String(lead.email), name: String(lead.name || ''), assetId, grant, origin: deps.origin,
    }, jobId);
    await deps.send(smtp, { from: smtp.from, to: lead.email, ...message });
    await jobRef.update({
      status: 'sent', attempts, sentAt: new Date(nowMs).toISOString(),
      updatedAt: new Date(nowMs).toISOString(), processingLockedUntil: 0, lastErrorCode: null,
    });
    // Telemetry must never prevent successful email delivery from being recorded.
    try {
      await db.collection('lead_delivery_events').add({
        leadId, assetId, event: 'sent', occurredAt: new Date(nowMs).toISOString(), jobId,
      });
    } catch {}
    return { jobId, outcome: 'sent' as const };
  } catch (error: any) {
    const exhausted = attempts >= maxAttempts;
    await jobRef.update({
      status: exhausted ? 'failed' : 'pending',
      attempts, processingLockedUntil: 0, lastErrorCode: rejectionCode(error),
      nextAttemptAt: new Date(nowMs + retryMinutes[Math.min(attempts - 1, retryMinutes.length - 1)] * 60_000).toISOString(),
      updatedAt: new Date(nowMs).toISOString(),
    });
    return { jobId, outcome: exhausted ? 'failed' as const : 'retry_scheduled' as const };
  }
}

export async function processLeadKitQueue(db: any, deps: LeadDeliveryDeps, limit = 20) {
  if (!db) throw new Error('Database unavailable');
  // Single-field query avoids requiring a new composite Firestore index.
  const snap = await db.collection('lead_delivery_jobs').where('status', '==', 'pending').limit(100).get();
  const nowMs = getNow(deps);
  const due = snap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }))
    .filter((job: any) => (Date.parse(job.nextAttemptAt || '') || 0) <= nowMs && Number(job.processingLockedUntil || 0) <= nowMs)
    .sort((a: any, b: any) => String(a.nextAttemptAt).localeCompare(String(b.nextAttemptAt)))
    .slice(0, Math.max(1, Math.min(limit, 30)));
  // Preserve scheduler headroom even if the provider is slow: at most three
  // bounded SMTP transactions in flight and eight due jobs per cron run.
  const currentConfig = await deps.smtp();
  if (!currentConfig.isConfigured) {
    return { examined: due.length, sent: 0, retryScheduled: 0, failed: 0, waitingForSmtp: true };
  }
  let sent = 0, scheduled = 0, failed = 0;
  for (let i = 0; i < due.length; i += 3) {
    const batch = due.slice(i, i + 3);
    const results = await Promise.all(batch.map((job) => processLeadKitDelivery(db, job.id, deps)));
    for (const result of results) {
      if (result.outcome === 'sent') sent++;
      if (result.outcome === 'retry_scheduled') scheduled++;
      if (result.outcome === 'failed') failed++;
    }
  }
  return { examined: due.length, sent, retryScheduled: scheduled, failed, waitingForSmtp: false };
}

export async function getLeadDeliveryHealth(db: any, deps: Pick<LeadDeliveryDeps, 'smtp'>) {
  const states = ['pending', 'sent', 'failed', 'suppressed'] as const;
  const counts: Record<string, number> = {};
  for (const status of states) {
    const result = await db.collection('lead_delivery_jobs').where('status', '==', status).limit(500).get();
    counts[status] = result.size ?? result.docs?.length ?? 0;
  }
  const config = await deps.smtp();
  return {
    smtpConfigured: config.isConfigured,
    counts,
    note: 'Counts reflect up to 500 jobs per status. A free kit is always available in the signup browser, even when SMTP is unavailable.',
  };
}
