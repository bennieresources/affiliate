import {createHash,randomBytes,randomUUID,timingSafeEqual} from 'node:crypto';
const hash=(v:string)=>createHash('sha256').update(v).digest('hex');
const secret=()=>randomBytes(32).toString('base64url');
export const EXTENSION_LIMITS={pairMs:5*60000,deviceMs:30*86400000,dailyCaptures:30,dailyActions:20,maxDevices:10,maxCaptureBytes:18000} as const;
type Owner={uid:string;email:string};
const validId=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f-]{36}$/.test(v);
export function parseExtensionToken(v:unknown){
 if(typeof v!=='string')return null;
 const m=v.match(/^brx_([0-9a-f-]{36})\.([A-Za-z0-9_-]{43})$/);
 return m?{id:m[1],secret:m[2]}:null;
}
export function tokenMatches(raw:string,stored:unknown){
 if(typeof stored!=='string'||! /^[0-9a-f]{64}$/.test(stored))return false;
 return timingSafeEqual(Buffer.from(hash(raw),'hex'),Buffer.from(stored,'hex'));
}
function ensureOwner(owner:Owner){if(!owner?.uid||!owner?.email)throw Error('Administrator identity required.');}
export async function issueExtensionPair(db:any,owner:Owner,now=new Date()){
 ensureOwner(owner);
 if(process.env.RESOURCE_EXTENSION_DISABLED==='1')throw Error('Extension disabled.');
 const code=secret(),expiresAt=now.getTime()+EXTENSION_LIMITS.pairMs;
 // One outstanding pairing code per owner; issuing again invalidates the previous code.
 await db.collection('resource_extension_pairs').doc(hash(owner.uid)).set({codeHash:hash(code),ownerUid:owner.uid,email:owner.email,expiresAt,used:false});
 return {code:owner.uid+'.'+code,expiresAt:new Date(expiresAt).toISOString()};
}
export async function redeemExtensionPair(db:any,code:unknown,label:unknown,now=new Date()){
 if(process.env.RESOURCE_EXTENSION_DISABLED==='1')throw Error('Extension disabled.');
 if(typeof code!=='string'||code.length>250)throw Error('Invalid pairing code.');
 const i=code.lastIndexOf('.'),uid=code.slice(0,i),raw=code.slice(i+1);
 if(i<1||! /^[A-Za-z0-9_-]{43}$/.test(raw))throw Error('Invalid pairing code.');
 const ref=db.collection('resource_extension_pairs').doc(hash(uid)),deviceId=randomUUID(),token=secret();
 const device=db.collection('resource_extension_devices').doc(deviceId),ownerRef=db.collection('resource_extension_owners').doc(hash(uid));
 const expiresAt=now.getTime()+EXTENSION_LIMITS.deviceMs;
 await db.runTransaction(async(tx:any)=>{
  const [p,o]=await Promise.all([tx.get(ref),tx.get(ownerRef)]),pair=p.data(),owner=o.data()||{};
  if(!pair||pair.ownerUid!==uid||pair.used||pair.expiresAt<=now.getTime()||!tokenMatches(raw,pair.codeHash))throw Error('Pairing expired or invalid.');
  const devices=(Array.isArray(owner.devices)?owner.devices:[]).filter((d:any)=>d.expiresAt>now.getTime());
  if(devices.length>=EXTENSION_LIMITS.maxDevices)throw Error('Revoke an existing device before pairing.');
  tx.update(ref,{used:true,codeHash:null});
  tx.create(device,{id:deviceId,ownerUid:uid,email:pair.email,tokenHash:hash(token),label:typeof label==='string'?label.trim().slice(0,60):'Chrome',createdAt:now.toISOString(),expiresAt,revoked:false});
  tx.set(ownerRef,{devices:[...devices,{id:deviceId,expiresAt}],updatedAt:now.toISOString()},{merge:true});
 });
 return {token:'brx_'+deviceId+'.'+token,deviceId,expiresAt:new Date(expiresAt).toISOString()};
}
export async function authenticateExtension(db:any,header:unknown,now=new Date()){
 if(process.env.RESOURCE_EXTENSION_DISABLED==='1')throw Error('Extension disabled.');
 const parsed=parseExtensionToken(typeof header==='string'&&header.startsWith('Bearer ')?header.slice(7):null);
 if(!parsed)throw Error('Invalid extension authentication.');
 const row=(await db.collection('resource_extension_devices').doc(parsed.id).get()).data();
 if(!row||row.revoked||row.expiresAt<=now.getTime()||!tokenMatches(parsed.secret,row.tokenHash))throw Error('Extension session expired or revoked.');
 return {uid:String(row.ownerUid),email:String(row.email),deviceId:parsed.id};
}
export async function listExtensionDevices(db:any,owner:Owner){
 ensureOwner(owner);
 const index=(await db.collection('resource_extension_owners').doc(hash(owner.uid)).get()).data();
 const active=(Array.isArray(index?.devices)?index.devices:[]).filter((d:any)=>validId(d.id)).slice(0,EXTENSION_LIMITS.maxDevices);
 const docs=await Promise.all(active.map((d:any)=>db.collection('resource_extension_devices').doc(d.id).get()));
 return docs.flatMap((d:any)=>{const r=d.data();return r&&r.ownerUid===owner.uid?[{id:d.id,label:r.label,createdAt:r.createdAt,expiresAt:r.expiresAt,revoked:r.revoked===true}]:[];});
}
export async function revokeExtensionDevice(db:any,owner:Owner,id:unknown){
 ensureOwner(owner);if(!validId(id))throw Error('Invalid device.');
 const ref=db.collection('resource_extension_devices').doc(id),ownerRef=db.collection('resource_extension_owners').doc(hash(owner.uid));
 await db.runTransaction(async(tx:any)=>{
  const [d,o]=await Promise.all([tx.get(ref),tx.get(ownerRef)]),row=d.data();
  if(!row||row.ownerUid!==owner.uid)throw Error('Device not found.');
  tx.update(ref,{revoked:true,tokenHash:null,revokedAt:new Date().toISOString()});
  tx.set(ownerRef,{devices:(o.data()?.devices||[]).filter((v:any)=>v.id!==id)},{merge:true});
 });
 return {revoked:true};
}
export async function reserveExtensionAction(db:any,owner:Owner&{deviceId:string},kind:'capture'|'action',now=new Date()){
 const day=now.toISOString().slice(0,10),ref=db.collection('resource_extension_usage').doc(hash(owner.uid+'|'+day)),device=db.collection('resource_extension_devices').doc(owner.deviceId),control=db.collection('affiliate_os').doc('control');
 await db.runTransaction(async(tx:any)=>{
  const [s,d,c]=await Promise.all([tx.get(ref),tx.get(device),tx.get(control)]),r=s.data()||{},session=d.data(),sw=c.data()?.killSwitches;
  if(!session||session.revoked||session.expiresAt<=now.getTime()||session.ownerUid!==owner.uid||sw?.maintenanceMode)throw Error('Extension writes paused.');
  const field=kind==='capture'?'captures':'actions',n=r[field]??0,max=kind==='capture'?EXTENSION_LIMITS.dailyCaptures:EXTENSION_LIMITS.dailyActions;
  if(!Number.isSafeInteger(n)||n<0||n>=max)throw Error('Daily extension limit reached.');
  tx.set(ref,{[field]:n+1,day,updatedAt:now.toISOString()},{merge:true});
 });
}
