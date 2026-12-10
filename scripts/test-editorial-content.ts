import assert from 'node:assert/strict';
import fs from 'node:fs';
import {editorialTopics,rankEditorialTopics,createManualEditorialPlan,
  getEditorialPlanningOverview,queueEditorialBriefs,setEditorialPlanningSettings} from '../server/editorialPlanning.ts';
import {saveOrganicArticle,publishOrganicArticleNow,loadOrganicRevisionDraft} from '../server/organicEngine.ts';
import {organicSeeds} from '../server/organicSeeds.ts';

class Store {
  records=new Map<string,any>();
  tail:Promise<any>=Promise.resolve();
  doc(path:string){
    const store=this;
    return {path,get:async()=>({exists:store.records.has(path),data:()=>store.records.get(path)}),
      set:async(data:any,opts?:any)=>store.records.set(path,opts?.merge?{...store.records.get(path),...data}:data),
      update:async(data:any)=>store.records.set(path,{...store.records.get(path),...data})};
  }
  collection(name:string){
    const store=this;
    return {doc:(id:string)=>store.doc(name+'/'+id),
      limit:(n:number)=>({get:async()=>({docs:[...store.records.entries()]
        .filter(([key])=>key.startsWith(name+'/')).slice(0,n)
        .map(([key,value])=>({id:key.slice(name.length+1),data:()=>value}))})})};
  }
  runTransaction(fn:(tx:any)=>Promise<any>){
    const result=this.tail.then(async()=>{
      const writes:Array<()=>Promise<any>>=[];
      const tx={get:(ref:any)=>ref.get(),
        create:(ref:any,data:any)=>writes.push(()=>ref.set(data)),
        update:(ref:any,data:any)=>writes.push(()=>ref.update(data)),
        set:(ref:any,data:any,opts?:any)=>writes.push(()=>ref.set(data,opts))};
      const value=await fn(tx);
      for(const write of writes)await write();
      return value;
    });
    this.tail=result.catch(()=>{});
    return result;
  }
}
const store=new Store(),db:any=store;
assert.equal(editorialTopics.length,16);
assert.equal(new Set(editorialTopics.map(t=>t.slug)).size,editorialTopics.length);
assert.ok(editorialTopics.every(t=>t.sources.length>=2&&t.headings.length>=4));
const list=rankEditorialTopics({articles:[],queue:[],search:null});
assert.ok(list.some(t=>t.status==='candidate'));
assert.ok(list.every(t=>t.demandStatus==='research_required'));
assert.ok(list.every(t=>!t.searchEvidence));
assert.equal(rankEditorialTopics({articles:[{slug:editorialTopics[0].slug}],queue:[],search:null})
  .find(t=>t.slug===editorialTopics[0].slug)?.status,'covered');

const manual=await createManualEditorialPlan(db,{slug:'custom-human-topic',
  title:'A custom manually planned article for service businesses',
  query:'service business website examples',program:'leadpages',
  notes:'Original research on enquiry flows'},'admin');
assert.equal(manual.slug,'custom-human-topic');
await assert.rejects(()=>createManualEditorialPlan(db,{
  slug:'custom-human-topic',title:'Repeated custom article title for a business',
  query:'website leads',program:'leadpages'},'admin'),/already planned/i);
assert.ok((await getEditorialPlanningOverview(db)).manualPlans.some(t=>t.slug==='custom-human-topic'));
await assert.rejects(()=>createManualEditorialPlan(db,{
  slug:'Bad/Slug',title:'Another original research article title',query:'website leads',
  program:'leadpages'},'admin'),/slug/i);
const first=(await getEditorialPlanningOverview(db)).topics.find(t=>t.status==='candidate')!;
await setEditorialPlanningSettings(db,{maxBriefsPerBatch:5});
assert.equal((await queueEditorialBriefs(db,[first.id],'admin')).created,1);
assert.equal((await getEditorialPlanningOverview(db)).topics.find(t=>t.id===first.id)?.status,'queued');
await assert.rejects(()=>queueEditorialBriefs(db,[first.id],'admin'),/already has coverage|brief/i);
await setEditorialPlanningSettings(db,{planningEnabled:false});
await assert.rejects(()=>queueEditorialBriefs(db,[first.id],'admin'),/paused/i);

const draft={...organicSeeds[0],slug:'manually-reviewed-article',
  title:'Manually reviewed commercial worksheet for new ecommerce sellers',
  status:'draft' as const,publishAt:new Date().toISOString(),updatedAt:'',revision:0};
const saved=await saveOrganicArticle(db,{...draft,coverImage:undefined});
assert.equal(Object.prototype.hasOwnProperty.call(saved,'coverImage'),false,'Missing cover is omitted, not serialized as undefined');
const coverDraft=await saveOrganicArticle(db,{...draft,slug:'optional-cover-test',coverImage:'/og-printify.png'});
const {coverImage: _unused,...withoutCover}=coverDraft;
const preserved=await saveOrganicArticle(db,withoutCover);
assert.equal(preserved.coverImage,'/og-printify.png');
const removed=await saveOrganicArticle(db,{...preserved,coverImage:''});
assert.equal(Object.prototype.hasOwnProperty.call(removed,'coverImage'),false,'Explicit blank removes existing cover');
await assert.rejects(()=>publishOrganicArticleNow(db,{
  slug:saved.slug,revision:saved.revision,reviewed:false},'admin'),/review/i);
await assert.rejects(()=>publishOrganicArticleNow(db,{
  slug:saved.slug,revision:saved.revision+1,reviewed:true},'admin'),/edited/i);
const published=await publishOrganicArticleNow(db,{
  slug:saved.slug,revision:saved.revision,reviewed:true},'admin');
assert.ok(published.url.endsWith('/learn/manually-reviewed-article'));
assert.equal(store.records.get('organic_articles/manually-reviewed-article').status,'published');
assert.equal(store.records.has('organic_distribution/manually-reviewed-article'),false,'Publication creates no Pinterest draft');
await assert.rejects(()=>publishOrganicArticleNow(db,{
  slug:saved.slug,revision:published.revision,reviewed:true},'admin'),/already published/i);

const revisionPreview=await loadOrganicRevisionDraft(db,saved.slug,String(saved.revision));
assert.equal(revisionPreview.restoredFrom,saved.revision);
assert.equal(revisionPreview.article.revision,published.revision);
assert.equal(revisionPreview.article.status,'published');
assert.equal(store.records.get('organic_articles/'+saved.slug).revision,published.revision);
await assert.rejects(()=>saveOrganicArticle(db,{...revisionPreview.article,reviewed:false}),/review/i);
await assert.rejects(()=>loadOrganicRevisionDraft(db,saved.slug,String(published.revision)),/older/);
const routes=fs.readFileSync(new URL('../server.ts',import.meta.url),'utf8');
for(const route of ['/api/editorial-topics','/api/editorial-briefs','/api/editorial-manual-plan',
  '/api/editorial-settings','/api/organic-preview','/api/organic-publish-now','/api/organic-revision-draft'])
  assert.ok(routes.includes("'"+route+"',requireDb,requireAdmin"),'Admin guard missing: '+route);
const ui=fs.readFileSync(new URL('../src/components/admin/OrganicTrafficPanel.tsx',import.meta.url),'utf8');
assert.match(ui,/type="file"/);
assert.match(ui,/iframe title="Article preview" sandbox=""/);
assert.match(ui,/Publish now/);
assert.doesNotMatch(ui,/Approved cover image for RSS\/Pinterest|Distribution drafts/);
assert.match(ui,/EditorialPlanningPanel/);
const ai=fs.readFileSync(new URL('../server/affiliateOSIntelligence.ts',import.meta.url),'utf8');
assert.match(ai,/researchPack\.officialSources/);
console.log('PASS editorial content: 16 curated topics, no fabricated demand, manually planned ideas, deduplication, approval, draft import and guarded manual publication.');
