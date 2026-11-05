// Protect the primary seller-to-merchant funnel in the production build.
// Uses local static artifacts and source assertions; never triggers real merchant clicks.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const load = (path) => readFileSync(path, 'utf8');
const printify = load('dist/printify/index.html');
const printful = load('dist/printful/index.html');
const shopify = load('dist/shopify/index.html');
const comparison = load('dist/printify-vs-printful/index.html');
const comparisonClient = load('src/views/ProviderComparisonView.tsx');
const home = load('src/views/HomeView.tsx');
const calculator = load('src/views/PODProfitCalculatorView.tsx');
const recommendation = load('src/components/program/ProgramRecommendation.tsx');

for (const [name, html, phrases] of [
  ['Printify', printify, ['third-party provider model', 'full landed cost', 'optional paid plan']],
  ['Printful', printful, ['fulfillment route', 'branding actually requires', 'customer-service and returns']],
  ['Shopify', shopify, ['standalone store', 'platform and operational expenses', 'customer acquisition plan']]
]) {
  assert.match(html, /data-static-page="true"/, name + ' must have server-visible fallback');
  assert.match(html, /rel="canonical"/, name + ' must have a canonical');
  assert.match(html, /application\/ld\+json/, name + ' must have structured data');
  for (const phrase of phrases) assert.ok(html.toLowerCase().includes(phrase.toLowerCase()), name + ' missing: ' + phrase);
  assert.ok(html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length > 400, name + ' lacks substantive decision guidance');
}

assert.ok(comparison.toLowerCase().includes('fulfillment models'), 'Comparison must be crawlable');
assert.ok(comparisonClient.includes('usePartnerAvailability'), 'Comparison CTA must consult live referral status');
assert.ok(comparisonClient.includes('getEffectiveToolUrl'), 'Active referrals must use internal tracked redirects');
assert.ok(comparisonClient.includes("trackMeasurementEvent('affiliate_click'"), 'Attribution measurement must be explicit');
assert.ok(comparisonClient.includes('provider-comparison-decision'), 'Comparison links need a source placement');
assert.ok(comparisonClient.includes('official website'), 'Unconfigured referrals must have official fallback');
assert.ok(!home.includes('clickBankOfferCards'), 'Homepage should not place unrelated marketplace offers above the seller journey');
assert.ok(home.includes('/printify-vs-printful') && home.includes('/pod-profit-calculator') && home.includes('/products/etsy-pod-pricing'), 'Homepage should connect free and paid resources');
assert.ok(calculator.includes('next-supplier-step'), 'Calculator should lead to the provider decision');
assert.ok(!recommendation.includes('Tested Practical Stack'), 'Do not assert firsthand testing without evidence');
console.log('Monetization funnel, seller guidance and disclosure regression checks passed.');
