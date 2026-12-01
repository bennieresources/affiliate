import {businessLaunchKits,launchKitAsset,launchScenario} from '../src/data/businessLaunchKits.js';
import {buyingGuides} from '../src/data/buyingGuides.js';
import * as XLSX from 'xlsx';
import {workbookModels,calculateWorkbookScenario} from '../src/data/workbookModels.js';
import {workbenchKits} from '../src/data/resourceWorkbench.js';
import { referralResources } from '../src/data/referralResources.js';
import fs from 'fs';
import path from 'path';
import assert from 'node:assert/strict';
for(const slug of ['', 'free-pod-resources','toolkit','print-on-demand','services','tools','printify','shopify','calculators','printify-premium-calculator','pod-provider-cost-calculator','kdp-royalty-calculator','digital-product-pricing-calculator','etsy-vs-shopify-cost-calculator','advertising-break-even-calculator','decisions/etsy-listing-conversion-audit','decisions/pod-provider-order-cost','decisions/kdp-advertising-budget','decisions/hosting-renewal-budget','decisions/crm-follow-up-economics']) {
  const html=fs.readFileSync(path.join('dist',slug,'index.html'),'utf8');
  assert.match(html,/<main><article>/,'Semantic main required');
  assert.match(html,/<h1>/,'H1 required');
  assert.match(html,/application\/ld\+json/,'Schema required');
  assert.match(html,/rel="canonical"/,'Canonical required');
  assert.match(html,/data-static-page="true"/,'Crawler-visible content must be in initial HTML');
}
for(const [slug,resource] of [['etsy-listing-conversion-audit','/pod-profit-calculator'],['pod-provider-order-cost','/pod-provider-cost-calculator'],['kdp-advertising-budget','/kdp-royalty-calculator'],['hosting-renewal-budget','/hostinger'],['crm-follow-up-economics','/stack-calculator']]){
 const html=fs.readFileSync(path.join('dist','decisions',slug,'index.html'),'utf8');
 assert.ok(html.includes('href="'+resource+'"'),slug+' missing relevant crawlable link');
 assert.match(html,/Worked decision example/,slug+' worked example missing from initial HTML');
 assert.match(html,/Primary references/,slug+' sources missing');
}
console.log('Crawlable SEO release tests passed');

for(const kit of referralResources){const html=fs.readFileSync(path.join('dist','downloads',kit.id+'.html'),'utf8');const sheet=fs.readFileSync(path.join('dist','downloads',kit.id+'.csv'),'utf8');assert.match(html,/no purchase or referral requirement/);assert.ok(html.includes(kit.id+'.csv'));assert.equal((html.match(/STEP [1-6]/g)||[]).length,6);assert.ok(sheet.split(/\r?\n/).length>=5,kit.id+' worksheet too short');assert.ok(fs.readFileSync('dist/index.html','utf8').includes(kit.id+'.html'),kit.id+' not discoverable in crawler HTML');}

const workbenchHtml=fs.readFileSync('dist/resource-centre/index.html','utf8');assert.match(workbenchHtml,/rel="canonical"/);assert.equal(workbenchKits.length,6);for(const k of workbenchKits){assert.equal(k.steps.length,4);assert.equal(k.prompts.length,3);for(const suffix of ['-implementation-workflow.csv','-prompt-library.txt']){const file=k.slug+suffix;assert.ok(fs.statSync(path.join('dist','downloads',file)).size>200);assert.ok(workbenchHtml.includes(file),file+' absent from crawlable HTML');}}

const expected={printify:6,printful:7,shopify:246,hostinger:312,highlevel:20,'systeme-io':33};
for(const model of workbookModels){const file=model.slug+'-implementation-workbook.xlsx';const bytes=fs.readFileSync(path.join('dist','downloads',file));const wb=XLSX.read(bytes,{type:'buffer',cellFormula:true});assert.equal(wb.SheetNames.length,6,file+' sheet count');assert.deepEqual(wb.SheetNames,['Start Here','Scenario','Checklist','Workflow','Review Log','Prompts']);assert.equal(wb.Sheets.Scenario.B7.f,model.formula,file+' formula');assert.equal(wb.Sheets.Scenario.B7.v,expected[model.slug],file+' cached default');assert.equal(wb.Sheets.Checklist.B6.f,'COUNTIF(B2:B5,"Done")');assert.equal(wb.Sheets.Checklist.B6.v,0);assert.equal(wb.Sheets.Checklist.B7.v,0);assert.equal(calculateWorkbookScenario(model.slug,model.inputs.map(r=>r[1])),expected[model.slug]);assert.ok(workbenchHtml.includes(file),file+' absent from crawlable HTML');assert.ok(bytes.length>2000);}

const launchExpected={'print-on-demand':6,ecommerce:246,website:312,kdp:3,automation:20};
const homeHtml=fs.readFileSync('dist/index.html','utf8');
for(const k of businessLaunchKits){
 const route='launch-kits/'+k.slug;const html=fs.readFileSync(path.join('dist',route,'index.html'),'utf8');
 assert.ok(homeHtml.includes('/'+route),route+' discoverable from home');assert.match(html,/rel="canonical"/);
 const file=launchKitAsset(k.slug);assert.ok(html.includes(file));const wb=XLSX.read(fs.readFileSync(path.join('dist','downloads',file)),{type:'buffer',cellFormula:true});
 assert.deepEqual(wb.SheetNames,['Start Here','Scenario','Checklist','Resources','Review Log']);
 assert.equal(wb.Sheets.Scenario.B7.f,k.formula);assert.ok(Math.abs(wb.Sheets.Scenario.B7.v-launchExpected[k.slug])<1e-9);
 assert.ok(Math.abs(launchScenario(k.slug,k.inputs.map(r=>r[1]))-launchExpected[k.slug])<1e-9);
 assert.equal(k.articles.length,4);
 for(const slug of k.articles){const guide=buyingGuides.find(g=>g.slug===slug);assert.ok(guide,slug);assert.ok(guide.sections.length>=5);assert.ok(guide.resourceLinks.some(([,url])=>url==='/'+route));const article=fs.readFileSync(path.join('dist','decisions',slug,'index.html'),'utf8');assert.match(article,/Worked decision example/);assert.ok(article.includes('/'+route));assert.ok(html.includes('/decisions/'+slug));}
 for(let i=1;i<=3;i++)assert.ok(fs.statSync(path.join('dist','marketing','launch-'+k.slug+'-'+i+'.svg')).size>500);
}
console.log('PASS five business launch kits, workbook formulas, twenty linked commercial guides and fifteen campaign masters');
