import {editionSheets,cleanEdition,editionCsv} from './productEditionModels.ts';
import {commercialManualPdf} from './productEditionManual.ts';
import {starterSheets,starterGuides} from './commercialV2Assets.js';
import { DIGITAL_PRODUCTS, getDigitalProduct } from '../src/data/digitalProducts.ts';
import { buildToolkitWorkbook } from './toolkitWorkbook.ts';
import { createZipArchive } from './toolkitZip.ts';

type Rows = string[][];
function csv(rows: Rows): string {
  return '\uFEFF' + rows.map(row => row.map(cell => '"'+String(cell).replace(/"/g,'""')+'"').join(',')).join('\r\n')+'\r\n';
}
const pricing: Record<string, Rows> = {
 '01-order-contribution.csv': [
  ['Product / demo','Item price','Customer shipping','Production','Shipping cost','Marketplace transaction %','Processing %','Processing fixed','Listing fee','Ads per order','Return reserve','Contribution','Contribution %','Notes'],
  ['DEMO desk mat','34.99','0','12.50','5.25','0.065','0.030','0.30','0.20','2.50','1.00','=B2+C2-D2-E2-(B2+C2)*F2-(B2+C2)*G2-H2-I2-J2-K2','=IFERROR(L2/(B2+C2),0)','Illustrative only: confirm region, tax and fee eligibility'],
  ['DEMO mug','24.99','4.99','8.90','6.25','0.065','0.030','0.30','0.20','1.75','1.50','=B3+C3-D3-E3-(B3+C3)*F3-(B3+C3)*G3-H3-I3-J3-K3','=IFERROR(L3/(B3+C3),0)','Shipping charged vs seller-paid cost separated'],
  ['DEMO pouch','19.99','0','7.20','4.80','0.065','0.030','0.30','0.20','1.40','0.90','=B4+C4-D4-E4-(B4+C4)*F4-(B4+C4)*G4-H4-I4-J4-K4','=IFERROR(L4/(B4+C4),0)','Include Offsite Ads separately if triggered'],
 ],
 '02-marketplace-fee-scenarios.csv': [
  ['Scenario','Order subtotal','Buyer shipping','Transaction %','Payment %','Payment flat','Listing fee','Offsite ads %','Other variable fee','Total model fees','Caution'],
  ['DEMO no offsite ad','35','0','0.065','0.030','0.30','0.20','0','0','= (B2+C2)*D2+(B2+C2)*E2+F2+G2+(B2+C2)*H2+I2','Remove whitespace after = if importing to other software'],
  ['DEMO ads eligible','35','0','0.065','0.030','0.30','0.20','0.15','0','=(B3+C3)*D3+(B3+C3)*E3+F3+G3+(B3+C3)*H3+I3','Check eligibility, cap and attribution rules'],
  ['DEMO buyer pays shipping','30','5','0.065','0.030','0.30','0.20','0.12','0','=(B4+C4)*D4+(B4+C4)*E4+F4+G4+(B4+C4)*H4+I4','Do not omit shipping from relevant fee bases'],
 ],
 '03-price-and-discount-tests.csv': [
  ['Scenario','Base price','Discount %','Buyer shipping','Product cost','Seller shipping','Other fees','Ad spend','Reserve','Discounted revenue','Contribution','Change vs no discount'],
  ['DEMO normal','34.99','0','0','12.50','5.25','4.50','2.50','1.00','=B2*(1-C2)+D2','=J2-E2-F2-G2-H2-I2','=K2-K2'],
  ['DEMO 10% off','34.99','0.10','0','12.50','5.25','4.50','2.50','1.00','=B3*(1-C3)+D3','=J3-E3-F3-G3-H3-I3','=K3-$K$2'],
  ['DEMO 20% off','34.99','0.20','0','12.50','5.25','4.50','2.50','1.00','=B4*(1-C4)+D4','=J4-E4-F4-G4-H4-I4','=K4-$K$2'],
  ['DEMO cost rises','34.99','0','0','15.00','6.75','4.50','2.50','1.00','=B5*(1-C5)+D5','=J5-E5-F5-G5-H5-I5','=K5-$K$2'],
 ],
 '04-ad-spend-break-even.csv': [
  ['Product','Price received','Production','Shipping','Platform fees','Returns allowance','Contribution before ads','Max break-even ads per order','Target contribution','Max ads at target','Interpretation'],
  ['DEMO desk mat','34.99','12.50','5.25','3.50','1.00','=B2-C2-D2-E2-F2','=MAX(0,G2)','5','=MAX(0,G2-I2)','Acquisition budget is limited by contribution'],
  ['DEMO mug','24.99','8.90','5.25','3.10','0.80','=B3-C3-D3-E3-F3','=MAX(0,G3)','5','=MAX(0,G3-I3)','Include all costs not only listing fees'],
 ],
 '05-product-priority-scorecard.csv': [
  ['Product','Buyer proof 0-5','Distinctiveness 0-5','Cost confidence 0-5','Shipping reliability 0-5','Artwork readiness 0-5','Weighted priority score','Risk flag','Evidence URL'],
  ['DEMO desk mat','3','4','3','2','4','=B2*0.30+C2*0.25+D2*0.20+E2*0.15+F2*0.10','Check sample',''],
  ['DEMO mug','3','2','4','3','4','=B3*0.30+C3*0.25+D3*0.20+E3*0.15+F3*0.10','Check damage policy',''],
  ['Your product','','','','','','=B4*0.30+C4*0.25+D4*0.20+E4*0.15+F4*0.10','Collect evidence',''],
 ],
 '06-shipping-zone-comparison.csv': [
  ['Product','Country / zone','Supplier','Production','Delivery quote','Tax / duty assumptions','All-in cost','Expected days','Proof URL','Last checked'],
  ['DEMO desk mat','United States','Provider A','12.50','5.25','0','=D2+E2+F2','5-8','Verify quote',''],
  ['DEMO desk mat','United Kingdom','Provider B','14.00','8.25','0','=D3+E3+F3','6-10','Verify quote',''],
  ['Your product','','','','','0','=D4+E4+F4','','',''],
 ],
 '07-fee-evidence-register.csv': [
  ['Input','Illustrative value','Currency / location','Official source','Verified by','Checked date','Action when changed'],
  ['Etsy transaction fee','6.5%','Market-dependent','https://www.etsy.com/legal/fees/','','','Update all affected pricing rows'],
  ['Etsy Offsite Ads','12% or 15% when applicable','Eligibility-dependent','https://www.etsy.com/legal/advertising/','','','Verify seller status and applicability'],
  ['Payment processing','Varies','Seller country','https://www.etsy.com/legal/etsy-payments/','','','Check local fee schedule'],
  ['POD supplier costs','Check current quote','Product / region','https://printify.com/','','','Record actual fulfillment quote'],
  ['Marketplace tax and duties','Varies','Location dependent','Official tax authority','','','Consult qualified adviser when needed'],
 ]
};
pricing['02-marketplace-fee-scenarios.csv'][1][9]='=(B2+C2)*D2+(B2+C2)*E2+F2+G2+(B2+C2)*H2+I2';

const pinConcepts: Rows = [
 ['No.','Buyer stage','Angle','Creative proof to show','Headline concept','Destination','CTA concept','Evidence required'],
 ['01','Problem aware','Actual margin','Screenshot of an editable pricing calculation','What remains after the POD sale?','/free-pod-resources','Try the free calculator','Label illustrative costs'],
 ['02','Problem aware','Shipping cost','Compare two verified fulfillment quotes','Does free shipping erase margin?','/products/etsy-pod-pricing','Model two shipping options','Provider quote and dates'],
 ['03','Problem aware','Marketplace fees','Fee table with primary source','Which Etsy fees affect this order?','/products/etsy-pod-pricing','Check each fee','Current official policy'],
 ['04','Problem aware','Discount loss','Before and after model','Would a 20% sale still work?','/products/etsy-pod-pricing','Test the discount','Explicit hypothetical values'],
 ['05','Problem aware','Ads break-even','Contribution and spend contrast','How much can one click cost?','/products/etsy-pod-pricing','Find break-even','Recorded assumptions'],
 ['06','Research','Desk mat test','Actual sample photo and packaging','Questions before choosing desk mats','/print-on-demand/best-products','Review the checklist','Real image or representative label'],
 ['07','Research','Mug breakage','Sample packaging and returns policy','What does a damaged order cost?','/print-on-demand/best-products','Review the policy','Supplier replacement terms'],
 ['08','Research','Supplier comparison','Two test orders by region','What should you compare beyond base cost?','/print-on-demand','Compare costs','Verified landed costs'],
 ['09','Research','Buyer problem','Three buyer-specific uses','Who actually needs this product?','/print-on-demand','Define a buyer','Real qualitative evidence'],
 ['10','Research','Artwork format','Print dimension checklist','Will this artwork print correctly?','/products/pod-launch-qa','Check print readiness','Provider spec citation'],
 ['11','Planning','Product launch','Marked up 7-day task sheet','Seven tasks before your first listing','/free-pod-resources','Get the launch plan','Actual workbook preview'],
 ['12','Planning','Listing photo','Desktop/mobile crops','Is the image readable on a phone?','/products/pod-launch-qa','Review image QA','Representative product visuals'],
 ['13','Planning','SKU variants','Variant table demonstration','Are all colors actually available?','/products/pod-launch-qa','Use a SKU checklist','Supplier availability proof'],
 ['14','Planning','Shipping expectations','Order sample timeline','How long should delivery take?','/products/pod-launch-qa','Build a buffer','Real sample order or disclosed example'],
 ['15','Planning','Returns','Realistic support scenario','What if a print arrives damaged?','/products/pod-launch-qa','Review the response workflow','Provider support terms'],
 ['16','Acquisition','Pin planning','Calendar screen capture','Plan 30 Pins without repeating designs','/products/pod-pinterest-system','View the full planner','Original drafts'],
 ['17','Acquisition','Pinterest SEO','Keyword evidence screenshots','What would a buyer search for?','/products/pod-pinterest-system','Map search intent','Manual live keyword check'],
 ['18','Acquisition','Real photo proof','Non-AI product photo','What does the product look like in use?','/products/pod-pinterest-system','Build a visual checklist','Disclose mockups'],
 ['19','Acquisition','CTA relevance','Pin vs landing page demonstration','Does your Pin match its destination?','/products/pod-pinterest-system','Run a landing QA check','Working URL'],
 ['20','Acquisition','UTM tracking','Attribution spreadsheet','Which Pins bring buyers?','/products/pod-pinterest-system','Track outcomes','UTM and actual orders'],
 ['21','Analysis','Click vs buy','CTR versus sales dashboard','High click-through, no orders?','/products/pod-pinterest-system','Inspect next bottleneck','Non fabricated metrics'],
 ['22','Analysis','Testing','Two original Pin variants','Which hook helps the right buyer?','/products/pod-pinterest-system','Design a controlled test','Sample size disclaimer'],
 ['23','Analysis','Refund impact','Revenue after refunds example','Gross sales are not net contribution','/products/etsy-pod-pricing','Recalculate earnings','Demo figures marked'],
 ['24','Analysis','Weekly review','Weekly owner checklist','What should your next seven days change?','/toolkit','See the operating kit','Actual checklist preview'],
];
const calendar: Rows=[['Day','Objective','Pin concept number','Creative format','Headline draft','URL','Status','Publish date','Impressions','Saves','Clicks','Product purchases']];
for(let d=1;d<=30;d++)calendar.push([String(d),d<=7?'Problem and education':d<=14?'Research and planning':d<=21?'Acquisition and proof':'Conversion and learning',String((d-1)%24+1).padStart(2,'0'),d%3===0?'Short process video':d%3===1?'Original photo':'Annotated workbook preview','','','NOT STARTED','','0','0','0','0']);
const pin:Record<string,Rows>={
 '01-24-buyer-intent-pin-briefs.csv':pinConcepts,
 '02-30-day-pin-calendar.csv':calendar,
 '03-performance-tracker.csv':[
  ['Pin ID','Impressions','Saves','Outbound clicks','Orders','Gross order revenue','Cost of production/fees','Creative and ads cost','Outbound CTR','Order rate','Contribution after costs','Next decision'],
  ['DEMO-01','1000','25','30','1','34.99','22.00','4.00','=IFERROR(D2/B2,0)','=IFERROR(E2/D2,0)','=F2-G2-H2','Sample data only; not actual campaign results'],
  ['DEMO-02','850','17','24','0','0','0','3.00','=IFERROR(D3/B3,0)','=IFERROR(E3/D3,0)','=F3-G3-H3','Test destination clarity'],
  ['YOUR-01','0','0','0','0','0','0','0','=IFERROR(D4/B4,0)','=IFERROR(E4/D4,0)','=F4-G4-H4','Use platform and sales analytics'],
 ],
 '04-keyword-intent-map.csv':[
  ['Buyer query','Intent','Pin idea','Related product','Evidence URL','Confidence 1-5','Reviewed date','Destination'],
  ['personalized desk mat gift','Gift shortlist','Compare personalization examples','Desk mat','','','',''],
  ['POD Etsy pricing','Seller research','Demonstrate real fee model','Seller workbook','','','','/products/etsy-pod-pricing'],
  ['mug print quality','Pre-purchase risk','Compare sample details','Mug','','','',''],
 ],
 '05-image-and-proof-qa.csv':[
  ['Check ID','Requirement','How to verify','Status','Evidence','Owner'],
  ['01','Original or licensed visual','Keep source and commercial license record','TODO','',''],
  ['02','Accurate product colors','Compare to approved real sample','TODO','',''],
  ['03','Readable title mobile','Review at phone width','TODO','',''],
  ['04','No invented earnings','Remove or label hypothetical data','TODO','',''],
  ['05','No fake buyer testimonials','Use real permissioned reviews only','TODO','',''],
  ['06','Material claims substantiated','Check supplier specification','TODO','',''],
  ['07','One relevant destination','Open and check landing page','TODO','',''],
  ['08','Product and Pin promise match','Review against CTA target','TODO','',''],
  ['09','No trademark infringement','Check creative assets and title','TODO','',''],
  ['10','Correct aspect and crop','Inspect exported image at intended size','TODO','',''],
  ['11','Affiliate disclosure when applicable','Review sponsorship labeling','TODO','',''],
  ['12','Working tracking parameters','Check destination and analytics','TODO','',''],
 ],
 '06-landing-page-audit.csv': [
  ['Element','Question','Result','Fix','Owner'],
  ['Heading','Does the landing page fulfill the Pin promise?','REVIEW','',''],
  ['Offer','Is this for the same intended buyer?','REVIEW','',''],
  ['Trust','Are costs, limitations and delivery explained?','REVIEW','',''],
  ['Mobile','Can a phone visitor use the primary CTA?','REVIEW','',''],
  ['Speed','Does page content appear without unnecessary delays?','REVIEW','',''],
  ['Purchase','Are checkout and confirmation verified?','REVIEW','',''],
  ['Attribution','Are campaign parameters preserved?','REVIEW','',''],
 ],
 '07-test-and-utm-ledger.csv':[
  ['Hypothesis','Pin variant A','Pin variant B','Start date','Spend A','Spend B','Clicks A','Clicks B','Orders A','Orders B','Order delta','Decision / caveat'],
  ['DEMO headline clarity','Clear cost breakdown','Generic inspiration','','0','0','20','15','1','0','=I2-J2','Illustrative: too few orders to declare a winner'],
  ['Your test','','','','0','0','0','0','0','0','=I3-J3','Specify audience and enough observations'],
 ]
};
const checklist=[
['Buyer','Define one target buyer and purchase occasion','Evidence of actual buyer need'],
['Buyer','Collect at least three competing live listings','URLs and dates'],
['Buyer','Write a distinct product positioning sentence','Specific buyer and difference'],
['Buyer','Test pricing against competitors and real costs','Supplier and fee screenshots'],
['Supplier','Confirm provider can produce every required variant','Supplier catalog and availability'],
['Supplier','Capture shipping quotes for main regions','Written provider quote'],
['Supplier','Read replacement/return conditions','Policy permalink'],
['Supplier','Check processing and transit time separately','Quoted ranges'],
['Supplier','Order one practical physical sample','Order receipt'],
['Supplier','Inspect print alignment and edge quality','Actual photos'],
['Supplier','Test packaging and arrival condition','Actual package photos'],
['Supplier','Review support response procedure','Provider documentation'],
['Artwork','Confirm artwork ownership or commercial licensing','License and source files'],
['Artwork','Verify dimensions and resolution','Platform-required spec'],
['Artwork','Check bleed/safe zones','Actual proof'],
['Artwork','Proofread personalization fields','Approved template'],
['Artwork','Check color on printed sample when practical','Sample photos'],
['Listing','Use honest photos and clearly labeled mockups','Actual images and labels'],
['Listing','Write specific buyer-focused title','Final product listing'],
['Listing','Verify variations and SKUs','Platform export or screenshot'],
['Listing','Explain estimated shipping accurately','Published shipping details'],
['Listing','Explain production partner details where required','Marketplace settings'],
['Listing','Include accurate size/care/material information','Supplier specs'],
['Listing','Test checkout via authorized test flow','Order confirmation'],
['Listing','Review listing on mobile','Mobile screenshot'],
['Operations','Set refund and damaged-item response path','Written policy'],
['Operations','Record support contact and responsibilities','SOP owner'],
['Operations','Plan stock or provider outage alternatives','Backup shortlist'],
['Operations','Confirm fees, taxes and payout currency','Source log'],
['Operations','Create an order issue tracking sheet','Sheet and status owner'],
['Traffic','Plan a useful buyer-intent Pin or product guide','Original approved asset'],
['Traffic','Check every promotional destination link','Successful mobile navigation'],
['Traffic','Define metrics for sessions, orders and returns','Tracking sheet'],
['Review','Schedule 7-day and 30-day reviews','Calendar/task evidence'],
['Review','Define a stop condition for unprofitable items','Decision rule'],
];
const qa: Record<string,Rows>={
 '01-35-launch-quality-checks.csv':[
  ['ID','Area','Check','Acceptable evidence','Status','Owner','Risk','Date'],
  ...checklist.map(([area,task,evidence],i)=>[String(i+1).padStart(2,'0'),area,task,evidence,'NOT STARTED','','Unverified','']),
 ],
 '02-buyer-and-competitor-evidence.csv':[
  ['Buyer segment','Occasion','Competing listing URL','Listing date','Observed price','Material claim','Difference we can prove','Action'],
  ['DEMO workspace gift','Gift occasion','','','34.99','Example only','Record differentiated features','Collect live evidence'],
  ['Your buyer','','','','','','',''],
 ],
 '03-supplier-sample-scorecard.csv':[
  ['Provider','Sample ordered','Print quality 1-5','Delivery 1-5','Packaging 1-5','Landed cost 1-5','Support 1-5','Weighted score','Approval','Sample proof URL'],
  ['DEMO supplier A','NO','0','0','0','0','0','=C2*0.30+D2*0.20+E2*0.15+F2*0.20+G2*0.15','HOLD - sample needed',''],
  ['Your supplier','NO','0','0','0','0','0','=C3*0.30+D3*0.20+E3*0.15+F3*0.20+G3*0.15','HOLD',''],
 ],
 '04-sku-and-listing-readiness.csv':[
  ['SKU','Variation','Supplier','Current unit cost','Current shipping','Sell price','Platform fees','Refund allowance','Unit contribution','Print file verified','Mobile preview','Ready?'],
  ['DEMO-MAT-BLK','Black desk mat','Provider A','12.50','5.25','34.99','3.50','1.00','=F2-D2-E2-G2-H2','NO','NO','HOLD'],
  ['YOUR-SKU','','','0','0','0','0','0','=F3-D3-E3-G3-H3','NO','NO','HOLD'],
 ],
 '05-artwork-and-license-register.csv':[
  ['Asset','Creator / source','License type','Commercial POD use permitted?','Evidence URL / file','Dimensions checked','Trademark checked','Approved by'],
  ['DEMO art','Your original creation','Owned rights','VERIFY','','NO','NO',''],
  ['Your asset','','','VERIFY','','NO','NO',''],
 ],
 '06-customer-service-playbook.csv':[
  ['Situation','Confirm first','Customer response draft','Escalation rule','Evidence to retain'],
  ['Damaged item','Order ID, photos, order date','Thank you for flagging the issue. Please share a clear photo of the damage and packaging, and I will check the replacement options under the order policy.','Check provider timeline and seller obligations; never promise an unapproved refund','Customer permission and photo'],
  ['Delivery delay','Tracking date, carrier history','I have checked the latest available tracking. I am contacting the production or delivery partner and will update you with verified information.','Investigate if beyond stated policy window','Tracking screenshots'],
  ['Wrong personalization','Approved order proof and artwork','I am sorry the product did not match expectations. I will review the approved personalization details and production record before confirming a solution.','Escalate to production partner and seller policy','Artwork approval'],
  ['Cancelled order','Production stage, cancellation policy','Thank you for contacting us. I will check whether production has started and confirm the available options under the published cancellation policy.','Follow marketplace rules first','Order timestamps'],
  ['Print color variance','Original preview and print sample','Thank you for sending the image. I will compare it with the product specification and confirm what the supplier can reasonably correct.','Do not guarantee color accuracy across all substrates','Photos and policy source'],
 ],
 '07-launch-decision-board.csv':[
  ['Milestone','Owner','Target date','Evidence','Status','Blocker','Next step'],
  ['Buyer evidence','','','','NOT STARTED','','Collect actual customer context'],
  ['Product cost verified','','','','NOT STARTED','','Use pricing calculator'],
  ['Sample accepted','','','','NOT STARTED','','Inspect real item'],
  ['Artwork rights checked','','','','NOT STARTED','','Review licenses'],
  ['Listing and policy QA','','','','NOT STARTED','','Run quality checklist'],
  ['Test order verified','','','','NOT STARTED','','Verify provider handoff'],
  ['Launch approved','','','','NOT STARTED','','Sign off on all P0 risks'],
 ],
 '08-30-day-experiment-tracker.csv':[
  ['Day','Decision','Qualified visitors','Orders','Refunds','Gross revenue','Variable costs','Contribution','Order conversion','Learning','Next test'],
  ['7','First quality review','0','0','0','0','0','=F2-G2','=IFERROR(D2/C2,0)','No assumptions about sample size',''],
  ['14','Listing and traffic review','0','0','0','0','0','=F3-G3','=IFERROR(D3/C3,0)','Verify matching buyer intent',''],
  ['21','Pricing and cost review','0','0','0','0','0','=F4-G4','=IFERROR(D4/C4,0)','Check return exposure',''],
  ['30','Scale or stop','0','0','0','0','0','=F5-G5','=IFERROR(D5/C5,0)','Require actual positive contribution',''],
 ]
};
const kdp:Record<string,Rows>={
 '01-royalty-scenarios.csv':[['Scenario','List price','Royalty rate decimal','Print cost','Other variable cost','Royalty','Contribution','Units','Total contribution'],['DEMO only','14.99','0.6','4.5','0.5','=B2*C2-D2','=F2-E2','50','=G2*H2'],['Your scenario','','','','','=B3*C3-D3','=F3-E3','','=G3*H3']],
 '02-book-budget.csv':[['Expense','Estimated USD','Actual USD','Source','Notes'],['Editing','','','',''],['Cover','','','',''],['Proof copies','','','',''],['Marketing','','','',''],['Other','','','',''],['Total','=SUM(B2:B6)','=SUM(C2:C6)','','']],
 '03-break-even.csv':[['Scenario','Fixed budget','Contribution per copy','Units to recover cost','Notes'],['DEMO only','200','4','=IF(C2>0,ROUNDUP(B2/C2,0),"Not attainable")','Before taxes'],['Your book','','','=IF(C3>0,ROUNDUP(B3/C3,0),"Not attainable")','']],
 '04-marketplace-evidence.csv':[['Marketplace','Format','Rate source URL','Printing quote','Checked date','Currency','Notes'],['US','Paperback','https://kdp.amazon.com/en_US/help/topic/G201834330','','','USD','Check actual applicable tier'],['Your market','','','','','','']],
 '05-release-readiness.csv':[['Check','Owner','Evidence','Status'],...['Verify manuscript rights','Check trim and bleed','Review cover and metadata','Check print proof','Confirm marketplace pricing','Check distribution eligibility','Verify author details','Review publication preview'].map(x=>[x,'','','NOT STARTED'])],
 '06-monthly-performance.csv':[['Month','Units','Royalties received','Variable cost','Fixed cost','Contribution','Notes'],['Your month','','','','','=C2-D2-E2','Use reconciled currency and actual receipts']]
};
const digital:Record<string,Rows>={
 '01-buyer-evidence.csv':[['Buyer problem','Source URL','Observed date','Existing alternative','Gap','Next validation step'],['Your buyer hypothesis','','','','','Interview or test the offer; record what would disprove the hypothesis']],
 '02-price-model.csv':[['Scenario','Expected units','Fixed costs','Variable per sale','Fee rate decimal','Target contribution','Required price'],['DEMO only','50','50','0.5','0.1','500','=IF(AND(B2>0,E2<1),(D2+(C2+F2)/B2)/(1-E2),"Not attainable")'],['Your product','','','','','','=IF(AND(B3>0,E3<1),(D3+(C3+F3)/B3)/(1-E3),"Not attainable")']],
 '03-price-scenarios.csv':[['Scenario','Price','Units','Variable per sale','Fee rate decimal','Fixed cost','Gross','Contribution'],['DEMO only','19','20','0.5','0.1','50','=B2*C2','=G2-C2*D2-G2*E2-F2'],['Your product','','','','','','=B3*C3','=G3-C3*D3-G3*E3-F3']],
 '04-launch-checks.csv':[['Task','Evidence','Owner','Status'],...['Validate a buyer problem','Create usable sample','Review licensing','Test mobile product page','Test checkout and delivery','Confirm refund policy','Check support contact','Record launch decision'].map(x=>[x,'','','NOT STARTED'])],
 '05-funnel-metrics.csv':[['Period','Qualified visits','Checkout attempts','Paid orders','Refunded orders','Gross','Visit-to-order rate','Notes'],['Your period','','','','','','=IFERROR(D2/B2,0)','Match period and attribution']],
 '06-decision-review.csv':[['Date','Hypothesis','Observed result','Costs','Decision','Next test'],['','','','','HOLD','Collect genuine evidence before scaling']]
};
const guides:Record<string,{title:string;intro:string;sections:[string,string][]}>={
 ...starterGuides as unknown as Record<string,{title:string;intro:string;sections:[string,string][]}> ,
 'kdp-publishing-planner':{title:'KDP Publishing Economics Manual',intro:'Use the six worksheets to compare genuine marketplace terms and plan a release. Examples are hypothetical, not current KDP fees.',sections:[
 ['1. Royalty scenarios','Check KDP’s current royalty tiers, format, market and printing quote. Enter the rate as a decimal, subtract print cost and separately model any additional variable cost. Do not assume a paperback rate applies to expanded distribution or another format.'],
 ['2. Book budget','Include editing, artwork, proofs and marketing costs. Preserve supplier invoices and work in one currency. Separate author labour and taxes if you want a broader profitability calculation.'],
 ['3. Break-even','Divide fixed costs by positive contribution per copy and round up. If contribution is zero or negative, additional sales do not recover the initial budget.'],
 ['4. Evidence register','Record the official fee source, date, marketplace and format. Verify minimum list price and distribution rules before setting prices.'],
 ['5. Release checklist','Inspect the actual proof, verify rights and metadata, and test the product preview. Resolve material issues before release.'],
 ['6. Monthly review','Reconcile royalty reports and actual expenses. Do not mix currencies, estimate earnings from rank alone or treat a sample sale as proof of repeatable demand.']]},
 'digital-product-launch-planner':{title:'Digital Product Launch Manual',intro:'Use the six worksheets to choose a specific customer problem, test pricing and measure actual sales. All examples are illustrative.',sections:[
 ['1. Buyer evidence','Document specific problems and current alternatives from genuine customer research. Avoid treating search volume or likes as proof of purchase intent.'],
 ['2. Price model','Enter fixed expenses, variable costs, expected units and the applicable fee rate as a decimal. Check the required price against what the buyer receives.'],
 ['3. Scenarios','Compare low, base and high sales cases using realistic costs. Include applicable payment charges and reserve for refunds; avoid misleading revenue claims.'],
 ['4. Launch checks','Test a sample download and checkout in an authorized test environment. Verify content rights, support details, payment and delivery before publishing.'],
 ['5. Funnel review','Record qualified visits and paid orders over the same window. Treat conversion as provisional until the sample is meaningful; distinguish refunds from sales.'],
 ['6. Decision review','Record the hypothesis, observed result, expense and next action. Change one factor at a time and stop spending if the evidence does not support expansion.']]},
 'etsy-pod-pricing-pack':{
  title:'Etsy & POD Pricing Decision Manual',
  intro:'Use this decision pack before setting a selling price, running a discount or buying ads. Work in one currency per scenario. All example figures are illustrative and can be wrong for your location, tax status, payment provider, fulfilment partner and marketplace. Replace the examples with evidence before listing an item.',
  sections:[
   ['1. Collect the complete landed cost','Record the product manufacturing charge and any customization fee from your current supplier quote. Enter seller-paid shipping, packaging charges and an estimate for damaged or refunded units. Do not treat shipping charged to a customer as the amount paid to a printer: they are different inputs. Keep a separate row for each customer destination if delivery economics differ.'],
   ['2. Verify the marketplace fee schedule','Enter the current transaction fee, payment processing rate, fixed processing fee and listing charge from official local Etsy documentation. Check whether other programs such as Offsite Ads apply to this order. Fee percentages can apply to different price bases; the provided model is a planning aid. Taxes, VAT, foreign-exchange conversion and listing renewals may require additional manual adjustment.'],
   ['3. Calculate order contribution','Use the contribution worksheet as a decision tool, not an accounting ledger. Contribution is received revenue less directly attributable costs. Positive contribution still needs to cover overhead, equipment, subscriptions, taxes and your labor before becoming business profit. Compare the same SKU by selling geography.'],
   ['4. Stress-test discount scenarios','Discount a product by ten and twenty percent and compare contribution, not gross revenue. A large sales spike can still reduce profit if the discount cuts into your remaining amount per order. Record the threshold where a discount would push the contribution below your chosen target.'],
   ['5. Establish advertising limits','The ads worksheet shows the approximate maximum acquisition spend per order before the unit contribution reaches zero, using user-supplied costs. Set a buffer for uncertain conversion rates, returns, seasonal shipping surcharges and marketing tests. A budget is not a prediction of advertising performance.'],
   ['6. Prioritize products by evidence','Score buyer need, differentiation, cost confidence, supplier reliability and artwork readiness. Scoring creates a consistent shortlist, not a scientific measure of consumer demand. A strong score never replaces a real order or supplier sample.'],
   ['7. Make the decision and preserve its sources','For each changed fee or supplier quote, update the evidence register with its source, date and owner. Put the final confirmed cost into the model and note any assumptions. Record the specific test you will run next. If fees cannot be verified, hold the product rather than publish misleading margin claims.'],
  ]
 },
 'pod-pinterest-conversion-pack':{
  title:'Pinterest Content & Conversion Operating Manual',
  intro:'This is a workbench for creating original, accurate Pinterest content and measuring whether the right people reach your products. It is not a collection of guaranteed viral Pins. Twenty-four adaptable buyer-intent briefs, a 30-day calendar and tracked landing-page checks are supplied as editable sheets.',
  sections:[
   ['1. Start with an actual buyer question','Select one genuine uncertainty: cost, durability, sizing, materials, gift purpose, design quality, or shipping. Write a Pin concept that resolves or explains it. Promotional visuals without user value tend to be hard to differentiate. The brief matrix offers examples you must substantiate with your own observations.'],
   ['2. Photograph or demonstrate evidence','Use your own product photographs, real samples or clearly representative mockups. Do not fabricate reviews, search volumes, platform results, commission totals or profit claims. When showing an illustrative spreadsheet number, label it as a sample and avoid implying it is a seller case study.'],
   ['3. Create meaningful visual variety','Use a combination of photographs, annotated before/after comparisons, short processes, workflow snapshots and checklists. Changing the color of identical Pin copy does not create a new argument. Adapt each Pin to the purchasing stage: problem awareness, research, comparison, action or learning.'],
   ['4. Match the destination','A Pin about an Etsy pricing error should land on the fee calculator, not on an unrelated homepage. Confirm that the destination loads on mobile, delivers the promised next step and has a single clear action. A buyer whose destination does not match will often leave even if the Pin gets clicks.'],
   ['5. Use source-level tracking','Keep the destination and UTM parameter conventions consistent. Collect outbound clicks, landing-page visits, cart events and verified orders separately. Pinterest engagements are useful early indicators but must not be counted as sales. Divide orders by tracked outbound clicks for a provisional conversion rate only where the same cohort can be reasonably matched.'],
   ['6. Review a test honestly','Write the hypothesis before publishing. Keep creative, audience and offer changes separated when possible. If one variant receives far fewer impressions or reaches a different audience, note the imbalance. A few clicks or one order is not enough to confidently declare a winner.'],
   ['7. Schedule and maintain quality','Use the thirty-day sheet for planning. Verify platform requirements and publishing rights at the time of posting. Never automate repetitive or deceptive posting. Review the creative-QA sheet and landing-page audit before scheduling.'],
  ]
 },
 'pod-first-launch-qa-pack':{
  title:'First-Product POD Launch & Quality Assurance Manual',
  intro:'This pack helps you release one well-verified print-on-demand product. It contains thirty-five defined acceptance checks and operating worksheets. Completing the checklist reduces avoidable mistakes but does not guarantee demand, sales or supplier performance.',
  sections:[
   ['1. Define a specific buyer','Write who buys this item, why they need it, and when they expect delivery. Collect real marketplace listings and supplier information before selecting a price. Do not substitute AI-generated sales estimates for observed buyer activity. Keep links to competing examples and note when each was reviewed.'],
   ['2. Choose a responsible fulfilment partner','Compare actual variants, print processes, production locations, shipping regions, estimated fulfilment time and replacement conditions. Do not use placeholder supplier names as endorsements. Order samples where practical and inspect physical materials, dimensions, print quality, packaging and delivery.'],
   ['3. Audit artwork and licensing','Check the print file against provider requirements for resolution, color space, bleed and safe-zone layout. Keep evidence of your original work or commercial licensing rights. Check trademark use, design elements and customer personalization inputs before generating production files.'],
   ['4. Prepare an accurate product listing','Use an honest title, material information, size measurements, available variants and a realistic shipping timeframe. Show representative photographs. Review the page at mobile sizes, proofread options and avoid mockups that misrepresent scale. Verify local marketplace disclosures for production partners and returns.'],
   ['5. Test ordering and after-sales','Use an authorized test purchase and confirm the correct SKU, provider routing, address, variant, expected handling and customer confirmation. Document damaged-item, delivery-delay, wrong-customization and cancellation pathways. Apply the platform rules and provider terms rather than promising unapproved refunds.'],
   ['6. Make launch a quality gate','The thirty-five launch checks each need acceptable evidence, an owner, a recorded status and a risk flag. Resolve P0 issues affecting delivery, safety, licensing, payment or misleading claims before launch. Some low-impact tasks can remain open when their residual risk is explicitly understood.'],
   ['7. Review thirty days of evidence','Review actual buyer sessions, orders, gross revenue, refunds and variable costs at days seven, fourteen, twenty-one and thirty. Change one major factor per test and avoid inferring demand from tiny samples. Decide whether to keep, improve or retire the product based on measured contribution and customer quality.'],
  ]
 }
};
function escapeHtml(value:string){return value.replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]||c));}
function guideHtml(id:string):string {
 const g=guides[id];
 if(!g) throw Error('Unknown guide id');
 const sections=g.sections.map(([h,p])=>'<section><h2>'+escapeHtml(h)+'</h2><p>'+escapeHtml(p)+'</p></section>').join('');
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escapeHtml(g.title)+'</title><style>body{font:16px/1.7 system-ui,sans-serif;max-width:820px;margin:36px auto;padding:22px;color:#20304a}h1{font-size:36px;line-height:1.2}h2{font-size:23px;margin-top:34px}p{margin:12px 0 18px}section{border-top:1px solid #d7dfeb}aside{padding:18px;background:#edf3fb;border-left:4px solid #304e86}</style></head><body><small>BENNIE TAY RESOURCES · CUSTOMER EDITION</small><h1>'+escapeHtml(g.title)+'</h1><aside>'+escapeHtml(g.intro)+'</aside>'+sections+'<p><small>Original educational templates. Examples are hypothetical. Verify current marketplace policies, supplier fees, taxes, design rights and local requirements. Not legal, tax or financial advice.</small></p></body></html>';
}
const SHEETS: Record<string,Record<string,Rows>> = {
 ...starterSheets,
 'creator-launch-bundle':Object.fromEntries([...Object.entries(kdp).map(([n,r])=>['book-'+n.replace(/^\d\d-/,''),r]),...Object.entries(digital).map(([n,r])=>['digital-'+n.replace(/^\d\d-/,''),r])]),
 'kdp-publishing-planner':kdp,
 'digital-product-launch-planner':digital,
 'etsy-pod-pricing-pack':pricing,
 'pod-pinterest-conversion-pack':pin,
 'pod-first-launch-qa-pack':qa,
};
const cached=new Map<string,{files:Record<string,string>; workbook:Buffer; cleanWorkbook:Buffer; manualPdf:Buffer; cleanName:string; pdfName:string; bundle:Buffer; workbookName:string; archiveName:string; fileNames:string[]}>();
export function getMiniProductFiles(id:string){
 if(!getDigitalProduct(id))throw Error('Unknown digital product');
 if(cached.has(id))return cached.get(id)!;
 const product=getDigitalProduct(id)!;
 const combined={...editionSheets(id),...SHEETS[id]};
 const sheets=Object.fromEntries(Object.entries(combined).map(([k,rows])=>[k,editionCsv(rows)]));
 if(Object.keys(sheets).length!==product.sheets)throw Error('Catalogue and delivered workbook mismatch');
 const workbook=buildToolkitWorkbook(sheets,{editorial:true,commercial:true});
 const cleanWorkbook=buildToolkitWorkbook(Object.fromEntries(Object.entries(cleanEdition(combined)).map(([k,rows])=>[k,editionCsv(rows)])),{editorial:true,commercial:true});
 const manualPdf=commercialManualPdf(id,product.name);
 const cleanName=id+'-clean.xlsx',pdfName=id+'-operating-guide.pdf';
 const workbookName=id+'.xlsx';
 const archiveName=id+'.zip';
 const files={...sheets,'START-HERE.html':guideHtml(id)};
 const bundle=createZipArchive({[workbookName]:workbook,[cleanName]:cleanWorkbook,[pdfName]:manualPdf,...files});
 const res={files,workbook,cleanWorkbook,manualPdf,cleanName,pdfName,bundle,workbookName,archiveName,fileNames:[archiveName,workbookName,cleanName,pdfName,...Object.keys(files)]};
 cached.set(id,res);
 return res;
}
export const MINI_PRODUCT_IDS=DIGITAL_PRODUCTS.map(p=>p.id);

// Public excerpts are restricted to the header and first example row, first four columns. No complete paid sheet or formula is exposed.
export function getMiniProductPreview(id:string){if(!getDigitalProduct(id))throw Error('Unknown product');const [filename,rows]=Object.entries(SHEETS[id])[0];const previewRows=rows.slice(0,2).map(row=>row.slice(0,4).map(cell=>String(cell).startsWith('=')?'[formula in paid workbook]':cell));return {sheet:filename.replace(/\.csv$/,'').replace(/^\d\d-/,'').replace(/-/g,' '),headers:previewRows[0],row:previewRows[1],csv:csv(previewRows)};}
