import {expansionSlugs} from '../src/data/affiliateExpansion.ts';
import crypto from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';
import { organicSeeds } from './organicSeeds.ts';

type Program = 'printify'|'printful'|'shopify'|'leadpages'|'hostinger'|'bluehost'|'everbee'|'erank';
type Topic = {slug:string;title:string;query:string;cluster:string;program:Program;audience:string;deliverable:string;sources:{label:string;url:string}[];headings:string[]};
const shopify={label:'Shopify Help Center',url:'https://help.shopify.com/en/'};
const etsy={label:'Etsy Seller Handbook',url:'https://www.etsy.com/seller-handbook'};
const printify={label:'Printify Help Center',url:'https://help.printify.com/hc/en-us'};
const printful={label:'Printful Help Center',url:'https://help.printful.com/hc/en-us'};
const wordpress={label:'WordPress documentation',url:'https://wordpress.org/documentation/'};
export const editorialTopics: Topic[]=[
{slug:'pod-break-even-orders',title:'POD break-even orders: calculate how many sales cover your monthly costs',query:'print on demand break even orders',cluster:'POD economics',program:'printify',audience:'New POD sellers choosing a product',deliverable:'A break-even worksheet separating monthly overhead, contribution and variable costs',sources:[shopify,printify],headings:['Calculate contribution per order','Separate monthly overhead','Determine break-even order count','Test low and high cost scenarios','Decide when to stop']},
{slug:'etsy-pod-free-shipping-margin',title:'Free shipping on Etsy POD: calculate the true margin before offering it',query:'etsy print on demand free shipping profit',cluster:'POD economics',program:'printify',audience:'Etsy POD sellers considering free shipping',deliverable:'A free-versus-paid shipping contribution comparison',sources:[etsy,printify],headings:['List buyer and supplier shipping charges','Calculate a free-shipping scenario','Calculate buyer-paid shipping','Account for regional marketplace fees','Choose a price that works']},
{slug:'pod-discount-profit-floor',title:'POD discounts: find the lowest price that still makes a contribution',query:'print on demand discount profit margin',cluster:'POD economics',program:'printify',audience:'POD merchants testing promotional pricing',deliverable:'A discount floor calculation with fixed fees and supplier shipping',sources:[shopify,printify],headings:['Calculate original contribution','Adjust for the discount','Check fixed and variable fees','Stress test cancellations','Set a safe price floor']},
{slug:'pod-refund-replacement-reserve',title:'Print-on-demand replacements and returns: how to budget a reserve',query:'print on demand returns replacement cost',cluster:'POD operations',program:'printful',audience:'Sellers planning refund and replacement policies',deliverable:'A reserve-per-order scenario worksheet',sources:[printful,printify],headings:['Distinguish refund and replacement policies','Record who pays shipping','Calculate expected reserve','Write the customer promise','Review after real orders']},
{slug:'pod-multi-item-shipping-cost',title:'POD multi-item shipping: check the true landed cost before bundles',query:'print on demand multiple item shipping cost',cluster:'POD operations',program:'printify',audience:'POD sellers building bundle offers',deliverable:'A same-provider versus mixed-provider order cost matrix',sources:[printify,printful],headings:['Map suppliers and product variants','Compare shipping scenarios','Calculate bundle contribution','Check delivery promises','Validate the cart before publishing']},
{slug:'etsy-pod-fee-audit',title:'Etsy POD fees: a line-by-line cost audit for your first listing',query:'etsy print on demand fees calculator',cluster:'Etsy decisions',program:'erank',audience:'First-time Etsy POD sellers',deliverable:'A dated fee-by-fee cost checklist with regional assumptions',sources:[{label:'Etsy fees',url:'https://www.etsy.com/legal/fees/'},etsy],headings:['Record the selling country and currency','List marketplace fees','Calculate one sample order','Check tax and refund uncertainty','Revisit the model monthly']},
{slug:'etsy-views-no-sales-diagnosis',title:'Etsy views but no sales: diagnose search intent, pricing and trust',query:'etsy listing views but no sales',cluster:'Etsy decisions',program:'erank',audience:'Etsy sellers with visitors but few orders',deliverable:'A funnel audit distinguishing audience fit, offer and listing problems',sources:[etsy,{label:'eRank',url:'https://erank.com/'}],headings:['Check the search term match','Inspect the opening product image','Compare total delivered price','Identify trust problems','Run one controlled test']},
{slug:'etsy-product-demand-validation',title:'Validate Etsy product demand without relying on trend hype',query:'how to validate etsy product demand',cluster:'Etsy decisions',program:'everbee',audience:'Creators deciding what products to launch',deliverable:'A four-factor product validation scorecard',sources:[etsy,{label:'EverBee',url:'https://www.everbee.io/'}],headings:['Define the buyer','Collect non-invented demand signals','Inspect real alternatives','Model contribution margin','Test before scaling']},
{slug:'shopify-cost-before-first-sale',title:'Shopify costs before the first sale: a realistic cash budget',query:'shopify cost before first sale',cluster:'Ecommerce decisions',program:'shopify',audience:'New merchants launching independent stores',deliverable:'A pre-revenue budget for subscriptions, domain, apps and setup',sources:[shopify,{label:'Shopify pricing',url:'https://www.shopify.com/pricing'}],headings:['Separate essential from optional expenses','Check current regional plan terms','Budget the first 90 days','Model a no-sales scenario','Choose a lean launch scope']},
{slug:'woocommerce-vs-shopify-maintenance',title:'WooCommerce vs Shopify maintenance: the time cost most budgets miss',query:'woocommerce vs shopify maintenance cost',cluster:'Ecommerce decisions',program:'shopify',audience:'Small business owners choosing store platforms',deliverable:'A maintenance comparison across hosting, plugins, backups and support',sources:[wordpress,shopify],headings:['Assign responsibility for updates','List recurring technical duties','Compare uptime and recovery','Estimate ongoing management time','Choose for operational fit']},
{slug:'website-traffic-no-enquiries',title:'Business website gets visits but no enquiries: find the conversion leak',query:'website traffic but no leads',cluster:'Website conversion',program:'leadpages',audience:'Service firms seeing traffic without enquiries',deliverable:'A mobile hero, trust, CTA and lead-form conversion audit',sources:[{label:'Google Analytics documentation',url:'https://support.google.com/analytics/'},{label:'Google Search Central',url:'https://developers.google.com/search/docs'}],headings:['Verify visitor intent','Audit the first screen','Test enquiry links and forms','Check credibility and process','Measure qualified leads']},
{slug:'landing-page-vs-business-website-budget',title:'Landing page vs business website: decide which deserves your budget',query:'landing page vs business website cost',cluster:'Website conversion',program:'leadpages',audience:'Owner-led service firms planning a new website',deliverable:'A scope decision tree comparing one-page, multi-page and ecommerce requirements',sources:[{label:'Google Search Central',url:'https://developers.google.com/search/docs'},wordpress],headings:['State the first business outcome','Compare content and conversion requirements','Estimate maintenance needs','Check search discoverability','Choose an implementation scope']},
{slug:'lead-magnet-no-signups',title:'Lead magnet not converting: fix the promise, form and follow-up',query:'lead magnet landing page low conversion',cluster:'Website conversion',program:'leadpages',audience:'Businesses generating leads with a free asset',deliverable:'A signup-to-delivery audit with consent and event tracking',sources:[{label:'FTC Business Guidance',url:'https://www.ftc.gov/business-guidance'},shopify],headings:['Clarify the promise','Reduce unnecessary form fields','Check delivery reliability','Measure follow-up relevance','Test one improvement']},
{slug:'contact-form-vs-booking-link',title:'Contact form or booking link: which suits your service business?',query:'contact form vs booking link business',cluster:'Website conversion',program:'leadpages',audience:'Service providers choosing an enquiry flow',deliverable:'A friction-versus-qualification decision grid',sources:[{label:'Google Analytics documentation',url:'https://support.google.com/analytics/'},wordpress],headings:['Define the next sales step','Compare form and booking friction','Plan availability and qualification','Measure lead quality','Select a clear CTA']},
{slug:'wordpress-business-maintenance-checklist',title:'Monthly WordPress maintenance checklist for a small business website',query:'wordpress business website maintenance checklist',cluster:'Website operations',program:'hostinger',audience:'Business owners managing WordPress sites',deliverable:'A monthly backups, security, forms and recovery checklist',sources:[wordpress,{label:'WordPress security',url:'https://wordpress.org/documentation/article/hardening-wordpress/'}],headings:['Test backups before updates','Review plugin and theme changes','Verify forms and payments','Check performance and security','Record the next maintenance window']},
{slug:'hosting-intro-vs-renewal-cost',title:'Hosting introductory vs renewal price: compare the real two-year cost',query:'hosting renewal price vs introductory price',cluster:'Website operations',program:'hostinger',audience:'Owners comparing business hosting providers',deliverable:'An itemized 24-month cost scenario with renewal and addon fees',sources:[{label:'Hostinger',url:'https://www.hostinger.com/'},{label:'Bluehost',url:'https://www.bluehost.com/'}],headings:['Record introductory term','Verify renewal terms','Include essential add-ons','Calculate total cost','Decide based on recovery and support']}
];

const normalize=(v:unknown)=>String(v||'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const tokens=(v:string)=>new Set(normalize(v).split(' ').filter(x=>x.length>3&&!['best','your','from','with','guide','checklist','small','business','print','demand'].includes(x)));
export function topicalSimilarity(a:string,b:string) {
  const A=tokens(a),B=tokens(b);
  return A.size&&B.size?[...A].filter(t=>B.has(t)).length/Math.min(A.size,B.size):0;
}
export function rankEditorialTopics(input:{articles?:any[];queue?:any[];search?:any}) {
  const existing=[...(input.articles||[]),...organicSeeds,...(input.queue||[]).map(q=>({
    slug:q.article?.slug||q.brief?.slug||'',
    title:q.article?.title||q.brief?.suggestedTitle||'',keyword:q.article?.keyword||q.brief?.query||''
  }))];
  const queryRows=input.search?.isLiveGsc?(input.search.opportunities||[]):[];
  const queuedIds=new Set((input.queue||[]).map(q=>q.id));
  return editorialTopics.map(topic=>{
    const existingItem=existing.find(a=>a.slug===topic.slug||
      (normalize(a.keyword)&&normalize(a.keyword)===normalize(topic.query))||
      topicalSimilarity(topic.title+' '+topic.query,String(a.title||'')+' '+String(a.keyword||''))>=0.86);
    const matched=queryRows.filter((q:any)=>normalize(q.query)===normalize(topic.query));
    const impressions=matched.reduce((n:number,q:any)=>n+Number(q.impressions||0),0);
    const score=Math.min(100,55+(topic.program==='shopify'||topic.program==='leadpages'?10:5)+
      (impressions?Math.min(30,Math.round(Math.log10(impressions+1)*9)):0));
    const id='editorial_'+topic.slug;
    return {...topic,id,score,status:queuedIds.has(id)?'queued':existingItem?'covered':'candidate',
      overlapWith:existingItem?.slug||null,
      searchEvidence:impressions?{impressions,source:'google_search_console'}:null,
      demandStatus:impressions?'measured':'research_required'};
  }).sort((a,b)=>{
    const priority=(status:string)=>status==='candidate'?0:status==='queued'?1:2;
    return priority(a.status)-priority(b.status)||b.score-a.score;
  });
}
async function snapshot(db:Firestore): Promise<{articles:any[];queue:any[];search:any;settings:any}> {
  const [articles,queue,search,settings]=await Promise.all([
    db.collection('organic_articles').limit(350).get(),
    db.collection('affiliate_os_content_queue').limit(350).get(),
    db.collection('organic_config').doc('search').get(),
    db.collection('organic_config').doc('settings').get()
  ]);
  return {articles:articles.docs.map(d=>({slug:d.id,...d.data()})),
    queue:queue.docs.map(d=>({id:d.id,...d.data()})),search:search.data()||null,settings:settings.data()||{}};
}
export async function getEditorialPlanningOverview(db:Firestore) {
  const state=await snapshot(db),topics=rankEditorialTopics(state);
  return {topics,queue:state.queue.filter(q=>String(q.id).startsWith('editorial_')).map(q=>({id:q.id,status:q.status,title:q.brief?.suggestedTitle||q.article?.title||q.id,hasDraft:!!q.article})),
    manualPlans:state.queue.filter(q=>String(q.id).startsWith('manual_')).map(q=>({
      id:q.id,status:q.status,title:q.brief?.suggestedTitle||q.id,query:q.brief?.query||'',
      program:q.brief?.primaryProgram||'printify',notes:q.brief?.notes||'',
      hasDraft:!!q.article||state.articles.some(a=>a.slug===q.brief?.slug),
      slug:q.brief?.slug||''
    })),settings:{planningEnabled:state.settings.planningEnabled!==false,
    maxBriefsPerBatch:Math.max(1,Math.min(20,Number(state.settings.maxBriefsPerBatch)||10))},
    summary:{candidates:topics.filter(t=>t.status==='candidate').length,
      queued:topics.filter(t=>t.status==='queued').length,
      covered:topics.filter(t=>t.status==='covered').length,
      measured:topics.filter(t=>t.searchEvidence).length},
    note:'Research hypotheses are not verified search volume. Briefs require source checking and editorial approval before publication.'};
}
export async function setEditorialPlanningSettings(db:Firestore,input:any) {
  const ref=db.collection('organic_config').doc('settings');
  const previous=(await ref.get()).data()||{};
  const settings={planningEnabled:input.planningEnabled===undefined?
    previous.planningEnabled!==false:input.planningEnabled===true,
    maxBriefsPerBatch:Math.max(1,Math.min(20,Number(input.maxBriefsPerBatch??previous.maxBriefsPerBatch??10)||10))};
  await ref.set(settings,{merge:true});return settings;
}
export async function queueEditorialBriefs(db:Firestore,ids:unknown,actor:string) {
  if(!Array.isArray(ids)||ids.length<1||ids.length>20||
    ids.some(id=>typeof id!=='string'||!/^editorial_[a-z0-9-]+$/.test(id)))
    throw new Error('Choose between 1 and 20 valid editorial topics.');
  if(new Set(ids).size!==ids.length)throw new Error('Duplicate topic selection.');
  const state=await snapshot(db);
  if(state.settings.planningEnabled===false)throw new Error('Content planning has been paused in admin.');
  if(ids.length>Math.max(1,Math.min(20,Number(state.settings.maxBriefsPerBatch)||10)))
    throw new Error('This batch exceeds the admin-configured limit.');
  const rows=rankEditorialTopics(state),lookup=new Map(rows.map(row=>[row.id,row]));
  const topics=ids.map(id=>lookup.get(id));
  if(topics.some(topic=>!topic||topic.status!=='candidate'))
    throw new Error('A selected topic already has coverage or a brief. Refresh before queueing.');
  let created=0;
  await db.runTransaction(async(tx:any)=>{
    const refs=topics.map(topic=>db.collection('affiliate_os_content_queue').doc(topic!.id));
    const existing=await Promise.all(refs.map(ref=>tx.get(ref)));
    for(let i=0;i<topics.length;i++){
      if(existing[i].exists)continue;
      const topic=topics[i]!,at=new Date().toISOString();
      tx.create(refs[i],{
        id:topic.id,source:'editorial_topic_library',status:'planned',approvalRequired:true,
        score:topic.score,qualityScore:0,createdAt:at,createdBy:actor,updatedAt:at,
        brief:{query:topic.query,slug:topic.slug,suggestedTitle:topic.title,
          contentType:'decision',primaryProgram:topic.program,
          audience:topic.audience,originalDeliverable:topic.deliverable,
          evidenceRequired:['Verify current official source facts','Provide original calculations or decision framework','Check overlap with existing pages','Disclose commercial relationships'],
          outline:topic.headings,monetization:{program:topic.program,placement:'decision-context'}},
        researchPack:{generatedAt:at,query:topic.query,officialSources:topic.sources,
          searchEvidence:topic.searchEvidence,
          evidencePolicy:'No invented search volumes, pricing or product tests. Publish only after human review.'}
      });created++;
    }
  });
  return {created,skipped:topics.length-created,ids:topics.map(topic=>topic!.id)};
}
export function editableTopicDraft(topic:Topic,now=new Date()) {
  const outline=['# '+topic.title,'','Audience: '+topic.audience,
    'Original reader deliverable: '+topic.deliverable,'',
    ...topic.headings.flatMap(h=>['## '+h,'','[Add verified, original explanation and examples before review]','']),
    '## Sources and disclosure','','[Verify the current official references. Do not publish placeholders.]'];
  return {slug:topic.slug,title:topic.title,
    description:('A practical decision worksheet for '+topic.audience.toLowerCase()+', with '+topic.deliverable.toLowerCase()+'.').slice(0,200),
    keyword:topic.query,body:outline.join('\n'),program:topic.program,
    sources:topic.sources,status:'draft',publishAt:new Date(now.getTime()+86400000).toISOString(),
    updatedAt:'',revision:0};
}

/** Store the owner's own content idea without treating it as a reviewed article. */
export async function createManualEditorialPlan(db:Firestore,input:any,actor:string) {
  const slug=String(input?.slug||'').trim();
  const title=String(input?.title||'').trim();
  const query=String(input?.query||'').trim();
  const program=String(input?.program||'').trim();
  const notes=String(input?.notes||'').trim();
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||slug.length>100)
    throw new Error('Slug must use lower-case letters, numbers and hyphens.');
  if(title.length<15||title.length>100||query.length<3||query.length>150||notes.length>4000)
    throw new Error('Provide a 15–100 character title, a focused query and optional notes under 4000 characters.');
  if(!['printify','printful','shopify','leadpages','hostinger','bluehost','everbee','erank','owned-kdp','owned-digital','highlevel','systeme-io',...expansionSlugs].includes(program))
    throw new Error('Select an existing resource destination.');
  const ref=db.collection('affiliate_os_content_queue').doc('manual_'+slug);
  await db.runTransaction(async(tx:any)=>{
    const [found,article]=await Promise.all([tx.get(ref),tx.get(db.collection('organic_articles').doc(slug))]);
    if(found.exists||article.exists)throw new Error('This slug is already planned or used by an article.');
    const at=new Date().toISOString();
    tx.create(ref,{
      id:'manual_'+slug,source:'admin_manual_plan',status:'planned',
      approvalRequired:true,qualityScore:0,createdAt:at,updatedAt:at,createdBy:actor,
      brief:{slug,query,suggestedTitle:title,primaryProgram:program,
        notes,contentType:'decision',evidenceRequired:['Verified primary sources','Original useful analysis','Editorial review before publication']},
      researchPack:{generatedAt:at,query,evidencePolicy:'Manual topic planning is not a verified traffic opportunity. Check search demand and avoid competing content.'}
    });
  });
  return {id:'manual_'+slug,slug,title};
}
