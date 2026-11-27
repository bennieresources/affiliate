import assert from 'node:assert/strict';
import {revenueLaunchContent,affiliateLaunchContent} from '../server/revenueLaunchContent.ts';
import {selectRevenueWork} from '../server/commercialExecution.ts';
import {validateArticle,renderOrganicPage} from '../server/organicEngine.ts';
const at='2026-11-28T00:00:00.000Z';
for(const seed of revenueLaunchContent){const article={...seed,status:'approved' as const,publishAt:at,updatedAt:at,revision:1};validateArticle(article);const html=renderOrganicPage([],article);assert.match(html,/\/products\/(kdp-publishing-planner|digital-product-launch-planner)/);assert.ok(seed.body.split(/\s+/).length>=300);}
const rows=[{id:'a',program:'printify',status:'ready_for_brief',score:95},{id:'b',program:'owned-kdp',status:'ready_for_brief',score:70},{id:'c',program:'owned-digital',status:'research_required',score:100}];
assert.deepEqual(selectRevenueWork(rows,false,true).map(r=>r.id),['a','b']);assert.deepEqual(selectRevenueWork(rows,false,false).map(r=>r.id),['a']);assert.deepEqual(selectRevenueWork(rows,true,true),[]);
console.log('PASS revenue-first execution, source-reviewed content and owned-product conversion paths.');

for(const seed of affiliateLaunchContent){const article={...seed,status:'approved' as const,publishAt:at,updatedAt:at,revision:1};validateArticle(article);const html=renderOrganicPage([],article);assert.match(html,/\/decisions\/(highlevel-pricing-total-cost|systeme-io-free-vs-paid)/);assert.doesNotMatch(html,/href="\/go\/(highlevel|systeme-io)\?/);}
