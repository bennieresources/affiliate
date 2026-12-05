import type {SearchSeed} from './commerce.ts';
export const publishingSeeds:SearchSeed[]=[
{slug:'smtp2go-sender-domain-authentication-checklist',title:'SMTP2GO sender domain setup: SPF, DKIM and delivery checks',description:'Prepare an SMTP2GO sending domain, verify DNS authentication and troubleshoot transactional email delivery without disrupting existing website or mail records.',keyword:'SMTP2GO sender domain SPF DKIM setup',program:'smtp2go',sources:[{label:'SMTP2GO: verified senders',url:'https://support.smtp2go.com/hc/en-gb/articles/115004408567-Verified-Senders'},{label:'SMTP2GO: SPF, DKIM and DMARC',url:'https://support.smtp2go.com/hc/en-gb/articles/28543815517209-SPF-DKIM-and-DMARC-Overview'}],body:`A website can accept a contact form or a digital-product order successfully and still fail to deliver the corresponding email. SMTP2GO provides transactional email infrastructure and documents sender verification. Configuring the sending domain correctly is an important prerequisite, but authentication alone does not guarantee inbox placement.

## Understand the three authentication mechanisms

SPF specifies authorised sending infrastructure. DKIM adds a signature that a receiving system can verify. DMARC provides a policy and alignment checks for the visible sending domain. These mechanisms help receiving mail systems assess the legitimacy of a message.

They do not replace permission to contact a recipient, good content or a trustworthy sending reputation. A correctly authenticated message can still be rejected, filtered or placed in spam.

## Verify the actual sending domain

Identify which domain will appear in the sender address. Follow the current SMTP2GO instructions for adding that sender domain and use the DNS record values displayed for your account. Do not copy record values from another business's screenshots.

Before changing DNS, export or document the existing zone. Avoid replacing unrelated website or inbound-mail records. If other services send mail from the same domain, review how the proposed changes interact with them. Ask the DNS administrator for assistance if ownership or existing configuration is uncertain.

## Send a small controlled test

Use an authorised test address at several mailbox providers. Send a sample contact-form confirmation or order receipt and inspect the message headers for authentication results. Check the actual sender, reply address and content.

A successful provider response means the message was accepted for processing; it does not necessarily mean the recipient received it in their inbox. Compare provider delivery events, recipient observations and any bounce reason.

## Troubleshoot the right layer

- If domain verification fails, compare the published DNS names and values with the account instructions.
- If the application cannot connect, verify the authorised credentials, connection settings and outbound access.
- If messages are rejected, inspect the returned reason rather than repeatedly retrying.
- If a recipient unsubscribes from marketing, respect the suppression state.
- If credentials are exposed, revoke and rotate them instead of publishing them in a support screenshot.

## Establish a maintenance routine

Record which applications send transactional mail, who controls the credentials and what happens when a delivery fails. Review sending volume and actual provider charges against your expected order and enquiry volume. Keep essential purchase confirmations separate from optional marketing campaigns.

A dependable delivery process is one where the correct message reaches the intended recipient, failures are observable and support staff know how to reconcile uncertain outcomes.`},
{slug:'kit-tags-segments-digital-product-buyers',title:'Kit tags vs segments for creators selling digital products',description:'Organize Kit subscribers around actual interests and purchases. Learn when to use tags, saved segments and permission-aware follow-up for digital products.',keyword:'Kit tags vs segments for digital products',program:'kit',sources:[{label:'Kit: tags and segments and when to use each',url:'https://help.kit.com/en/articles/4257108-tags-and-segments-in-kit-and-when-to-use-which'},{label:'Kit: how subscriber organization works',url:'https://help.kit.com/en/articles/2502716-how-subscriber-organization-works-in-kit'}],body:`Creators who sell several digital products can quickly accumulate signup forms, customer groups and email sequences. Kit organizes subscribers within a list using tags and segments. For a small creator business, the aim is to send relevant messages without duplicating contacts or confusing a resource request with a paid purchase.

## Separate interest from purchase evidence

A subscriber who requests a free publishing worksheet may be interested in book production. That is different from buying a publishing planner. A tag can record an explicit action, while a segment can select subscribers who satisfy a set of conditions.

For example, a creator could use a tag named Requested KDP sample for people who asked for that resource and a different tag named Purchased KDP planner for confirmed customers. Those names are illustrative. Use a verified order event before assigning a buyer tag rather than assuming a checkout click establishes payment.

## Use segments to make the next send relevant

A saved audience for a product introduction might include eligible subscribers who requested relevant information but have not bought the product. A customer follow-up might include confirmed buyers of that particular workbook. The purpose is to avoid offering a customer the same product repeatedly when they need setup guidance instead.

Read Kit's current tag and segment documentation, and inspect how your own forms and purchase integrations provide the underlying data. Do not rely on a tag as a substitute for subscription permission or suppression status.

## Test the subscriber journey

Create controlled test subscribers representing a new signup, an existing subscriber requesting a second resource, a confirmed buyer and someone who has withdrawn permission. Confirm the messages and audience conditions for each situation.

Check that a repeated form submission does not send several unwanted welcome messages. If a payment is cancelled or refunded, decide how the customer record should be corrected and what communications remain appropriate.

## Keep the model small

Begin with a few meaningful product-interest and verified-purchase tags. Record what triggers each tag and which automation depends on it. Remove old labels only after checking their use.

Measure signups, valid purchases, unsubscribes and useful customer interactions separately. A subscriber count is not revenue and a tagged interest is not a guaranteed conversion. If a segment contains no eligible contacts, there is no need to manufacture a campaign for it.

The most maintainable system is one where each message has a reason, each buyer state comes from evidence and the creator can explain why a particular subscriber received the email.`},
{slug:'beehiiv-custom-domain-newsletter-seo',title:'beehiiv custom domain setup: preserve newsletter SEO',description:'Connect a beehiiv newsletter to a custom domain or subdomain, protect existing website and email DNS, and verify archive URLs and search discovery.',keyword:'beehiiv custom domain newsletter SEO',program:'beehiiv',sources:[{label:'beehiiv: use a custom domain for your publication',url:'https://www.beehiiv.com/support/article/14492990172823-how-to-use-a-custom-domain-for-your-publication'},{label:'beehiiv: custom domains and branded links FAQ',url:'https://www.beehiiv.com/support/article/35633518133783-custom-domains-and-branded-links-examples-faq'}],body:`A custom domain can give a beehiiv newsletter a recognizable home that matches the rest of a creator's brand. Before connecting a domain, decide whether the newsletter should occupy its own site or a subdomain alongside an existing business website. Protect the existing site and its email services during the change.

## Choose an address that matches the publication

A creator who already operates a business website might prefer a newsletter subdomain, such as newsletter.example.com. A publication that is itself the primary website may use a different arrangement. The example address is illustrative; use a domain you own and control.

beehiiv distinguishes between the web address of a publication and the domain used for email-related purposes. Review the current setup documentation so you understand which configuration you are changing.

## Prepare DNS without breaking existing services

Document current DNS records and identify the administrator responsible for them. Use the record values provided for your publication rather than examples copied from other accounts. Do not overwrite an existing website or inbound-email record unless that change is intended and understood.

Wait for the platform to report verification. Avoid making repeated unrelated changes while a DNS update is propagating. Confirm that the publication can be reached over HTTPS.

## Check the old and new archive addresses

Make an inventory of representative published issues, the main archive and signup page. After the custom domain is active, test the old publication address and the corresponding new destination. beehiiv documents a redirect from its built-in publication subdomain when a custom web domain becomes active. Still verify actual pages, especially if you have custom routing or are moving from another website.

Review canonical URLs and public crawl settings. If old links point to a different external site, do not assume the platform will create every redirect automatically.

## Make each issue worth discovering

A searchable newsletter archive should contain a useful answer, a descriptive title and relevant internal paths. Avoid publishing near-identical issues simply to create more URLs. Link to previous issues where they help the reader understand a related topic.

## Measure the migration

Check signup forms, published issue links and email delivery using test accounts. Record the migration date and review search discovery through the appropriate verified property when available. Temporary changes in observed traffic do not necessarily indicate a permanent ranking loss.

Choose the domain structure that makes the publication easy to find and maintain. A custom domain is a branding and infrastructure decision; it is not a shortcut to guaranteed search rankings or newsletter growth.`},
{slug:'kdp-paperback-page-count-trim-size-royalties',title:'KDP paperback trim size and page count: protect your royalty',description:'Compare paperback trim size, paper and page-count choices with KDP printing costs and readability before finalizing your manuscript, cover and selling price.',keyword:'KDP paperback page count printing cost',program:'owned-kdp',sources:[{label:'KDP: trim size, bleed and margins',url:'https://kdp.amazon.com/en_US/help/topic/GVBQ3CMEQW3W2VL6'},{label:'KDP: paperback printing cost',url:'https://kdp.amazon.com/en_US/help/topic/G201834340'},{label:'KDP: paperback submission guidelines',url:'https://kdp.amazon.com/en_US/help/topic/G201857950'}],body:`The page count of a paperback affects more than its appearance. In Kindle Direct Publishing, the chosen trim size, ink, paper and number of pages affect printing costs. An author should balance the reader's experience with the royalty earned on each sale rather than trying to minimize the number of pages at any cost.

## Start with the reader and book type

A practical workbook may need space for calculations and notes. A narrative book needs comfortable line lengths and readable type. Choose a trim size that suits that purpose, then check the current KDP specification for the selected format.

Do not reduce type size or inner margins simply to save printing expense. KDP's margin requirements depend in part on page count. Test the actual layout in a representative section before formatting the entire manuscript.

## Compare two realistic layouts

Create two versions of the same chapter using different trim sizes or paragraph spacing. Estimate the resulting full page count and inspect readability, table fit and writing space. Include front matter, blank pages required by the design and back matter in the estimate.

Use KDP's current printing cost information for the relevant marketplace and print options. Avoid carrying over an outdated per-page charge from a previous book or a different market.

## Calculate the royalty impact

Suppose a hypothetical book produces $7 in royalty revenue before print cost, with a printing cost of $3.20 in version A and $3.80 in version B. The resulting royalties under those assumptions are $3.80 and $3.20 per copy. At 100 copies, the difference would be $60. This example is arithmetic only; it does not represent a quoted KDP rate or a sales forecast.

If the longer version materially improves readability, the additional cost may be worthwhile. Compare the effect at the actual proposed list price and verify the marketplace's applicable royalty conditions.

## Finalize the interior before the cover

Page count affects spine dimensions. Finish the interior layout, check bleed and margins and use the current cover template or calculator for the exact specification. Review the preview and, when practical, a physical proof before publication.

## Make a publishing decision

Use a current royalty estimate to set your pricing range and budget. Record page count, trim size, paper choice, print cost and expected contribution as separate inputs. Recalculate whenever a manuscript revision changes the physical specification.

For fixed-cost planning, use the book publishing break-even worksheet in the resource library. The best paperback specification is the one that meets the reader's needs and the author's actual economics without sacrificing the quality of the finished book.`},
{slug:'digital-download-file-format-compatibility-checklist',title:'Digital download file formats: what Etsy buyers actually need',description:'Choose useful PDF, spreadsheet and ZIP formats for digital downloads, test compatibility, reduce customer confusion and calculate a sustainable product scope.',keyword:'digital download file formats Etsy',program:'owned-digital',sources:[{label:'Etsy: manage digital listings',url:'https://help.etsy.com/hc/en-us/articles/115015628347-How-to-Manage-Your-Digital-Listings?segment=selling'},{label:'Etsy Seller Handbook',url:'https://www.etsy.com/seller-handbook'}],body:`A buyer does not purchase a file extension; they purchase an outcome. A digital download that looks appealing in a listing can still disappoint if the file cannot be opened, edited or printed as expected. Choosing the right formats and providing clear instructions is part of designing the product, not an afterthought.

## Choose the format from the intended use

A printable checklist usually needs a print-ready PDF. An editable budget planner may need a spreadsheet with working formulas and clearly marked input cells. A collection of several files may be distributed as a ZIP archive when the selling platform supports it. A buyer using a phone may have different extraction or editing capabilities from someone using a desktop computer.

Check the selling platform's current file-type and size restrictions. Etsy's digital-listing documentation distinguishes instant downloads from made-to-order digital products. Make sure the listing type matches how you intend to deliver the work.

## Make the contents obvious before purchase

Explain what files are included, whether they are editable, what software is required and which print sizes or languages are supported. Do not describe a flattened PDF as an editable spreadsheet. If a design template requires a third-party account, state that requirement before checkout.

Provide a short read-me file when the package includes multiple components. Use understandable filenames, a version number where useful and a clear starting point. Remove development files, unrelated materials and private information from the customer package.

## Test the actual download package

- Open each file using the software you claim to support.
- Test the formulas with ordinary values, blank inputs and reasonable edge cases.
- Print a sample PDF at the stated paper size.
- Extract the archive on a representative supported device.
- Confirm links, font appearance and page layout.

If you cannot test a particular application or device, do not promise full compatibility with it.

## Calculate the value of additional formats

Imagine a hypothetical $12 product with $3 variable expenses and $9 contribution before overhead. If preparing and supporting a second file format adds $45 in initial work, five additional full-price orders at that contribution would recover the initial expense. Ongoing support can change that calculation.

Add a format because it serves a real buyer requirement, not simply because a larger file count looks impressive.

## Review the first customer questions

Track genuine compatibility problems, refund reasons and requests for clearer instructions. Correct the product and listing together when evidence reveals a mismatch. A well-tested, narrowly useful package is often easier to support than a large bundle whose components buyers cannot confidently use.`}
];
