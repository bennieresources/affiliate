import {getLiveSearchConsoleData} from './trafficEngine.ts';
import {pinterestConfigured} from './pinterestPublishing.ts';
import {xPublishingConfigured} from './socialPublishing.ts';
export type ConnectionStatus='authenticated'|'not_configured'|'denied'|'unavailable'|'identity_mismatch'|'paused';
export async function verifySocialConnections(fetcher:typeof fetch=fetch){
 const request=async(url:string,token:string,match:(v:any)=>boolean):Promise<ConnectionStatus>=>{
  try{
   const response=await fetcher(url,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(8000),redirect:'error'});
   if([401,403].includes(response.status))return 'denied';
   if(!response.ok)return 'unavailable';
   return match(await response.json())?'authenticated':'identity_mismatch';
  }catch{return 'unavailable';}
 };
 const normalize=(v:unknown)=>String(v||'').replace(/^@/,'').toLowerCase();
 const [pinterest,x]=await Promise.all([
  pinterestConfigured()?request('https://api.pinterest.com/v5/boards/'+encodeURIComponent(process.env.PINTEREST_BOARD_ID!),process.env.PINTEREST_ACCESS_TOKEN!,b=>String(b.id)===process.env.PINTEREST_BOARD_ID&&normalize(b.owner?.username)===normalize(process.env.PINTEREST_ACCOUNT)):Promise.resolve('not_configured' as const),
  xPublishingConfigured()?request('https://api.x.com/2/users/me',process.env.X_USER_ACCESS_TOKEN!,b=>normalize(b.data?.username)===normalize(process.env.X_PUBLISH_ACCOUNT)):Promise.resolve('not_configured' as const)
 ]);
 return {pinterest,x};
}
export async function checkConnections(db:any,kind:unknown,smtpVerify:()=>Promise<ConnectionStatus>,now=new Date(),socialCheck=verifySocialConnections,searchCheck=getLiveSearchConsoleData){
 if(!['search','smtp','social'].includes(String(kind)))throw Error('Choose search, smtp or social.');
 const control=(await db.collection('affiliate_os').doc('control').get()).data();
 const id=String(kind),ref=db.collection('commercial_connection_checks').doc(id),time=now.toISOString();
 if(control?.killSwitches?.maintenanceMode||control?.killSwitches?.externalRequests)return {kind:id,checkedAt:time,status:'paused'};
 const claimed=await db.runTransaction(async(tx:any)=>{
  const existing=(await tx.get(ref)).data();const age=now.getTime()-Date.parse(existing?.attemptedAt||'');
  if(Number.isFinite(age)&&age>=0&&age<60000)return false;
  tx.set(ref,{kind:id,attemptedAt:time,status:'running'});return true;
 });
 if(!claimed)throw Error('A connection check was attempted within the last minute.');
 let result:any;
 try{
  if(id==='search'){
   const config=(await db.collection('organic_config').doc('settings').get()).data();
   const report=await searchCheck(config?.siteUrl);
   result={status:report.isLiveGsc?'authenticated':report.source==='not_connected'?'not_configured':'unavailable',property:report.siteUrl,reportingPeriod:report.period||null};
  }else if(id==='smtp')result={status:await smtpVerify()};
  else result={status:'complete',...await socialCheck()};
 }catch{result={status:'unavailable'};}
 const record={kind:id,attemptedAt:time,checkedAt:new Date().toISOString(),...result};
 await ref.set(record);return record;
}
export async function getConnectionChecks(db:any){
 const rows=await Promise.allSettled(['search','smtp','social'].map(k=>db.collection('commercial_connection_checks').doc(k).get()));
 return Object.fromEntries(['search','smtp','social'].map((k,i)=>[k,rows[i].status==='fulfilled'?(rows[i] as PromiseFulfilledResult<any>).value.data()||null:null]));
}
