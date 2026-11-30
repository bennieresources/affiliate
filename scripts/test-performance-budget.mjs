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
// Manifest keys are not guaranteed to be source filenames (Rollup may
// assign facade or shared chunk keys). Check the actual output file and
// reachability through dynamic edges, not an optional manifest property.
const reachable=new Set();
function walk(key){if(reachable.has(key))return;reachable.add(key);const node=manifest[key];assert.ok(node,'Missing manifest node: '+key);for(const next of [...(node.imports||[]),...(node.dynamicImports||[])])walk(next);}
walk(entry);
for(const name of ['MarketplaceView','CommercialCalculatorsView','AdminView','AdminAuth','SearchModal','ArticleView']){
 const candidates=Object.keys(manifest).filter(k=>manifest[k].file.split('/').pop().startsWith(name+'-')&&manifest[k].file.endsWith('.js'));
 assert.ok(candidates.length>0,'Missing emitted route '+name);
 assert.ok(candidates.some(k=>reachable.has(k)),'Route is not reachable from the entry: '+name);
 assert.ok(candidates.every(k=>!files.includes(manifest[k].file)),'Route eagerly loaded: '+name);
}
assert.ok(files.every(f=>!/\/(charts|firebaseClient|AdminView)-/.test(f)),'Heavy admin or chart code in initial dependency chain');

const css=[...new Set([...initial].flatMap(k=>manifest[k].css||[]))];const cssGzip=css.reduce((n,f)=>n+gzipSync(size(f)).length,0);console.log('Initial CSS gzip: '+cssGzip+' bytes');assert.ok(cssGzip<=40000,'Initial CSS exceeds 40 KB gzip');
console.log('PASS initial bundle budgets and lazy routes');
