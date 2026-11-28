import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {socialPayload} from '../server/scheduledSocial.ts';
const id='dist_'+'a'.repeat(24),destination='https://resources.bennietay.com/stack-calculator?utm_source=x';
const priorToken=process.env.X_USER_ACCESS_TOKEN,priorAccount=process.env.X_PUBLISH_ACCOUNT;
try{
 process.env.X_USER_ACCESS_TOKEN='fixture';process.env.X_PUBLISH_ACCOUNT='fixture-account';
 const draft={status:'ready',channel:'x',destinationUrl:destination,destinationType:'static',destinationPath:'/stack-calculator'};
 const input={id,channel:'x',copy:'Compare the costs before choosing a tool.',account:'fixture-account',reviewed:true,expectedDestination:destination};
 assert.equal(socialPayload(input,draft).expectedDestination,destination);
 assert.throws(()=>socialPayload({...input,reviewed:false},draft));
 assert.throws(()=>socialPayload({...input,expectedDestination:'https://resources.bennietay.com/services'},draft));
 assert.throws(()=>socialPayload({...input,account:'wrong-account'},draft));
 assert.throws(()=>socialPayload(input,{...draft,xPublication:{status:'submitting'}}));
}finally{if(priorToken===undefined)delete process.env.X_USER_ACCESS_TOKEN;else process.env.X_USER_ACCESS_TOKEN=priorToken;if(priorAccount===undefined)delete process.env.X_PUBLISH_ACCOUNT;else process.env.X_PUBLISH_ACCOUNT=priorAccount;}
const source=readFileSync(new URL('../server.ts',import.meta.url),'utf8');
assert.match(source,/'\/api\/commercial-growth\/social-schedule',requireDb,requireAdmin/);
assert.match(source,/'\/api\/commercial-growth\/social-cancel',requireDb,requireAdmin/);
assert.match(source,/await runScheduledSocial\(db\)/);
console.log('PASS reviewed social scheduling: exact destination and account, explicit review, protected routes and scheduler integration.');
