import {validateCandidate} from './commercialOpportunityModel.ts';
export function launchResearchHypothesis(signal:any){
 // Only fresh merchant-facing topics, not routine SDK version bumps or security advisories.
 if(signal?.repo!=='shopify.dev/changelog'||signal.candidateId||!/^https:\/\/shopify\.dev\/changelog\//.test(String(signal.url||'')))return null;
 const title=String(signal.title||'').trim();
 if(!/\b(checkout|payments?|merchant|storefront|product|order|discount|shipping|fulfill|catalog|subscription|markets|inventory)\b/i.test(title)||/\b(deprecated|deprecation|security|breaking|API version|bug fix)\b/i.test(title))return null;
 const tag=String(signal.tag||'').toLowerCase().replace(/[^a-z0-9-]/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'').slice(0,64);
 if(!tag)return null;
 const query=('Shopify '+title.replace(/^Shopify\s+/i,'')).split(/\s+/).slice(0,10).join(' ').slice(0,80).trim();
 const candidate=validateCandidate({slug:'shopify-'+tag,title:('Shopify change: '+title).slice(0,100),query,program:'shopify',intent:'commercial',effort:2,format:'decision guide'});
 return {...candidate,releaseSource:{id:signal.id,url:signal.url,repo:signal.repo,tag:signal.tag,publishedAt:signal.publishedAt},researchNotes:'Automatically suggested research hypothesis from official merchant-facing changelog. Verify the actual change, audience, keyword demand, competition and affiliate acceptance before any brief. Not owner-reviewed evidence.'};
}
export async function queueLaunchResearch(db:any,now=new Date()){
 const control=(await db.collection('affiliate_os').doc('control').get()).data();
 if(control?.killSwitches?.maintenanceMode||control?.killSwitches?.contentGeneration)return {added:0,skipped:true};
 const settings=(await db.collection('commercial_growth').doc('launch-settings').get()).data();
 if(settings?.enabled!==true)return {added:0,skipped:true};
 const signals=await db.collection('commercial_launch_signals').orderBy('publishedAt','desc').limit(60).get();let added=0;
 for(const doc of signals.docs){if(added>=2)break;const signal=doc.data();const time=Date.parse(signal.publishedAt);if(!Number.isFinite(time)||time>now.getTime()||now.getTime()-time>30*86400000)continue;
  const c=launchResearchHypothesis(signal);if(!c)continue;
  const dest=db.collection('commercial_candidates').doc(c.id);
  const created=await db.runTransaction(async(tx:any)=>{const [fresh,old]=await Promise.all([tx.get(doc.ref),tx.get(dest)]);if(!fresh.exists||fresh.data()?.candidateId||old.exists)return false;tx.create(dest,{...c,updatedBy:'launch-radar',updatedAt:now.toISOString()});tx.set(doc.ref,{candidateId:c.id,status:'candidate_registered',registrationMode:'automatic_research_only',registeredAt:now.toISOString()},{merge:true});return true;});if(created)added++;
 }
 return {added,skipped:false};
}
