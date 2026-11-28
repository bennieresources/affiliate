import {affiliatePromotionReady} from './affiliateReadiness.ts';
import {expansionProgram} from '../src/data/affiliateExpansion.ts';
import crypto from 'node:crypto';
import {checkoutReady} from './revenueAutopilot.ts';
import {getPrimaryCommercialPrograms} from './affiliatePortfolio.ts';
import {allGuides} from '../src/data/guidesData.ts';
import {buyingGuides} from '../src/data/buyingGuides.js';
import { getAffiliateProgramRuntimeStatus } from './affiliateEngine.ts';
import { getEditorialPlanningOverview, createManualEditorialPlan, queueEditorialBriefs, topicalSimilarity } from './editorialPlanning.ts';
import { commercialSeeds, offerSeeds, competitorSeeds, keywordSeeds } from './commercialOpportunitySeeds.ts';
import { key, scoreOpportunity, validateKeyword, validateOffer, validateCandidate, type Candidate } from './commercialOpportunityModel.ts';
const id=(s:string)=>crypto.createHash('sha256').update(s).digest('hex').slice(0,40);
export async function importCommercialEvidence(db:any,input:any,actor:string){
 const rows=input?.rows;
 if(!Array.isArray(rows)||rows.length<1||rows.length>100)throw new Error('Import 1–100 evidence rows at a time.');
 const clean=rows.map(r=>validateKeyword(r));
 const ids=clean.map(r=>id(key(r.query)+'|'+r.market+'|'+key(r.source)+'|'+r.observedAt));
 if(new Set(ids).size!==ids.length)throw new Error('Duplicate evidence rows in import.');
 const batch=db.batch();
 clean.forEach((r,i)=>batch.set(db.collection('commercial_keyword_evidence').doc(ids[i]),{...r,importedAt:new Date().toISOString(),importedBy:actor}));
 await batch.commit();return {saved:clean.length};
}
export async function saveCommercialOffer(db:any,input:any,actor:string){
 const offer=validateOffer(input);
 await db.collection('commercial_offer_discovery').doc(offer.slug).set({...offer,updatedAt:new Date().toISOString(),updatedBy:actor});
 return {slug:offer.slug};
}
export async function saveCommercialCandidate(db:any,input:any,actor:string){
 const candidate=validateCandidate(input);
 await db.collection('commercial_candidates').doc(candidate.id).set({...candidate,updatedBy:actor,updatedAt:new Date().toISOString()});
 return {id:candidate.id};
}
export async function getCommercialOpportunityOverview(db:any){
 const [rawEvidence,rawOffers,editorial,search,basePrograms,articles,queue,custom,primaryPrograms]=await Promise.all([
 db.collection('commercial_keyword_evidence').orderBy('observedAt','desc').limit(500).get(),
 db.collection('commercial_offer_discovery').limit(200).get(),
 getEditorialPlanningOverview(db),db.collection('organic_config').doc('search').get(),
 getAffiliateProgramRuntimeStatus(db),db.collection('organic_articles').limit(350).get(),
 db.collection('affiliate_os_content_queue').limit(350).get(),db.collection('commercial_candidates').limit(200).get(),getPrimaryCommercialPrograms(db)]);
 const programs=[...basePrograms,...primaryPrograms];
 const evidenceMap=new Map(keywordSeeds.map(e=>[id(key(e.query)+'|'+e.market+'|'+key(e.source)+'|'+e.observedAt),e]));
 rawEvidence.docs.forEach((d:any)=>evidenceMap.set(d.id,d.data()));
 const evidence=[...evidenceMap.values()];
 const offers=new Map(offerSeeds.map(o=>[o.slug,o]));
 rawOffers.docs.forEach((d:any)=>{const o=d.data();offers.set(o.slug,o)});
 const existing=[...allGuides.map(g=>({slug:g.slug,title:g.title,keyword:''})),...buyingGuides.map(g=>({slug:g.slug,title:g.title,keyword:''})),...articles.docs.map((d:any)=>({slug:d.id,...d.data()})),...queue.docs.map((d:any)=>({slug:d.data().brief?.slug||d.data().article?.slug,title:d.data().brief?.suggestedTitle||d.data().article?.title,keyword:d.data().brief?.query||d.data().article?.keyword}))];
 const candidates:Candidate[]=[...[...commercialSeeds,...custom.docs.map((d:any)=>({...validateCandidate(d.data()),releaseSource:d.data().releaseSource||null,researchNotes:d.data().researchNotes||''}))].map(c=>({...c,covered:c.covered||existing.some((e:any)=>e.slug===c.slug||key(String(e.keyword||''))===key(c.query)||topicalSimilarity(c.title+' '+c.query,String(e.title||'')+' '+String(e.keyword||''))>=0.86)})),...editorial.topics.map(t=>({id:t.id,slug:t.slug,title:t.title,query:t.query,program:t.program,intent:'commercial' as const,format:'editorial guide',effort:2 as const,destination:'/'+t.program,editorialId:t.id,covered:t.status!=='candidate'||existing.some((e:any)=>e.slug===t.slug||key(String(e.keyword||''))===key(t.query)||topicalSimilarity(t.title+' '+t.query,String(e.title||'')+' '+String(e.keyword||''))>=0.86)}))];
 // Additional candidates are explicitly registered by an administrator; evidence alone cannot publish pages.
 const rows=candidates.map(c=>scoreOpportunity(c,evidence,search.data(),c.program.startsWith('owned-')?{ownedCheckoutReady:checkoutReady(db)}:programs.find(p=>p.slug===c.program)));
 rows.sort((a,b)=>Number(b.status==='ready_for_brief')-Number(a.status==='ready_for_brief')||b.score-a.score||a.id.localeCompare(b.id));
 const publicOffers=[...offers.values()].map(o=>{const p=programs.find(x=>x.slug===o.slug||(x.slug==='systeme-io'&&o.slug==='systeme'));return {...o,approvalStatus:p?.approvalStatus||'unverified',configured:p?.isConfigured===true,active:affiliatePromotionReady(p)}});
 return {generatedAt:new Date().toISOString(),rows,offers:publicOffers,competitors:competitorSeeds,
 summary:{candidates:rows.length,ready:rows.filter(r=>r.status==='ready_for_brief').length,reviewExisting:rows.filter(r=>r.status==='review_existing').length,blocked:rows.filter(r=>r.status==='blocked').length,evidence:evidence.length,offers:publicOffers.length,active:publicOffers.filter(o=>o.active).length},limits:{evidenceCapped:rawEvidence.size>=500,offersCapped:rawOffers.size>=200,candidatesCapped:custom.size>=200,coverageCapped:articles.size>=350||queue.size>=350},
 note:'Prioritization score is a workflow heuristic, not ranking probability or revenue forecast. Imported metrics are owner-supplied source evidence. Discovery alone does not configure a referral URL.'};
}
export async function queueCommercialOpportunity(db:any,rawId:unknown,actor:string){
 const overview=await getCommercialOpportunityOverview(db);
 if(overview.limits.coverageCapped)throw new Error('Coverage scan reached its safety limit; resolve duplicate risk before queueing.');
 const row=overview.rows.find(r=>r.id===rawId);
 if(!row||row.status!=='ready_for_brief')throw new Error('Opportunity is not ready; resolve research and referral-configuration blockers first.');
 const fresh=row.evidence.filter(e=>{const age=Date.now()-Date.parse(e.observedAt);return age>=0&&age<=90*86400000;});
 if(row.editorialId){
  const result=await queueEditorialBriefs(db,[row.editorialId],actor);
  // Preserve the original official sources and attach provenance, not claims of independent verification.
  await db.collection('affiliate_os_content_queue').doc(row.editorialId).set({researchPack:{commercialEvidence:fresh.slice(0,20),commercialScore:row.score}},{merge:true});
  return result;
 }
 const release=(row as any).releaseSource;
 const notes=['Commercial opportunity review: '+row.query,...(release?['Official release source: '+release.url,String((row as any).researchNotes||'')]:[]),'Evidence: '+fresh.map(e=>e.source+' '+e.market+' '+e.observedAt+' '+e.sourceUrl).join('; '),'Competitor research: '+fresh.flatMap(e=>e.competitors.map(c=>c.url+' '+c.gap)).join('; '),'Confirm original value and official offer terms before publishing.'].join('\n').slice(0,4000);
 const result=await createManualEditorialPlan(db,{slug:row.slug,title:row.title,query:row.query,program:row.program,notes},actor);
 const officialSources=row.program==='owned-kdp'?[{label:'KDP paperback royalty documentation',url:'https://kdp.amazon.com/en_US/help/topic/G201834330'}]:row.program==='owned-digital'?[{label:'Stripe pricing',url:'https://stripe.com/pricing'}]:row.program==='highlevel'?[{label:'HighLevel pricing',url:'https://www.gohighlevel.com/pricing'},{label:'HighLevel workflow documentation',url:'https://help.gohighlevel.com/support/solutions/articles/155000002288-workflows-overview'}]:row.program==='systeme-io'?[{label:'Systeme.io pricing',url:'https://systeme.io/pricing'},{label:'Systeme.io digital delivery',url:'https://help.systeme.io/article/294-how-to-send-an-automatic-email-containing-a-file-after-the-sale'}]:[];
 const expansion=expansionProgram(row.program);if(expansion){officialSources.push({label:expansion.name+' current pricing',url:expansion.pricingUrl},{label:expansion.name+' official product information',url:expansion.standardUrl});}
 if(release)officialSources.push({label:'Official software release',url:release.url});
 await db.collection('affiliate_os_content_queue').doc(result.id).set({researchPack:{commercialEvidence:fresh.slice(0,20),commercialScore:row.score,...(release?{releaseSource:release}:{}),...(officialSources.length?{officialSources}:{})}},{merge:true});
 return result;
}
