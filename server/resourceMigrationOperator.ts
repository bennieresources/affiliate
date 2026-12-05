import crypto from 'node:crypto';
import type {Firestore} from 'firebase-admin/firestore';
import {getAuth} from 'firebase-admin/auth';
import {businessInventory,businessCollectionCounts,mirrorBusinessPage,reconcileBusinessPage} from './businessMigration.ts';
import {supabaseClient} from './supabaseEditorialBridge.ts';
type Remote=ReturnType<typeof supabaseClient>;
export function operatorCapability(header:unknown){
 if(typeof header!=='string'||!/^Migration [0-9a-f]{64}$/.test(header))return null;
 return crypto.createHash('sha256').update(header.slice(10)).digest('hex');
}
export async function executeOperatorJob(db:Firestore,header:unknown,remote:Remote=supabaseClient()){
 const hash=operatorCapability(header);
 if(!hash)return {status:401,body:{error:'Unauthorized'}};
 const job=await remote('/rpc/resource_claim_migration_job','POST',{p_hash:hash});
 if(!job||typeof job.id!=='string')return {status:401,body:{error:'Unauthorized'}};
 try{
  let result:any;
  if(job.task==='inventory')result=await businessInventory(db);
  else if(job.task==='counts')result=await businessCollectionCounts(db,job.collection,remote);
  else if(job.task==='auth-inventory'){
   let total=0,verified=0,disabled=0,token:string|undefined;
   for(let page=0;page<100;page++){
    const response=await getAuth().listUsers(1000,token);
    total+=response.users.length;verified+=response.users.filter(u=>u.emailVerified).length;disabled+=response.users.filter(u=>u.disabled).length;
    token=response.pageToken;if(!token)break;if(page===99)throw Error('Auth inventory exceeds safety limit.');
   }
   result={total,verified,disabled};
  }else if(job.task==='copy'||job.task==='verify'){
   let cursor=job.cursor??undefined;
   let scanned=0,copied=0,verified=0,conflicts=0,errors=0,matched=0,mismatches=0,nestedCollections=0,complete=false;
   const started=Date.now();
   for(let page=0;page<5;page++){
    if(page>0&&Date.now()-started>45000)break;
    if(job.task==='copy'){
     const r=await mirrorBusinessPage(db,job.collection,cursor,remote);
     scanned+=r.scanned;copied+=r.copied;verified+=r.verified;conflicts+=r.conflicts;errors+=r.errors;complete=r.complete;
     if(r.conflicts||r.errors){complete=false;break;}
     cursor=r.nextCursor??undefined;
    }else{
     const r=await reconcileBusinessPage(db,job.collection,cursor,remote);
     scanned+=r.scanned;matched+=r.matched;mismatches+=r.mismatches;nestedCollections+=r.nestedCollections;complete=r.complete;cursor=r.nextCursor??undefined;
    }
    if(complete)break;
    if(!cursor)throw Error('Invalid migration pagination.');
   }
   result={collection:job.collection,scanned,copied,verified,conflicts,errors,matched,mismatches,nestedCollections,complete,nextCursor:complete?null:cursor??null};
  }else throw Error('Unsupported migration task.');
  const ok=await remote('/rpc/resource_finish_migration_job','POST',{p_id:job.id,p_hash:hash,p_ok:true,p_result:result});
  if(ok!==true)throw Error('Migration receipt unavailable.');
  return {status:200,body:{jobId:job.id,recorded:true}};
 }catch{
  await remote('/rpc/resource_finish_migration_job','POST',{p_id:job.id,p_hash:hash,p_ok:false,p_result:{error:'Task failed; inspect configuration and source data types.'}}).catch(()=>{});
  return {status:503,body:{jobId:job.id,recorded:false}};
 }
}
