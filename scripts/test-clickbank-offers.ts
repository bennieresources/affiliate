import assert from 'node:assert/strict';
import { appendClickBankTrackingParameters, canUseClickBankOfferForPromotion, normalizeClickBankOfferInput, selectClickBankClickParameter, validateClickBankHopLink } from '../server/clickbankOffers.ts';

const now = new Date('2026-10-28T00:00:00.000Z');
const validLink = 'https://hop.clickbank.net/?affiliate=bennietayh&vendor=samplevendor';
assert.equal(validateClickBankHopLink(validLink).valid, true);
assert.equal(validateClickBankHopLink('https://hop.clickbank.net.evil.invalid/?affiliate=x').valid, false);
assert.equal(validateClickBankHopLink('http://hop.clickbank.net/?affiliate=x').valid, false);
assert.equal(validateClickBankHopLink('https://hop.clickbank.net/?affiliate=a&affiliate=b').valid, false);

const tracked = appendClickBankTrackingParameters(validLink, { unique_aff_sub1: 'clk_clickbank_123', traffic_source: 'site', campaign: 'fall' });
const trackedUrl = new URL(tracked);
assert.equal(trackedUrl.searchParams.get('affiliate'), 'bennietayh');
assert.equal(trackedUrl.searchParams.get('unique_aff_sub1'), 'clk_clickbank_123');
assert.equal(trackedUrl.searchParams.get('traffic_source'), 'site');
assert.equal(trackedUrl.searchParams.getAll('affiliate').length, 1);
assert.equal(selectClickBankClickParameter('https://hop.clickbank.net/?unique_aff_sub1=preserve'), 'unique_aff_sub2');
assert.throws(() => selectClickBankClickParameter('https://hop.clickbank.net/?unique_aff_sub1=1&unique_aff_sub2=2&unique_aff_sub3=3&unique_aff_sub4=4&unique_aff_sub5=5'), /all ClickBank unique attribution slots/);

const base: any = {
  slug: 'sample-offer', name: 'Sample Offer', vendor: 'Sample Vendor', category: 'online-business', accountNickname: 'bennietayh',
  officialLandingPage: 'https://vendor.example/product', hopLink: validLink, status: 'research_candidate',
  scoreBreakdown: { audienceFit: 100, productCredibility: 20 }, sourceEvidence: [],
};
const candidate = normalizeClickBankOfferInput(base, now);
assert.equal(candidate.score, 45, 'scores are clamped to configured category weights');
assert.equal(candidate.status, 'research_candidate');
assert.throws(() => normalizeClickBankOfferInput({ ...base, status: 'active' }, now), /Seller approval evidence/);

const approved = normalizeClickBankOfferInput({
  ...base, status: 'active', approvalStatus: 'approved',
  approvalEvidence: { source: 'network_dashboard', reference: 'CB approval 12345', verifiedAt: '2026-10-27T00:00:00.000Z', reverifyAt: '2027-01-25T00:00:00.000Z' },
  dateLastVerified: '2026-10-27T00:00:00.000Z', termsVerifiedAt: '2026-10-27T00:00:00.000Z',
  linkVerifiedAt: '2026-10-27T00:00:00.000Z',
  sourceEvidence: [{ url: 'https://vendor.example/terms', title: 'Current Terms', claim: 'Affiliate terms for this product', verifiedAt: '2026-10-27T00:00:00.000Z', confidence: 'high' }],
}, now);
assert.equal(canUseClickBankOfferForPromotion(approved, now).eligible, true);
assert.equal(canUseClickBankOfferForPromotion({ ...approved, accountNickname: 'someoneelse' }, now).reason, 'hoplink_affiliate_mismatch');
assert.equal(canUseClickBankOfferForPromotion({ ...approved, status: 'paused' }, now).eligible, false);
assert.equal(canUseClickBankOfferForPromotion({ ...approved, complianceFlags: ['critical: prohibited claim'] }, now).eligible, false);
console.log('ClickBank offer validation, scoring, approval gates, and HopLink attribution tests passed.');
