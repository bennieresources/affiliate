import crypto from 'node:crypto';
import {buildStaticDistribution} from './acquisitionPipeline.ts';
import {campaignMasterPath,launchCampaigns} from '../src/data/launchCampaigns.js';
const origin='https://resources.bennietay.com';
const maxBytes=512*1024;
const pattern=/^launch-(print-on-demand|ecommerce|website|kdp|automation)-[1-3]-[a-f0-9]{24}\.png$/;
export function validateCreativePng(value:unknown){
 if(typeof value!=='string'||value.length>Math.ceil(maxBytes/3)*4||!/^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value))throw Error('PNG must be base64 and no more than 512 KB.');
 const b=Buffer.from(value,'base64');
 if(b.length<45||b.length>maxBytes||b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||b.readUInt32BE(8)!==13||b.toString('ascii',12,16)!=='IHDR'||b.readUInt32BE(16)!==1000||b.readUInt32BE(20)!==1500||b.subarray(-12).toString('hex')!=='0000000049454e44ae426082')throw Error('Use a 1000 × 1500 PNG exported from the creative studio.');
 // Check the bounded PNG chunk envelope; never decompress untrusted pixels on the server.
 let pos=8,idat=false,ended=false,chunks=0;while(pos+12<=b.length&&chunks++<4096){const size=b.readUInt32BE(pos),kind=b.toString('ascii',pos+4,pos+8);if(size>b.length-pos-12||!/^[A-Za-z]{4}$/.test(kind))throw Error('Malformed PNG');if(kind==='IDAT')idat=true;pos+=size+12;if(kind==='IEND'){ended=size===0&&pos===b.length;break;}}
 if(!idat||!ended)throw Error('Malformed PNG image.');return b;
}
export async function stageLaunchCreative(db:any,input:any,actor:string){
 const c=launchCampaigns.find(c=>c.slug===input?.slug);const index=input?.variant;
 if(!c||!Number.isInteger(index)||index<0||index>2||input.reviewed!==true)throw Error('Choose a known creative and explicitly approve the design for public image hosting.');
 const control=(await db.collection('affiliate_os').doc('control').get()).data();
 if(control?.killSwitches?.maintenanceMode===true)throw Error('Maintenance paused.');
 const png=validateCreativePng(input.pngBase64);const hash=crypto.createHash('sha256').update(png).digest('hex').slice(0,24);
 const filename='launch-'+c.slug+'-'+(index+1)+'-'+hash+'.png';const asset=db.collection('launch_creative_images').doc(filename);
 const candidate=buildStaticDistribution().find(d=>(d as any).creativeMaster===campaignMasterPath(c.slug,index)&&d.channel==='pinterest');if(!candidate)throw Error('Draft not found.');
 const draft=db.collection('traffic_autopilot_distribution').doc(candidate.id);
 const publicUrl=origin+'/pins/'+filename;
 await db.runTransaction(async(tx:any)=>{const [oldAsset,oldDraft]=await Promise.all([tx.get(asset),tx.get(draft)]);const previous=oldDraft.data();if(previous&&(previous.status!=='ready'||previous.pinPublication?.status))throw Error('Draft already submitted. Do not overwrite a published or unresolved Pin.');
  const at=new Date().toISOString();
  if(!oldAsset.exists)tx.create(asset,{filename,pngBase64:png.toString('base64'),bytes:png.length,sha256:hash,createdAt:at,actor,master:campaignMasterPath(c.slug,index)});
  const update={suggestedImage:publicUrl,creativeAlt:c.alt[index],assetStatus:'image_ready_for_review',updatedAt:at};
  if(oldDraft.exists)tx.set(draft,update,{merge:true});else tx.create(draft,{...candidate,...update});
 });
 return {draftId:candidate.id,publicUrl,assetStatus:'image_ready_for_review',published:false};
}
export async function readLaunchCreative(db:any,filename:string){
 if(!pattern.test(filename))return null;const snap=await db.collection('launch_creative_images').doc(filename).get();if(!snap.exists)return null;
 const data=snap.data();if(data?.filename!==filename)return null;
 try{const bytes=validateCreativePng(data.pngBase64);const hash=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,24);return filename.endsWith('-'+hash+'.png')?bytes:null;}catch{return null;}
}
