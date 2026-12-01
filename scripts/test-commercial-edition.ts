import assert from 'node:assert/strict';
import {editionSheets,cleanEdition} from '../server/productEditionModels.ts';
import {getMiniProductFiles} from '../server/miniProductAssets.ts';
import {productEdition} from '../src/data/productEdition.js';
import {DIGITAL_PRODUCTS} from '../src/data/digitalProducts.ts';
import {createToolkitWorkbook,createToolkitCleanWorkbook,createToolkitManualPdf} from '../server/revenueAutopilot.ts';
function entries(b:Buffer){let p=0;const out=new Map<string,string>();while(p+30<b.length&&b.readUInt32LE(p)===0x04034b50){const len=b.readUInt32LE(p+18),n=b.readUInt16LE(p+26),extra=b.readUInt16LE(p+28),name=b.subarray(p+30,p+30+n).toString(),start=p+30+n+extra;out.set(name,b.subarray(start,start+len).toString());p=start+len;}return out;}
const names=(b:Buffer)=>[...(entries(b).get('xl/workbook.xml')||'').matchAll(/<sheet name="([^"]+)"/g)].map(m=>m[1]);
function checkWorkbook(b:Buffer,expected:number){const x=entries(b),s=names(b);assert.equal(s.length,expected);assert.equal(new Set(s).size,expected);const sheets=[...x].filter(([k])=>/^xl\/worksheets\/sheet\d+\.xml$/.test(k));for(const [name,xml] of sheets){assert.doesNotMatch(xml,/#REF!|#DIV\/0!|#NAME\?/);for(const m of xml.matchAll(/&apos;([^&]+)&apos;!/g))assert.ok(s.includes(m[1]),name+' missing cross-sheet reference '+m[1]);if(xml.includes('<drawing r:id="rId1"')){const n=name.match(/sheet(\d+)\.xml/)![1];assert.ok(x.has('xl/worksheets/_rels/sheet'+n+'.xml.rels'));assert.ok(x.has('xl/drawings/drawing'+n+'.xml'));assert.ok(x.has('xl/charts/chart'+n+'.xml'));}}assert.ok([...x.keys()].some(k=>/^xl\/charts\/chart\d+\.xml$/.test(k)));assert.ok(s.some(n=>n.includes('dashboard')));}
for(const p of DIGITAL_PRODUCTS){const f=getMiniProductFiles(p.id);assert.equal(p.sheets,productEdition[p.id as keyof typeof productEdition].sheets);checkWorkbook(f.workbook,p.sheets);checkWorkbook(f.cleanWorkbook,p.sheets);assert.ok(f.manualPdf.toString().includes('/Type /Pages'));const models=editionSheets(p.id),clean=cleanEdition(models);for(const [n,rows] of Object.entries(models))rows.forEach((row,i)=>row.forEach((v,j)=>{if(v.startsWith('='))assert.equal(clean[n][i][j],v)}));}
checkWorkbook(createToolkitWorkbook(),32);checkWorkbook(createToolkitCleanWorkbook(),32);assert.ok(createToolkitManualPdf().toString().startsWith('%PDF-1.4'));
const pod=editionSheets('pod-margin-starter');assert.equal(pod['pod-price-floors.csv'][1][8],'=IF(G2="","",IF(G2>B2,"REPRICE - NO DISCOUNT","REVIEW"))');assert.equal(25-9-5-25*0.1-0.5-2-1,5);
assert.equal(Math.ceil(280/(14*0.6-4-0.4)),70);
assert.ok(Math.abs(9.99*30-30*(0.5+0.3+9.99*0.1)-50-195.73)<0.001);
assert.equal(Math.ceil(50/(9.99*(1-0.1)-0.5-0.3)),7);
console.log('PASS all ten commercial editions: sheet manifests, original and clean packages, cross-sheet references, chart relationships, PDF structure and independent demo arithmetic.');

import {editionPreview} from '../server/productEditionPreview.ts';
assert.equal(editionPreview('pod-margin-starter').metrics.find(x=>x[0]==='Contribution per order')?.[1],5);assert.equal(editionPreview('kdp-book-budget-starter').metrics.find(x=>x[0]==='Break-even copies')?.[1],70);assert.ok(Math.abs(Number(editionPreview('digital-offer-starter').metrics.find(x=>x[0]==='Modeled contribution')?.[1])-195.73)<.001);
