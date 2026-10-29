import assert from 'node:assert/strict';
import { savePromotionCampaign, transitionPromotionCampaign, promotionDestination } from '../server/promotionStudio.ts';

class MemoryDB {
  collections = new Map<string, Map<string, any>>();
  collection(name: string) {
    if (!this.collections.has(name)) this.collections.set(name, new Map());
    const table = this.collections.get(name)!;
    return {
      doc: (id: string) => ({
        get: async () => ({ exists: table.has(id), data: () => table.get(id) }),
        id,
        _table: table,
      }),
      get: async () => ({ docs: [...table.entries()].map(([id, value]) => ({ id, data: () => value })) }),
    };
  }
  async runTransaction(work: (tx: any) => Promise<void>) {
    await work({
      get: async (ref: any) => ({ exists: ref._table.has(ref.id), data: () => ref._table.get(ref.id) }),
      set: (ref: any, value: any) => { ref._table.set(ref.id, value); },
    });
  }
}

const db = new MemoryDB();
db.collections.set('clickbank_offers', new Map([['approved-product', {
  network: 'clickbank', status: 'active', accountNickname: 'bennietayh',
  hopLink: 'https://hop.clickbank.net/?affiliate=bennietayh&vendor=vendor',
  approvalStatus: 'approved',
  approvalEvidence: { source: 'network_dashboard', reference: 'Approval ref 123', verifiedAt: '2026-10-27T00:00:00Z', reverifyAt: '2027-01-25T00:00:00Z' },
  sourceEvidence: [{ url: 'https://vendor.example/terms', verifiedAt: '2026-10-27T00:00:00Z' }],
  dateLastVerified: '2026-10-27T00:00:00Z', termsVerifiedAt: '2026-10-27T00:00:00Z', linkVerifiedAt: '2026-10-27T00:00:00Z', complianceFlags: [],
}]]));

const input = { id: 'fall-business-tools', offerSlug: 'approved-product', title: 'A practical guide', channel: 'pinterest', audienceIntent: 'Small business owners comparing workflow tools', promotionalAngle: 'A checklist for comparing tools against your process before paying.', creative: 'Before choosing a tool, write down the repetitive work you want to reduce. Compare setup time, support and billing terms. Use this checklist to decide what to test before subscribing.', cta: 'View comparison', plannedAt: '2026-11-01T00:00:00Z' };
const draft = await savePromotionCampaign(db as any, input, 'admin', new Date('2026-10-28T00:00:00Z'));
assert.equal(draft.status, 'draft');
assert.match(promotionDestination(draft), /^\/go\/approved-product\?/);
await assert.rejects(() => savePromotionCampaign(db as any, { ...input, id: 'stale', offerSlug: 'unknown-product' }), /not eligible/);
const approved = await transitionPromotionCampaign(db as any, draft.id, 'approved', 'admin', '', new Date('2026-10-28T00:00:00Z'));
assert.equal(approved.status, 'approved');
await assert.rejects(() => transitionPromotionCampaign(db as any, draft.id, 'published', 'admin', 'http://bad.test', new Date('2026-10-28T00:00:00Z')), /HTTPS/);
const published = await transitionPromotionCampaign(db as any, draft.id, 'published', 'admin', 'https://pinterest.com/pin/123456/', new Date('2026-10-28T00:00:00Z'));
assert.equal(published.actualPublishedUrl, 'https://pinterest.com/pin/123456/');
await assert.rejects(() => savePromotionCampaign(db as any, { ...input, revision: published.revision }, 'admin', new Date('2026-10-28T00:00:00Z')), /locked/);
console.log('Promotion Studio approval, tracked handoff, publication proof and locking tests passed.');
