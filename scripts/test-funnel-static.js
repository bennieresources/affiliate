import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const html = (slug) => readFileSync(path.join('dist', slug, 'index.html'), 'utf8');
const home = readFileSync('dist/index.html', 'utf8');

assert.match(home, /href="\/products"/, 'Crawler-visible homepage promotes workbooks');
assert.match(home, /href="\/tools"/, 'Crawler-visible homepage promotes software comparisons');
assert.match(home, /POD seller workbooks and independent software comparisons/, 'Homepage segment intent matches the interactive UI');
assert.doesNotMatch(home, /Request implementation review|Explore implementation help/, 'Homepage never diverts buyer to agency');
const catalog = html('products');
for (const slug of ['etsy-pod-pricing','pod-pinterest-system','pod-launch-qa']) {
  assert.match(catalog, new RegExp('href="/products/'+slug+'"'), 'Catalog links '+slug);
  const detail = html('products/'+slug);
  assert.match(detail, /product-checkout/, 'Product has checkout destination');
  assert.doesNotMatch(detail, /href="\/services"/, 'Product route cannot cross-sell agency');
}
assert.match(html('toolkit'), /href="\/toolkit#kit-checkout"/, 'Flagship focuses on purchase');
assert.doesNotMatch(html('toolkit'), /href="\/services"/, 'Flagship does not cross-sell agency');
for (const slug of ['printify','printful','shopify','leadpages','bluehost','namecheap']) {
  const page = html(slug);
  assert.match(page, new RegExp('href="/go/'+slug+'"'), 'Provider route is gated by first-party referral: '+slug);
  assert.match(page, /Compare alternatives/, 'Provider has contextual comparison fallback');
  assert.doesNotMatch(page, /href="\/toolkit"|href="\/services"/, 'Provider route has no cross-funnel distractions');
}
assert.match(html('tools'), /href="\/printify"/, 'Directory links relevant providers');
assert.doesNotMatch(html('tools'), /href="\/free-pod-resources"/, 'Directory does not divert to unrelated opt-in');
console.log('Crawler-visible affiliate and paid product funnels verified.');
