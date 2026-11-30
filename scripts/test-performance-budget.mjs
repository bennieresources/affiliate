import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
const dist=path.resolve('dist');
const graph=JSON.parse(fs.readFileSync(path.join(dist,'.vite','release-graph.json'),'utf8'));
const chunks=new Map(graph.map(c=>[c.file,c]));
const roots=graph.filter(c=>c.entry);
assert.equal(roots.length,1,'Expected a single public application entry');
const entry=roots[0].file;
function visit(file,seen,includeDynamic=false){
 if(seen.has(file))return;
 const node=chunks.get(file);assert.ok(node,'Missing emitted chunk: '+file);seen.add(file);
 for(const next of [...node.imports,...(includeDynamic?node.dynamicImports:[])])if(chunks.has(next))visit(next,seen,includeDynamic);
}
const initial=new Set(),reachable=new Set();visit(entry,initial);visit(entry,reachable,true);
const size=file=>fs.readFileSync(path.join(dist,file));
const main=size(entry).length,raw=[...initial].reduce((n,file)=>n+size(file).length,0),gzip=[...initial].reduce((n,file)=>n+gzipSync(size(file)).length,0);
console.log('Performance budget: entry '+main+' bytes; initial JS '+raw+' bytes, '+gzip+' gzip bytes; '+initial.size+' initial chunks.');
assert.ok(main<=500000,'Entry chunk exceeds 500 KB');
assert.ok(gzip<=220000,'Initial static JavaScript exceeds 220 KB gzip');
for(const module of ['src/views/MarketplaceView.tsx','src/views/CommercialCalculatorsView.tsx','src/views/AdminView.tsx','src/components/admin/AdminAuth.tsx','src/components/common/SearchModal.tsx','src/views/ArticleView.tsx','src/services/firebaseClient.ts']){
 const candidates=graph.filter(c=>c.modules.includes(module));
 assert.ok(candidates.length,'Module missing from generated output: '+module);
 assert.ok(candidates.some(c=>reachable.has(c.file)),'Route unreachable: '+module);
 assert.ok(candidates.every(c=>!initial.has(c.file)),'Route eagerly loaded: '+module);
}
assert.ok([...initial].every(file=>!/(?:^|\/)(charts|firebaseClient|AdminView)-/.test(file)),'Heavy admin or chart code in initial dependency chain');
const oversized=graph.filter(c=>size(c.file).length>500000).map(c=>c.file+' '+size(c.file).length+' bytes');
assert.equal(oversized.length,0,'Oversized generated JS: '+oversized.join(', '));
const manifest=JSON.parse(fs.readFileSync(path.join(dist,'.vite','manifest.json'),'utf8'));
const css=[...new Set(Object.values(manifest).filter(c=>initial.has(c.file)).flatMap(c=>c.css||[]))];
const cssGzip=css.reduce((n,file)=>n+gzipSync(size(file)).length,0);
console.log('Initial CSS gzip: '+cssGzip+' bytes; maximum JS chunk: '+Math.max(...graph.map(c=>size(c.file).length))+' bytes');
assert.ok(cssGzip<=40000,'Initial CSS exceeds 40 KB gzip');
console.log('PASS initial bundle budgets and lazy routes');
