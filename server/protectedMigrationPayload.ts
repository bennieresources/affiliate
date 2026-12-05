import crypto from 'node:crypto';
const protectedNames=new Set(['admin_settings','commercial_growth','organic_config','affiliate_os','traffic_autopilot']);
export const protectedCollection=(name:string)=>protectedNames.has(name);
type Envelope={version:number;iv:string;tag:string;ciphertext:string};
function keys(secret=process.env.RESOURCE_MIGRATION_ENCRYPTION_KEY||''){
 const root=Buffer.from(secret,'base64');if(root.length!==32)throw Error('Protected migration key not configured.');
 const derive=(label:string)=>crypto.createHmac('sha256',root).update(label).digest();
 return {enc:derive('resource-shadow-aes-v1'),mac:derive('resource-shadow-digest-v1')};
}
function aad(collection:string,id:string){return Buffer.from(JSON.stringify([collection,id]));}
function digest(mac:Buffer,context:Buffer,body:Buffer){return crypto.createHmac('sha256',mac).update(context).update(Buffer.from([0])).update(body).digest('hex');}
export function protectShadowPayload(collection:string,id:string,payload:unknown,secret?:string){
 const {enc,mac}=keys(secret),context=aad(collection,id),body=Buffer.from(JSON.stringify(payload)),iv=crypto.randomBytes(12);
 const cipher=crypto.createCipheriv('aes-256-gcm',enc,iv);cipher.setAAD(context);
 const ciphertext=Buffer.concat([cipher.update(body),cipher.final()]);
 const envelope:Envelope={version:1,iv:iv.toString('base64'),tag:cipher.getAuthTag().toString('base64'),ciphertext:ciphertext.toString('base64')};
 return {p_digest:digest(mac,context,body),p_envelope:envelope};
}
export function unprotectShadowPayload(collection:string,id:string,envelope:Envelope,expected:string,secret?:string){
 if(envelope?.version!==1||!/^[0-9a-f]{64}$/.test(expected))throw Error('Invalid protected migration envelope.');
 const {enc,mac}=keys(secret),context=aad(collection,id),iv=Buffer.from(envelope.iv,'base64'),tag=Buffer.from(envelope.tag,'base64');
 if(iv.length!==12||tag.length!==16)throw Error('Invalid protected migration envelope.');
 const decipher=crypto.createDecipheriv('aes-256-gcm',enc,iv);decipher.setAAD(context);decipher.setAuthTag(tag);
 const body=Buffer.concat([decipher.update(Buffer.from(envelope.ciphertext,'base64')),decipher.final()]);
 if(!crypto.timingSafeEqual(Buffer.from(digest(mac,context,body),'hex'),Buffer.from(expected,'hex')))throw Error('Protected migration digest mismatch.');
 return JSON.parse(body.toString('utf8'));
}
