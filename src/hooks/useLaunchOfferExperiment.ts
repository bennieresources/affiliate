import {useEffect,useState} from 'react';
type Assignment={page:string;runId:string;variantId:string;visitorId:string;copy:string};
export function useLaunchOfferExperiment(page:string,productPath:string){
 const [assignment,setAssignment]=useState<Assignment|null>(null);
 useEffect(()=>{setAssignment(null);if(!page||!productPath.startsWith('/products/'))return;let active=true;const run=async()=>{try{
  if(localStorage.getItem('cookie-consent')!=='accepted')return;
  let visitorId=localStorage.getItem('bt_visitor_id');if(!visitorId){visitorId=crypto.randomUUID();localStorage.setItem('bt_visitor_id',visitorId);}
  const response=await fetch('/api/funnel-experiments/active?page='+encodeURIComponent(page),{cache:'no-store'});if(!response.ok)return;
  const {experiment}=await response.json();if(!active||!experiment?.runId||!experiment.id)return;
  const variantId=Math.abs([...visitorId+':'+experiment.id].reduce((n,c)=>((n<<5)-n+c.charCodeAt(0))|0,0))%2===0?'control':'decision';
  const variant=experiment.variants?.find((v:any)=>v.id===variantId);if(!variant?.content?.buttonText||localStorage.getItem('cookie-consent')!=='accepted')return;
  const event={page,runId:experiment.runId,variantId,visitorId,consent:true};
  const recorded=await fetch('/api/funnel-experiments/event',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...event,event:'exposure'})});
  if(active&&recorded.ok&&localStorage.getItem('cookie-consent')==='accepted')setAssignment({...event,copy:variant.content.buttonText});
 }catch{/* Keep original CTA on unavailable analytics. */}};void run();return()=>{active=false};},[page,productPath]);
 const click=()=>{try{if(!assignment||assignment.page!==page||localStorage.getItem('cookie-consent')!=='accepted')return;const {copy,...event}=assignment;void fetch('/api/funnel-experiments/event',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({...event,consent:true,event:'cta_click'})}).catch(()=>{});}catch{}};
 const valid=assignment?.page===page?assignment:null;
 return {copy:valid?.copy||'Preview the paid workbook',campaign:valid?'funnel_'+valid.runId+'_'+valid.variantId:null,click};
}
