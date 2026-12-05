import {supabaseClient} from './supabaseEditorialBridge.ts';
import {readNativeControl} from './nativeEditorialWriter.ts';
type Remote=ReturnType<typeof supabaseClient>;
// Read-only gate inspection. A requested freeze is not proof that legacy writes have drained.
export async function inspectCutoverGate(remote:Remote=supabaseClient()){
 const [rows,native]=await Promise.all([remote('/resource_cutover_control?select=phase,freeze_requested,auth_mode&singleton=eq.true'),readNativeControl(remote)]);
 if(rows.length!==1)throw Error('Invalid cutover control.');
 const row=rows[0];
 const blockers:string[]=[];
 if(!row.freeze_requested)blockers.push('Write freeze not requested.');
 if(row.phase!=='validated')blockers.push('No independently validated migration state.');
 if(native.authority!=='firestore'||native.nativeWritesEnabled)blockers.push('Unexpected source authority.');
 blockers.push('Global freeze not proven across old deployments and in-flight operations; operational repositories, authenticated integration tests and reverse replay rehearsal remain unverified.');
 return {ready:false,phase:row.phase,freezeRequested:row.freeze_requested,authMode:row.auth_mode,native,blockers};
}
