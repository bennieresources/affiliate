import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
const dist=path.resolve('dist');
const manifest=JSON.parse(fs.readFileSync(path.join(dist,'.vite','manifest.json'),'utf8'));
const entry=Object.keys(manifest).find(k=>manifest[k].isEntry&&manifest[k].file.endsWith('.js'));
assert.ok(entry,'Application JS entry missing');
const visit=(key,seen)=>{if(seen.has(key))return;seen.add(key);const node=manifest[key];assert.ok(node,'Missing manifest node: '+key);for(const imp of node.imports||[])visit(imp,seen);};
const initial=new Set();visit(entry,initial);
const files=[...new Set([...initial].map(k=>manifest[k].file).filter(x=>x.endsWith('.js')))];
const size=f=>fs.readFileSync(path.join(dist,f));
const main=size(manifest[entry].file),raw=files.reduce((n,f)=>n+size(f).length,0),gzip=files.reduce((n,f)=>n+gzipSync(size(f)).length,0);
console.log('Performance budget: entry '+main.length+' bytes; initial JS '+raw+' bytes, '+gzip+' gzip bytes; '+files.length+' initial chunks.');
assert.ok(main.length<=500000,'Entry chunk exceeds 500 KB');
assert.ok(gzip<=220000,'Initial static JavaScript exceeds 220 KB gzip');
for(const route of ['src/views/MarketplaceView.tsx','src/views/CommercialCalculatorsView.tsx','src/views/AdminView.tsx','src/components/admin/AdminAuth.tsx','src/components/common/SearchModal.tsx','src/views/ArticleView.tsx']){assert.ok(manifest[route]?.isDynamicEntry,'Missing dynamic route '+route);assert.ok(!initial.has(route),'Route eagerly loaded: '+route);}
const css=[...new Set([...initial].flatMap(k=>manifest[k].css||[]))];const cssGzip=css.reduce((n,f)=>n+gzipSync(size(f)).length,0);console.log('Initial CSS gzip: '+cssGzip+' bytes');assert.ok(cssGzip<=40000,'Initial CSS exceeds 40 KB gzip');
console.log('PASS initial bundle budgets and lazy routes');
