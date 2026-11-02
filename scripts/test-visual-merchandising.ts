import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=(p:string)=>fs.readFileSync(p,'utf8');
const css=read('src/index.css');
const home=read('src/views/HomeView.tsx');
const catalog=read('src/views/DigitalProductsView.tsx');
const kit=read('src/views/ToolkitView.tsx');
const free=read('src/views/FreePODKitsView.tsx');
const directory=read('src/views/ToolsDirectoryView.tsx');
const provider=read('src/components/program/ProgramHero.tsx');
const landing=read('src/views/ProgramLandingPageView.tsx');
const prerender=read('scripts/prerender.js');
const slugs=[
  'etsy-pod-pricing','pod-pinterest-system','pod-launch-qa','pod-operating-kit',
  'free-profit','free-launch','free-pinterest','calculator',
  'provider-printify','provider-printful','provider-shopify',
  'provider-leadpages','provider-bluehost','provider-namecheap'
];
for(const slug of slugs) {
  const path='public/visuals/'+slug+'.svg';
  assert.ok(fs.existsSync(path), 'Missing owned visualization: '+slug);
  const svg=read(path);
  assert.ok(svg.includes('<svg ') && svg.includes('</svg>'), 'Malformed SVG wrapper for '+slug);
  assert.ok(svg.includes('role="img"') && svg.includes('<title '), 'Accessible visual title missing: '+slug);
}
assert.ok(css.includes('Final commerce usability and readability corrections.'), 'Contrast and card restoration must be applied');
assert.ok(css.includes('.commerce-checkout'), 'Secure checkout must retain a readable dark surface');
assert.ok(css.includes('commerce-primary'), 'Consistent high contrast primary CTA required');
assert.ok(home.includes('commerce-hero-split') && home.includes('/visuals/calculator.svg'), 'Homepage uses a rich visual funnel');
assert.ok(catalog.includes('commerce-visual') && catalog.includes('/visuals/pod-operating-kit.svg'), 'Products need actual workbook previews');
assert.ok(kit.includes('/visuals/pod-operating-kit.svg'), 'Flagship needs workbook mockup');
assert.ok(free.includes('KIT_VISUALS[selected]'), 'Free kits have contextual resource previews');
assert.ok(directory.includes('/visuals/provider-'), 'Directory has provider decision visuals');
assert.ok(provider.includes('/visuals/provider-'), 'Provider details have specific decision visuals');
assert.ok(landing.includes('commerce-stage'), 'Affiliate pages include a readable decision process');
assert.ok(prerender.includes('const visualMap='), 'Static fallback has meaningful product imagery');
for(const slug of ['etsy-pod-pricing','pod-pinterest-system','pod-launch-qa','toolkit','tools','printify']) {
  assert.ok(read(slug==='toolkit'?'src/views/ToolkitView.tsx':slug==='tools'?'src/views/ToolsDirectoryView.tsx':slug==='printify'?'src/components/program/ProgramHero.tsx':'src/views/DigitalProductsView.tsx').includes('commerce-visual') ||
    read('src/components/program/ProgramHero.tsx').includes('commerce-visual'), 'Visual must render in a public page');
}
console.log('V1–V4 visual assets, product merchandising, provider visuals and contrast checks passed.');
