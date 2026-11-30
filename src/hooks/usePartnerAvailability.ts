import { useEffect, useState } from 'react';
type Info={active:boolean; approvalVerified:boolean};
let cache:Record<string,Info>|null=null;
let request:Promise<Record<string,Info>>|null=null;
let cachedAt=0;
const cacheValid=()=>cache&&Date.now()-cachedAt<60000;
function load():Promise<Record<string,Info>> {
  if(cacheValid()) return Promise.resolve(cache!);
  if(!request) request=fetch('/api/public/partner-status',{headers:{Accept:'application/json'},cache:'no-store'})
    .then(async res=>{if(!res.ok) throw Error('Status unavailable');const data=await res.json();const next:Record<string,Info>={};for(const p of Array.isArray(data.programs)?data.programs:[]){if(typeof p?.slug==='string'&&/^[a-z0-9-]+$/.test(p.slug))next[p.slug]={active:p.active===true,approvalVerified:p.approvalVerified===true};}cache=next;cachedAt=Date.now();return next;})
    .catch(()=>{cache=null;cachedAt=0;return {} as Record<string,Info>;}).finally(()=>{request=null;});
  return request;
}
export function usePartnerAvailability(slug:string){
  const [current,setCurrent]=useState<Info|null>((cacheValid()?cache?.[slug]:null)??null);
  useEffect(()=>{let mounted=true;setCurrent((cacheValid()?cache?.[slug]:null)??null);const refresh=()=>{load().then(info=>{if(mounted)setCurrent(info[slug]??{active:false,approvalVerified:false});});};refresh();const timer=window.setInterval(refresh,60000);return()=>{mounted=false;window.clearInterval(timer);};},[slug]);
  return {active:current?.active===true,approvalVerified:current?.approvalVerified===true};
}
