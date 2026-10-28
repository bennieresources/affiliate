import assert from 'node:assert/strict';
import { publicOfferFromTool, renderOfferHTML } from '../server/offerPages.ts';
import { offerQueries } from '../server/offerPublishing.ts';

const base = { slug:'sample-tool', name:'Sample Tool', description:'A carefully described example software option for small businesses.', standardUrl:'https://example.com',isAffiliate:true,showPublicPage:true };
const offer = publicOfferFromTool(base);
assert.ok(offer);
assert.equal(offer.slug,'sample-tool');
assert.equal(publicOfferFromTool({...base,showPublicPage:false}),null);
assert.equal(publicOfferFromTool({...base,standardUrl:'javascript:alert(1)'}),null);
assert.equal(publicOfferFromTool({...base,slug:'../admin'}),null);
assert.ok(renderOfferHTML(offer).includes('/go/sample-tool')===false, 'do not link to unconfigured tracking');
assert.ok(renderOfferHTML({...offer,hasAffiliateLink:true}).includes('/go/sample-tool'));
assert.ok(!renderOfferHTML({...offer,description:'<script>evil()</script>'}).includes('<script>evil()'));
assert.equal(offerQueries('Sample Tool').length,4);
console.log('Offer publishing tests passed');
