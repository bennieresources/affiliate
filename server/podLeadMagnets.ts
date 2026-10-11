/**
 * High-value, genuinely usable FREE mini-kits. Never include paid workbook files.
 * Delivered on demand after lead submission; all examples are illustrative.
 */
import { createZipArchive } from './toolkitZip.ts';
import { buildToolkitWorkbook } from './toolkitWorkbook.ts';

const csv = (rows: (string | number)[][]): string =>
  '\uFEFF' + rows.map(row => row.map(cell => '"' + String(cell).replace(/"/g, '""') + '"').join(',')).join('\r\n') + '\r\n';

const esc = (v: string): string => v.replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c] || c));
const section = (heading: string, paragraphs: string[]) =>
  '<section><h2>' + esc(heading) + '</h2>' + paragraphs.map(text => '<p>' + esc(text) + '</p>').join('') + '</section>';
const htmlGuide = (title: string, intro: string, chapters: Array<[string, string[]]>) =>
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
  + '<title>' + esc(title) + ' | Bennie Tay Resources</title><style>*{box-sizing:border-box}body{font-family:system-ui,-apple-system,sans-serif;background:#f4f7fc;color:#22324a;line-height:1.68;margin:0}main{margin:42px auto;max-width:860px;padding:44px;background:white;border-radius:22px;box-shadow:0 10px 40px #20345410}h1{font-size:2.5rem;line-height:1.13;letter-spacing:-.03em;color:#142744}h2{font-size:1.35rem;padding-top:18px;border-top:1px solid #e3e8f2;margin-top:36px}p{max-width:77ch}.eyebrow{font-size:.73rem;letter-spacing:.18em;color:#3c61ae;font-weight:800}.notice{border-left:4px solid #5279d1;background:#f0f5ff;padding:18px;border-radius:4px}footer{font-size:.78rem;margin-top:50px;color:#667991}@media print{body{background:white}main{box-shadow:none;margin:0;padding:18px}}</style></head><body><main>'
  + '<div class="eyebrow">BENNIE TAY RESOURCES · FREE SELLER WORKSHOP</div><h1>' + esc(title) + '</h1>'
  + '<p>' + esc(intro) + '</p>'
  + '<p class="notice">Everything here is a practical exercise, not a sales guarantee. Replace DEMO figures with actual supplier quotes and verify current platform fees, shipping, tax and IP rules. Your free resource is complete without making a purchase.</p>'
  + chapters.map(([heading, paragraphs]) => section(heading, paragraphs)).join('')
  + '<footer>© Bennie Tay Resources. Free educational resource. You may customise templates for your own business. No guaranteed income or sales.</footer></main></body></html>';

export const FREE_KITS = {
  'pod-profit-starter': {
    id: 'pod-profit-starter',
    title: 'Free POD Profit Calculator Starter Kit',
    subtitle: 'Price a real product confidently using an Excel model, fee checklist and cost scenarios.',
    audience: 'Sellers checking profitability before listing',
    sequenceId: 'pod-profit-starter-nurture',
    fileName: 'free-pod-profit-starter.zip',
    csvFiles: {
      '01-unit-profit-calculator.csv': csv([
        ['Product','Price USD','Production USD','Shipping subsidy USD','Transaction fee rate','Processing rate','Processing fixed USD','Listing fee USD','Ads per sale USD','Refund reserve USD','Contribution per sale USD','Margin fraction','Result / evidence'],
        ['DEMO desk mat',34.99,12.50,5.25,0.065,0.03,0.25,0.20,2.50,1.00,'=ROUND(B2-C2-D2-(B2*E2)-(B2*F2)-G2-H2-I2-J2,2)','=IFERROR(K2/B2,0)','EXAMPLE ONLY — fees vary by platform and country'],
        ['YOUR PRODUCT','','','','','','','','','','=IF(COUNTA(B3:J3)=0,"",ROUND(B3-C3-D3-(B3*E3)-(B3*F3)-G3-H3-I3-J3,2))','=IFERROR(K3/B3,0)','Replace all unknown values'],
      ]),
      '02-fee-verification-and-sensitivity.csv': csv([
        ['Cost or question','Where to verify','Your confirmed USD cost or rate','Evidence / date','Change test','Impact / decision'],
        ['Base product and variant','Your actual POD provider and selected variant','','','+20% provider cost','Recalculate contribution'],
        ['Shipping to destination','Supplier checkout or current rate table','','','+25% shipping','Recalculate contribution'],
        ['Listing and marketplace fees','Your platform current seller fee guidance','','','Higher listing cost','Recalculate contribution'],
        ['Payment processing','Your region and payment method fee table','','','Increased variable fee','Recalculate contribution'],
        ['Ads per sale','Actual spend divided by attributed paid orders','','','+30% acquisition cost','Recalculate contribution'],
        ['Refund allowance','Your observed refunded-order ratio and costs','','','One disputed order','Set a reserve'],
        ['Taxes and fixed monthly overhead','Your own jurisdiction and accountants / advisors','','','Recurring platform subscription','Budget separately from contribution'],
      ]),
      '03-three-product-examples.csv': csv([
        ['Scenario','Selling price','Product cost','Seller shipping','Total fees','Ads per order','Reserve','Contribution','Lesson'],
        ['DEMO: desk mat',34.99,12.5,5.25,3.7,2.5,1,'=ROUND(B2-C2-D2-E2-F2-G2,2)','Check shipping and fees before scaling'],
        ['DEMO: mug',25,9,5.5,2.8,1.5,0.9,'=ROUND(B3-C3-D3-E3-F3-G3,2)','Fragile items need refund and damage assumptions'],
        ['DEMO: pouch',19.99,7.2,4.25,2.2,1.4,0.7,'=ROUND(B4-C4-D4-E4-F4-G4,2)','A lower selling price can leave little advertising room'],
      ]),
    },
    guide: htmlGuide('Profit Starter: Your first profitable-product decision', 'An honest worked pricing lesson and three exercises to use before paying for ads.', [
      ['Start with your real selling destination', [
        'Choose Etsy, Shopify or another marketplace before entering processing rates. A platform account, billing currency and delivery country materially change your fee inputs. Copy current fees from official documentation and note the source and review date in the fee-verification sheet.',
        'The calculator is a per-order contribution tool, not an income projection. It does not automatically deduct owner salaries, taxes, subscriptions, inventory write-offs or every possible chargeback. Maintain a separate overhead budget.'
      ]],
      ['Worked example: identify your actual margin', [
        'Take a hypothetical $34.99 desk mat. Assume $12.50 production, $5.25 shipping paid by the seller, a 6.5% transaction fee, 3% processing charge, $0.25 processing fixed fee, $0.20 listing fee, $2.50 advertising cost and $1.00 refund reserve. The model calculates the remaining per-sale contribution automatically.',
        'Do not treat the example assumptions as your selling platform current charges. Change one field at a time. If you use free shipping, include what you pay in the shipping subsidy field; if the buyer pays shipping separately, reflect the full order economics and any fees on the shipping component.'
      ]],
      ['Stress-test your price', [
        'Exercise one: raise supplier production cost by 20% and observe how the remaining contribution changes. Exercise two: increase ad cost by 30%. Exercise three: lower selling price by 10% without assuming you will sell more orders. If a small change makes the order unprofitable, reduce risk before running promotions.',
        'For profitability decisions also check the expected cost of returns, support time, subscriptions, taxes and any currency conversion. A positive unit contribution does not necessarily mean business-level profit.'
      ]],
      ['Decide whether a product is ready', [
        'GREEN: actual supplier sample accepted, key costs independently verified, positive unit contribution under a realistic adverse scenario. AMBER: one significant assumption or supplier quality check remains unverified. RED: negative expected contribution, missing essential costs or IP concerns. These are planning gates, not automated judgements.',
        'Next step: if your first product passes the gates, prepare a supplier scorecard and launch checklist. Those deeper planning tools are in the optional paid 24-tab operating workbook. You can still implement everything in this free starter without buying.'
      ]],
    ]),
  },
  'pod-seven-day-launch': {
    id: 'pod-seven-day-launch',
    title: 'Free 7-Day Print-on-Demand Launch Plan',
    subtitle: 'Seven manageable actions, quality gates, buyer evidence and editable daily tracking.',
    audience: 'Beginners who need a structured first week',
    sequenceId: 'pod-seven-day-nurture',
    fileName: 'free-pod-seven-day-launch.zip',
    csvFiles: {
      '01-seven-day-launch-action-plan.csv': csv([
        ['Day','Outcome','Action checklist','Actual proof to collect','Decision gate','Time budget estimate','Done Y/N','Blocker','Next action'],
        [1,'Choose one buyer and use case','Write buyer role, gifting occasion, product usage, budget and top two objections','Notes from actual buyers or publicly observable discussions','Do not assume demand from AI alone','30-45 minutes','N','',''],
        [2,'Validate product demand','Study five actual competing listings and record differentiators','Five dated URLs and specific facts','Do not copy others artwork or listing copy','45-60 minutes','N','',''],
        [3,'Select a supplier','Compare base cost, shipping region, production, material and replacement policies','Actual rate quotes, provider policies and SKU details','Avoid claims about untested quality','45 minutes','N','',''],
        [4,'Price for contribution','Enter costs, fees, shipping and reserve into profit starter model','Completed unit economics and sensitivity test','Do not run ads with unverified margin','30-45 minutes','N','',''],
        [5,'Create accurate images','Obtain supplier template dimensions, prepare original artwork and compliant mockups','Licence records, image files, product size evidence','Order sample before calling a mockup a real product','60-90 minutes','N','',''],
        [6,'Prepare a listing','Draft accurate material, sizing, options, fulfilment and policy copy','Draft listing and mobile quality checklist','Do not promise unverifiable delivery or returns','45-60 minutes','N','',''],
        [7,'Launch readiness review','Review sample status, listing facts, economics, shop policy and acquisition plan','Signed-off launch checklist and next-week experiment','Publish only if mandatory compliance and product quality gates pass','30-60 minutes','N','',''],
      ].map((row, i) => i === 0
        ? [...row, 'Completed: 1 yes / 0 no']
        : [...row, '=IF(G' + (i + 1) + '="Y",1,0)'])),
      '02-product-and-provider-decision-sheet.csv': csv([
        ['Product or provider','Who it serves','Real competitor evidence URL','Quoted product cost','Quoted delivery cost','Quoted dispatch estimate','Sample inspected Y/N','Artwork specs checked Y/N','Verified risks','Decision'],
        ['DEMO: desk mat','Remote-working gift buyer','ENTER OBSERVED LINK','','','','N','N','Supplier sample not inspected','HOLD'],
        ['YOUR CHOICE','','','','','','N','N','','HOLD'],
      ]),
      '03-marketplace-listing-quality-review.csv': csv([
        ['Question','Current answer or evidence','Pass Y/N','Owner follow-up'],
        ['Do your photos accurately represent the actual product?','','N','Use labelled mockups and current samples'],
        ['Are size, materials and production specs accurate?','','N','Record provider specification'],
        ['Are artwork and brand references licensed?','','N','Document original/licensed source'],
        ['Are seller, production partner and refund disclosures correct?','','N','Review applicable platform policies'],
        ['Does the price cover per-sale variable costs?','','N','Calculate contribution independently'],
        ['Are available options and personalization instructions clear?','','N','Test buyer instructions on mobile'],
        ['Do you have a plan for delays and defects?','','N','Save supplier contacts and policy references'],
        ['Can you measure real traffic and paid orders?','','N','Capture baseline before claiming improvement'],
      ]),
    },
    guide: htmlGuide('Your practical first seven days in print on demand', 'A realistic guided launch, with evidence gates—not a promise to make a sale in seven days.', [
      ['Before Day 1', [
        'Set one narrow goal: validate a sellable product and prepare your first truthful listing. Some stores and samples take longer than seven days. This guide is a 7-day work plan, not a deadline to earn money.',
        'Set up one folder for real competitor observations, supplier links, product specification sheets, licences, mockups, pricing and customer policy notes.'
      ]],
      ['Days 1 and 2: customer first', [
        'Day 1: select a buyer with a concrete occasion, pain point and use case. For a desk mat, this might be a home-office worker who wants a comfortable workspace with original artwork. Avoid generic statements such as “everyone who has a desk.” Identify why the product is useful and which features must be verified.',
        'Day 2: inspect at least five real listings. Note materials, dimensions, shipping wording and apparent differentiation. Capture the URL, review date and relevant buyer objections. Never generate “competitor reviews” with AI and present them as evidence.'
      ]],
      ['Days 3 and 4: supplier and pricing', [
        'Day 3: choose two possible providers and request real quotes. Compare fulfilment zones, item construction, print area, processing time, return/reprint handling and sample policies. Place a sample order if feasible. Do not claim supplier quality before inspection.',
        'Day 4: fill in the free profit starter model or your own calculator. Deduct production, shipping subsidy, payment fees, marketplace costs, ad spend and refund reserve. Write the assumptions date next to your numbers, and stress-test plausible increases in cost.'
      ]],
      ['Days 5 and 6: product assets and truthful listing', [
        'Day 5: create only artwork you own or can legally license. Match the actual supplier print template. Build a small photo plan showing the item in context, close details, accurate sizing and care guidance. Mockups must not imply an inspected physical sample when none exists.',
        'Day 6: draft the listing in the format buyer use case → actual features → dimensions → ordering choices → production/shipping → care → policy. Check the mobile first image and remove claims you cannot verify.'
      ]],
      ['Day 7: launch / hold decision', [
        'Use the quality review sheet. A good outcome may be HOLD rather than PUBLISH if the physical sample is still in transit, your fees are unverified or a licence is missing. Decide who owns each blocker.',
        'If approved, publish one listing and select one acquisition channel. Track actual qualified visits and paid orders. Do not scale immediately or label a click-through lift as proven revenue.'
      ]],
      ['What comes next', [
        'Use the free quality checklist for your first week and track findings. When multiple SKUs, suppliers and channels become difficult to manage, consider the optional full $79 operating kit. It adds a 24-sheet multi-tab workbook, experiments, marketing copy workflows and customer-support systems.'
      ]],
    ]),
  },
  'pod-pinterest-traffic': {
    id: 'pod-pinterest-traffic',
    title: 'Free Pinterest POD Traffic Starter Pack',
    subtitle: 'Ten original post frameworks, an editable one-week calendar and safe traffic tracking.',
    audience: 'POD sellers looking for better qualified Pinterest traffic',
    sequenceId: 'pod-pinterest-nurture',
    fileName: 'free-pod-pinterest-traffic.zip',
    csvFiles: {
      '01-ten-pin-content-frameworks.csv': csv([
        ['Pin #','POD category','Hook starter','Real-world photo brief','Ready-to-adapt caption','Actual destination','Buyer problem solved','Owner approval Y/N'],
        [1,'Desk mat','Does your desk mat actually fit?','Photo of real mat beside actual ruler','Before buying a desk mat, check your keyboard layout and available surface. Here is how [real size] looks in a [real setup]. View exact sizes: [working listing URL].','','Uncertainty about dimensions','N'],
        [2,'Desk mat','The detail a mockup might miss','Close-up photo of print and stitching from your own sample','Zoom in on [actual edge and printed artwork]. Product construction varies; see what this particular sample looks like: [listing URL].','','Quality concern','N'],
        [3,'Ceramic mug','Can you judge the mug size from one photo?','Verified capacity next to common kitchen objects','This [verified ml/oz] mug is shown beside [object] for scale. Check the available versions and supplier-confirmed care instructions here: [URL].','','Capacity and dimensions','N'],
        [4,'Ceramic mug','A personalisation proof that avoids mistakes','Real approved text layout with private names removed','Before buying a personalised mug, check spelling, line breaks and print size. Here is how our actual proof review works: [URL].','','Personalisation errors','N'],
        [5,'Canvas pouch','What fits inside this pouch?','Physical pouch alongside actual safe household items','Wondering if a pouch fits [real items]? Here is an honest scale demonstration plus confirmed dimensions: [URL].','','Capacity suitability','N'],
        [6,'Canvas pouch','A closer look at the zipper','Original sample photo under natural light','Stitching, zipper feel and fabric weight matter. Here are the verified details from our sample: [URL].','','Materials and quality','N'],
        [7,'POD launch','Three costs sellers forget','Your own spreadsheet and written fee sources','A POD sale is not profit. We subtract production, shipping subsidy, fees and ad spend before making a decision. Download the free price starter: [actual resource link].','','Pricing transparency','N'],
        [8,'POD launch','How to verify a print provider','Real sample, supplier packing slip with private details hidden','Compare the sample finish, promised shipping and actual costs before scaling. Use this seven-day launch checklist: [resource URL].','','Supplier reliability','N'],
        [9,'POD launch','Is the lower-price variant actually better?','Genuine cost comparison from your own spreadsheet','A lower product cost is only helpful if shipping, material quality and refund risk also make sense. Compare verified inputs here: [actual educational URL].','','Supplier comparison','N'],
        [10,'POD launch','Your first launch-week checklist','Your own annotated work plan, no fake dashboard','One product, one audience, seven evidence-based launch actions. Use the free plan before publishing your first listing: [resource URL].','','Overwhelm during launch','N'],
      ]),
      '02-seven-day-pin-publishing-plan.csv': csv([
        ['Day','Content angle','Pin idea from starter','Required original image','Target URL','Keyword observation source','Approved Y/N','Posted Y/N','Outbound clicks','Verified paid orders','Learning'],
        [1,'Real product dimensions','Pin 1 or 3','Unedited size proof','','','N','N','','',''],
        [2,'Show supplier quality','Pin 2 or 6','Close-up of a real sample','','','N','N','','',''],
        [3,'Educational pricing','Pin 7','Screenshot of own verified calculator','','','N','N','','',''],
        [4,'Practical selection','Pin 5 or 9','Physical item comparison','','','N','N','','',''],
        [5,'Personalisation workflow','Pin 4','Rights-cleared illustrative proof','','','N','N','','',''],
        [6,'Supplier-check process','Pin 8','Photo of inspected sample','','','N','N','','',''],
        [7,'Launch checklist','Pin 10','Original annotated planning sheet','','','N','N','','',''],
      ].map((row, i) => i === 0
        ? [...row, 'Published: 1 yes / 0 no']
        : [...row, '=IF(H' + (i + 1) + '="Y",1,0)'])),
      '03-pin-quality-and-attribution-check.csv': csv([
        ['Check','How to validate','Pass Y/N','What to change'],
        ['Landing page matches the Pin promise','Open URL and verify buyer intent plus item details','N','Update target or pin copy'],
        ['Image rights confirmed','Original or valid licence; no copied competitor photos','N','Replace visual'],
        ['No fictional results or reviews','Verify every statement against a real observation','N','Remove claim'],
        ['Board category is relevant','Review current Pinterest Business board context','N','Choose precise board'],
        ['Image and text legible on mobile','Preview actual image on phone','N','Adjust scale and hierarchy'],
        ['Only one clear next step','Match one Pin to one landing page','N','Reduce competing CTAs'],
        ['UTM or acquisition source is preserved','Use valid source, medium and campaign parameters','N','Fix landing page URL'],
        ['Actual sales kept separate from clicks','Reconcile store / affiliate paid outcomes','N','Do not equate clicks with profit'],
      ]),
    },
    guide: htmlGuide('Pinterest POD starter: a responsible first traffic test', 'Ten detailed angle starters, seven-day calendar and a workflow to measure qualified visitors.', [
      ['The purpose of a Pin', [
        'Your goal is to match a real buyer question with a useful landing page. “What fits in this pouch?” needs an actual pouch and dimensions; “How much does POD shipping cost?” needs a dated provider quote. Pin impressions and saves are not paid orders, and a surge in clicks is not evidence of profit.',
        'All ten included Pin captions are adaptable drafts. Replace every bracket with true product facts and use a genuine owned or licensed image. Do not add fake ratings, urgency, revenue results or unverified shipping promises.'
      ]],
      ['Create one week of varied content', [
        'Use each day to solve a different buyer concern: dimensions, construction, margins, fit, personalisation, supplier reliability and first-week planning. Seven distinct Pin concepts are better than repeatedly uploading slight variations of an identical image and headline.',
        'Begin with two product categories you can photograph well. Photograph real samples under neutral light, with close-ups and scale comparisons. If using a supplier-approved mockup, avoid implying that you personally inspected it.'
      ]],
      ['Build a source-backed keyword list', [
        'Observe Pinterest suggestions and search results in your actual target market. Write down exact queries and associated buyer needs with a review date. Do not invent search volume, keyword difficulty or market-wide conversion metrics.',
        'Use plain descriptions and problem-driven titles. Show the relevant product or worksheet. Link to the actual product page or educational guide, not a misleading generic landing page.'
      ]],
      ['Track outcomes correctly', [
        'Tag qualified visits using UTM source=pinterest, medium=organic, and a meaningful campaign label. Record Pins published, real outbound clicks, landing-page engagement, paid orders and customer questions separately. For affiliate payouts, wait for the network-approved commission before counting recognized revenue.',
        'Each week ask: Which Pin attracted the right visitor? Which landing page answered the question? Did the offer fit that visitor? What must change? One week is typically too short for strong statistical conclusions.'
      ]],
      ['How to continue', [
        'You can reuse this free plan without purchasing anything. The full optional POD operating kit adds 30 additional Pinterest angle briefs, an expanded attribution workbook, 20 research-to-listing AI workflows, more supplier and pricing tools and a complete marketing operating system.'
      ]],
    ]),
  },
} as const;

export type FreeKitId = keyof typeof FREE_KITS;
export const FREE_KIT_IDS = Object.keys(FREE_KITS) as FreeKitId[];
export function isFreeKitId(id: string): id is FreeKitId {
  return Object.prototype.hasOwnProperty.call(FREE_KITS, id);
}
export function getFreeKit(id: string) {
  if (!isFreeKitId(id)) return null;
  return FREE_KITS[id];
}
const cached = new Map<FreeKitId, Buffer>();
export function buildFreeKitArchive(id: string): Buffer {
  if (!isFreeKitId(id)) throw new Error('Unknown free mini-kit');
  if (!cached.has(id)) {
    const kit = FREE_KITS[id];
    const archive = createZipArchive({
      'START-HERE.html': kit.guide,
      'free-starter-workbook.xlsx': buildToolkitWorkbook(kit.csvFiles),
      ...kit.csvFiles,
    });
    cached.set(id, archive);
  }
  return cached.get(id)!;
}
export const FREE_KIT_SEQUENCES = [
  {
    id: 'pod-profit-starter-nurture', name: 'Free POD Profit Starter — 7-day value sequence', isActive: true,
    steps: [
      { delayDays: 0, subject: 'Your free POD profit starter kit', emailContent: '<p>Your free POD calculator is ready: <a href="{{download_url}}">Download the complete starter</a>. Begin by replacing the hypothetical fees with your real supplier quotes.</p>' },
      { delayDays: 2, subject: 'The shipping cost that eats your POD margin', emailContent: '<p>Before advertising, check who pays shipping on each product, whether processing fees apply to shipping and what you reserve for refunds.</p><p>Your starter workbook helps you compare these amounts: <a href="{{download_url}}">open your copy</a>.</p>' },
      { delayDays: 4, subject: 'Your first profitable-product stress test', emailContent: '<p>Try three what-if changes in your free model: +20% production cost, +25% shipping and +30% ad spend. A positive margin after one scenario is useful evidence, but not a guarantee.</p><p>For more detailed Etsy and Shopify models, see the <a href="/toolkit?utm_source=pod_profit_starter&utm_medium=email&utm_campaign=mini_kit">complete operating kit</a>.</p>' },
      { delayDays: 7, subject: 'When your one-product worksheet is not enough', emailContent: '<p>If you now manage several SKUs or providers, a multi-tab workbook can keep assumptions consistent. Our <a href="/toolkit?utm_source=pod_profit_starter&utm_medium=email&utm_campaign=mini_kit">POD Operating Kit</a> includes 24 editable sheets and four guides for $79 once. The starter kit remains yours to use for free.</p>' },
    ],
  },
  {
    id: 'pod-seven-day-nurture', name: 'POD Launch Plan — 7-day value sequence', isActive: true,
    steps: [
      { delayDays: 0, subject: 'Your free seven-day POD launch kit', emailContent: '<p>Download your seven-day work plan: <a href="{{download_url}}">Get the mini-kit</a>. Start by choosing one buyer and one product rather than trying to launch everything at once.</p>' },
      { delayDays: 2, subject: 'Before you build a listing: verify one thing', emailContent: '<p>Have you checked an actual supplier quote and the real buyer problem? Research five relevant competing listings and write down their observed differences. Your free decision sheet helps keep the evidence organised.</p>' },
      { delayDays: 4, subject: 'A listing is only ready when these pass', emailContent: '<p>Use your free listing-quality checklist for licensing, materials, dimensions, shipping and returns. A supplier sample still in transit is a reason to hold unverified claims, not rush a launch.</p>' },
      { delayDays: 7, subject: 'The next step after your launch checklist', emailContent: '<p>Once your first product is validated, you can continue using the free pack. If you want deeper costing, operations and marketing tools, our <a href="/toolkit?utm_source=seven_day_launch&utm_medium=email&utm_campaign=mini_kit">24-sheet POD Operating Kit</a> is an optional $79 one-time upgrade.</p>' },
    ],
  },
  {
    id: 'pod-pinterest-nurture', name: 'Pinterest POD Traffic — 7-day value sequence', isActive: true,
    steps: [
      { delayDays: 0, subject: 'Your 10 free Pinterest POD content starters', emailContent: '<p>Your free Pinterest planning mini-kit is ready: <a href="{{download_url}}">Download everything</a>. Each caption includes placeholders you should replace with verified product facts.</p>' },
      { delayDays: 2, subject: 'A Pin should answer one buyer question', emailContent: '<p>For your first Pin, choose dimensions, real materials, cost transparency or an actual use case. Use an original or properly licensed visual that accurately matches the link destination.</p>' },
      { delayDays: 4, subject: 'Separate Pinterest clicks from actual sales', emailContent: '<p>Use your included tracker to record actual outbound clicks, product-page visits and paid orders separately. An outbound click is not a customer conversion. Check what happened after the landing page visit.</p>' },
      { delayDays: 7, subject: 'More ideas for your next batch of Pins', emailContent: '<p>You can keep using the free ten-angle starter. If you need more content briefs and workflow tools, the optional <a href="/toolkit?utm_source=pinterest_starter&utm_medium=email&utm_campaign=mini_kit">POD Operating Kit</a> contains an expanded marketing and economics workbook, 30 additional Pinterest angles and 20 research-first AI workflows.</p>' },
    ],
  },
];
