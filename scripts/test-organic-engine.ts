import assert from 'node:assert/strict';
import fs from 'node:fs';
import { google } from 'googleapis';
import { installOrganicPack, organicPublishingEnabled, publishDueArticles, saveOrganicArticle, publishedArticles, recoveredSeedArticle, validateArticle, renderBody, renderOrganicPage, renderOrganicFeed } from '../server/organicEngine.ts';
import { organicSeeds } from '../server/organicSeeds.ts';
import { getLiveSearchConsoleData } from '../server/trafficEngine.ts';
import { builtGuideRoutes } from '../server/seoRoutes.ts';

// Deterministic serialized transaction harness. Production relies on Neon Postgres's
// transaction retries for concurrent invocations; this does not emulate its network.
class Store {
  records = new Map<string,any>();
  tail: Promise<any> = Promise.resolve();
  doc(path:string) {
    return {path,get:async()=>({exists:this.records.has(path),data:()=>this.records.get(path)}),
      set:async(data:any,options?:any)=>this.records.set(path,options?.merge?{...this.records.get(path),...data}:data),
      update:async(data:any)=>this.records.set(path,{...this.records.get(path),...data})};
  }
  collection(name:string) {
    const query = (filter?:(a:any)=>boolean):any => ({
      doc:(id:string)=>this.doc(`${name}/${id}`),
      where:(key:string,_op:string,value:any)=>query(a=>a[key]===value),
      get:async()=>({docs:[...this.records.entries()].filter(([key,value])=>key.startsWith(`${name}/`) && (!filter || filter(value))).map(([key,value])=>({id:key.slice(name.length+1),data:()=>value}))})
    });return query();
  }
  runTransaction(fn:any) {
    const result = this.tail.then(async()=>{
      const writes:(()=>void)[]=[];
      const tx={get:(ref:any)=>ref.get(),getAll:(...refs:any[])=>Promise.all(refs.map(r=>r.get())),
        set:(ref:any,data:any,options?:any)=>writes.push(()=>ref.set(data,options)),
        create:(ref:any,data:any)=>writes.push(()=>ref.set(data)),
        update:(ref:any,data:any)=>writes.push(()=>ref.update(data))};
      const value=await fn(tx);writes.forEach(write=>write());return value;
    });this.tail=result.catch(()=>{});return result;
  }
}

assert.equal(organicPublishingEnabled(undefined),true,'first install activates the launch pack');
assert.equal(organicPublishingEnabled({}),false,'existing settings without an enabled flag fail closed');
assert.equal(organicPublishingEnabled({enabled:true}),true,'active publishing stays active');
assert.equal(organicPublishingEnabled({enabled:false}),false,'an operator pause survives content sync');
for (const slug of ['etsy-pod-listing-launch-checklist','pod-first-thirty-days-review']) {
  const recovered = recoveredSeedArticle(slug)!;
  assert.equal(recovered.status,'published',`${slug} recovery is explicitly public`);
  assert.ok(recovered.body.split(/\s+/).length >= 300,`${slug} contains substantive content`);
  assert.ok(recovered.sources.length > 0,`${slug} includes source references`);
  const page = renderOrganicPage([],recovered);
  assert.ok(page.includes(`https://resources.bennietay.com/learn/${slug}`),`${slug} uses its canonical URL`);
  assert.ok(!page.includes('utm_source=internal'),`${slug} related links preserve acquisition attribution`);
}
assert.equal(recoveredSeedArticle('not-a-recovered-article'),undefined,'recovery does not expose the wider scheduled queue');

const store = new Store();const db:any=store;const now=new Date('2026-09-01T04:00:00.000Z');
assert.deepEqual(builtGuideRoutes([{slug:'published'},{slug:'unbuilt'},{slug:'../invalid'}],s=>s==='published'),['/published'],'Sitemap excludes unavailable legacy routes');
await installOrganicPack(db,now);
assert.equal((await installOrganicPack(db,now)).installed,false,'Installation is idempotent');
assert.equal(store.records.size,organicSeeds.length + 1);
for(const seed of organicSeeds) validateArticle({...seed,status:'approved',publishAt:now.toISOString(),updatedAt:now.toISOString(),revision:1});
await Promise.all([publishDueArticles(db,now),publishDueArticles(db,now)]);
assert.equal((await publishedArticles(db)).length,1,'Concurrent retry cannot publish a second article');
assert.equal([...store.records.keys()].filter(k=>k.startsWith('organic_distribution/')).length,1);
assert.equal((await publishDueArticles(db,now)).state,'daily_limit');
const next = new Date('2026-09-08T04:00:00.000Z');
await store.doc('organic_config/settings').update({enabled:false});
assert.equal((await publishDueArticles(db,next)).state,'paused');
await installOrganicPack(db,next);
assert.equal(store.records.get('organic_config/settings').enabled,false,'content sync does not reactivate paused publishing');
await store.doc('organic_config/settings').update({enabled:true});
await publishDueArticles(db,next);
assert.equal((await publishedArticles(db)).length,3,'Configured maxPerDay allows the next two due articles to publish');

const fresh={...organicSeeds[0],slug:'a-new-worksheet',status:'draft',publishAt:now.toISOString(),revision:0};
const saved=await saveOrganicArticle(db,fresh);
await assert.rejects(()=>saveOrganicArticle(db,{...saved,status:'approved'}),/Confirm/);
await assert.rejects(()=>saveOrganicArticle(db,{...saved,status:'published',reviewed:true}),/scheduler/);
await assert.rejects(()=>saveOrganicArticle(db,{...saved,revision:0}),/changed/);
await assert.rejects(()=>saveOrganicArticle(db,{...saved,sources:[{label:'bad',url:'javascript:alert(1)'}]}),/HTTPS/);
await assert.rejects(()=>saveOrganicArticle(db,{...saved,status:'approved',reviewed:true,body:'Thin draft'}),/300 words/);
await saveOrganicArticle(db,{...saved,status:'approved',reviewed:true});
const third = new Date('2026-09-09T04:00:00.000Z');
await publishDueArticles(db,third);
assert.equal((await publishedArticles(db)).length,5,'All due articles publish up to the configured daily cap');
const published = (await publishedArticles(db)).find(a=>a.slug===fresh.slug)!;
await saveOrganicArticle(db,{...published,reviewed:true,title:'An updated useful print-on-demand worksheet'});
assert.equal(store.records.get('organic_articles/'+fresh.slug).publishedAt,published.publishedAt,'Live edits preserve original publication date');

const live = await publishedArticles(db);
assert.equal(live.some(a=>a.slug===organicSeeds[5].slug),false,'Unpublished article is excluded');
const html=renderOrganicPage(live,live[0]);
assert.match(html,/<article>/);assert.match(html,/<h2>/);assert.match(html,/rel="canonical"/);assert.match(html,/application\/ld\+json/);
assert.ok(!html.includes('/learn/'+organicSeeds[5].slug),'Related links exclude unpublished pages');
assert.ok(renderOrganicFeed(live).includes('<pubDate>'));
assert.equal(renderBody('<script>alert(1)</script>'),'<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>');
assert.equal(renderBody('## Heading\nBody text\n\n## Checklist\n- One\n- Two'),'<h2>Heading</h2>\n<p>Body text</p>\n<h2>Checklist</h2>\n<ul><li>One</li><li>Two</li></ul>');
assert.ok(renderBody(organicSeeds[0].body).includes('<h2>Start with the delivered order</h2>\n<p>Record'));
const hostile=renderOrganicPage([],{...live[0],title:'</script><img src=x onerror=alert(1)>',body:'<img src=x onerror=alert(1)>'});
assert.ok(!hostile.includes('<img src=x'));

const originalSearch = google.searchconsole;
const originalEnv = {...process.env};
try {
  for(const k of ['GSC_CLIENT_EMAIL','GSC_PRIVATE_KEY','GOOGLE_CLIENT_EMAIL','GOOGLE_PRIVATE_KEY','FIREBASE_SERVICE_ACCOUNT_KEY']) delete process.env[k];
  const disconnected=await getLiveSearchConsoleData();
  assert.equal(disconnected.source,'not_connected');assert.deepEqual(disconnected.opportunities,[]);
  process.env.GSC_CLIENT_EMAIL='testing@example.com';process.env.GSC_PRIVATE_KEY='dummy';
  (google as any).searchconsole=()=>({searchanalytics:{query:async()=>({data:{rows:[]}})}});
  const empty=await getLiveSearchConsoleData();assert.equal(empty.isLiveGsc,true);assert.deepEqual(empty.opportunities,[]);
  (google as any).searchconsole=()=>({searchanalytics:{query:async()=>{throw {code:403};}}});
  const denied=await getLiveSearchConsoleData();assert.equal(denied.source,'connection_error');assert.deepEqual(denied.opportunities,[]);
} finally {google.searchconsole=originalSearch; for(const k of Object.keys(process.env))if(!(k in originalEnv))delete process.env[k];Object.assign(process.env,originalEnv);}

const server=fs.readFileSync(new URL('../server.ts',import.meta.url),'utf8');
for(const route of ['organic-install','organic-article','organic-settings','organic-run']) assert.match(server,new RegExp("app.post\\('/api/"+route+"',\\s*requireDb,\\s*requireAdmin"));
assert.match(server,/timingSafeEqual/);
const vercel=JSON.parse(fs.readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
assert.equal(vercel.crons.filter((c:any)=>c.path==='/api/organic-cron').length,1);
for(const route of ['/learn','/learn/:slug','/sitemap.xml','/feed.xml'])assert.ok(vercel.rewrites.some((r:any)=>r.source===route));
console.log('PASS: seeds, idempotent install, daily cap, concurrent retry, pause, schedule, editorial review, optimistic revision, live timestamps, draft visibility, safe HTML/JSON-LD, RSS, honest Search Console states, auth guards, cron and rewrites.');
