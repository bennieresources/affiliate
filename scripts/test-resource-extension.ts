import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {issueExtensionPair,redeemExtensionPair,authenticateExtension,revokeExtensionDevice,reserveExtensionAction,parseExtensionToken,EXTENSION_LIMITS} from '../server/resourceExtensionAuth.ts';
import {cleanCaptureUrl,classifyCapture,validateExtensionCapture,saveExtensionCapture} from '../server/resourceExtension.ts';
const now=new Date('2026-12-10T00:00:00Z'),owner={uid:'fixture-owner',email:'owner@example.com'};
class Store{
 rows=new Map<string,any>();tail:Promise<any>=Promise.resolve();
 collection(name:string){const self=this;return {doc(id:string){const key=name+'/'+id;return {key,get:async()=>({data:()=>self.rows.get(key)}),set:async(v:any,opts:any)=>self.rows.set(key,opts?.merge?{...self.rows.get(key),...v}:v)};}};}
 runTransaction<T>(fn:(tx:any)=>Promise<T>):Promise<T>{const task=this.tail.then(async()=>{const changes:Array<()=>void>=[];const save=(r:any,v:any,merge:boolean)=>changes.push(()=>this.rows.set(r.key,merge?{...this.rows.get(r.key),...v}:v));const result=await fn({get:(r:any)=>r.get(),set:(r:any,v:any,o:any)=>save(r,v,!!o?.merge),create:(r:any,v:any)=>save(r,v,false),update:(r:any,v:any)=>save(r,v,true)});changes.forEach(f=>f());return result;});this.tail=task.catch(()=>undefined);return task;}
}
const db=new Store();
const pair=await issueExtensionPair(db,owner,now);
const [first,second]=await Promise.allSettled([redeemExtensionPair(db,pair.code,'fixture',now),redeemExtensionPair(db,pair.code,'fixture',now)]);
const successes=[first,second].filter(r=>r.status==='fulfilled');assert.equal(successes.length,1);
const session=(successes[0] as PromiseFulfilledResult<any>).value;
assert.ok(parseExtensionToken(session.token));assert.equal(parseExtensionToken('ordinary-firebase-token'),null);
const authenticated=await authenticateExtension(db,'Bearer '+session.token,now);assert.equal(authenticated.uid,owner.uid);
assert.ok(!JSON.stringify([...db.rows.values()]).includes(session.token));
assert.ok(!JSON.stringify([...db.rows.values()]).includes(pair.code));
await assert.rejects(()=>authenticateExtension(db,'Bearer '+session.token,new Date(now.getTime()+EXTENSION_LIMITS.deviceMs)),/expired/);
const expired=await issueExtensionPair(db,owner,now);await assert.rejects(()=>redeemExtensionPair(db,expired.code,'fixture',new Date(now.getTime()+EXTENSION_LIMITS.pairMs)),/expired/);
const invalidated=await issueExtensionPair(db,owner,now);await issueExtensionPair(db,owner,now);await assert.rejects(()=>redeemExtensionPair(db,invalidated.code,'fixture',now),/invalid/);
for(let i=0;i<EXTENSION_LIMITS.dailyActions;i++)await reserveExtensionAction(db,authenticated,'action',now);
await assert.rejects(()=>reserveExtensionAction(db,authenticated,'action',now),/limit/);
await revokeExtensionDevice(db,owner,session.deviceId);await assert.rejects(()=>authenticateExtension(db,'Bearer '+session.token,now),/revoked/);
assert.equal(cleanCaptureUrl('https://www.etsy.com/listing/123/sample?ref=private#token'),'https://www.etsy.com/listing/123/sample');
for(const url of ['http://example.com','https://user:pass@example.com','https://127.0.0.1/x','https://example.com/account','https://example.com/%61dmin','https://server.internal/x'])assert.throws(()=>cleanCaptureUrl(url));
assert.equal(classifyCapture('https://www.amazon.co.uk/dp/B123456789'),'amazon');assert.equal(classifyCapture('https://www.etsy.com/listing/123'),'etsy');assert.equal(classifyCapture('https://clickbank.com.evil.example/x'),'website');
const capture=validateExtensionCapture({url:'https://www.etsy.com/listing/123?ref=private',title:'Sample spreadsheet',kind:'digital-product',metrics:{price:'$9.90',reviewCount:'12',actualSales:9000,password:'ignored'},links:['https://example.com/pricing?token=secret','http://unsafe.example']},now);
assert.equal(capture.metrics.price,'$9.90');assert.equal(capture.metrics.actualSales,undefined);assert.equal(capture.metrics.password,undefined);assert.equal(capture.verification,'owner_observation_unverified');assert.deepEqual(capture.links,['https://example.com/pricing']);
assert.throws(()=>validateExtensionCapture({url:'https://example.com',title:'X',kind:'source'}));
const manifest=JSON.parse(readFileSync(new URL('../extensions/chrome/manifest.json',import.meta.url),'utf8'));
assert.equal(manifest.manifest_version,3);assert.deepEqual(manifest.permissions,['activeTab','scripting','storage']);assert.deepEqual(manifest.host_permissions,['https://resources.bennietay.com/*']);assert.equal(manifest.content_scripts,undefined);assert.equal(manifest.background,undefined);
const popup=readFileSync(new URL('../extensions/chrome/popup.js',import.meta.url),'utf8');assert.doesNotMatch(popup,/\.innerHTML\s*=|eval\(/);assert.match(popup,/chrome\.scripting\.executeScript/);
const server=readFileSync(new URL('../server.ts',import.meta.url),'utf8');
for(const endpoint of ['captures','capture','assess','campaign','queue','monitor','disconnect'])assert.ok(server.includes("'/api/resource-extension/"+endpoint+"',requireDb,requireExtension"));
for(const endpoint of ['pair','devices','revoke','captures','review','brief-targets','attach'])assert.ok(server.includes("'/api/resource-extension/admin/"+endpoint+"',requireDb,requireAdmin"));
console.log('PASS private extension pairing, expiry, token scope, revocation, quota, URL/metric validation and minimal permissions');
