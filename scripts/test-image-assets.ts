import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DIGITAL_PRODUCTS } from '../src/data/digitalProducts.ts';
const root=path.resolve('dist');
const slugs=[...DIGITAL_PRODUCTS.map(p=>p.slug),'pod-operating-kit'];
const kits=['print-on-demand','ecommerce','website','kdp','automation'];
const expected=[...slugs.flatMap(s=>['product-previews/'+s+'.svg','product-previews/'+s+'-dashboard.svg']),...kits.flatMap(s=>['images/launch-kits/'+s+'.svg',...[1,2,3].map(i=>'marketing/launch-'+s+'-'+i+'.svg')]),'images/editorial/field-guide-hero.jpg','images/editorial/field-guide-worktable.jpg','images/image-unavailable.svg','favicon.svg',...['image','image-default','printify','printful','shopify','leadpages','bluehost','namecheap'].map(s=>'og-'+s+'.png')];
function verifyAsset(relative:string){
 const file=path.resolve(root,relative);
 assert.ok(file.startsWith(root+path.sep),'Invalid image path '+relative);
 assert.ok(fs.existsSync(file),'Missing image: '+relative);
 const b=fs.readFileSync(file);
 assert.ok(b.length>50,'Empty or truncated image: '+relative);
 if(relative.endsWith('.svg')){
   const s=b.toString('utf8').trim();
   assert.ok(s.includes('<svg')&&s.includes('http://www.w3.org/2000/svg'),'Invalid SVG '+relative);
   assert.ok(s.endsWith('</svg>'),'Truncated SVG '+relative);
 }else if(relative.endsWith('.png'))assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a','Invalid PNG '+relative);
 else if(relative.endsWith('.jpg')||relative.endsWith('.jpeg'))assert.equal(b.subarray(0,2).toString('hex'),'ffd8','Invalid JPEG '+relative);
}
for(const p of expected)verifyAsset(p);
console.log('Verified '+expected.length+' production image assets');
