// Commercial edition: deterministic, editable models. All figures are explicitly
// illustrative inputs, never live fees or customer outcomes. Keep existing SKU files.
export type Rows=string[][];
export type Sheets=Record<string,Rows>;
const R=(h:string[],rows:(string|number)[][]):Rows=>[h,...rows.map(r=>r.map(String))];
const S=(n:string)=>"'"+n.replace(/-/g,' ')+"'";
const cells=(count:number,fn:(r:number,i:number)=> (string|number)[])=>Array.from({length:count},(_,i)=>fn(i+2,i));
const count=(range:string,n:number,formula:string)=>'=IF(COUNT('+range+')='+n+','+formula+',"")';
const bar=(ref:string,scale:string)=>'=IFERROR(REPT("■",MIN(12,MAX(0,ROUND('+ref+'/'+scale+'*12,0)))),"")';
const sources=(topic:string,items:string[][])=>R(['Input or evidence','Official reference / quotation','Date checked','Market or edition','Actual value','Next decision'],items.map(x=>[x[0],x[1]||'','','','','Verify before use']).concat([['Other '+topic,'','','','','Record your own source']]));
const monthly=(label:string,example=[1200,40,450,120,80])=>R(['Month','Revenue received','Refunds','Variable costs','Advertising','Fixed costs','Operating contribution','Running contribution','Decision'],cells(12,(r,i)=>[String(i+1).padStart(2,'0'),...((i===0?example:Array(5).fill(''))),count('B'+r+':F'+r,5,'B'+r+'-SUM(C'+r+':F'+r+')'),'=IF(G'+r+'="","",SUM(G$2:G'+r+'))',label+' review']));
const plan=(tasks:string[],days=30)=>R(['Day','Action','Evidence / acceptance','Owner','Status','Result / next step'],Array.from({length:days},(_,i)=>[i+1,tasks[i%tasks.length],i<tasks.length?'Record the actual evidence':'Review previous result; change one variable','','Not started','']));
const dashboard=(title:string,metrics:(string|number)[][])=>{const visual=metrics.some(x=>!!x[3]);return R([title+' / Decision dashboard','Result','Interpretation',...(visual?['Visual comparison']:[])],metrics.map(x=>[x[0],x[1],x[2],...(visual?[x[3]||'']:[])]));};
const pod=():Sheets=>({
 'pod-dashboard.csv':dashboard('POD',[
 ['Monthly sales modeled','=SUM('+S('pod-unit-model')+'!L2:L21)','Revenue includes customer shipping; not profit',bar('B2','MAX(B2,B3,1)')],
 ['Variable costs modeled','=SUM('+S('pod-unit-model')+'!M2:M21)','Production, seller shipping, modeled fees, advertising, reserve',bar('B3','MAX(B2,B3,1)')],
 ['Contribution modeled','=SUM('+S('pod-unit-model')+'!N2:N21)','Before fixed overhead and tax',bar('B4','MAX(B2,B3,1)')],
 ['Contribution margin','=IFERROR(B4/B2,"")','Decimal: 0.20 means 20%'],
 ['Negative unit contribution SKUs','=COUNTIF('+S('pod-unit-model')+'!O2:O21,"REPRICE")','Check before publishing'],
 ['Cash plan operating contribution','=SUM('+S('pod-cash-plan')+'!G2:G13)','Reconciled operating receipts less recorded expenses; not bank balance']
 ]),
 'pod-unit-model.csv':R(['SKU / market','Price USD','Buyer shipping USD','Production USD','Seller shipping USD','Revenue fee decimal','Flat fee USD','Ads per order USD','Return reserve USD','Units','Unit contribution','Revenue USD','Variable costs USD','Contribution USD','Decision'],cells(20,(r,i)=>[i===0?'DEMO mug US':i===1?'DEMO shirt US':'SKU '+(i+1),...(i===0?[25,0,9,5,0.1,0.5,2,1,40]:i===1?[30,0,12,5,0.1,0.5,2,1,25]:Array(9).fill('')),count('B'+r+':J'+r,9,'B'+r+'+C'+r+'-D'+r+'-E'+r+'-(B'+r+'+C'+r+')*F'+r+'-SUM(G'+r+':I'+r+')'),'=IF(K'+r+'="","",(B'+r+'+C'+r+')*J'+r+')','=IF(K'+r+'="","",(D'+r+'+E'+r+'+(B'+r+'+C'+r+')*F'+r+'+SUM(G'+r+':I'+r+'))*J'+r+')','=IF(K'+r+'="","",K'+r+'*J'+r+')','=IF(K'+r+'="","",IF(K'+r+'<=0,"REPRICE","REVIEW"))'])),
 'pod-fee-assumptions.csv':R(['Market / platform','Transaction fee decimal','Processing decimal','Flat USD','Listing USD','Other revenue fee decimal','Combined rate','Source / fee basis','Date checked'],[['DEMO only',0.065,0.03,0.3,0.2,0,'=SUM(B2:C2,F2)','https://www.etsy.com/legal/fees/',''],...cells(7,(r,i)=>['Market '+(i+1),'','','','','',count('B'+(r+1)+':F'+(r+1),5,'SUM(B'+(r+1)+':C'+(r+1)+',F'+(r+1)+')'),'',''])]),
 'pod-delivery-zones.csv':R(['Supplier / destination','Production','Seller shipping','Buyer shipping','Landed cost','Net shipping gap','Delivery quote / date','Decision'],cells(12,(r,i)=>[i===0?'DEMO US':'Zone '+(i+1),...(i===0?[9,5,0]:['','','']),count('B'+r+':D'+r,3,'B'+r+'+C'+r),count('B'+r+':D'+r,3,'C'+r+'-D'+r),'','Compare real quote'])),
 'pod-price-floors.csv':R(['SKU','Current price','Buyer shipping','Fixed variable cost','Revenue fee decimal','Target contribution','Minimum item price','Max discount decimal','Decision'],cells(20,(r,i)=>[i===0?'DEMO mug':'SKU '+(i+1),...(i===0?[25,0,17.5,0.1,6]:Array(5).fill('')),'=IF(AND(COUNT(B'+r+':F'+r+')=5,E'+r+'>=0,E'+r+'<1),ROUNDUP(MAX(0,(D'+r+'+F'+r+')/(1-E'+r+')-C'+r+'),2),"")','=IF(OR(G'+r+'="",B'+r+'<=0),"",MAX(0,1-G'+r+'/B'+r+'))','=IF(G'+r+'="","",IF(G'+r+'>B'+r+',"REPRICE - NO DISCOUNT","REVIEW"))'])),
 'pod-ad-limits.csv':R(['SKU','Price inc shipping','Non-ad variable costs','Target contribution','Max acquisition cost','Clicks','Paid orders','Ad spend','Observed CPA','Decision'],cells(15,(r,i)=>[i===0?'DEMO mug':'SKU '+(i+1),...(i===0?[25,18,3]:['','','']),count('B'+r+':D'+r,3,'MAX(0,B'+r+'-C'+r+'-D'+r+')'),...(i===0?[100,5,15]:['','','',''].slice(0,3)),'=IFERROR(H'+r+'/G'+r+',"")','=IF(OR(E'+r+'="",I'+r+'=""),"",IF(I'+r+'>E'+r+',"HOLD SPEND","REVIEW"))'])),
 'pod-cash-plan.csv':monthly('POD',[1750,50,950,100,80]),
 'pod-evidence.csv':sources('POD',[['Etsy fee basis','https://www.etsy.com/legal/fees/'],['Payment processing','https://help.etsy.com/'],['Supplier product cost','https://printify.com/'],['Shipping quote','https://printful.com/'],['Refund allowance',''],['Advertising cost','']])
});
const book=(advanced=false):Sheets=>{
 const base:Sheets={
 'book-dashboard.csv':dashboard('Publishing',[
 ['Modeled release cost','=SUM('+S('book-release-cash')+'!B2:B13)','Planned fixed cash costs',bar('B2','MAX(B2,B3,1)')],
 ['Scenario 1 modeled royalties','='+S('book-format-model')+'!J2','Selected edition only; alternatives are not additive',bar('B3','MAX(B2,B3,1)')],
 ['Scenario 1 contribution before fixed','='+S('book-format-model')+'!K2','After per-copy expenses; selected edition only'],
 ['Release contribution after budget','=B4-B2','Illustrative only; exclude tax'],
 ['Nonpositive contribution scenarios','=COUNTIF('+S('book-format-model')+'!L2:L13,"HOLD")','Review price and cost quote'],
 ['Actual monthly contribution','=SUM('+S('book-monthly-ledger')+'!G2:G13)','Reconciled amounts only']
 ]),
 'book-format-model.csv':R(['Title / edition / market','List price','Royalty decimal','Print / delivery per unit','Other per-copy cost','Units','Fixed release cost','Royalty per copy','Contribution per copy','Royalty total','Contribution total','Decision'],cells(12,(r,i)=>[i===0?'DEMO paperback US':i===1?'DEMO hardcover US':i===2?'DEMO ebook US':'Edition '+(i+1),...(i===0?[14,0.6,4,0.4,100,280]:i===1?[24,0.6,10,0.5,30,200]:i===2?[4.99,0.7,0.15,0.1,60,100]:Array(6).fill('')),count('B'+r+':G'+r,6,'B'+r+'*C'+r+'-D'+r), '=IF(H'+r+'="","",H'+r+'-E'+r+')','=IF(H'+r+'="","",H'+r+'*F'+r+')','=IF(I'+r+'="","",I'+r+'*F'+r+')','=IF(I'+r+'="","",IF(I'+r+'<=0,"HOLD","REVIEW"))'])),
 'book-release-cash.csv':R(['Release expense','Planned USD','Actual USD','Variance actual less planned','Quote / evidence','Payment due','Decision'],['Editing','Cover','Layout','Proof','Shipping','Rights','Metadata research','Advertising','Tools','Distribution setup','Contingency','Other'].map((x,i)=>[x,i===0?180:i===1?100:'','',count('B'+(i+2)+':C'+(i+2),2,'C'+(i+2)+'-B'+(i+2)),'','',''])),
 'book-price-thresholds.csv':R(['Edition / market','Rate decimal','Printing / delivery','Other variable cost','Target contribution','Required list price','Proposed price','Decision'],cells(12,(r,i)=>[i===0?'DEMO paperback':'Edition '+(i+1),...(i===0?[0.6,4,0.4,4]:Array(4).fill('')),'=IF(AND(COUNT(B'+r+':E'+r+')=4,B'+r+'>0,B'+r+'<=1),ROUNDUP(SUM(C'+r+':E'+r+')/B'+r+',2),"")',i===0?14:'','=IF(OR(F'+r+'="",G'+r+'=""),"",IF(G'+r+'<F'+r+',"REPRICE","CHECK ACTUAL TIER"))'])),
 'book-ad-review.csv':R(['Title / campaign','Spend','Attributed orders','Attributed royalties','Other per-copy costs total','CPA','Net contribution','Decision'],cells(12,(r,i)=>[i===0?'DEMO campaign':'Campaign '+(i+1),...(i===0?[30,10,44,4]:Array(4).fill('')),'=IFERROR(B'+r+'/C'+r+',"")',count('B'+r+':E'+r,4,'D'+r+'-B'+r+'-E'+r),'=IF(G'+r+'="","",IF(G'+r+'<0,"REVIEW SPEND","REVIEW"))'])),
 'book-monthly-ledger.csv':monthly('Book royalty',[440,0,40,30,80]),
 'book-release-plan.csv':plan(['Verify rights and author details','Confirm trim and format quote','Review price tier in KDP calculator','Check proof and cover','Validate metadata','Review launch budget','Record real orders and feedback']),
 'book-source-register.csv':sources('publishing',[['Royalty and printing calculator','https://kdp.amazon.com/en_US/royalty-calculator'],['KDP publishing help','https://kdp.amazon.com/en_US/help'],['Paperback royalty rate','https://kdp.amazon.com/en_US/help/topic/G201834330'],['Actual printing quote',''],['Ad spend report','']])
 };
 if(advanced){base['book-title-reconciliation.csv']=R(['Month / title / edition','Royalty statement currency','Expected royalty USD','Received USD','FX or fee difference USD','Unreconciled USD','Statement / receipt','Status'],cells(60,(r,i)=>[i===0?'DEMO title A / Jan':'Title-period '+(i+1),'USD',i===0?250:'',i===0?240:'',i===0?10:'',count('C'+r+':E'+r,3,'C'+r+'-D'+r+'-E'+r),'','=IF(F'+r+'="","",IF(ABS(F'+r+')<0.01,"RECONCILED","INVESTIGATE"))']));base['book-annual-review.csv']=R(['Month','Royalty receipts','Operating contribution','Running contribution','Review decision'],cells(12,(r,i)=>[i+1,'='+S('book-monthly-ledger')+'!B'+r,'='+S('book-monthly-ledger')+'!G'+r,'=SUM(C$2:C'+r+')','Compare actual statements']));}
 return base;
};
const offer=(advanced=false):Sheets=>{
 const base:Sheets={
 'offer-dashboard.csv':dashboard('Digital offer',[
 ['Scenario 1 gross modeled revenue','='+S('offer-price-model')+'!H2','Alternative scenarios are not additive'],
 ['Scenario 1 contribution','='+S('offer-price-model')+'!I2','After modeled variable and fixed costs'],
 ['Scenario 1 break-even units','='+S('offer-price-model')+'!J2','Positive per-sale contribution required'],
 ['Measured paid orders','=SUM('+S('offer-funnel-review')+'!D2:D13)','Actual orders entered by owner'],
 ['Measured net contribution','=SUM('+S('offer-funnel-review')+'!I2:I13)','Refunds, fees and ad costs deducted'],
 ['Actual visit-to-paid rate','=IFERROR(B5/SUM('+S('offer-funnel-review')+'!B2:B13),"")','Decimal; match reporting periods']
 ]),
 'offer-research.csv':R(['Candidate / customer problem','Existing alternative','Observed source','Observed date','Willingness-to-pay evidence','Differentiation','Next test','Evidence strength'],cells(20,(r,i)=>['Candidate '+(i+1),'','','','','','','Unverified'])),
 'offer-scorecard.csv':R(['Offer','Problem strength 1-5','Evidence strength 1-5','Delivery feasibility 1-5','Differentiation 1-5','Cost confidence 1-5','Score / 5','Decision'],cells(12,(r,i)=>[i===0?'DEMO offer':'Candidate '+(i+1),...(i===0?[4,2,4,3,3]:Array(5).fill('')),count('B'+r+':F'+r,5,'B'+r+'*0.25+C'+r+'*0.30+D'+r+'*0.15+E'+r+'*0.15+F'+r+'*0.15'),'=IF(G'+r+'="","",IF(OR(C'+r+'<3,G'+r+'<3),"VALIDATE","REVIEW"))'])),
 'offer-price-model.csv':R(['Scenario','Price USD','Units','Variable per sale','Revenue fee decimal','Flat fee per sale','Fixed launch cost','Gross revenue','Contribution','Break-even units','Decision'],cells(12,(r,i)=>[i===0?'DEMO base':i===1?'DEMO low':i===2?'DEMO high':'Scenario '+(i+1),...(i<3?[9.99,[30,10,60][i],0.5,0.1,0.3,50]:Array(6).fill('')),count('B'+r+':G'+r,6,'B'+r+'*C'+r),count('B'+r+':G'+r,6,'H'+r+'-C'+r+'*(D'+r+'+F'+r+'+B'+r+'*E'+r+')-G'+r),'=IF(COUNT(B'+r+':G'+r+')<>6,"",IF(B'+r+'*(1-E'+r+')-D'+r+'-F'+r+'>0,ROUNDUP(G'+r+'/(B'+r+'*(1-E'+r+')-D'+r+'-F'+r+'),0),"Not attainable"))','=IF(I'+r+'="","",IF(I'+r+'<0,"HOLD","REVIEW"))'])),
 'offer-funnel-review.csv':R(['Period / source','Qualified visits','Checkout starts','Paid orders','Gross receipts','Refunds','Variable fees / costs','Ad spend','Net contribution','Visit-to-order decimal','Checkout-to-order decimal'],cells(12,(r,i)=>[i===0?'DEMO week 1':'Period '+(i+1),...(i===0?[200,15,5,49.95,0,6,10]:Array(7).fill('')),count('E'+r+':H'+r,4,'E'+r+'-SUM(F'+r+':H'+r+')'),'=IFERROR(D'+r+'/B'+r+',"")','=IFERROR(D'+r+'/C'+r+',"")'])),
 'offer-launch-plan.csv':plan(['Interview a suitable buyer','Compare a genuine alternative','Build a limited sample','Test price and fees','Test checkout and download','Publish one useful demo','Review paid orders']),
 'offer-monthly-ledger.csv':monthly('Digital products',[299.7,9.99,54,35,50]),
 'offer-evidence.csv':sources('offer',[['Competitor listing',''],['Buyer interview',''],['Payment provider fee','https://stripe.com/pricing'],['Marketplace terms',''],['Refunds and payment records','']])
 };
 if(advanced){base['offer-product-ledger.csv']=R(['Month / SKU','Paid orders','Gross receipts USD','Refunds USD','Fees USD','Delivery costs USD','Ads USD','Contribution USD','Evidence'],cells(60,(r,i)=>[i===0?'DEMO offer A / Jan':'SKU-period '+(i+1),...(i===0?[30,299.7,9.99,20,15,35]:Array(6).fill('')),count('C'+r+':G'+r,5,'C'+r+'-SUM(D'+r+':G'+r+')'),'']));base['offer-annual-review.csv']=R(['Month','Revenue receipts','Operating contribution','Running contribution','Decision'],cells(12,(r,i)=>[i+1,'='+S('offer-monthly-ledger')+'!B'+r,'='+S('offer-monthly-ledger')+'!G'+r,'=SUM(C$2:C'+r+')','Review actual demand and costs']));}
 return base;
};
const pins=():Sheets=>({
 'pin-dashboard.csv':dashboard('Pinterest',[
 ['Impressions','=SUM('+S('pin-campaign-ledger')+'!B2:B61)','Exposure is not revenue'],
 ['Outbound clicks','=SUM('+S('pin-campaign-ledger')+'!C2:C61)','Tracked outbound clicks'],
 ['Paid orders','=SUM('+S('pin-campaign-ledger')+'!D2:D61)','Verified orders attributed to matched periods'],
 ['Gross receipts','=SUM('+S('pin-campaign-ledger')+'!E2:E61)','Actual receipts'],
 ['Contribution','=SUM('+S('pin-campaign-ledger')+'!I2:I61)','After refunds, variable costs and advertising'],
 ['Outbound CTR','=IFERROR(B3/B2,"")','Decimal; matched impressions and clicks']
 ]),
 'pin-campaign-ledger.csv':R(['Pin / campaign ID','Impressions','Outbound clicks','Paid orders','Gross receipts','Refunds','Variable costs','Ad spend','Contribution','CTR decimal','Order rate decimal'],cells(60,(r,i)=>[i===0?'DEMO pin 01':'Pin '+(i+1),...(i===0?[1000,30,2,50,0,26,8]:Array(7).fill('')),count('E'+r+':H'+r,4,'E'+r+'-SUM(F'+r+':H'+r+')'),'=IFERROR(C'+r+'/B'+r+',"")','=IFERROR(D'+r+'/C'+r+',"")'])),
 'pin-audience-angles.csv':R(['Buyer stage','Question','Evidence needed','Creative format','Matching destination','Review status'],[['Awareness','What problem does this solve?','Actual product demonstration','Short process','','Not started'],['Comparison','Which option meets the need?','Verified specifications','Side-by-side','','Not started'],['Action','What is the true cost?','Actual quote','Annotated example','','Not started'],...cells(17,(r,i)=>['Audience '+(i+1),'','','','','Not started'])]),
 'pin-utm-register.csv':R(['Campaign','Source','Medium','Content','Destination URL','Tracked URL','Verified destination'],cells(30,(r,i)=>['Campaign '+(i+1),'pinterest','organic','','','=IF(OR(E'+r+'="",D'+r+'=""),"",E'+r+'&IF(ISNUMBER(SEARCH("?",E'+r+')),"&","?")&"utm_source="&B'+r+'&"&utm_medium="&C'+r+'&"&utm_campaign="&SUBSTITUTE(A'+r+'," ","-")&"&utm_content="&SUBSTITUTE(D'+r+'," ","-"))','Check before publishing'])),
 'pin-test-register.csv':R(['Test','Hypothesis','Control clicks','Variant clicks','Control impressions','Variant impressions','Control CTR','Variant CTR','Decision'],cells(15,(r,i)=>['Test '+(i+1),'','','','','','=IFERROR(C'+r+'/E'+r+',"")','=IFERROR(D'+r+'/F'+r+',"")','Do not infer causal lift from small samples'])),
 'pin-calendar.csv':plan(['Record buyer question','Create evidence-led visual','Check destination and UTM','Review rights and factual copy','Approve and publish manually','Record impressions and clicks','Review verified orders']),
 'pin-budget.csv':R(['Campaign','Budget USD','Actual spend USD','Orders','CPA','Budget remaining','Decision'],cells(15,(r,i)=>['Campaign '+(i+1),'','','','=IFERROR(C'+r+'/D'+r+',"")',count('B'+r+':C'+r,2,'B'+r+'-C'+r),'Review before further spend'])),
 'pin-evidence.csv':sources('campaign',[['Pinterest business guidance','https://business.pinterest.com/'],['Actual product photo or sample',''],['Campaign report',''],['Order / refund records','']])
});
const qa=():Sheets=>({
 'qa-dashboard.csv':dashboard('Launch QA',[
 ['Acceptance checks entered','=COUNTA('+S('qa-acceptance')+'!A2:A31)','30 specific checks'],
 ['Passed checks','=COUNTIF('+S('qa-acceptance')+'!D2:D31,"Pass")','Only after evidence'],
 ['Critical unresolved','=COUNTIFS('+S('qa-acceptance')+'!B2:B31,"P0",'+S('qa-acceptance')+'!D2:D31,"<>Pass")','Zero required to consider launch'],
 ['Launch gate','=IF(AND(B4=0,B3=B2),"REVIEW RELEASE","HOLD")','Human review still required'],
 ['Supplier candidates','=COUNTA('+S('qa-supplier-model')+'!A2:A11)','Candidate slots, not approved suppliers']
 ]),
 'qa-acceptance.csv':R(['Acceptance test','Priority','Evidence required','Status','Owner','Actual evidence / date','Next action'],['Rights documented','Correct print dimensions','Safe zone confirmed','Variant mapping correct','Payment test passed','Shipping estimate accurate','Refund policy visible','Customer confirmation delivered','Address validation tested','Production partner disclosure','Sample print quality','Packaging inspection','Material matches description','Size verified','Colour checked','Listing mobile readable','Title accurate','Images representative','Options consistent','Price and fees reviewed','Support channel monitored','Replacement policy checked','Test cancellation','Test damaged-item workflow','Test wrong variant workflow','Test delayed delivery workflow','Evidence source dated','Stock and availability checked','Profitability reviewed','Owner release sign-off'].map((x,i)=>[x,i<10?'P0':'P1','Document actual result','Not started','','','Resolve before approval'])),
 'qa-supplier-model.csv':R(['Supplier / variant','Unit quote','Shipping quote','Sample quality 1-5','Reliability 1-5','Support 1-5','Landed quote','Score','Decision'],cells(10,(r,i)=>['Candidate '+(i+1),'','','','','',count('B'+r+':C'+r,2,'B'+r+'+C'+r),count('D'+r+':F'+r,3,'D'+r+'*0.5+E'+r+'*0.3+F'+r+'*0.2'),'=IF(H'+r+'="","",IF(H'+r+'<3,"HOLD","REVIEW SAMPLE"))'])),
 'qa-sample-log.csv':R(['Sample / SKU','Date ordered','Date received','Quoted cost','Actual cost','Quality finding','Photo evidence','Pass / fail','Next action'],cells(15,(r,i)=>['Sample '+(i+1),'','','','','','','Not started',''])),
 'qa-incident-log.csv':R(['Scenario','Severity','Evidence','Customer response','Provider escalation','Owner','Status','Resolution'],['Damaged item','Late shipment','Wrong variant','Incorrect address','Cancellation','Missing parcel','Payment issue','Rights concern','Print mismatch','Refund request'].map(x=>[x,'P0','','','','','Not started',''])),
 'qa-launch-cash.csv':monthly('Launch',[0,0,0,0,180]),
 'qa-launch-plan.csv':plan(['Review customer requirement','Collect supplier quote','Inspect sample','Audit artwork rights','Test listing and checkout','Test support process','Record launch evidence']),
 'qa-evidence.csv':sources('quality',[['Provider sample quote',''],['Print file requirements',''],['Marketplace disclosure requirements','https://help.etsy.com/'],['Rights and licensing record',''],['Customer support process','']])
});
const suite=():Sheets=>({...book(true),...offer(true),
 'creator-dashboard.csv':dashboard('Creator suite',[
 ['Book receipts','=SUM('+S('book-monthly-ledger')+'!B2:B13)','Reconciled book royalties'],
 ['Digital receipts','=SUM('+S('offer-monthly-ledger')+'!B2:B13)','Reconciled digital sales'],
 ['Combined receipts','=SUM(B2:B3)','Same currency and periods'],
 ['Book operating contribution','=SUM('+S('book-monthly-ledger')+'!G2:G13)','Direct book costs deducted'],
 ['Digital operating contribution','=SUM('+S('offer-monthly-ledger')+'!G2:G13)','Direct digital costs deducted'],
 ['Shared overhead','=SUM('+S('creator-shared-costs')+'!B2:B13)','Do not duplicate direct costs'],
 ['Combined operating contribution','=SUM(B5:B6)-B7','Before income tax and owner labour']
 ]),
 'creator-shared-costs.csv':R(['Month','Shared overhead USD','Evidence / invoice','Allocation note','Decision'],cells(12,(r,i)=>[i+1,'','','Exclude costs already in book or digital ledger','Reconcile'])),
 'creator-90-day-plan.csv':plan(['Review book royalty evidence','Review digital customer evidence','Reconcile shared software cost','Publish useful demonstration','Check campaign contribution','Improve strongest product','Decide next test'],90)
});
export function editionSheets(id:string):Sheets{
 switch(id){
 case 'pod-margin-starter':case 'etsy-pod-pricing-pack':case 'pod-operating-kit':return pod();
 case 'kdp-book-budget-starter':return book();
 case 'kdp-publishing-planner':return book(true);
 case 'digital-offer-starter':return offer();
 case 'digital-product-launch-planner':return offer(true);
 case 'pod-pinterest-conversion-pack':return pins();
 case 'pod-first-launch-qa-pack':return qa();
 case 'creator-launch-bundle':return suite();
 default:throw Error('Unknown commercial edition SKU');
 }
}
// Customer edition retains formulas, named task rows and instructional text.
// Clear demo inputs from demo-labelled rows and illustrative monthly entries.
export function cleanEdition(sheets:Sheets):Sheets{
 return Object.fromEntries(Object.entries(sheets).map(([name,rows])=>[name,rows.map((row,i)=>i===0?row.slice():row.map((v,j)=>{
  const demo=/\bDEMO\b|hypothetical/i.test(row[0]||'')||/monthly-ledger|cash-plan|launch-cash/.test(name)&&i===1;
  if(j===0)return demo&&!/^\d+$/.test(v)?'Your entry':v;if(v.startsWith('='))return v;return /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)?'':v;
 }))]));
}
export function editionCsv(rows:Rows){return '\uFEFF'+rows.map(row=>row.map(v=>'"'+v.replace(/"/g,'""')+'"').join(',')).join('\r\n')+'\r\n';}
