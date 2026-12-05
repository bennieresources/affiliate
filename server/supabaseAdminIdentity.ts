import {bridgeReady,supabaseClient} from './supabaseEditorialBridge.ts';
type Remote=ReturnType<typeof supabaseClient>;
const origin='https://cnymfxyoaqbecgcuenjk.supabase.co';
export async function verifyMappedSupabaseAdmin(token:string,allowedEmails:string[],remote:Remote=supabaseClient(),fetcher:typeof fetch=fetch){
 if(!bridgeReady()||!token||token.length>16000)throw Error('Auth unavailable.');
 const control=await remote('/resource_cutover_control?select=auth_mode&singleton=eq.true');
 if(control.length!==1||control[0].auth_mode!=='supabase')throw Error('Supabase Auth not enabled.');
 // Verify session with the project's Auth server; never trust client JWT payload or user_metadata.
 const response=await fetcher(origin+'/auth/v1/user',{headers:{apikey:process.env.RESOURCE_SUPABASE_SERVER_KEY!.trim(),Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error('Invalid or expired session.');
 const user=await response.json();
 const email=typeof user.email==='string'?user.email.trim().toLowerCase():'';
 if(!/^[0-9a-f-]{36}$/i.test(user.id||'')||!email||!user.email_confirmed_at||user.is_anonymous===true||!allowedEmails.includes(email))throw Error('Unauthorized administrator.');
 const mappings=await remote('/resource_admin_identity?select=user_id,firebase_uid,verified_email,enabled&user_id=eq.'+encodeURIComponent(user.id));
 const mapping=mappings[0];
 if(mappings.length!==1||mapping.enabled!==true||mapping.verified_email!==email||!mapping.firebase_uid)throw Error('Administrator identity not migrated.');
 return {uid:mapping.firebase_uid,email,supabaseUserId:user.id};
}
