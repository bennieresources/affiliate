import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {marketplacePages} from '../src/data/marketplaceCatalog.js';
const pages=marketplacePages();assert.equal(pages.length,101);
for(const page of pages){
 const html=fs.readFileSync(path.join('dist',page.path,'index.html'),'utf8');
 assert.ok(html.includes('data-static-page="true"'),page.path+' missing static content');
 assert.match(html,/<h1>/,page.path+' missing H1');
 assert.ok(html.includes('rel="canonical" href="https://resources.bennietay.com/'+page.path+'"'),page.path+' canonical mismatch');
 assert.equal(/<meta name="robots" content="noindex[,"]/.test(html),Boolean(page.noindex),page.path+' robots mismatch');
 const schema=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
 assert.ok(schema,page.path+' missing schema');assert.equal(JSON.parse(schema[1])['@type'],'WebPage',page.path+' schema type mismatch');
}
console.log('PASS '+pages.length+' marketplace prerender pages, canonical, indexing and structured data');
