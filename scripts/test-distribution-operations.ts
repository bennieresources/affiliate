import assert from 'node:assert/strict';
import { safeDistributionTransition, distributionCsv, summarizeDistribution } from '../server/distributionOperations.ts';
const item={id:'dist_0123456789abcdef01234567',channel:'pinterest',status:'ready',title:'POD spreadsheet',copy:'Compare realistic shipping costs',destinationUrl:'https://resources.bennietay.com/learn/pricing',assetStatus:'needs_image'};
assert.throws(()=>safeDistributionTransition(item,'approved',{imagePath:'/images/editorial/illustration.webp'}),/rights/);
assert.throws(()=>safeDistributionTransition(item,'approved',{imagePath:'https://evil.example/img.jpg',rightsConfirmed:true}),/image/);
const approved=safeDistributionTransition(item,'approved',{imagePath:'/images/editorial/illustration.webp',rightsConfirmed:true});
assert.equal(approved.status,'approved');assert.equal(approved.assetStatus,'image_approved');
const exported=safeDistributionTransition({...item,...approved},'exported');
assert.equal(exported.status,'exported');
assert.throws(()=>safeDistributionTransition({...item,...exported},'published',{publicPostUrl:'https://evil.example/a'}),/supported/);
assert.throws(()=>safeDistributionTransition({...item,...exported},'published',{publicPostUrl:'https://x.com/user/status/123'}),/Pinterest/);
assert.equal(safeDistributionTransition({...item,...exported},'published',{publicPostUrl:'https://www.pinterest.com/pin/123456789/'}).status,'published');
assert.throws(()=>safeDistributionTransition({...item,status:'published'},'ready'),/not permitted/);
const csv=distributionCsv([item,{...item,id:'test',title:'=HYPERLINK("https://evil.example")'}]);
assert.match(csv,/imageUrl/);assert.match(csv,/resources.bennietay.com/);
assert.match(csv,/'=HYPERLINK/);
const summary=summarizeDistribution([
 {...item,status:'approved'}, {...item,id:'dist_1234567890abcdef01234567',status:'exported'},
 {...item,id:'dist_abcdef012345678901234567',channel:'x',status:'published',publicPostUrl:'https://x.com/example/status/123'},
],{sources:[{source:'pinterest',pageviews:7,affiliateClicks:2,revenue:0}]});
assert.equal(summary.exportedAwaitingProof,1);
assert.equal(summary.verifiedPublished,1);
assert.equal(summary.channels[0].measuredPageviews,7);
assert.equal(summary.channels[0].confirmedCommissionsUsd,0);
console.log('PASS: approved distribution asset rights, allowed state changes, post proof and CSV safety.');
