import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { DIGITAL_PRODUCTS } from '../src/data/digitalProducts.ts';
const root=path.resolve('dist');
const slugs=[...DIGITAL_PRODUCTS.map(p=>p.slug),'pod-operating-kit'];
const kits=['print-on-demand','ecommerce','website','kdp','automation'];
const editorial=['pod-pillar','printify-review','printify-tutorial','etsy-printify','canva-to-printify','best-products','etsy-pricing','creator-tools','website-stack'].map(s=>'images/editorial/'+s+'-v2.svg');
const expected=[...editorial,...slugs.flatMap(s=>['product-previews/'+s+'.svg','product-previews/'+s+'-dashboard.svg']),...kits.flatMap(s=>['images/launch-kits/'+s+'.svg',...[1,2,3].map(i=>'marketing/launch-'+s+'-'+i+'.svg')]),'images/editorial/field-guide-hero.jpg','images/editorial/field-guide-worktable.jpg','images/image-unavailable.svg','favicon.svg',...['image','image-default','printify','printful','shopify','leadpages','bluehost','namecheap'].map(s=>'og-'+s+'.png')];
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
// These are the exact generated RGB, filter-zero social PNGs. Reject the old
// empty gradient artwork by requiring a meaningful palette and contrast in its centre.
for(const file of expected.filter(p=>p.startsWith('og-'))){
 const b=fs.readFileSync(path.join(root,file)),chunks:Buffer[]=[];
 for(let i=8;i+12<=b.length;){const n=b.readUInt32BE(i),type=b.toString('ascii',i+4,i+8);if(type==='IDAT')chunks.push(b.subarray(i+8,i+8+n));i+=12+n;}
 const raw=zlib.inflateSync(Buffer.concat(chunks)),w=b.readUInt32BE(16),h=b.readUInt32BE(20);
 assert.equal(raw.length,h*(1+w*3));
 const colors=new Set<string>();let min=255,max=0;
 for(let y=120;y<h-90;y+=5)for(let x=120;x<w-90;x+=5){const k=y*(1+w*3)+1+x*3,r=raw[k],g=raw[k+1],bl=raw[k+2];colors.add([r>>4,g>>4,bl>>4].join(','));const lum=(r+g+bl)/3;min=Math.min(min,lum);max=Math.max(max,lum);}
 assert.ok(colors.size>=8&&max-min>=100,file+' visually empty social artwork');
}
for(const file of editorial){const svg=fs.readFileSync(path.join(root,file),'utf8');assert.ok(svg.includes('INDEPENDENT EDITORIAL ILLUSTRATION')&&svg.includes('<polygon')&&svg.length>2500,file+' missing subject illustration');}
console.log('Verified '+expected.length+' production image assets');
