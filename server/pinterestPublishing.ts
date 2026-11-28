import {distributionPath,assertDistributionDestination} from './acquisitionPipeline.ts';
// Pinterest API v5, owner-reviewed Pin publication. No media generation or
// arbitrary remote image fetching from the application server.
const origin='https://resources.bennietay.com';
export const pinterestConfigured=()=>!!process.env.PINTEREST_ACCESS_TOKEN&&/^\d{1,20}$/.test(process.env.PINTEREST_BOARD_ID||'')&&!!process.env.PINTEREST_ACCOUNT;
export function validatePin(input:any,draft:any){
 const title=String(input?.title||'').trim(),description=String(input?.description||'').trim(),alt_text=String(input?.altText||'').trim();
 if(!title||title.length>100||!description||description.length>500||!alt_text||alt_text.length>500||/\[VERIFY:|lorem ipsum|guaranteed (income|earnings)/i.test(title+' '+description+' '+alt_text))throw Error('Review title, description and accessible image text.');
 const link=new URL(String(draft?.destinationUrl||'')),image=new URL(String(input?.imageUrl||''));
 const path=distributionPath(link.href);if(draft.destinationType==='static'?path!==draft.destinationPath:path!=='/learn/'+draft.articleSlug)throw Error('Invalid destination.');
 if(image.origin!==origin||image.username||image.password||image.search||image.hash||!/^\/(?:images|assets|pins|downloads)\/[a-zA-Z0-9_./-]+\.(png|jpe?g)$/i.test(image.pathname))throw Error('Use an original, publicly accessible PNG or JPEG on the resource website.');
 return {title,description,alt_text,link:link.href,media_source:{source_type:'image_url',url:image.href}};
}
export async function getPinterestStatus(){return {configured:pinterestConfigured(),account:process.env.PINTEREST_ACCOUNT||null,boardId:process.env.PINTEREST_BOARD_ID||null,note:'A reviewed first-party image and board ownership are required. No automatic retries after ambiguous submissions.'};}
export async function publishReviewedPin(db:any,input:any,actor:string,fetcher:typeof fetch=fetch){
 const control=(await db.collection('affiliate_os').doc('control').get()).data();
 if(control?.killSwitches?.externalRequests===true||control?.killSwitches?.maintenanceMode===true)throw Error('External requests paused.');
 if(!pinterestConfigured()||input?.reviewed!==true||input.account!==process.env.PINTEREST_ACCOUNT||input.boardId!==process.env.PINTEREST_BOARD_ID||!/^dist_[a-f0-9]{24}$/.test(String(input.id||'')))throw Error('Configured account, board and explicit review required.');
 const ref=db.collection('traffic_autopilot_distribution').doc(input.id);
 const payload=await db.runTransaction(async(tx:any)=>{
  const draft=(await tx.get(ref)).data();
  if(!draft||draft.channel!=='pinterest'||draft.status!=='ready'||draft.pinPublication?.status)throw Error('Draft unavailable or already submitted.');
  await assertDistributionDestination(tx,db,draft);
  if(input.expectedDestination!==undefined&&input.expectedDestination!==draft.destinationUrl)throw Error('Destination changed after review.');
  const body={...validatePin(input,draft),board_id:input.boardId};
  tx.set(ref,{pinPublication:{status:'submitting',payload:body,actor,startedAt:new Date().toISOString()}},{merge:true});return body;
 });
 try{
  const headers={Authorization:'Bearer '+process.env.PINTEREST_ACCESS_TOKEN,'Content-Type':'application/json'};
  const board=await fetcher('https://api.pinterest.com/v5/boards/'+encodeURIComponent(input.boardId),{headers,signal:AbortSignal.timeout(8000),redirect:'error'});
  const b=await board.json().catch(()=>({}));
  if(!board.ok||String(b.id)!==input.boardId||String(b.owner?.username||'').toLowerCase()!==String(input.account).replace(/^@/,'').toLowerCase())throw Error('Board owner not verified.');
  const response=await fetcher('https://api.pinterest.com/v5/pins',{method:'POST',headers,body:JSON.stringify(payload),signal:AbortSignal.timeout(12000),redirect:'error'});
  const result=await response.json().catch(()=>({})),id=String(result.id||'');
  if(!response.ok||!/^\d{1,20}$/.test(id))throw Error('No confirmed Pin ID.');
  const pinPublication={status:'published',pinId:id,url:'https://www.pinterest.com/pin/'+id+'/',payload,actor,publishedAt:new Date().toISOString()};
  await ref.set({status:'published',assetStatus:'image_reviewed',pinPublication,updatedAt:new Date().toISOString()},{merge:true});return pinPublication;
 }catch{
  const pinPublication={status:'reconciliation_required',payload,actor,updatedAt:new Date().toISOString(),note:'No confirmed stored Pin ID. Check the board before retrying.'};
  await ref.set({pinPublication},{merge:true});return pinPublication;
 }
}
