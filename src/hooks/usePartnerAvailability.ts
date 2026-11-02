import { useEffect, useState } from 'react';
/** Link readiness is based on valid owner-configured HTTPS URLs, not network approval records. */
type Status={active:boolean;configured:boolean;paused:boolean};
let cache:Record<string,Status>|null=null;
let cacheExpires=0;
let pending:Promise<Record<string,Status>>|null=null;
function load():Promise<Record<string,Status>> {
  if(cache && Date.now()<cacheExpires)return Promise.resolve(cache);
  if(!pending)pending=fetch('/api/public/partner-status',{headers:{Accept:'application/json'},cache:'no-store'})
    .then(async r=>{
      if(!r.ok)throw Error('Partner status unavailable');
      const data=await r.json();
      const next:Record<string,Status>={};
      for(const p of Array.isArray(data.programs)?data.programs:[]){
        if(typeof p?.slug==='string' && /^[a-z0-9-]+$/.test(p.slug))
          next[p.slug]={active:p.active===true,configured:p.configured===true,paused:p.paused===true};
      }
      cache=next;cacheExpires=Date.now()+60_000;return next;
    }).catch(()=>cache||({} as Record<string,Status>)).finally(()=>{pending=null});
  return pending;
}
export function usePartnerAvailability(slug:string){
  const cleanSlug=slug.toLowerCase();
  const [current,setCurrent]=useState<Status|null>(cache?.[cleanSlug]||null);
  useEffect(()=>{
    let mounted=true;
    setCurrent(cache?.[cleanSlug]||null);
    load().then(result=>{if(mounted)setCurrent(result[cleanSlug]||{active:false,configured:false,paused:false})});
    return()=>{mounted=false};
  },[cleanSlug]);
  return {active:current?.active===true,configured:current?.configured===true,
          paused:current?.paused===true,loading:current===null};
}
