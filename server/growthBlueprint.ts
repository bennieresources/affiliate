import { getCommercialOpportunityOverview, queueCommercialOpportunity } from './commercialOpportunityEngine.ts';
import { publishedArticles } from './organicEngine.ts';
import { DIGITAL_PRODUCTS } from '../src/data/digitalProducts.ts';

export const clusterDefinitions=[
 {id:'pod-economics',title:'Print-on-demand economics',pillar:'/print-on-demand',tools:['/pod-profit-calculator','/printify-premium-calculator','/pod-provider-cost-calculator','/advertising-break-even-calculator'],destinations:['/printify','/printful','/products/etsy-pod-pricing'],programs:['printify','printful'],terms:/\b(pod|print on demand|printify|printful)\b/i},
 {id:'marketplace-decisions',title:'Marketplace and storefront decisions',pillar:'/ecommerce',tools:['/etsy-vs-shopify-cost-calculator','/digital-product-pricing-calculator'],destinations:['/shopify','/products/etsy-pod-pricing'],programs:['shopify','erank','everbee'],terms:/\b(etsy|shopify|woocommerce|marketplace)\b/i},
 {id:'publishing',title:'Independent book publishing',pillar:'/kdp-royalty-calculator',tools:['/kdp-royalty-calculator'],destinations:['/products/kdp-publishing-planner'],programs:['owned-kdp'],terms:/\b(kdp|royalty|publishing|book)\b/i},
 {id:'digital-products',title:'Digital product economics',pillar:'/digital-product-pricing-calculator',tools:['/digital-product-pricing-calculator','/advertising-break-even-calculator'],destinations:['/products/digital-product-launch-planner'],programs:['owned-digital'],terms:/\b(digital product|digital download)\b/i},
 {id:'email-audience',title:'Email marketing and newsletter economics',pillar:'/decisions',tools:['/stack-calculator'],destinations:['/decisions/kit-vs-beehiiv'],programs:['kit','beehiiv','mailerlite','getresponse','activecampaign','emailoctopus'],terms:/\b(newsletter|email marketing|subscriber)\b/i},
 {id:'course-commerce',title:'Course and education commerce',pillar:'/digital-product-pricing-calculator',tools:['/digital-product-pricing-calculator','/advertising-break-even-calculator'],destinations:['/products/digital-product-launch-planner'],programs:['thinkific','teachable'],terms:/\b(course|enrolment|student)\b/i},
 {id:'automation',title:'Automation and transactional infrastructure',pillar:'/decisions',tools:['/stack-calculator'],destinations:['/decisions/automate-website-enquiries'],programs:['make','smtp2go'],terms:/\b(workflow|automation|transactional email)\b/i},
 {id:'business-software',title:'Business software and infrastructure',pillar:'/decisions',tools:['/stack-calculator'],destinations:['/compare','/leadpages','/hostinger'],programs:['leadpages','hostinger','bluehost','highlevel','systeme-io'],terms:/\b(website|hosting|landing page|lead magnet|wordpress|software|crm)\b/i}
];
export function classifyCluster(query:string,program:string){
 const text=query.toLowerCase();
 if(/\b(kdp|royalty|book publishing)\b/.test(text))return 'publishing';
 if(/\bdigital product/.test(text))return 'digital-products';
 return clusterDefinitions.find(c=>c.programs.includes(program))?.id||clusterDefinitions.find(c=>c.terms.test(text))?.id||'business-software';
}
export async function getGrowthBlueprint(db:any){
 const [opportunities,articles]=await Promise.all([getCommercialOpportunityOverview(db),publishedArticles(db)]);
 return {generatedAt:new Date().toISOString(),clusters:clusterDefinitions.map(({terms,programs,...c})=>{
  const rows=opportunities.rows.filter(r=>classifyCluster(r.query,r.program)===c.id);
  const content=articles.filter(a=>classifyCluster(a.keyword||a.title,a.program)===c.id).map(a=>({title:a.title,path:'/learn/'+a.slug}));
  return {...c,published:content,opportunities:rows.map(r=>({id:r.id,title:r.title,query:r.query,score:r.score,status:r.status,reasons:r.reasons,destination:r.destination})),ready:rows.filter(r=>r.status==='ready_for_brief').length,
   linkPlan:content.slice(0,20).map(a=>({from:a.path,to:[...new Set([c.pillar,...c.tools,...c.destinations])].filter(p=>p!==a.path).slice(0,4)}))};
 }),products:DIGITAL_PRODUCTS.map(p=>({id:p.id,path:'/products/'+p.slug,name:p.name})),note:'Blueprint is a reviewable internal link and content plan. No automatic changes to live articles.'};
}
export async function queueBlueprintBatch(db:any,input:any,actor:string){
 if(!Array.isArray(input?.ids)||input.ids.length<1||input.ids.length>5||input.ids.some((x:any)=>typeof x!=='string')||new Set(input.ids).size!==input.ids.length)throw new Error('Choose 1–5 distinct opportunities.');
 const results=[];for(const id of input.ids){try{results.push({id,ok:true,result:await queueCommercialOpportunity(db,id,actor)});}catch(e){results.push({id,ok:false,error:(e as Error).message});}}
 return {results,queued:results.filter(r=>r.ok).length};
}
