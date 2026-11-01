import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const home = read('src/views/HomeView.tsx');
const products = read('src/views/DigitalProductsView.tsx');
const flagship = read('src/views/ToolkitView.tsx');
const free = read('src/views/FreePODKitsView.tsx');
const tools = read('src/views/ToolsDirectoryView.tsx');
const provider = read('src/views/ProgramLandingPageView.tsx');
const article = read('src/views/ArticleView.tsx');
const calculator = read('src/views/PODProfitCalculatorView.tsx');
const services = read('src/views/ServicesView.tsx');

for (const lane of ['/products', '/tools']) {
  assert.ok(home.includes(`href="${lane}"`), 'Homepage must offer clear intent choice: ' + lane);
}
assert.ok(products.includes('DIGITAL_PRODUCTS.map'), 'Product catalog must expose distinct SKU choices');
assert.ok(products.includes('getDigitalProductBySlug'), 'Each focused workbook must get its own sales page');
assert.ok(products.includes("'/api/revenue/checkout'"), 'Product buy action must use authenticated server checkout');
assert.ok(flagship.includes("'/api/revenue/status'"), 'Flagship must check checkout availability');
assert.ok(flagship.includes('api/revenue/download'), 'Flagship delivery must use verified server endpoint');
assert.ok(calculator.includes("'/products/etsy-pod-pricing'"), 'Free calculator should send pricing intent to one relevant paid SKU');
assert.ok(free.includes('paidNextStep'), 'Free kits must map each intent to a specific product');
assert.ok(free.includes('{downloadUrl && <section'), 'The free download must come before the optional upgrade');
assert.ok(!tools.includes('<ServiceCTA'), 'Affiliate directory should not cross-sell unrelated agency services');
assert.ok(!tools.includes('<LeadMagnetsSection'), 'Affiliate directory should not divert visitors into unrelated lead capture');
assert.ok(tools.includes('<MerchantOutboundLink program={prog} />'), 'Directory must offer trusted merchant visits');
assert.ok(provider.includes('getEffectiveToolUrl'), 'Provider guide must use tracked outbound path');
assert.ok(!provider.includes('<ServiceCTA'), 'Provider pages should not cross-sell agency work');
assert.ok(!provider.includes('<LeadMagnetsSection'), 'Provider pages should not divert into free-kit capture');
assert.ok(article.includes('pricingArticle &&'), 'Pricing-article offers should be product specific');
assert.ok(article.includes('!pricingArticle && guide.primaryToolSlug'), 'Other product/setup articles should recommend relevant software');
assert.ok(services.includes("'/api/service-applications'"), 'Service form uses separately measured qualified enquiry endpoint');
const vercel = JSON.parse(read('vercel.json'));
for (const segment of ['leads', 'contact', 'service-applications']) {
  assert.ok(vercel.rewrites.some((route: any) =>
    route.source === '/api/' + segment && route.destination === '/api/route?forward=' + segment
  ), 'Must forward successful monetization form submissions: ' + segment);
}
console.log('Distinct product and affiliate conversion funnels passed regression checks.');
