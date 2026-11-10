import { createZipArchive } from './toolkitZip.ts';
import { buildToolkitWorkbook } from './toolkitWorkbook.ts';

export const FREE_POD_KITS = {
  'pod-profit-starter-kit': {
    title: 'Free POD Profit Calculator Starter Kit',
    tagline: 'Know the costs behind your first listing before choosing a price',
    filename: 'free-pod-profit-starter-kit.zip',
    sequenceId: 'pod-profit-starter-nurture',
    sheets: 3,
  },
  'pod-7-day-launch-plan': {
    title: 'Free 7-Day POD Launch Action Plan',
    tagline: 'A practical day-by-day road map from buyer research to listing review',
    filename: 'free-pod-7-day-launch-plan.zip',
    sequenceId: 'pod-7-day-launch-nurture',
    sheets: 3,
  },
  'pod-pinterest-traffic-kit': {
    title: 'Free POD Pinterest Traffic Starter Kit',
    tagline: 'Practical Pin concepts, a 7-day calendar, and a tracking routine',
    filename: 'free-pod-pinterest-traffic-kit.zip',
    sequenceId: 'pod-pinterest-starter-nurture',
    sheets: 3,
  },
} as const;

export type FreePodKitId = keyof typeof FREE_POD_KITS;
export function isFreePodKit(id: unknown): id is FreePodKitId {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(FREE_POD_KITS, id);
}
function csv(rows: Array<Array<string|number>>): string {
  return '\uFEFF' + rows.map(row => row.map(value => '"' + String(value).replace(/"/g,'""') + '"').join(',')).join('\r\n') + '\r\n';
}
const html = (title:string, intro:string, sections:Array<[string,string]>) => 
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' | Bennie Tay Resources</title><style>body{font-family:system-ui,sans-serif;line-height:1.7;color:#17243a;margin:0;background:#f6f8fc}main{background:white;max-width:840px;margin:24px auto;padding:36px;border-radius:18px}h1,h2{line-height:1.2}h1{font-size:2.4rem}h2{border-top:1px solid #dbe4f0;padding-top:22px;margin-top:36px}strong{color:#243f72}aside{padding:15px 20px;border-left:4px solid #3763aa;background:#edf3fe}a{color:#2755ad}small{color:#57677d}@media print{main{max-width:none;margin:0;padding:12px}}</style></head><body><main><small>BENNIE TAY RESOURCES · FREE EDITION</small><h1>'+title+'</h1><p>'+intro+'</p><aside>Use only observed evidence, current platform fees and your own supplier prices. All examples are hypothetical. This is a useful standalone resource; no purchase is necessary.</aside>'
  +sections.map(([heading,body])=>'<h2>'+heading+'</h2>'+body).join('')
  +'<h2>When the next step makes sense</h2><p>After completing the free worksheets, you may want the <a href="https://resources.bennietay.com/toolkit?utm_source=lead_magnet&utm_medium=resource&utm_campaign=pod_kit">complete $79 POD Launch & Profit Operating Kit</a>. The paid version adds a 24-tab workbook, product/supplier research, detailed fee and ad models, growth planning, risk workflows and four practical guides. This free kit is not a restricted sample and you can use it without buying anything.</p><p><small>© Bennie Tay Resources. Educational templates; no guaranteed sales, supplier outcomes or earnings. Follow marketplace rules and local tax obligations.</small></p></main></body></html>';

const profitSheets: Record<string,string> = {
  'profit-calculator.csv': csv([
    ['Product','Selling price','Production cost','Shipping paid by seller','Marketplace percentage fee','Fixed transaction fees','Advertising per order','Refund allowance','Contribution per unit','Contribution margin %','Assumption checked?'],
    ['DEMO desk mat',34.99,12.50,5.25,0.09,0.50,2.50,1.00,'=ROUND(B2-C2-D2-(B2*E2)-F2-G2-H2,2)','=IFERROR(I2/B2,0)','NO - hypothetical'],
    ['YOUR PRODUCT','','','','','','','','=IF(COUNTA(B3:H3)=0,"",ROUND(B3-C3-D3-(B3*E3)-F3-G3-H3,2))','=IFERROR(I3/B3,0)',''],
  ]),
  'price-stress-test.csv': csv([
    ['Product','Base price','Other variable costs','Base contribution','Discount %','Discounted price','Contribution after discount','Change in contribution','Decision / evidence'],
    ['DEMO desk mat',34.99,25,'=B2-C2',0.10,'=ROUND(B2*(1-E2),2)','=ROUND(F2-C2,2)','=ROUND(G2-D2,2)','Sample only; include changed percentage fees in other costs'],
    ['YOUR PRODUCT','','','=IF(COUNTA(B3:C3)=0,"",B3-C3)',0.15,'=IFERROR(ROUND(B3*(1-E3),2),"")','=IFERROR(ROUND(F3-C3,2),"")','=IFERROR(ROUND(G3-D3,2),"")','Adjust the original variable cost for discount-linked fees'],
  ]),
  'cost-evidence-checklist.csv': csv([
    ['Cost or claim','What to verify','Evidence to save','Last checked','Value','Currency','Confidence','Next action'],
    ['Production cost','Current provider quote by SKU','Provider checkout or rate card','','','','UNKNOWN','Verify selected provider'],
    ['Shipping subsidy','Delivery zone, delivery speed, buyer contribution','Rate card and sample checkout','','','','UNKNOWN','Check destination country'],
    ['Marketplace fee','Seller country and product category','Current platform fee schedule','','','','UNKNOWN','Replace demo percentage'],
    ['Payment processing','Real payout country and processor','Payment provider pricing','','','','UNKNOWN','Confirm flat and variable fees'],
    ['Ad cost per order','Actual observed cost per acquisition','Advertising report','','','','UNKNOWN','Do not invent cost'],
    ['Refund reserve','Observed return / damage rates','Order and refund records','','','','UNKNOWN','Revisit after first 20 orders'],
    ['Taxes','Applicable sales tax, VAT, GST and income tax','Tax adviser or government guidance','','','','UNKNOWN','Do not treat tax as contribution margin'],
  ])
};
const launchSteps=[
  ['Day 1','Define one buyer, one purchase occasion and one product','Write a one-sentence buyer job and three must-have product attributes','Buyer brief; unresolved assumptions','Do not choose a niche based only on AI volume guesses'],
  ['Day 2','Validate real search context and competing offers','Inspect five current competitor listings, prices and shipping promises','Five working URLs and one differentiated offer hypothesis','Do not copy images or product descriptions'],
  ['Day 3','Choose suppliers with landed cost evidence','Get live production and shipping quotes, review fulfilment terms','Provider comparison and real sample order details','Do not assume sample quality'],
  ['Day 4','Calculate seller contribution','Input costs, selling price, fees, advertising and return reserves','Written cost sheet and minimum acceptable contribution','Pause if contribution is negative'],
  ['Day 5','Create original listing assets','Prepare licensed artwork, actual or representative mockups and alt text','Product image checklist and licence notes','Never invent product material or capacity'],
  ['Day 6','Build truthful listing and operating policy','Complete title, detailed variations, care, processing, returns and supplier disclosures','Draft listing and policy QA record','Confirm locale-specific marketplace rules'],
  ['Day 7','Review launch readiness and next 14 days','Audit gaps, approve or hold, publish only after quality proof','Go / fix / hold decision and next review date','No sales guarantee; launch is a learning test']
];
const launchSheets: Record<string,string> = {
  '7-day-action-plan.csv': csv([
    ['Day','Focus','Specific action','Proof to collect','Quality gate','Owner','Due','Status','What blocked me?'],
    ...launchSteps.map(s=>[...s.slice(0,5),'','','NOT STARTED',''])
  ]),
  '35-point-launch-qa.csv': csv([
    ['No.','Category','Verification task','Completed Y/N','Evidence or URL','Next action'],
    ...[
      ...['Define specific buyer and occasion','State one problem solved','Identify intended selling destination','Collect five competitor URLs','Record competitor price bands','Review buyer objections','Write differentiation statement'].map(v=>['Research',v]),
      ...['Verify actual supplier unit cost','Verify shipping by region','Confirm all marketplace fees','Confirm payment processing fees','Set refund reserve assumption','Calculate contribution at normal price','Calculate contribution at 10% discount'].map(v=>['Economics',v]),
      ...['Review supplier shipping policy','Order a representative sample','Inspect print / colour / material','Inspect size and finish','Document packaging experience','Record permitted returns/remakes','Log open supplier issues'].map(v=>['Supplier',v]),
      ...['Verify artwork licensing','Check supplier print template','Verify title and product dimensions','Prepare actual / labelled mockup images','Check mobile thumbnail readability','Write accurate variations','Include relevant accessibility text'].map(v=>['Listing',v]),
      ...['Verify processing promises','Review locale-specific selling policy','Set up order notifications','Write damage/delay reply script','Check correct landing page URL','Define first performance review date','Document go/fix/hold decision'].map(v=>['Launch',v])
    ].map(([category, task],i)=>[i+1,category,task,'N','','']),
  ]),
  'supplier-review.csv': csv([
    ['Supplier','Product SKU','Production quote','Shipping destination','Shipping quoted','Sample ordered?','Observed quality 1-5','Observed timeliness 1-5','Support 1-5','Sample score','Confidence','Next action'],
    ['DEMO Provider A','Desk mat','','','','N','','','','=IF(COUNT(G2:I2)=0,"",ROUND(AVERAGE(G2:I2),2))','UNVERIFIED','Obtain live quote and order real sample'],
    ['YOUR PROVIDER','','','','','N','','','','=IF(COUNT(G3:I3)=0,"",ROUND(AVERAGE(G3:I3),2))','UNVERIFIED',''],
  ]),
};
const pinAngles=[
  ['What a $35 POD sale really leaves','Real calculator in use','Show price vs verified fee categories, not unsupported profit claims'],
  ['Five things to check before selling a printed mug','Photographed mug sample','Show capacity, care, print quality, packaging and shipment window'],
  ['Desk mat size comparison before purchase','Real samples with ruler','Explain who each size serves using real dimensions'],
  ['What a supplier sample tells you','Actual received sample','Show material/printing/finish without fake testimonials'],
  ['A practical seven-day POD launch checklist','Annotated planning sheet','Show how one action produces measurable proof'],
  ['Etsy versus Shopify: what fees should you compare?','Your filled example cost worksheet','Discuss actual selling country and variable costs'],
  ['One decision that could save a product idea','Supplier quote and calculator','Explain negative unit contribution as a stop signal'],
  ['How to plan an honest product listing photo set','Licensed product image contact sheet','Focus on fit, scale, materials and care'],
  ['Free template: verify POD costs before advertising','Working sample spreadsheet','Explain why unit contribution matters more than ROAS alone'],
  ['What to track after your first listing goes live','Real anonymized tracker','Separate qualified visits, orders, issues and refunds'],
  ['Three real buyer objections to research','Your own collected customer questions','Cite actual buyer questions, not AI invented reviews'],
  ['How to write a Pin that matches the landing page','Real Pin and correct product page','Honest hook, accurate benefit and no unrelated clickbait'],
];
const pinSheets: Record<string,string> = {
  '12-pinterest-content-angles.csv':csv([
    ['No.','Post / Pin concept','Authentic visual to create','Useful message and quality check','Your actual landing URL','Reviewed Y/N','Date scheduled','Actual clicks','Notes'],
    ...pinAngles.map(([title,visual,check],i)=>[i+1,title,visual,check,'','N','','','']),
  ]),
  '7-day-publishing-calendar.csv':csv([
    ['Day','Useful content objective','Suggested Pin angle number','Source material needed','Board and approved URL','Status','Outbound clicks observed','Result / next iteration'],
    ['Day 1','Teach contribution margin',1,'Approved screenshot with DEMO label','','DRAFT','',''],
    ['Day 2','Show a real product material check',4,'Photo of actual sample','','DRAFT','',''],
    ['Day 3','Help buyer choose correct size',3,'Measurements and original photos','','DRAFT','',''],
    ['Day 4','Offer a useful verified checklist',5,'Screenshot of action plan','','DRAFT','',''],
    ['Day 5','Compare platform costs honestly',6,'Verified fee sources and calculations','','DRAFT','',''],
    ['Day 6','Answer a demonstrated buyer objection',11,'Real sourced question; anonymized','','DRAFT','',''],
    ['Day 7','Review and improve past posts',12,'Click data, landing-page relevance','','REVIEW','',''],
  ]),
  'pinterest-traffic-tracker.csv':csv([
    ['Pin ID','Published date','Board','UTM source','UTM campaign','Landing page','Impressions','Saves','Outbound clicks','Qualified visits','Paid sales','Gross revenue USD','Outbound CTR','Paid sales / visit','Revenue / qualified visit','Notes'],
    ['DEMO-01','','','pinterest','pod_costs','/toolkit',1000,20,25,18,0,0,'=IFERROR(I2/G2,0)','=IFERROR(K2/J2,0)','=IFERROR(L2/J2,0)','Numbers are illustrative and not a forecast'],
    ['YOUR PIN','','','pinterest','','','','','','','','','=IFERROR(I3/G3,0)','=IFERROR(K3/J3,0)','=IFERROR(L3/J3,0)',''],
  ]),
};

const PROFIT_GUIDE=html('POD Profit Starter: 30-minute pricing clinic','This standalone workbook helps you identify genuine contribution per sale before investing in ads.',[
 ['Start by replacing the DEMO numbers','<ol><li>Pick one actual SKU and selling destination.</li><li>Request the live supplier quote for production, shipping and delivery zone.</li><li>Check your local marketplace and payment processing fee schedule.</li><li>Enter an advertising cost based on real data, or keep it at zero while untested.</li><li>Add a realistic allowance for expected damage and returns.</li><li>Confirm each row in the cost-evidence sheet with a source and date.</li></ol>'],
 ['Worked example, not an income claim','<p>Illustrative desk mat: sell for $34.99, production $12.50, seller-paid shipping $5.25, total marketplace percentage fees 9%, fixed fees $0.50, advertising per order $2.50 and returns reserve $1.00. Estimated contribution is around <strong>$10.09</strong> before monthly overhead and taxes. The fee rate and cost values are demonstration assumptions, not current marketplace prices. Change them for your seller country, supplier and payment setup.</p>'],
 ['Three decisions you can make immediately','<ol><li><b>Negative margin:</b> do not buy ads or promise discounts before revisiting costs and positioning.</li><li><b>Small positive margin:</b> calculate how many real paid orders cover fixed subscriptions and returns.</li><li><b>Healthy unit margin:</b> still validate demand and product quality; a spreadsheet cannot predict purchases.</li></ol>'],
 ['The five avoidable pricing errors','<p>Forgetting payment processing fixed fees; using shipping cost for the wrong country; counting a trial price as ongoing supplier cost; assuming every visit becomes a sale; and calling sale price minus production cost net profit. Your workbook makes these separate line items visible.</p>'],
 ['Take action','<p>Fill the three worksheets, verify one quote, and make a <strong>proceed / revise / stop</strong> decision for just one product. This is valuable even without the paid operating kit.</p>'],
]);
const LAUNCH_GUIDE=html('Your 7-day POD launch action plan','Seven focused days to prepare one viable product with supporting evidence, not a promise of a sale in seven days.',[
 ['How to use the worksheets','<p>The action planner tells you what to do and what proof to keep. The 35-point QA sheet helps prevent rushed listings. The supplier comparison catches unknown quality and shipping assumptions. Complete the proof column before marking a task done.</p>'],
 ...launchSteps.map(s=>['Day '+s[0].split(' ')[1]+': '+s[1],'<p><strong>Do:</strong> '+s[2]+'.</p><p><strong>Deliverable:</strong> '+s[3]+'.</p><p><strong>Pause rule:</strong> '+s[4]+'.</p>'] as [string,string]),
 ['Day 7 decision criteria','<p><b>GO</b> when supplier quote, contribution, artwork rights, product specifications and policy disclosures are verified. <b>FIX</b> when a gap is bounded and testable. <b>HOLD</b> if sample quality, rights, fee assumptions or shipping promises are unsupported. Schedule one measurable test and a real review date.</p>'],
 ['What to measure in the next 14 days','<p>Record qualified visits, listing clicks, completed and refunded orders, average contribution per sale and buyer support issues. Small samples are noisy. Do not claim a winning niche or channel from impressions or saves alone.</p>'],
]);
const PIN_GUIDE=html('POD Pinterest traffic starter','Plan authentic Pinterest posts that answer buyer questions and link to the right page.',[
 ['Your first 45 minutes','<ol><li>Pick an existing helpful page or real product listing.</li><li>Select three distinct angles from the 12 idea briefs.</li><li>Source or photograph an original product image and check usage rights.</li><li>Write a truthful title that matches the page.</li><li>Copy the original destination into your UTM tracker. Do not add a misleading redirect.</li><li>Review the Pin on mobile before scheduling.</li></ol>'],
 ['How to write the caption','<p>Structure: <strong>specific buyer question → practical insight → accurate page promise → optional next step</strong>. Example: “Planning POD pricing? List production, shipping, marketplace fees, payment processing, ads and returns in one worksheet. Download the free example and replace every demo cost with your own quote.” This is illustrative copy; ensure the link actually offers the worksheet.</p>'],
 ['How to use the 7-day plan','<p>Day 1 educate about margins, day 2 show product quality, day 3 answer a size objection, day 4 offer a checklist, day 5 compare real costs, day 6 answer a sourced buyer question, day 7 review outcomes. Reuse a topic only with a genuinely different visual and buyer purpose.</p>'],
 ['Track decisions, not vanity metrics','<p>Save impressions, saves, outbound clicks, qualified visits, paid orders and revenue in the tracking sheet. The <strong>outbound CTR</strong> is clicks divided by impressions. Revenue per qualified visit requires verified paid sales, not affiliate CTA clicks or pending commissions. If no orders have been tracked yet, report zero observed orders—not a prediction.</p>'],
 ['Trust and platform guardrails','<p>Use original or licensed images, follow Pinterest publishing rules, check the claimed domain and destination, avoid repetitive duplicate Pins, and disclose affiliate relationships when relevant. Content may be scheduled only after review for accuracy and rights.</p>'],
]);
const packs: Record<FreePodKitId,{sheets:Record<string,string>;guide:string}> = {
 'pod-profit-starter-kit':{sheets:profitSheets,guide:PROFIT_GUIDE},
 'pod-7-day-launch-plan':{sheets:launchSheets,guide:LAUNCH_GUIDE},
 'pod-pinterest-traffic-kit':{sheets:pinSheets,guide:PIN_GUIDE},
};
const cache=new Map<FreePodKitId,Buffer>();
export function freePodKitFiles(id:FreePodKitId):Readonly<Record<string,string|Buffer>>{
 const item=packs[id];
 if(!item)throw new Error('Unknown free kit');
 const files:Record<string,string|Buffer>= {
  'START-HERE.html':item.guide,
  ...item.sheets,
  'editable-workbook.xlsx':buildToolkitWorkbook(item.sheets),
 };
 return files;
}
export function getFreePodKitArchive(id:FreePodKitId):Buffer{
 let cached=cache.get(id);
 if(!cached){cached=createZipArchive(freePodKitFiles(id));cache.set(id,cached);}
 return cached;
}
const email=(subject:string,body:string,day:number)=>({
 delayDays:day,subject,emailContent:
 '<div style="font-family:Arial,sans-serif;max-width:610px;margin:auto;color:#233044;line-height:1.7">'
 +'<p>Hi {{name}},</p>'+body
 +'<p style="font-size:12px;color:#566579">You opted in to educational POD tips. '
 +'<a href="{{unsubscribe_url}}">Unsubscribe in one click</a>.</p></div>'
});
const softwareEmail=(subject:string,body:string,day:number)=>({
 delayDays:day,subject,emailContent:
 '<div style="font-family:Arial,sans-serif;max-width:610px;margin:auto;color:#233044;line-height:1.7">'
 +'<p>Hi {{name}},</p>'+body
 +'<p style="font-size:12px;color:#566579">You opted in to software decision tips from Bennie Tay Resources. '
 +'<a href="{{unsubscribe_url}}">Unsubscribe in one click</a>.</p></div>'
});
export const FREE_POD_NURTURE_SEQUENCES=[
 {id:'software-stack-welcome',name:'Software Decision Planning · 3-email series',isActive:true,steps:[
  softwareEmail('Your software stack: list the real costs',
    '<p>Start with the tools you already pay for. List monthly base fees, any usage charges and who owns the workflow.</p><p>Use the <a href="https://resources.bennietay.com/stack-calculator">free software cost calculator</a> to create a budget in one currency. Do not assume an all-in-one product will automatically save money.</p>',1),
  softwareEmail('A CRM should solve one real lead problem',
    '<p>Pick one frequent issue: missed enquiries, unclear owner, overdue quotation or duplicate records. Map the step from new enquiry to human reply.</p><p>Our <a href="https://resources.bennietay.com/decisions/crm-for-service-business">CRM selection checklist</a> helps you compare vendors using the same criteria.</p>',4),
  softwareEmail('Decide with one trial workflow, not a feature list',
    '<p>Use test contacts to complete your main workflow, including a reply, opt-out and data export. Verify official pricing before purchasing.</p><p>If you need a funnel or CRM platform, read the <a href="https://resources.bennietay.com/compare">HighLevel vs Systeme.io decision framework</a>. Links may lead to disclosed affiliate partners; the guide also explains when neither is necessary.</p>',9),
 ]},

 {id:'pod-profit-starter-nurture',name:'POD Pricing · Helpful 3-email series',isActive:true,steps:[
  email('Your first POD pricing check: replace these 5 costs',
    '<p>Your free calculator is most useful when the production quote, shipping zone, transaction fees, marketing cost and returns allowance are current. If a number is unknown, label it rather than guessing.</p><p>Start with your own supplier quote, then see the <a href="https://resources.bennietay.com/print-on-demand">free POD pricing guide</a>.</p>',1),
  email('What happens to your margin after a 10% discount?',
    '<p>A promotion can grow revenue while reducing contribution per order. Use the stress-test worksheet to compare a normal sale with a discount and adjust percentage fees if they change.</p><p>When you have validated one margin, the <a href="https://resources.bennietay.com/toolkit?utm_source=email&utm_medium=nurture&utm_campaign=profit_starter">full $79 operating kit</a> adds a cash-flow plan, Etsy and Shopify unit economics and ad break-even models. Buying it is optional.</p>',3),
  email('Decide whether one POD product is ready to launch',
    '<p>Make one proceed/revise/stop decision based on real margin, supplier quality and a specific buyer. A positive spreadsheet cell is not evidence of demand. If you want all the additional operational templates together, <a href="https://resources.bennietay.com/toolkit?utm_source=email&utm_medium=nurture&utm_campaign=profit_starter">review the complete kit and free sample</a>.</p>',6),
 ]},
 {id:'pod-7-day-launch-nurture',name:'POD 7-Day Launch · Helpful 3-email series',isActive:true,steps:[
  email('Your POD launch Day 2: confirm one buyer problem','<p>Use your competitor evidence matrix to record five actual listings and distinguish observed buyer needs from hypotheses. Do not rely on invented keyword demand.</p><p>For more context, read the <a href="https://resources.bennietay.com/print-on-demand">complete free POD guide</a>.</p>',1),
  email('The supplier decision you should not skip','<p>Request an actual shipping quote for a real delivery zone and order a sample. A polished mockup is not proof that your product will arrive with the promised quality. Record open questions in the free supplier sheet.</p><p>The <a href="https://resources.bennietay.com/toolkit?utm_source=email&utm_medium=nurture&utm_campaign=launch_plan">full operating kit</a> adds quality logs, cost stress tests, a listing SEO workbook and ongoing operations tools.</p>',3),
  email('Day 7: GO, FIX or HOLD?','<p>Before you publish, verify unit contribution, rights, product specifications, sample results and customer policies. Small tests are for learning—not guaranteed first sales.</p><p>If you would like a more complete system, <a href="https://resources.bennietay.com/toolkit?utm_source=email&utm_medium=nurture&utm_campaign=launch_plan">view the $79 kit</a>. The free plan stands alone.</p>',6),
 ]},
 {id:'pod-pinterest-starter-nurture',name:'POD Pinterest · Helpful 3-email series',isActive:true,steps:[
  email('A better POD Pin starts with the landing page','<p>Pick a genuine buyer question and check that your linked page answers it. Use one original image and avoid sending users to an unrelated product.</p><p>Your free 7-day Pinterest calendar includes concrete visual ideas and measurement columns.</p>',1),
  email('Track outbound clicks separately from sales','<p>Impressions and saves are useful signals, but they do not prove earnings. Track clicks, qualified visits and actual paid orders in separate columns. Use an accurate campaign tag.</p><p>For a larger approved copy workflow, see the <a href="https://resources.bennietay.com/toolkit?utm_source=email&utm_medium=nurture&utm_campaign=pinterest_kit">complete operating kit</a> with 30 customisable Pin captions and 20 evidence-based AI prompts.</p>',3),
  email('Your next 7 Pinterest posts: keep what helps','<p>Review which questions brought qualified visitors. Change one variable at a time and pause repetitive content. Original visuals, credible claims and useful pages are more valuable than a high posting count.</p><p>The free starter remains yours; the <a href="https://resources.bennietay.com/toolkit?utm_source=email&utm_medium=nurture&utm_campaign=pinterest_kit">full $79 toolkit</a> is available if you want the additional worksheets and guides.</p>',6),
 ]},
] as const;
