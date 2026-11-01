import { useEffect, useState } from 'react';
type Info={active:boolean; approvalVerified:boolean};
let cache:Record<string,Info>|null=null;
let request:Promise<Record<string,Info>>|null=null;
function load():Promise<Record<string,Info>> {
  if(cache) return Promise.resolve(cache);
  if(!request) request=fetch('/api/public/partner-status',{headers:{Accept:'application/json'}})
    .then(async res=>{if(!res.ok) throw Error('Status unavailable');const data=await res.json();const next:Record<string,Info>={};for(const p of Array.isArray(data.programs)?data.programs:[]){if(typeof p?.slug==='string'&&/^[a-z0-9-]+$/.test(p.slug))next[p.slug]={active:p.active===true,approvalVerified:p.approvalVerified===true};}cache=next;return next;})
    .catch(()=>({} as Record<string,Info>)).finally(()=>{request=null;});
  return request;
}
export function usePartnerAvailability(slug:string){
  const [current,setCurrent]=useState<Info|null>(cache?.[slug]??null);
  useEffect(()=>{let mounted=true;setCurrent(cache?.[slug]??null);load().then(info=>{if(mounted)setCurrent(info[slug]??{active:false,approvalVerified:false});});return()=>{mounted=false;};},[slug]);
  return {active:current?.active===true && current?.approvalVerified===true,approvalVerified:current?.approvalVerified===true};
}
