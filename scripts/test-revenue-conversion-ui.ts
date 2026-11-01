import fs from 'node:fs';
import assert from 'node:assert/strict';

const read = (path: string) => fs.readFileSync(path, 'utf8');
const tracking = read('src/services/trackingService.ts');
const legacyTracking = read('src/utils/tracking.ts');
const kit = read('src/views/ToolkitView.tsx');
const mini = read('src/views/DigitalProductsView.tsx');
const free = read('src/views/FreePODKitsView.tsx');
const services = read('src/views/ServicesView.tsx');
const seo = read('src/components/common/SeoHead.tsx');
const tools = read('src/views/ToolsDirectoryView.tsx');
const header = read('src/components/layout/Header.tsx');

assert.match(tracking, /consent !== 'accepted' \|\| typeof window\.gtag !== 'function'/, 'GA4 conversions require consent and analytics');
assert.match(tracking, /sessionStorage\.getItem\(key\)/, 'purchase events are deduplicated');
assert.match(tracking, /isPrivateDeliveryPage\(\)/, 'private download URLs are excluded from analytics');
assert.match(tracking, /fingerprint >>> 0/, 'storage key stores hashed rather than raw session ID');
assert.doesNotMatch(kit, /transaction_id:\s*sessionId/, 'flagship never sends download session ID to third parties');
assert.doesNotMatch(mini, /transaction_id:\s*sessionId/, 'mini products never send download session ID to third parties');

assert.match(tracking, /!\/\(email\|name\|address\|phone\|token\|secret\|session_id\|transaction_id\)\/i\.test\(key\)/, 'sensitive fields are rejected');
assert.match(legacyTracking, /localStorage\.getItem\('cookie-consent'\) === 'accepted'/, 'legacy analytics honors consent');

for (const [page, source] of [['flagship', kit], ['mini products', mini]] as const) {
  assert.match(source, /trackConversion\('begin_checkout'/, page + ' checkout tracking');
  assert.match(source, /trackConversion\('purchase'/, page + ' verified purchase tracking');
  assert.match(source, /statusLoading/, page + ' payment readiness feedback');
  assert.match(source, /api\/revenue\/receipt/, page + ' server receipt verification');
}
assert.match(kit, /data\.productId !== 'pod-operating-kit'/, 'flagship must verify purchased SKU');
assert.match(mini, /data\.productId!==product\.id/, 'mini-product receipt must verify purchased SKU');
assert.match(free, /trackConversion\('lead_submitted'/, 'free resources emit completed lead event');
assert.match(services, /trackConversion\('service_enquiry_submitted'/, 'services emit successful enquiry event');
assert.match(services, /role="alert"/, 'service form errors are accessible');
assert.match(seo, /noindex \? 'noindex,nofollow' : 'index,follow'/, 'robots meta is reset when navigating');
assert.match(seo, /twitter:image/, 'social image fallback is present');
assert.match(tools, /No matching tools yet/, 'filtered tools have useful empty state');
assert.match(header, /aria-expanded=\{mobileMenuOpen\}/, 'mobile nav announces expanded state');

console.log('Revenue, conversion, metadata and accessibility regression checks passed.');
