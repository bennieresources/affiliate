import type {SearchSeed} from './commerce.ts';
export const audienceSeeds:SearchSeed[]=[
{slug:'mailerlite-vs-emailoctopus-newsletter-migration',title:'MailerLite vs EmailOctopus: migrate a newsletter safely',description:'Compare MailerLite and EmailOctopus for a newsletter migration. Prepare subscriber data, preserve unsubscribe status, test delivery and choose a sustainable plan.',keyword:'MailerLite vs EmailOctopus newsletter migration',program:'mailerlite',sources:[{label:'MailerLite: importing subscribers',url:'https://www.mailerlite.com/help/how-to-import-subscribers'},{label:'EmailOctopus: importing contacts',url:'https://help.emailoctopus.com/article/34-importing-contacts-into-a-list'},{label:'EmailOctopus: bulk unsubscribe',url:'https://help.emailoctopus.com/article/259-how-to-unsubscribe-contacts-in-bulk'}],body:`Choosing between MailerLite and EmailOctopus for an existing newsletter involves more than comparing the advertised monthly price. The migration needs to preserve permission, contact fields and the experience subscribers expect. Both services document contact imports, but you should evaluate the actual list and workflow you need rather than assuming every field and automation transfers automatically.

## Inventory the newsletter before choosing a platform

Record the number of active subscribers, unsubscribed contacts and addresses that should be suppressed. Document your signup forms, welcome series, sender domain, recurring newsletters and any custom fields required for personalisation.

A simple weekly publication may need only a small set of fields and a single welcome message. A business that operates several lead magnets may need separate groups, automation conditions and more careful migration testing. Check the current plan limits for both providers using the same expected list size and sending schedule.

## Prepare the import deliberately

Export authorised data from your current provider and retain a secure original copy. Map each field to the destination platform. Remove unnecessary personal details from the working file. Do not import purchased contacts or reinterpret an unsubscribe as a fresh signup.

Review how the destination handles suppression and duplicates before uploading contacts. Keep the record of permission and unsubscribe status protected, and check the destination's instructions for importing or maintaining suppressed records. An active-subscriber import alone is not a complete migration if it allows old contacts to be accidentally re-added later.

## Compare a small representative test

Use a handful of test addresses you control. Check a newsletter signup, a welcome message, an unsubscribe and a contact who should not receive the welcome sequence. Verify that forms on the public website send records to the intended service.

Compare the monthly plan at today's subscriber count and at a realistic future count. Include any needed automation, sender-domain setup and the staff time required to rebuild the workflow.

## Decide based on the work you actually need

Choose the provider that meets your consent, delivery and publishing requirements at a manageable cost. Do not pay for features that have no planned use. Keep the old service available until the new forms and sends have been checked, then retire duplicate automations to avoid repeated messages.

After the move, compare actual delivered messages, qualified clicks, opt-outs and support questions with your previous baseline. A migration is successful when the intended audience continues to receive the promised publication, not merely when a CSV file uploads successfully.`},
{slug:'thinkific-vs-teachable-course-presell',title:'Thinkific vs Teachable for pre-selling an online course',description:'Compare a course pre-sale on Thinkific and Teachable using a release promise, enrolment contribution, refund reserve and student access tests.',keyword:'Thinkific vs Teachable pre sell course',program:'thinkific',sources:[{label:'Thinkific: pre-sell your online course',url:'https://support.thinkific.com/hc/en-us/articles/360030723013-How-to-Pre-Sell-Your-Online-Course-Guide'},{label:'Teachable: pre-sell a course',url:'https://support.teachable.com/en/articles/11682565-pre-sell-a-course'}],body:`A course pre-sale can reveal whether prospective students will pay for a promised learning outcome before you record every lesson. Thinkific and Teachable both document ways to pre-sell a course. The right choice depends on how you will collect payment, communicate the release date and fulfil the commitment to each student.

## Define a deliverable before taking money

Describe the audience, prerequisite knowledge, specific outcome, course structure and release schedule. A clear first module or sample lesson gives buyers something concrete to evaluate. Avoid presenting an unfinished course as immediately available.

Decide whether you will proceed only after reaching a minimum number of enrolments. Explain what happens if the launch is cancelled or delayed. Any refund policy should be consistent with applicable consumer requirements and the platform's payment arrangements.

## Compare the real course economics

Check current prices and payment terms for the relevant country on both platforms. Include recurring subscription cost, any transaction fees, processing charges, taxes where applicable, support time and the expected cost of creating lessons.

For example, a hypothetical course costs $80 and has $12 variable expenses per enrolment. Each sale contributes $68 before fixed expenses and refunds. If the planned creation and platform budget is $680, ten such sales would cover that budget. If two of the ten are refunded, the position changes substantially. Set a cash reserve before spending the collected payments.

## Test the pre-sale experience on each platform

Read the official setup instructions and confirm that the plan you are evaluating supports the intended pre-sale arrangement. Create a representative offer and test the enrolment experience with authorised test data. Check what a student can access immediately and what they see while waiting for the remaining lessons.

- Is the expected release date visible before checkout?
- Does the confirmation accurately describe next steps?
- Can you communicate a delay or issue a refund?
- Will the enrolled student receive access when the content is released?
- Can you export the records you need for support and reconciliation?

## Make the smallest responsible launch

If only a few prospects express interest, consider a free sample or a clearly scoped pilot instead of a large course-production commitment. Choose the platform that supports your actual delivery process rather than the one with the most impressive feature list.

After the pre-sale, compare confirmed paid enrolments, refunds and student questions. Use this evidence to decide whether to build the next module. A course pre-sale measures demand for a specific promise; it does not eliminate the responsibility to deliver that promise.`},
{slug:'make-webhook-duplicate-execution-prevention',title:'Make webhooks: prevent duplicate orders and workflow actions',description:'Design a safer Make webhook scenario with stable event IDs, duplicate checks, failure handling and a test matrix before automating customer-facing actions.',keyword:'Make webhook prevent duplicate executions',program:'make',sources:[{label:'Make: webhooks and processing behaviour',url:'https://help.make.com/webhooks'},{label:'Make: scenario settings',url:'https://help.make.com/scenario-settings'}],body:`A webhook is a message sent by one service when an event happens. A Make scenario can process that message and connect it to other applications. The main risk in an order or enquiry workflow is not merely a failed execution; it is an execution that runs twice and creates two records, sends two messages or performs a payment-related action twice.

## Identify one stable event identifier

Start with the incoming payload from the source application. Find a stable event or order identifier that represents the business operation you are processing. A timestamp alone is usually a poor duplicate key because separate events can arrive close together and the same event can be retried later.

Verify the source's authentication or signature requirements and reject unexpected requests. Avoid placing secrets or personal customer information in the scenario's logs or error messages.

## Separate receiving from processing

Make documents that instant webhooks can be processed concurrently, with an option to process them in sequence. Sequential processing is useful when order matters, but it does not automatically eliminate repeated events.

Before creating a customer record or sending a message, check a durable event ledger. Design the claim operation so that two simultaneous executions cannot both claim the same identifier. If the available connector cannot make that operation atomic, do not rely on a simple search-then-create sequence for consequential actions.

## Plan for ambiguous failures

Imagine a hypothetical scenario that sends an invoice email and then writes a processed marker. If the email succeeds but the marker fails, a retry might send it again. Record separate states for claimed, completed and needing reconciliation. Where the destination supports an idempotency key, use the stable event identifier.

Avoid automatic retries for an external action whose outcome is unknown until you can safely reconcile it.

## Run a representative test matrix

- Deliver the same event twice.
- Send two different events close together.
- Simulate an invalid payload and an unauthorised request.
- Test a temporary destination failure.
- Confirm that a retry cannot repeat a completed customer-facing action.

Test using a non-production destination wherever possible. Document what should happen for every case.

## Measure the operational result

Record successful processing, duplicates ignored, failures requiring attention and staff time spent on reconciliation. Compare the total workflow cost at actual event volume, including retries and monitoring. A reliable Make scenario is a maintainable business process, not simply a diagram that ran successfully once.`},
{slug:'getresponse-webinar-follow-up-automation',title:'GetResponse webinar follow-up: build a useful replay sequence',description:'Plan a GetResponse webinar follow-up with clear audience eligibility, replay delivery, relevant next steps and measurable conversion events.',keyword:'GetResponse webinar follow up automation',program:'getresponse',sources:[{label:'GetResponse: post-webinar follow-up automation',url:'https://www.getresponse.com/help/post-webinar-follow-up.html'},{label:'GetResponse: marketing automation help',url:'https://www.getresponse.com/help/automation'}],body:`A webinar can generate questions and purchase interest long after the live session ends. GetResponse provides automation resources for post-webinar follow-up. A useful sequence delivers the materials people were promised, helps them act on the session and offers a relevant next step without repeatedly contacting people who did not agree to marketing.

## Decide what the audience expects

Write down the webinar topic, the registration promise and which materials will be provided. For a session on product pricing, for example, the follow-up might include the replay, a cost checklist and a worked pricing scenario. Each message should have a clear purpose.

Check which contacts qualify for follow-up and which recorded attendance or registration data your plan and integration actually provide. Do not claim you can distinguish attendees from absentees if the underlying event is unavailable or unreliable.

## Design three messages with different jobs

The first message provides the promised replay or resource and explains where to begin. The second answers an important question that arose from the topic, using genuine examples or transparent hypothetical figures. The third offers a relevant next action, such as a consultation or workbook, to people eligible to receive that offer.

Avoid turning the sequence into repetitive sales pressure. If the replay has an actual expiry date, explain it accurately; otherwise do not manufacture a deadline.

## Configure the automation and test it

Read the current GetResponse post-webinar template instructions and check the triggers and audience conditions for your account. Use controlled test contacts to check registration, attendance data if available, missing attendance information, repeat registration and consent withdrawal.

Check the replay URL on a phone, confirm that the resource can be downloaded and ensure the link points to the intended page. Do not send live emails to your whole list just to test a workflow.

## Measure outcomes instead of relying on opens

Record successful deliveries, replay clicks, relevant resource actions, qualified enquiries and verified purchases. Opens may be influenced by mailbox privacy features and do not necessarily establish that someone read the content.

For example, a hypothetical group of 100 eligible contacts produces 25 replay clicks, eight completed worksheet visits and two paid orders. Those are different stages of the funnel. The data can help identify which next step needs improvement, but it cannot guarantee that the next webinar will perform similarly.

Keep the sequence small enough to maintain and update when the underlying material changes. A reliable replay experience and useful content are more important than the number of automations enabled.`},
{slug:'activecampaign-tag-segment-naming-system',title:'ActiveCampaign tags vs segments: a practical naming system',description:'Organize ActiveCampaign contacts with a clear distinction between tags, fields and saved segments, including automation safeguards and a cleanup checklist.',keyword:'ActiveCampaign tags vs segments',program:'activecampaign',sources:[{label:'ActiveCampaign: ways to use tags',url:'https://help.activecampaign.com/hc/en-us/articles/115001860744-Ways-to-use-tags-in-your-ActiveCampaign-account'},{label:'ActiveCampaign: create and save segments',url:'https://help.activecampaign.com/hc/en-us/articles/115001324324-Create-and-save-segments'},{label:'ActiveCampaign: tag best practices',url:'https://help.activecampaign.com/hc/en-us/articles/115001852844-Best-practices-for-using-Tags-in-ActiveCampaign'}],body:`A growing email database can become difficult to manage when every campaign creates a new label. ActiveCampaign supports tags and segment-building conditions. The useful distinction is between storing a fact or event about a contact and selecting an audience that meets particular conditions at the time of a send.

## Decide what belongs in each field

Use a stable contact field for a value that represents the current state, such as a preferred language when the subscriber has provided it. Use an event-oriented tag to record something useful, such as requesting a particular resource. A saved segment can combine those records with other eligibility conditions.

Document what each field or tag means. A label called Interested is ambiguous if no one remembers whether it refers to a product, a webinar or a sales conversation. Avoid collecting personal information that the business does not need.

## Create a small naming convention

One practical convention separates a label's purpose from its value:

- Source:pricing-guide for a known acquisition entry point.
- Interest:online-course for an explicit topic preference.
- Event:webinar-registered for a recorded action.
- Status:buyer for a confirmed business event.

These are example names, not mandatory ActiveCampaign settings. Use your own consistent separator and keep the list understandable. Consent and suppression should remain governed by the proper subscription and permission records, not merely by a marketing tag.

## Audit automations before renaming anything

Tags can be used in automation triggers and conditions. Changing or deleting a label may affect an existing workflow. Build an inventory of automations, campaigns and saved segments using the tag before altering it.

If two labels genuinely mean the same thing, create a migration plan. Test the result on controlled contacts and preserve the original data until the transition is verified. Do not unintentionally enrol existing contacts into an old campaign by changing a trigger label.

## Build a segment for one real send

For a planned product-pricing newsletter, choose contacts who requested relevant information, have the appropriate subscription status and have not opted out. Verify the resulting audience before scheduling the campaign. Compare the expected and actual selection using a small test group.

Review the database periodically and retire obsolete labels only after checking dependencies. A clear taxonomy helps new staff understand why an audience receives a message and reduces the risk of contacting the wrong people. Upgrade your automation complexity only when it solves a real business requirement.`}
];
