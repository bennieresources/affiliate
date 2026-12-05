import React,{useState} from 'react';
import {getAuthHeaders} from '../../services/adminDataService';
async function request(path:string,body?:unknown){
 const response=await fetch('/api/organic-db-'+path,{method:body===undefined?'GET':'POST',headers:{...await getAuthHeaders(),'Content-Type':'application/json'},cache:'no-store',...(body===undefined?{}:{body:JSON.stringify(body)})});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw Error(data.error||'Migration request failed.');
 return data;
}
type Result={collection:string;copied:number;verified:number;conflicts:number;errors:number;matched:number;mismatches:number;nestedCollections:number;sourceCount:number|null;targetCount:number|null;state:string};
export function ResourceCutoverPanel(){
 const [inventory,setInventory]=useState<any>(null),[gate,setGate]=useState<any>(null),[results,setResults]=useState<Result[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[code,setCode]=useState(''),[sent,setSent]=useState(false),[mapped,setMapped]=useState(false);
 const button='rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white disabled:opacity-50';
 const run=async(fn:()=>Promise<void>)=>{setBusy(true);setError('');try{await fn();}catch(e){setError((e as Error).message);}finally{setBusy(false);}};
 const update=(row:Result)=>setResults(previous=>[...previous.filter(x=>x.collection!==row.collection),{...row}]);
 const scan=async()=>{
  const current=await request('business-inventory');setInventory(current);
  const collections:string[]=current.supported.filter((c:string)=>current.collections.includes(c));
  for(const collection of collections){
   const row:Result={collection,copied:0,verified:0,conflicts:0,errors:0,matched:0,mismatches:0,nestedCollections:0,sourceCount:null,targetCount:null,state:'Copying'};
   update(row);
   try{
    let cursor:string|null=null;
    for(let page=0;page<1000;page++){
     const result=await request('business-copy',{collection,...(cursor?{cursor}:{})});
     row.copied+=result.copied;row.verified+=result.verified;row.conflicts+=result.conflicts;row.errors+=result.errors;update(row);
     if(result.errors||result.conflicts)throw Error('Source or target conflict. Existing records preserved.');
     if(result.complete)break;
     if(!result.nextCursor||result.nextCursor===cursor||page===999)throw Error('Copy pagination incomplete.');
     cursor=result.nextCursor;
    }
    row.state='Reconciling';update(row);cursor=null;
    for(let page=0;page<1000;page++){
     const result=await request('business-verify',{collection,...(cursor?{cursor}:{})});
     row.matched+=result.matched;row.mismatches+=result.mismatches;row.nestedCollections+=result.nestedCollections;update(row);
     if(result.complete)break;
     if(!result.nextCursor||result.nextCursor===cursor||page===999)throw Error('Reconciliation pagination incomplete.');
     cursor=result.nextCursor;
    }
    const counts=await request('business-counts',{collection});row.sourceCount=counts.sourceCount;row.targetCount=counts.targetCount;
    row.state=counts.countsMatch&&row.matched===counts.sourceCount&&!row.mismatches&&!row.nestedCollections?'Shadow matched':'Blocked';
   }catch(e){row.state='Blocked: '+(e as Error).message;update(row);continue;}
   update(row);
  }
 };
 return <details open className="rounded-xl border bg-white p-5 space-y-3"><summary className="cursor-pointer font-bold">Supabase full-site migration</summary>
  <p className="text-sm text-slate-600">Copies supported Firebase records to server-only shadow tables, then checks every document. Existing records are not overwritten. Credential-bearing settings are encrypted before transfer. A blocked collection does not prevent the remaining collections from being checked. Production routing is unchanged.</p>
  <div className="flex flex-wrap gap-2"><button className={button} disabled={busy} onClick={()=>run(async()=>{setInventory(await request('business-inventory'));setGate(await request('cutover-gate'));})}>Inspect source and cutover state</button><button className={button} disabled={busy} onClick={()=>run(scan)}>Copy and reconcile supported collections</button></div>
  {busy&&<p className="text-sm">Migration request running.</p>}{error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
  {inventory&&<p className="text-sm">Source collections: {inventory.collections.length}. Not covered by business importer: {inventory.unsupported.join(', ')||'None'}. Editorial collections are checked separately.</p>}
  {gate&&<div className="text-sm"><p>Phase: {gate.phase} · Auth: {gate.authMode} · Request barrier: {gate.requestBarrierEnabled?'On':'Off'}</p><ul className="list-disc pl-5">{gate.blockers.map((b:string)=><li key={b}>{b}</li>)}</ul></div>}
  {results.length>0&&<div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr><th>Collection</th><th>Copied</th><th>Matched</th><th>Source / target</th><th>State</th></tr></thead><tbody>{results.map(r=><tr key={r.collection} className="border-t"><td>{r.collection}</td><td>{r.copied}</td><td>{r.matched}</td><td>{r.sourceCount??'—'} / {r.targetCount??'—'}</td><td>{r.state}</td></tr>)}</tbody></table></div>}
  <div className="border-t pt-3 space-y-2"><h3 className="font-semibold">Enroll current administrator in Supabase Auth</h3><p className="text-sm">Sign in recently using your existing verified Google account. The Supabase Magic Link email template must contain the one-time code. Enrollment does not change the active login provider.</p>
  <button className={button} disabled={busy||mapped} onClick={()=>run(async()=>{await request('auth-enroll-start',{});setSent(true);})}>Send enrollment code</button>
  {sent&&!mapped&&<div className="flex flex-wrap gap-2"><input aria-label="Email verification code" autoComplete="one-time-code" inputMode="numeric" value={code} onChange={e=>setCode(e.target.value)} className="rounded border p-2" maxLength={10}/><button className={button} disabled={busy||!/^\d{6,10}$/.test(code)} onClick={()=>run(async()=>{await request('auth-enroll-finish',{code});setCode('');setMapped(true);})}>Verify and link account</button></div>}
  {mapped&&<p className="text-sm text-green-700">Identity mapped; Firebase remains the active login provider.</p>}</div>
 </details>;
}
