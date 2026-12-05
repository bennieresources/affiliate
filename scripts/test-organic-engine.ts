import assert from 'node:assert/strict';
import fs from 'node:fs';
import { google } from 'googleapis';
import { installOrganicPack, organicPublishingEnabled, publishDueArticles, saveOrganicArticle, publishedArticles, validateArticle, renderBody, renderOrganicPage, renderOrganicFeed } from '../server/organicEngine.ts';
import { organicSeeds } from '../server/organicSeeds.ts';
import { getLiveSearchConsoleData } from '../server/trafficEngine.ts';
import { builtGuideRoutes } from '../server/seoRoutes.ts';
import {articleRevenueAttribution} from '../server/articleRevenueAttribution.ts';
import {saveNativeArticle} from '../server/nativeEditorialWriter.ts';
import {sourceDigest,bridgeReady,supabaseClient,scanEditorialInventory} from '../server/supabaseEditorialBridge.ts';

// Deterministic serialized transaction harness. Production relies on Firestore's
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
      where:(key:string,_op:string,value:any)=>query(a=>(!filter||filter(a))&&a[key]===value),
      select:(..._fields:string[])=>query(filter),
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

const store = new Store();const db:any=store;const now=new Date('2026-09-01T04:00:00.000Z');
assert.deepEqual(builtGuideRoutes([{slug:'published'},{slug:'unbuilt'},{slug:'../invalid'}],s=>s==='published'),['/published'],'Sitemap excludes unavailable legacy routes');
await installOrganicPack(db,now);
assert.equal((await installOrganicPack(db,now)).installed,false,'Installation is idempotent');
assert.equal(store.records.size,organicSeeds.length + 1);
for(const seed of organicSeeds) validateArticle({...seed,status:'approved',publishAt:now.toISOString(),updatedAt:now.toISOString(),revision:1});
await Promise.all([publishDueArticles(db,now),publishDueArticles(db,now)]);
assert.equal((await publishedArticles(db)).length,1,'Concurrent retry cannot publish a second article');
assert.equal([...store.records.keys()].filter(k=>k.startsWith('organic_distribution/')).length,0);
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
assert.equal(store.records.get('organic_article_revisions/'+fresh.slug+'-1').snapshot.status,'draft');
assert.equal(store.records.get('organic_article_revisions/'+fresh.slug+'-2').snapshot.status,'approved');
assert.equal(store.records.get('organic_article_revisions/'+fresh.slug+'-3').snapshot.status,'published');
assert.equal(store.records.get('organic_article_revisions/'+fresh.slug+'-4').snapshot.title,'An updated useful print-on-demand worksheet');
assert.equal(sourceDigest({b:2,a:1}),sourceDigest({a:1,b:2}));
assert.notEqual(sourceDigest({a:1}),sourceDigest({a:2}));
const order={id:'cs_live_test1',livemode:true,status:'paid',currency:'USD',grossAmountCents:2900,source:'playbook',campaign:fresh.slug,createdAt:'2026-09-10T00:00:00.000Z'};
const report=articleRevenueAttribution([order,{...order},{...order,id:'cs_test_test2'},{...order,id:'cs_live_test3',status:'refunded'},{...order,id:'cs_live_test4',source:'direct'},{...order,id:'cs_live_test5',createdAt:'2026-09-01T00:00:00.000Z'}],[published],Date.parse('2026-09-01'),Date.parse('2026-09-30'),true);
assert.equal(report.matched,1);assert.equal(report.unmatched,2);assert.equal(report.excluded,3);
assert.deepEqual(report.rows,[{slug:fresh.slug,orders:1,grossUsd:29}]);assert.equal(report.capped,true);
const pages=await scanEditorialInventory(async cursor=>cursor?{nextCursor:null,complete:true,matched:1,mismatches:1,rows:[{slug:'b',state:'verified'},{slug:'c',state:'missing_target'}]}:{nextCursor:'a',complete:false,matched:1,mismatches:0,rows:[{slug:'a',state:'verified'}]});
assert.equal(pages.complete,true);assert.equal(pages.matched,2);assert.equal(pages.mismatches,1);
await assert.rejects(()=>scanEditorialInventory(async()=>({nextCursor:'a',complete:false,matched:1,mismatches:0,rows:[{slug:'a',state:'verified'}]})),/duplicate|advance/);
const bounded=await scanEditorialInventory(async()=>({nextCursor:'a',complete:false,matched:1,mismatches:0,rows:[{slug:'a',state:'verified'}]}),1);
assert.equal(bounded.complete,false);
const nativeControlCalls:string[]=[];
const disabledRemote=async(path:string)=>{nativeControlCalls.push(path);return [{authority:'firestore',native_writes_enabled:false}];};
await assert.rejects(()=>saveNativeArticle(fresh,disabledRemote),/disabled/);
assert.equal(nativeControlCalls.length,1);
const nativeRemote=async(path:string,_method?:string,payload?:any)=>{
 if(path.startsWith('/organic_native_control'))return [{authority:'supabase',native_writes_enabled:true}];
 if(path.startsWith('/organic_articles'))return [];
 if(path==='/rpc/organic_native_write'){assert.equal(payload.p_expected,0);assert.equal(payload.p_article.revision,1);assert.equal(payload.p_digest,sourceDigest(payload.p_article));return 'saved';}
 throw Error('Unexpected request');
};
assert.equal((await saveNativeArticle(fresh,nativeRemote,now)).revision,1);
const priorUrl=process.env.RESOURCE_SUPABASE_URL,priorKey=process.env.RESOURCE_SUPABASE_SERVER_KEY;
try{
 process.env.RESOURCE_SUPABASE_URL='https://wrong-project.supabase.co';process.env.RESOURCE_SUPABASE_SERVER_KEY='synthetic-test-only';
 assert.equal(bridgeReady(),false);assert.throws(()=>supabaseClient(),/not configured/);
 process.env.RESOURCE_SUPABASE_URL='https://cnymfxyoaqbecgcuenjk.supabase.co';
 assert.equal(bridgeReady(),true);
 const client=supabaseClient((async(url:any,opts:any)=>{assert.equal(url,'https://cnymfxyoaqbecgcuenjk.supabase.co/rest/v1/organic_articles?select=slug');assert.equal(opts.redirect,'error');return new Response('[]',{status:200});}) as typeof fetch);
 assert.deepEqual(await client('/organic_articles?select=slug'),[]);
 await assert.rejects(()=>client('https://other.example'),/Invalid internal/);
}finally{if(priorUrl===undefined)delete process.env.RESOURCE_SUPABASE_URL;else process.env.RESOURCE_SUPABASE_URL=priorUrl;if(priorKey===undefined)delete process.env.RESOURCE_SUPABASE_SERVER_KEY;else process.env.RESOURCE_SUPABASE_SERVER_KEY=priorKey;}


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
