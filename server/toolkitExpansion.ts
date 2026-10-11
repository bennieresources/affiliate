/**
 * Paid-only, independently useful resources. Everything is generated as a
 * private response after Stripe verification; no premium file sits in public/.
 * All illustrative numbers are clearly marked as examples, never market data.
 */
const csv = (rows: Array<Array<string | number>>) =>
  '\uFEFF' + rows.map((row) => row.map((value) =>
    '"' + String(value).replace(/"/g, '""') + '"'
  ).join(',')).join('\r\n') + '\r\n';

export const TOOLKIT_BONUS_DOWNLOADS = {
  '01-product-demand-scorecard.csv': csv([
    ['Product idea','Specific buyer and occasion','Evidence source URL','Real search demand 0-5','Competitor gap 0-5','Differentiation 0-5','Supplier confidence 0-5','Margin confidence 0-5','Weighted decision score','Decision gate','Next evidence to collect'],
    ['DEMO: personalised desk mat','Remote worker - home-office gift','REPLACE WITH OBSERVED URL',0,0,0,0,0,'=ROUND(D2*0.25+E2*0.2+F2*0.2+G2*0.15+H2*0.2,2)','HOLD','Verify demand; inspect actual competitor listings and order supplier sample'],
    ['YOUR IDEA','Specify one buyer','','','','','','','=IF(COUNTA(D3:H3)=0,"",ROUND(D3*0.25+E3*0.2+F3*0.2+G3*0.15+H3*0.2,2))','RESEARCH',''],
  ]),
  '02-competitor-evidence-matrix.csv': csv([
    ['Research date','Product niche','Competitor listing URL','Price as shown','Currency','Shipping charge','Processing or fulfilment time','Review count as observed','Top buyer objection from reviews','Differentiation opportunity','Proof screenshot / note','Action'],
    ['DEMO ONLY','Desk mats','REPLACE WITH ACTUAL LISTING','','','','','','','','Observe at least five listings','Do not invent competitor facts'],
    ['','','','','','','','','','','',''],
    ['','','','','','','','','','','',''],
  ]),
  '03-etsy-fee-and-price-planner.csv': csv([
    ['Product','Selling price','Production','Shipping subsidy','Listing fee per sale','Transaction fee rate','Processing fee rate','Processing fixed','Other marketplace fees','Refund reserve','Ads per sale','Contribution before fixed overhead','Contribution %','Minimum viable price (target 25% contribution)','Inputs verification date'],
    ['DEMO: desk mat',34.99,12.50,5.25,0.20,0.065,0.03,0.25,0,1.00,2.50,'=ROUND(B2-C2-D2-E2-B2*F2-B2*G2-H2-I2-J2-K2,2)','=IFERROR(L2/B2,0)','=IFERROR(ROUND((C2+D2+E2+H2+I2+J2+K2)/(1-F2-G2-0.25),2),"CHECK RATES")','DEMO ONLY - replace fee assumptions by country / order'],
    ['YOUR PRODUCT','','','','','','','','','','','=IF(COUNTA(B3:K3)=0,"",ROUND(B3-C3-D3-E3-B3*F3-B3*G3-H3-I3-J3-K3,2))','=IFERROR(L3/B3,0)','=IFERROR(ROUND((C3+D3+E3+H3+I3+J3+K3)/(1-F3-G3-0.25),2),"CHECK RATES")',''],
  ]),
  '04-shopify-store-unit-economics.csv': csv([
    ['SKU','Selling price','COGS','Fulfilment paid by seller','Payment fee rate','Payment fixed','Platform variable fees','Advertising per sale','Returns reserve','Unit contribution','Monthly fixed app and store cost','Monthly sales forecast','Estimated contribution after fixed cost','Monthly break-even units (if positive unit contribution)'],
    ['DEMO: ceramic mug',26,9.50,5,0.029,0.30,0,3,0.60,'=ROUND(B2-C2-D2-B2*E2-F2-G2-H2-I2,2)',80,40,'=ROUND(J2*L2-K2,2)','=IFERROR(ROUNDUP(K2/J2,0),"LOSS-MAKING")'],
    ['YOUR SKU','','','','','','','','','=IF(COUNTA(B3:I3)=0,"",ROUND(B3-C3-D3-B3*E3-F3-G3-H3-I3,2))','','','=IFERROR(ROUND(J3*L3-K3,2),"")','=IFERROR(ROUNDUP(K3/J3,0),"LOSS-MAKING")'],
  ]),
  '05-discount-margin-stress-tests.csv': csv([
    ['Product','Normal price','Variable cost incl fees (baseline)','Baseline unit profit','Discount %','Discounted price','Extra processing fee on new price %','Profit after discount','Profit difference','Discount margin %','Decision'],
    ['DEMO: desk mat',35,25,'=B2-C2',0.10,'=ROUND(B2*(1-E2),2)',0.029,'=ROUND(F2-C2-(F2-B2)*G2,2)','=ROUND(H2-D2,2)','=IFERROR(H2/F2,0)','=IF(H2>0,"REVIEW COSTS","STOP / NEGATIVE")'],
    ['YOUR PRODUCT','','','=IF(COUNTA(B3:C3)=0,"",B3-C3)',0.15,'=IFERROR(ROUND(B3*(1-E3),2),"")','','=IFERROR(ROUND(F3-C3-(F3-B3)*G3,2),"")','=IFERROR(ROUND(H3-D3,2),"")','=IFERROR(H3/F3,0)','=IF(H3="","",IF(H3>0,"REVIEW COSTS","STOP / NEGATIVE"))'],
  ]),
  '06-paid-ads-break-even-calculator.csv': csv([
    ['Offer','Sale price','Production + fulfilment + fees','Refund reserve','Unit profit before ads','Target post-ad contribution','Max acquisition cost','Expected paid checkout conversion %','Break-even CPC','Average order value','Break-even ROAS','Actual observed CPC','Measured checkout CVR','Decision'],
    ['DEMO: mug',26,17,1,'=B2-C2-D2',2,'=E2-F2',0.025,'=ROUND(G2*H2,2)',26,'=IFERROR(J2/G2,0)','','','Check actual data before spending'],
    ['YOUR OFFER','','','=IFERROR(ROUND(B3-C3-D3,2),"")','','=IFERROR(E3-F3,"")','','=IFERROR(ROUND(G3*H3,2),"")','','=IFERROR(J3/G3,0)','','',''],
  ]),
  '07-cashflow-and-launch-budget.csv': csv([
    ['Week','Opening cash','Deposits / cash received','Samples and production','Ad spend','Software and subscriptions','Refunds and chargebacks','Other outflows','Closing cash','Reserved tax and fees','Spendable closing cash','Notes'],
    ['DEMO week 1',500,0,65,0,25,0,10,'=B2+C2-D2-E2-F2-G2-H2',30,'=I2-J2','DEMO amounts, not a performance forecast'],
    ['Week 2','=I2','','','','','','','=IF(COUNTA(C3:H3)=0,"",B3+C3-D3-E3-F3-G3-H3)','','=IFERROR(I3-J3,"")',''],
    ['Week 3','=IFERROR(I3,"")','','','','','','','=IF(COUNTA(C4:H4)=0,"",B4+C4-D4-E4-F4-G4-H4)','','=IFERROR(I4-J4,"")',''],
  ]),
  '08-sample-order-and-quality-log.csv': csv([
    ['Sample reference (no customer PII)','Provider','SKU','Ordered date','Delivered date','Unit cost','Shipping','Fabric / print / material score 1-5','Packaging 1-5','Delivery reliability 1-5','Colour match 1-5','Quality score','Problem evidence','Decision','Follow-up'],
    ['DEMO SAMPLE-001','Provider A','Desk mat','','',0,0,0,0,0,0,'=IF(COUNT(H2:K2)=0,"",ROUND(AVERAGE(H2:K2),2))','No sample yet','HOLD','Place a sample order before promotion'],
    ['YOUR SAMPLE','','','','','','','','','','','=IF(COUNT(H3:K3)=0,"",ROUND(AVERAGE(H3:K3),2))','','',''],
  ]),
  '09-etsy-listing-seo-workbench.csv': csv([
    ['Product','Buyer','Use or gifting occasion','Design uniqueness / proof','Primary validated search phrase','Title draft','Opening 160 characters','Materials and size facts','Delivery and processing terms','13 distinct tags - enter separated by semicolons','Image plan and alt text','Disclosure or production-partner checks','Publish gate'],
    ['DEMO: desk mat','Remote worker','Home-office gifting','Original artwork; no claims without sample','','','','','','','','','RESEARCH FIRST'],
    ['YOUR PRODUCT','','','','','','','','','','','','HOLD'],
  ]),
  '10-listing-photo-and-qa-checklist.csv': csv([
    ['Step','Asset or policy check','Owner','Verified Y/N','Evidence or screenshot','Link to final asset','Revision required','Risk if skipped'],
    ['1','Primary product image truthful to actual item','','N','','','', 'Misleading expectations and refunds'],
    ['2','Image licensed and source documented','','N','','','', 'IP or copyright claims'],
    ['3','Image 2 clearly shows size and material','','N','','','', 'Buyer uncertainty'],
    ['4','Mobile crop and thumbnail readability reviewed','','N','','','', 'Low clickthrough'],
    ['5','Supplier sample ordered and inspected','','N','','','', 'Quality and shipping surprises'],
    ['6','Shipping / returns are accurate for seller locale','','N','','','', 'Disputes and compliance'],
    ['7','Profit calculated including discounts and fees','','N','','','', 'Negative contribution'],
    ['8','Production partner disclosed where required','','N','','','', 'Marketplace account restrictions'],
    ['9','Alt text and variation options accurately described','','N','','','', 'Accessibility and selection errors'],
  ]),
  '11-pinterest-pin-experiment-planner.csv': csv([
    ['Pin ID','Landing page URL','Buyer problem / intent','Visual concept','Exact photographed product or approved mockup','Hook (truthful)','Description with contextual search terms','Review approved Y/N','Board','Publish date','Campaign UTM','Saves observed','Outbound clicks observed','Paid orders verified','What to test next'],
    ['DEMO-01','https://resources.bennietay.com/print-on-demand','How to price POD products','Actual sample and calculator at work','','Price your POD order before choosing a product','See a practical margin example and steps for validating costs.','N','', '', 'utm_source=pinterest&utm_medium=organic&utm_campaign=pod_kit','','','','Approve image and final copy first'],
    ['YOUR PIN','','','','','','','N','','','','','','',''],
  ]),
  '12-permission-based-email-sequence.csv': csv([
    ['Sequence','Day after consent','Reader intent','Subject draft','Educational value to deliver','Optional CTA','Destination','Unsubscribe included Y/N','Owner reviewed Y/N','Observed emails delivered','Clicks observed','Verified sales','Notes'],
    ['POD-START',0,'Print-on-demand launch','Your POD cost checklist','Deliver the resource requested, explain how to replace example supplier costs','Use the free pricing guide','/print-on-demand','Y','N','','','','Do not imply a purchase is guaranteed'],
    ['POD-START',2,'Print-on-demand launch','Check these three margins before listing','Demonstrate contribution margin and refund reserve with worked examples','View editable operating kit','/toolkit','Y','N','','','','Only email opted-in subscribers'],
    ['POD-START',5,'Print-on-demand launch','What a sample order can reveal','Review supplier quality and shipping risks','Review the provider scorecard','/toolkit','Y','N','','','','No artificial scarcity'],
    ['SHOP-START',2,'Store launch','Choose the platform based on your workflow','Provide a balanced comparison of store fees and operating complexity','Read Shopify buyer guide','/shopify','Y','N','','','','Partner link requires approval'],
    ['LEADS-START',2,'Landing pages','The landing page test before paying for tools','Offer a plain checklist and explain the difference between clicks and sales','Explore landing-page options','/leadpages','Y','N','','','','No unverified performance claims'],
  ]),
  '13-traffic-and-sales-attribution.csv': csv([
    ['Period','Campaign','Source','Landing page','Qualified visits','Offer clicks','Leads with marketing consent','Paid product orders','Affiliate approved commissions','Product gross USD','Affiliate approved USD','Visitor to offer CTR','Verified sales per visit','Gross revenue per visit','Notes'],
    ['DEMO week','podkit','pinterest','/toolkit',100,12,3,1,0,79,0,'=IFERROR(F2/E2,0)','=IFERROR((H2+I2)/E2,0)','=IFERROR((J2+K2)/E2,0)','Illustrative only, not actual results'],
    ['YOUR WEEK','','','','','','','','','','','=IFERROR(F3/E3,0)','=IFERROR((H3+I3)/E3,0)','=IFERROR((J3+K3)/E3,0)',''],
  ]),
  '14-controlled-test-register.csv': csv([
    ['Test ID','Hypothesis','Primary metric','Variant A','Variant B','Start date','End date','A exposures','B exposures','A events','B events','A rate','B rate','Decision','Validity / caveats'],
    ['DEMO-01','Comparative checklist increases qualified CTA clicks','CTA clicks per exposure','Generic CTA','Specific worksheet CTA','','',0,0,0,0,'=IFERROR(J2/H2,0)','=IFERROR(K2/I2,0)','DO NOT DECLARE YET','Clicks are not sales. Review sample size and experiment quality'],
    ['YOUR TEST','','','','','','','','','','','=IFERROR(J3/H3,0)','=IFERROR(K3/I3,0)','REVIEW','Use one material difference and agree stopping rules first'],
  ]),
  '15-fulfilment-returns-and-exceptions.csv': csv([
    ['Order alias only (no buyer PII)','Supplier','Date','SKU','Promise to customer','Actual status','Issue type','Evidence / supplier ticket','Refund amount','Time to resolution (days)','Root cause','Resolution','Preventive change'],
    ['DEMO-ORDER','Provider A','','Desk mat','Accurate listed window','SAMPLE / OPEN','Delayed production','','','','','Await evidence','Set realistic lead times'],
    ['','','','','','','','','','','','',''],
  ]),
  '16-automation-and-sop-map.csv': csv([
    ['Workflow','Trigger','System owner','Automated step','Approval gate','Success check','Error/exception alert','Fallback','Human review interval','Current status'],
    ['POD fulfilment','Order paid','Ecommerce platform','Forward accepted order to configured supplier','Fraud or unavailable SKU','Supplier confirms production','Missing supplier acceptance','Hold and manually resolve','Daily','NOT CONFIGURED'],
    ['Email nurture','Explicit promotional consent','Email service','Enroll relevant opted-in lead','Suppression and unsubscribe','Delivery and engagement logs','Bounce or unsubscribe','Stop send and investigate','Weekly','NOT CONFIGURED'],
    ['Pinterest publishing','Approved article and image','Pinterest business','Claimed-site RSS feed','Owner reviews image and claims','Published Pin points to correct page','Broken feed or image','Pause feed item','Weekly','NOT CONFIGURED'],
    ['Affiliate earnings','Network verified sale','Affiliate OS','Reconcile commissions','Verified approval and currency','Confirmed network order','Postback mismatch','Mark unverified, never fabricate','Weekly','NOT CONFIGURED'],
  ]),
  '17-risk-and-compliance-register.csv': csv([
    ['Risk ID','Risk','Likelihood low-med-high','Impact low-med-high','Current evidence','Owner','Mitigation','Trigger for pause','Last reviewed','Status'],
    ['R-01','Unverified artwork usage rights','medium','high','Pending source licence','','Keep design and licence records','Missing permissions','','OPEN'],
    ['R-02','Supplier quality drift','medium','high','Sample not yet inspected','','Check periodic reorders and complaints','Unresolved defects','','OPEN'],
    ['R-03','Unprofitable discounts or ads','medium','high','Unit costs not confirmed','','Stress-test costs and acquisition prices','Negative contribution','','OPEN'],
    ['R-04','Incorrect returns / production partner disclosures','medium','high','Policy review needed','','Verify current marketplace and local rules','Policy mismatch','','OPEN'],
    ['R-05','Email without opt-in','low','high','No automation enabled','','Require explicit consent and unsubscribe','Suppression failure','','OPEN'],
  ]),
  '18-weekly-decision-dashboard.csv': csv([
    ['Week ending','Traffic quality: qualified visits','POD listing clicks','Paid orders','Gross sales USD','Refunds USD','Supplier / shipping USD','Fees USD','Paid acquisition USD','Contribution before overhead USD','Contribution margin %','Top buyer objection','Most effective content source','Decision / owner'],
    ['DEMO','','',0,0,0,0,0,0,'=ROUND(E2-F2-G2-H2-I2,2)','=IFERROR(J2/E2,0)','No observations yet','','Hold scaling until evidence'],
    ['YOUR WEEK','','','','','','','','','=IF(COUNTA(E3:I3)=0,"",ROUND(E3-F3-G3-H3-I3,2))','=IFERROR(J3/E3,0)','','',''],
  ]),
  '19-usd-1000-goal-scenario.csv': csv([
    ['Scenario','Qualified visits / week','Buyer clickthrough %','Eligible affiliate sale conversion %','Affiliate commission USD per sale','Estimated affiliate revenue USD','Paid kit conversion %','Kit price USD','Estimated kit gross USD','Estimated combined weekly gross USD','Estimated weekly direct costs USD','Estimated contribution before tax USD','Assumptions reviewed Y/N'],
    ['DEMO PLAN - NOT A FORECAST',2500,0.15,0.02,150,'=ROUND(B2*C2*D2*E2,2)',0.002,79,'=ROUND(B2*G2*H2,2)','=ROUND(F2+I2,2)',200,'=J2-K2','N'],
    ['YOUR REAL BASELINE','','','','','=IFERROR(ROUND(B3*C3*D3*E3,2),"")','','','=IFERROR(ROUND(B3*G3*H3,2),"")','=IFERROR(ROUND(F3+I3,2),"")','','=IFERROR(J3-K3,"")','N'],
  ]),
} as const;

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] || c));
function page(title: string, subtitle: string, sections: Array<{heading: string, html: string}>): string {
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(title) + ' | Bennie Tay Resources</title>'
    + '<style>:root{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#1a2940}body{margin:0;background:#f6f8fd;line-height:1.65}main{max-width:880px;margin:38px auto;padding:40px 48px;background:white;border-radius:24px;box-shadow:0 12px 36px #18254112}h1{line-height:1.14;font-size:2.6rem;color:#132441}h2{font-size:1.4rem;margin-top:42px;padding-top:10px;border-top:1px solid #e5eaf2}h3{color:#233f6b}p,li{max-width:75ch}.label{color:#2458ac;letter-spacing:.16em;text-transform:uppercase;font-size:12px;font-weight:800}aside{padding:16px 20px;border-left:4px solid #3764ba;background:#f2f6ff;margin:22px 0}pre{white-space:pre-wrap;border:1px solid #dfe5f2;padding:16px;border-radius:10px;background:#f8faff;font-family:inherit}table{border-collapse:collapse;width:100%}td,th{border:1px solid #dfe5f2;padding:10px;text-align:left}th{background:#f0f4fd}small{color:#6b7892}@media print{body{background:white}main{box-shadow:none;margin:0;padding:12px}}</style></head><body><main><p class="label">BENNIE TAY RESOURCES · BUYER EDITION</p><h1>'+esc(title)+'</h1><p>'+esc(subtitle)+'</p><aside>Use real supplier quotes, local rules, current marketplace pricing and your own measurements. Sample figures and scripts are illustrative—not verified results, legal advice or a sales guarantee.</aside>'
    + sections.map(s => '<section><h2>' + esc(s.heading) + '</h2>' + s.html + '</section>').join('')
    + '<hr><p><small>Copyright © Bennie Tay Resources. Editable operating resources for the original purchasing business. Do not resell, redistribute or represent examples as measured claims. No guaranteed sales or earnings.</small></p></main></body></html>';
}
export const TOOLKIT_GUIDES = {
  'START-HERE.html': page('Start here: your first 30 minutes', 'A guided path through the complete POD Launch & Profit Operating Kit.', [
    {heading:'Start with the big decision',html:'<p>Pick one narrow product for one well-defined customer. Your objective is to find out whether you can source, position, sell and fulfil it with positive contribution. Work through the files in order—not every template on day one.</p><ol><li><b>Minutes 0–5:</b> Open <code>01-product-demand-scorecard.csv</code>. Specify a buyer, occasion and the next evidence source. Give unknown criteria 0, not invented high scores.</li><li><b>Minutes 5–10:</b> Observe five real competitors with <code>02-competitor-evidence-matrix.csv</code>. Record URLs and specific buyer objections.</li><li><b>Minutes 10–20:</b> Calculate a realistic unit margin in <code>margin-model.csv</code>, then run <code>03-etsy-fee-and-price-planner.csv</code> or <code>04-shopify-store-unit-economics.csv</code>.</li><li><b>Minutes 20–30:</b> Define the sample order and use <code>08-sample-order-and-quality-log.csv</code> and <code>launch-operations.csv</code> to book the next action.</li></ol>'},
    {heading:'What you actually bought',html:'<p><b>Money tools:</b> margin model, Etsy fee planner, Shopify economics, discount simulator, ad break-even model, launch cash flow and a weekly decision dashboard.</p><p><b>Product and supply tools:</b> product validation scorecard, competitor evidence matrix, supplier sample log, provider scorecard, listings and QA checks.</p><p><b>Growth and operations tools:</b> Pinterest planner, 30 customisable Pin captions, 20 evidence-first AI workflows, permission-based email planner, attribution tracker, experiment register, fulfilment exception log, automation map and risk register.</p><p><b>Playbooks:</b> the operating manual, this start-here guide, the 30-day marketing sprint and ready-to-adapt customer messages.</p>'},
    {heading:'How to open and customise every worksheet',html:'<p>Open each CSV in Excel or import it into Google Sheets. Keep one pristine copy. Replace all rows labelled <b>DEMO</b> with your actual assumptions, and verify formulas after import. Dates, currency and local fees may require locale formatting. CSV does not preserve colour, tabs, charts or numeric formats. For a working copy, save as XLSX after import.</p><p>Cells with = formulas may need the spreadsheet importer to recognise formulas. Check one sample result manually before making business decisions.</p>'},
    {heading:'The confidence ladder',html:'<ol><li>Research: document competitor evidence and buyer needs.</li><li>Economics: find contribution margin before ads and overhead.</li><li>Validation: order a sample and confirm actual costs.</li><li>Launch: publish a truthful listing with reviewed creative.</li><li>Measurement: track qualified traffic, paid orders and refunds.</li><li>Scale: only expand after repeatable positive contribution and acceptable service levels.</li></ol>'},
    {heading:'How to use the complete ZIP',html:'<p>Download <b>complete-pod-operating-kit.zip</b> for a single archive containing all buyer files. Keep your original receipts and download a private local backup. Premium download links require your verified paid Stripe checkout session.</p>'},
  ]),
  '20-marketing-sprint-playbook.html': page('30-day POD marketing sprint', 'A realistic calendar for one product and two repeatable channels.', [
    {heading:'Week 1 — buyer proof and a truthful offer',html:'<p>Write a buyer brief with price range, gifting occasion, category trade-offs and what could cause a refund. Record real search phrases, not invented search-volume estimates. Order a supplier sample and check images for licensing. Determine fees, shipping and contribution margin. Publish nothing until you can accurately describe the product.</p><p><b>Deliverables:</b> one buyer profile; five actual competitors; one sample order; draft margin model; a differentiated offer statement.</p>'},
    {heading:'Week 2 — listing and creative foundations',html:'<p>Write a product listing starting with who it serves, what is included, materials, options, ordering instructions and a realistic fulfilment window. Create five visual concepts: in-use context, close-up detail, sizing, an alternative angle, and a straightforward benefit. Use a physical sample or clearly representative licensed product mockups and label mockups appropriately.</p><p><b>Deliverables:</b> one approved listing; an image set; a QA checklist; five Pinterest concepts aligned to the actual landing page.</p>'},
    {heading:'Week 3 — publish responsibly',html:'<p>Schedule only reviewed social creative and educational content. Test two distinct problem angles rather than posting duplicates. Use a documented campaign UTM on landing-page URLs. Record qualified visits, outbound clicks, paid orders and support questions separately. An email sequence may be used only for recipients who consented and must offer unsubscribe and sender identification.</p><p><b>Deliverables:</b> one organic content calendar; ten reviewed Pins when original imagery is ready; a transparent signup funnel; one campaign tracker.</p>'},
    {heading:'Week 4 — make one evidence-based change',html:'<p>Find your main constraint: missing intent, weak thumbnail, unclear options, shipping objections, poor contribution margin or supplier quality. Test one meaningful change. Use <code>14-controlled-test-register.csv</code> for hypotheses and stopping rules. Do not declare a statistically reliable winner from a few clicks.</p><p><b>Deliverables:</b> weekly dashboard, issue log, actual margin, one test plan, and a scale / iterate / stop decision.</p>'},
    {heading:'Ten original Pinterest content prompts',html:'<ol><li>What a $35 desk mat sale does and does not leave after costs.</li><li>Three hidden charges to put into a POD pricing sheet.</li><li>A buyer-facing size comparison using a real sample.</li><li>How to choose artwork resolution for a specific supplier template.</li><li>One quality question to ask before trusting a provider.</li><li>Comparing a mug and desk mat on returns risk.</li><li>How to calculate advertising break-even without guessing.</li><li>The simplest thirty-day launch review routine.</li><li>Show a blank supplier scorecard and the evidence it needs.</li><li>Explain the difference between gross sales and contribution.</li></ol><p>Every published Pin should use original or properly licensed imagery, accurate wording and an actual useful destination. No fictitious testimonials, earnings or false deadlines.</p>'},
    {heading:'Email copy skeletons for opted-in subscribers',html:'<h3>Day 0 — delivery</h3><pre>Subject: Your requested POD worksheet\n\nHere is the resource you requested: [working download link]. Start by replacing the sample fees and checking a real supplier quote. You can use the free setup guide at [URL]. If you want more practical tutorials, you opted in when requesting the download.\n\n[Sender details] | [Unsubscribe]</pre><h3>Day 2 — one useful lesson</h3><pre>Subject: A cost most first-time sellers forget\n\nSelling price alone does not tell you your margin. Enter production, shipping subsidy, all fees, refund allowance and customer-acquisition cost. Here is a worked example: [guide link].\n\nOptional next step: see the editable operating kit [offer link].\n\n[Sender details] | [Unsubscribe]</pre><h3>Day 5 — decision point</h3><pre>Subject: Before you list, check the sample\n\nA pretty mockup is not enough. Here are five practical quality checks and what to record. [educational guide link]. If you prefer to work with a template, the provider scorecard is included in [offer link].\n\n[Sender details] | [Unsubscribe]</pre>'},
  ]),
  '21-customer-service-and-listing-scripts.html': page('Customer messages and listing scripts', 'Practical, editable frameworks for buyer trust, fulfilment exceptions and retention.', [
    {heading:'Product listing skeleton',html:'<pre>TITLE: [Accurate product noun] for [specific occasion] | [material / size / style if supported]\n\nOPENING: Make [specific activity or gifting occasion] easier with [actual functional product feature].\n\nWHAT YOU RECEIVE: [Count / size / dimensions / material].\nPERSONALISATION: [Where to enter exact text and how approval works].\nPRODUCTION & SHIPPING: [Verified country-specific processing and dispatch estimates].\nCARE: [Supplier-confirmed instructions only].\nRETURNS: [Accurate store policy link; do not invent eligibility].\nPRODUCTION PARTNER: [Marketplace-required disclosure, if applicable].\n\nNEXT STEP: Select the correct options, then review the preview before purchase.</pre><p>Use the listing QA sheet before publishing. Do not copy competitor listings or assert features that your provider has not confirmed.</p>'},
    {heading:'Pre-purchase size or shipping enquiry',html:'<pre>Hi [First name], thanks for checking. This item measures [verified dimensions] and uses [verified materials]. The current processing estimate for your selected version is [actual range], plus the delivery estimate shown at checkout for [country]. Here is our size guide: [link]. Let me know which size you are considering and I can help confirm the specifications.</pre>'},
    {heading:'Personalisation proof confirmation',html:'<pre>Hi [First name], I have your text as: “[exact supplied text]”. Please confirm the spelling, punctuation and layout in the attached proof before [real processing deadline]. Production will use the approved proof. If you want a correction, reply before approval; once production begins some changes may not be possible under the stated policy.</pre>'},
    {heading:'Production delay with an action',html:'<pre>Hi [First name], I am writing with a production update for order [safe order reference]. Our provider reported [verified issue]. I have escalated it under reference [supplier ticket], and the updated estimate is [confirmed range or clear statement that unknown]. Your options under the applicable store policy are [truthfully available options]. I will update you by [realistic date].</pre>'},
    {heading:'Damaged / defective item',html:'<pre>Hi [First name], I am sorry the item arrived [reported issue]. To investigate and resolve this, could you send a clear photo of the affected area and the shipping label through the marketplace order conversation? I will confirm the next step under our published policy once the supplier responds. Please do not share payment card or other sensitive information.</pre>'},
    {heading:'Refund or replacement response',html:'<pre>Hi [First name], after reviewing your order and our published policy, we can offer [specific option actually permitted]. Here is what will happen next: [timing, return instructions, refund destination or replacement details]. Please contact us through your original order channel if anything is unclear. Thank you for raising this.</pre>'},
    {heading:'Supplier escalation',html:'<pre>Subject: Quality / shipping review needed — [provider ticket]\n\nSKU: [SKU], safe order alias: [alias], ordered on: [date].\nObserved issue: [facts only].\nEvidence: [approved secure evidence link].\nRequested remedy: [reprint / refund / trace / clarification].\nCustomer deadline: [actual policy or event date].\nPlease confirm a case owner and expected response date.</pre>'},
    {heading:'Review request (no incentives or pressure)',html:'<pre>Hi [First name], thank you for your order. If you have a moment, honest feedback through the marketplace helps us understand the quality and clarity of our listing. Reviews are completely optional, and we appreciate feedback of any kind. If you experienced an issue, our support contact is [link].</pre><p>Follow the marketplace policy. Never offer compensation for a positive rating or suppress negative feedback.</p>'},
    {heading:'One-hour weekly support SOP',html:'<ol><li>Check outstanding supplier tickets and real delivery delays.</li><li>Prioritise damaged orders and refund eligibility.</li><li>Check listing descriptions against actual complaints.</li><li>Review the refund rate and estimated contribution after support costs.</li><li>Update the supplier scorecard and pause suspect variants.</li></ol>'},
  ]),
} as const;

export const TOOLKIT_BONUS_GROUPS = [
  { title: 'Profit, Pricing & Cash Flow', description: 'Find the price that actually covers your fees, product costs, discounts and ads.', filenames: ['03-etsy-fee-and-price-planner.csv','04-shopify-store-unit-economics.csv','05-discount-margin-stress-tests.csv','06-paid-ads-break-even-calculator.csv','07-cashflow-and-launch-budget.csv','18-weekly-decision-dashboard.csv','19-usd-1000-goal-scenario.csv'] },
  { title: 'Product Research & Supplier Proof', description: 'Choose one specific opportunity and protect against unverified samples or claims.', filenames: ['01-product-demand-scorecard.csv','02-competitor-evidence-matrix.csv','08-sample-order-and-quality-log.csv'] },
  { title: 'Listing, Growth & Conversion', description: 'Make better listing decisions and run permission-based marketing with tracking.', filenames: ['09-etsy-listing-seo-workbench.csv','10-listing-photo-and-qa-checklist.csv','11-pinterest-pin-experiment-planner.csv','12-permission-based-email-sequence.csv','13-traffic-and-sales-attribution.csv','14-controlled-test-register.csv'] },
  { title: 'Operations, Quality & Risk', description: 'Track real customer problems and put safeguards around automation.', filenames: ['15-fulfilment-returns-and-exceptions.csv','16-automation-and-sop-map.csv','17-risk-and-compliance-register.csv'] },
] as const;
