import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {verifySocialConnections} from '../server/connectionDiagnostics.ts';
const keys=['X_USER_ACCESS_TOKEN','X_PUBLISH_ACCOUNT','PINTEREST_ACCESS_TOKEN','PINTEREST_BOARD_ID','PINTEREST_ACCOUNT'];
const prior=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
try{
 for(const k of keys)delete process.env[k];
 assert.deepEqual(await verifySocialConnections(async()=>{throw Error('No request expected');}),{pinterest:'not_configured',x:'not_configured'});
 Object.assign(process.env,{X_USER_ACCESS_TOKEN:'fixture',X_PUBLISH_ACCOUNT:'owner',PINTEREST_ACCESS_TOKEN:'fixture',PINTEREST_BOARD_ID:'123',PINTEREST_ACCOUNT:'owner'});
 const result=await verifySocialConnections(async(url,init)=>{
  assert.ok(!init?.method||init.method==='GET');return new Response(JSON.stringify(String(url).includes('pinterest')?{id:'123',owner:{username:'owner'}}:{data:{username:'other'}}),{status:200});
 });
 assert.deepEqual(result,{pinterest:'authenticated',x:'identity_mismatch'});
 assert.deepEqual(await verifySocialConnections(async()=>new Response('',{status:403})),{pinterest:'denied',x:'denied'});
}finally{for(const k of keys){if(prior[k]===undefined)delete process.env[k];else process.env[k]=prior[k];}}
const source=readFileSync(new URL('../server.ts',import.meta.url),'utf8');
assert.match(source,/'\/api\/commercial-growth\/connection-check',requireDb,requireAdmin/);
console.log('PASS read-only provider connection diagnostics, missing credentials, identity checks and protected routes.');
