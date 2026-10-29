import { canUseClickBankOfferForPromotion, getClickBankOffer } from './clickbankOffers.ts';

export const PROMOTION_CHANNELS = ['website', 'seo', 'pinterest', 'facebook', 'linkedin', 'x', 'email'] as const;
export type PromotionChannel = typeof PROMOTION_CHANNELS[number];
export type PromotionStatus = 'draft' | 'approved' | 'published' | 'paused';

const clean = (value: unknown, max = 500) => String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const validSlug = (value: unknown) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(value || ''));

export async function listPromotionCampaigns(db: any) {
  const snap = await db.collection('promotion_campaigns').get();
  return (snap.docs || []).map((doc: any) => ({ ...doc.data(), id: doc.id })).sort((a: any, b: any) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

export async function savePromotionCampaign(db: any, input: any, actor = 'admin', now = new Date()) {
  const id = clean(input?.id, 80).toLowerCase();
  if (!validSlug(id)) throw new Error('Campaign ID must be a lowercase slug.');
  const offerSlug = clean(input?.offerSlug, 80).toLowerCase();
  if (!validSlug(offerSlug)) throw new Error('Select an active ClickBank offer.');
  const channel = PROMOTION_CHANNELS.includes(input?.channel) ? input.channel as PromotionChannel : null;
  if (!channel) throw new Error('Choose a supported campaign channel.');
  const title = clean(input?.title, 180);
  const audienceIntent = clean(input?.audienceIntent, 500);
  const promotionalAngle = clean(input?.promotionalAngle, 800);
  const creative = clean(input?.creative, 5000);
  const cta = clean(input?.cta, 160);
  if (!title || !audienceIntent || promotionalAngle.length < 20 || creative.length < 80 || !cta) {
    throw new Error('Add a title, audience intent, specific angle, useful creative (80+ characters), and CTA.');
  }
  const offer = await getClickBankOffer(db, offerSlug);
  const readiness = canUseClickBankOfferForPromotion(offer, now);
  if (!readiness.eligible) throw new Error(`Selected offer is not eligible for promotion (${readiness.reason}).`);
  const plannedAt = input?.plannedAt && Number.isFinite(Date.parse(input.plannedAt)) ? new Date(input.plannedAt).toISOString() : '';
  const articleSlug = clean(input?.articleSlug, 120).toLowerCase();
  if (articleSlug && !validSlug(articleSlug)) throw new Error('Article association must be a valid slug.');
  const ref = db.collection('promotion_campaigns').doc(id);
  let saved: any;
  await db.runTransaction(async (tx: any) => {
    const snap = await tx.get(ref);
    const prior = snap.exists ? snap.data() : null;
    const expected = Number(input?.revision || 0);
    if ((prior?.revision || 0) !== expected) throw new Error('Campaign changed since it was loaded. Refresh and retry.');
    if (prior?.status === 'published') throw new Error('Published campaign records are locked; create a revision as a new campaign.');
    const record = {
      id, offerSlug, title, channel, audienceIntent, promotionalAngle, creative, cta, articleSlug, plannedAt,
      status: prior?.status || 'draft', revision: expected + 1,
      createdAt: prior?.createdAt || now.toISOString(), updatedAt: now.toISOString(), updatedBy: clean(actor, 200) || 'admin',
      actualPublishedUrl: prior?.actualPublishedUrl || '',
    };
    tx.set(ref, record);
    tx.set(db.collection('promotion_campaign_audit').doc(`${id}_${record.revision}`), {
      id, revision: record.revision, action: prior ? 'updated' : 'created', actor: record.updatedBy, at: record.updatedAt, status: record.status,
    });
    saved = record;
  });
  return saved;
}

export async function transitionPromotionCampaign(db: any, id: string, nextStatus: PromotionStatus, actor = 'admin', actualPublishedUrl = '', now = new Date()) {
  if (!['draft', 'approved', 'published', 'paused'].includes(nextStatus)) throw new Error('Unknown campaign status.');
  const ref = db.collection('promotion_campaigns').doc(id);
  let saved: any;
  await db.runTransaction(async (tx: any) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new Error('Campaign not found.');
    const prior = snap.data();
    const allowed: Record<PromotionStatus, PromotionStatus[]> = { draft: ['approved'], approved: ['paused', 'published'], published: ['paused'], paused: ['approved'] };
    if (!allowed[prior.status as PromotionStatus]?.includes(nextStatus)) throw new Error(`Cannot move campaign from ${prior.status} to ${nextStatus}.`);
    const offer = await getClickBankOffer(db, prior.offerSlug);
    if (!canUseClickBankOfferForPromotion(offer, now).eligible) throw new Error('Offer is no longer eligible for promotion.');
    let publishedUrl = prior.actualPublishedUrl || '';
    if (nextStatus === 'published') {
      if (prior.channel === 'website' || prior.channel === 'seo') {
        if (!/^\/(?:learn|offers)\/[a-z0-9-]+\/?$/.test(actualPublishedUrl)) throw new Error('Enter the actual published website URL path.');
        publishedUrl = actualPublishedUrl;
      } else {
        let parsed: URL;
        try { parsed = new URL(actualPublishedUrl); } catch { throw new Error('Enter the actual published HTTPS URL as publication proof.'); }
        if (parsed.protocol !== 'https:' || parsed.username || parsed.password) throw new Error('Publication proof must be an HTTPS URL without credentials.');
        publishedUrl = parsed.toString();
      }
    }
    const updated = { ...prior, status: nextStatus, actualPublishedUrl: publishedUrl, revision: Number(prior.revision || 0) + 1, updatedAt: now.toISOString(), updatedBy: clean(actor, 200) || 'admin' };
    tx.set(ref, updated);
    tx.set(db.collection('promotion_campaign_audit').doc(`${id}_${updated.revision}`), { id, revision: updated.revision, action: 'status_changed', actor: updated.updatedBy, at: updated.updatedAt, from: prior.status, to: nextStatus, actualPublishedUrl: publishedUrl });
    saved = updated;
  });
  return saved;
}

export function promotionDestination(campaign: any) {
  const params = new URLSearchParams({ pos: `campaign_${campaign.id}`, traffic_source: campaign.channel, campaign: campaign.id, creative: campaign.id });
  return `/go/${encodeURIComponent(campaign.offerSlug)}?${params.toString()}`;
}
