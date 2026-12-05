import {bridgeReady,supabaseClient} from './supabaseEditorialBridge.ts';
const origin='https://cnymfxyoaqbecgcuenjk.supabase.co';
type Remote=ReturnType<typeof supabaseClient>;
type FirebaseAdmin={uid:string;email:string;email_verified?:boolean;auth_time?:number};
function verifiedFirebase(user:FirebaseAdmin){
 if(!user||user.email_verified!==true||typeof user.uid!=='string'||!user.uid||typeof user.email!=='string'||!user.email.includes('@')||!Number.isFinite(user.auth_time)||Date.now()/1000-Number(user.auth_time)>900)throw Error('Sign out and sign in again with your verified Google account before enrollment.');
 return user.email.trim().toLowerCase();
}
async function authRequest(path:string,body:unknown,key:string,fetcher:typeof fetch=fetch){
 const response=await fetcher(origin+'/auth/v1'+path,{method:'POST',headers:{apikey:key,...(key.startsWith('eyJ')?{Authorization:'Bearer '+key}:{}),'Content-Type':'application/json'},body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(12000)});
 return {ok:response.ok,status:response.status,data:await response.json().catch(()=>({}))};
}
export async function startAdminEnrollment(user:FirebaseAdmin,publicKey:string,fetcher:typeof fetch=fetch){
 const email=verifiedFirebase(user);
 if(!bridgeReady()||!publicKey||!/^sb_publishable_|^eyJ/.test(publicKey))throw Error('Enrollment is not configured.');
 // The OTP is sent only to the email already authenticated by Firebase.
 // Sign-up is permitted here because this route itself requires a recent verified administrator.
 const r=await authRequest('/otp',{email,create_user:true},publicKey,fetcher);
 if(!r.ok)throw Error('Supabase could not deliver an enrollment email. Check Auth email settings.');
 return {sent:true};
}
export async function finishAdminEnrollment(user:FirebaseAdmin,code:unknown,publicKey:string,remote:Remote=supabaseClient(),fetcher:typeof fetch=fetch){
 const email=verifiedFirebase(user);
 if(typeof code!=='string'||!/^\d{6,10}$/.test(code)||!publicKey)throw Error('Enter the email verification code.');
 const result=await authRequest('/verify',{email,token:code,type:'email'},publicKey,fetcher);
 const identity=result.data?.user;
 if(!result.ok||!identity?.email_confirmed_at||identity.is_anonymous===true||identity.email?.toLowerCase()!==email||!/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.test(identity.id||''))throw Error('Email verification failed.');
 const linked=await remote('/rpc/resource_enroll_verified_admin','POST',{p_user:identity.id,p_firebase_uid:user.uid,p_email:email});
 // Never return the Supabase access or refresh token to the enrollment UI.
 if(linked!==true)throw Error('Identity mapping conflicts with an existing account or enrollment is disabled.');
 return {mapped:true};
}
