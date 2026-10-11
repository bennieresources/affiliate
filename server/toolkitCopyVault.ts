/**
 * Editable copy vault: every title and caption is intentionally a starting
 * point requiring actual product images, verified claims and seller review.
 */
function csv(rows: string[][]): string {
  return '\uFEFF' + rows.map(row => row.map(v => '"' + v.replace(/"/g, '""') + '"').join(',')).join('\r\n') + '\r\n';
}
const pinIdeas: Array<[string, string, string, string]> = [
  ['Desk mat','Actual desk setup from above','What size desk mat suits your workspace?','Compare your desk dimensions with [actual product dimensions] before choosing a mat. Show the real size next to your keyboard and mouse. See the available options: [product page].'],
  ['Desk mat','Side-on sample showing thickness','One desk-mat detail worth checking first','Thickness and edge finishing change how a desk mat feels in use. Here is an actual close-up of [sample material and stitching]. Explore the verified details: [product page].'],
  ['Desk mat','Real product beside laptop','A small workspace upgrade with a practical purpose','A desk mat can give your mouse and keyboard a defined work area. See [your product name] in a real desktop setup and check the dimensions: [product page].'],
  ['Desk mat','Measurement tape beside product','How to check a desk mat before gifting it','Shopping for someone else? Measure the available desk space and check the recipient’s setup. Our size and materials information is here: [product page].'],
  ['Desk mat','Approved personalised proof detail','Personalised desk mat: check the wording','Before ordering a personalised mat, review the exact spelling, layout and available space. Here is how [your seller proofing process] works: [product page].'],
  ['Desk mat','Unedited original design close-up','See the artwork details before ordering','Close-up images can make it easier to judge [actual print detail and finish]. This is [real sample or labelled representative mockup]. Details: [product page].'],
  ['Desk mat','Real packed order, no customer address','What arrives with a POD desk mat?','Packaging, dispatch and included items can vary by supplier. Here is what [your actual unboxing] looked like, with details on the listing: [product page].'],
  ['Desk mat','Side-by-side actual dimensions','Small vs large desk mat: which fits?','Do you mainly use a laptop or a full keyboard and mouse? Compare [two actual stocked sizes] using a genuine scale reference: [product page].'],
  ['Desk mat','Cleaning cloth and care instruction card','Care tips for your printed desk mat','Check the supplier’s material-specific cleaning instructions before washing. We have listed the confirmed care details for [product] here: [product page].'],
  ['Desk mat','Product next to notebook and coffee','A practical desk gift idea to consider','If someone spends hours at their desk, size, texture and useful artwork may matter more than novelty. See [your actual product photos] and dimensions: [product page].'],
  ['Ceramic mug','Actual handled mug on tabletop','Choosing a personalised mug that gets used','Check the real capacity, handle comfort and washing instructions—not just the design. See verified details for [product]: [product page].'],
  ['Ceramic mug','Actual capacity measurement','How much does this mug really hold?','Mug images can make sizes confusing. Use the supplier-confirmed capacity in millilitres or ounces for [product], with a real scale reference: [product page].'],
  ['Ceramic mug','Original sample and packaging','How to evaluate a printed mug sample','Look for colour match, edge alignment, a comfortable handle and safe packaging. See what to check before ordering [your sample]: [product page].'],
  ['Ceramic mug','Close-up of actual printed artwork','What does the print look like up close?','A closer look helps you evaluate real print clarity and alignment. This visual shows [actual sample or labelled mockup]. Verified product details: [product page].'],
  ['Ceramic mug','Mug beside gift-wrap options','Making a mug gift feel more considered','Start with the recipient, then check artwork, capacity and delivery estimates. See [your real gifting options] and shipping details: [product page].'],
  ['Ceramic mug','Mug with side-by-side size object','A mug-size comparison you can trust','This photo shows [product] beside a common object for scale; always use the actual measurements in the listing. Explore sizes and capacity: [product page].'],
  ['Ceramic mug','Verified care instructions in photo','Can your printed mug go in the dishwasher?','Different suppliers use different inks and finishes. Check the exact manufacturer care guidance for [your product] before cleaning: [product page].'],
  ['Ceramic mug','Actual personalised text proof','Personalised mugs: double-check the name','A quick proof review can prevent name and punctuation mistakes. Here is how [your process] confirms an order before printing: [product page].'],
  ['Ceramic mug','Actual mug in morning use','A useful everyday mug, not just a novelty','Good product photos should show real size and how the mug is used. Take a closer look at [actual sample and materials]: [product page].'],
  ['Ceramic mug','Supplier sample and shipping box','How we check packaging for fragile gifts','Protective packaging matters for ceramics. Here is a real sample-order inspection with [observed result], not a delivery guarantee: [product page].'],
  ['Canvas pouch','Actual pouch open with items','What can fit inside this canvas pouch?','See [real items and exact pouch dimensions] for scale. Measure what you want to carry before choosing the size: [product page].'],
  ['Canvas pouch','Close-up of zipper and seams','A small detail that matters in a pouch','Before buying, check the zipper, stitching and material quality from a real sample. View [specific close-up]: [product page].'],
  ['Canvas pouch','Personalised pouch example','How to personalise a pouch without guessing','Check the available print area, text length and exact layout before you order. See [your proof process] and choices: [product page].'],
  ['Canvas pouch','Actual pouch inside a bag','An everyday organisation idea','A compact pouch can help separate [useful small objects], as long as its real dimensions match your needs. Check [product] here: [product page].'],
  ['Canvas pouch','Two sizes with measuring tape','Is this pouch big enough for travel?','Real dimensions matter more than a stylised photo. Compare [actual sizes] beside [real objects] before purchasing: [product page].'],
  ['Canvas pouch','Actual colour under neutral light','What does the canvas colour look like?','Lighting and screens can change the appearance of fabric. See [real sample photographs] and the listed material specifications: [product page].'],
  ['Canvas pouch','Actual gift setup','A personalised thank-you gift with a purpose','Check the useful size, artwork permissions and actual production timeline before planning an occasion gift. Explore [your listing]: [product page].'],
  ['Canvas pouch','Clean flat-lay of materials','What should you check before choosing a pouch?','Material weight, stitching, size and care can all change daily usability. We list supplier-confirmed facts for [your product]: [product page].'],
  ['Canvas pouch','Reversible packing demonstration','Three ways to organise small essentials','Show [three actual, appropriate objects] inside the pouch without overstating capacity. Product size and available options: [product page].'],
  ['Canvas pouch','Real sample with care card','How to care for a printed canvas pouch','Check whether washing or spot cleaning is recommended by the actual supplier. Follow the verified instructions for [your item]: [product page].'],
];
const pinRows = pinIdeas.map(([category, visual, title, description], i) => [
  'P' + String(i + 1).padStart(2, '0'), category, visual, title, description,
  '[product page URL]', 'REVIEW', 'Use your own real or licensed image; replace all brackets; verify every claim; no fake urgency',
]);
const aiPrompts: Array<[string, string, string, string]> = [
  ['Customer research','Real listing URLs plus observed buyer questions','Summarise recurring buyer problems from the supplied observations. Cite which URL or note supports each problem. Separate evidence from hypotheses. Do not invent reviews or search volume. Return a buyer-objection table.','Check every cited listing and quote.'],
  ['Competitive differentiation','At least five real competitor listings','Compare positioning, materials, price range, delivery claims and visible gaps using only provided evidence. Do not claim a competitor has poor quality without proof. Suggest three specific differentiation hypotheses.','Verify all dimensions and vendor claims.'],
  ['Buyer persona','Real interview notes or enquiries','From these buyer notes, propose a practical persona for one product and occasion, including priorities, objections and unanswered questions. Flag low-confidence inferences.','No fabricated demographics or purchases.'],
  ['Offer positioning','Verified product facts and unique features','Write three audience-specific value propositions grounded in these exact facts. Avoid superlatives, guaranteed outcomes or unsupported review claims.','Check actual product details.'],
  ['Product naming','Material, dimensions and buyer context','Generate 12 descriptive product titles that communicate the accurate product type, intended use and two verified attributes. Avoid trademarks you do not own.','Search current rights and platform naming rules.'],
  ['Listing opening','Your draft and accurate product specifications','Rewrite the first 150 characters so a buyer can understand the item and key specification quickly. Do not invent waterproofing, shipping guarantees or custom options.','Review character count and claims.'],
  ['Listing description','Verified product specifications and return terms','Organise the product description into benefits, exact materials, sizes, personalisation, processing and care details. Keep unknown values as visible brackets.','Replace every bracket before publishing.'],
  ['Photo shot list','Actual samples, dimensions and original images','Create a 7-shot product photo brief ordered by a buyer’s likely objections. Use only the supplied product features. Distinguish actual photos from illustrative mockups.','Verify licence and product accuracy.'],
  ['Image accessibility','Original photo descriptions','Draft useful alt text describing what each actual image shows, without keyword stuffing or invented benefits.','Compare alt text against images.'],
  ['Price and margin','Supplier quote, platform fees and shipping','Explain contribution margin using these supplied numbers. Identify missing inputs and produce a sensitivity table for supplier cost and discount changes. Do not guess fee rates.','Calculate independently against the margin model.'],
  ['Discount decision','Current contribution and proposed promotion','Show how each possible discount affects contribution and the volume increase needed to maintain the same total contribution. Label unknown conversion uplift as unknown.','Verify with current payment fees.'],
  ['Supplier vetting','Sample inspection notes and supplier contract','Draft five specific supplier questions about quality, shipping zones, replacement policy and artwork tolerances from the issues recorded.','Confirm answers directly with the provider.'],
  ['Return-policy clarity','Actual store rules and supplier obligations','Rewrite these verified customer-facing return rules for clarity without changing eligibility, deadlines or customer rights. Flag terms that require legal review.','Do not substitute AI for legal advice.'],
  ['Pinterest storyboard','Approved product photos and exact listing URL','Plan five distinct Pinterest visual compositions and accurate hooks for this item. Do not fabricate product photos, results or ratings.','Human approval before publishing.'],
  ['Pinterest metadata','Actual article or product page content','Write five distinct SEO-aware pin titles and concise descriptions that match the linked page. Avoid misleading clickbait and duplicate captions.','Verify match to landing page.'],
  ['Opt-in welcome email','Consent wording and delivered free resource','Draft an immediate delivery email that contains the real resource URL, a useful first step, sender information and unsubscribe link. No upsell without the required consent.','Test links and suppression.'],
  ['Educational nurture','Three real customer questions','Draft a three-part educational email sequence, each solving a different question, with an optional non-pressuring next step. Respect the supplied consent and unsubscribe status.','Review all claims before sending.'],
  ['Abandoned checkout diagnosis','Aggregated funnel metrics; no personal data','List plausible causes of a drop between pricing page and completed order, identify which are actually supported by data, and propose safe tests.','Never assume an individual intended to buy.'],
  ['Weekly review','Actual paid orders, refunds, clicks and costs','Produce a one-page weekly operations review. Separate gross sales, approved commissions and contribution. Do not call gross revenue profit or predict sales from clicks alone.','Reconcile data before decisions.'],
  ['Experiment design','Metric baseline, two variants and resources','Write one controlled test hypothesis, success metric, minimum viable observation period and reasons to stop for quality or ethics. Do not label a winner without sufficient evidence.','Review sample quality and uncertainty.'],
];
const promptRows = aiPrompts.map(([category, inputs, prompt, validation], i) => [
  'AI' + String(i + 1).padStart(2, '0'), category, inputs, prompt, validation, 'MANUAL REVIEW REQUIRED',
]);
export const TOOLKIT_COPY_VAULT_DOWNLOADS = {
  '20-pinterest-copy-vault-30-angles.csv': csv([
    ['ID','Product category','Approved image brief','Ready-to-customize Pin title','Ready-to-customize Pin description','Link to actual product','Status','Quality and policy check'], ...pinRows,
  ]),
  '21-evidence-first-ai-prompts.csv': csv([
    ['ID','Workflow','Inputs you must supply','Ready-to-use prompt','Verification before using output','Publication gate'], ...promptRows,
  ]),
} as const;
