# Revenue Autopilot — Deployment & Operations

This release adds a deliberately **fail-closed** product checkout, a premium POD operating kit, a Pinterest RSS feed, and an owner-only 7-day revenue scoreboard. It does not manufacture conversions, create affiliate approvals, or promise a weekly profit result.

## 1. Production deployment

Source repository: bennietay/bennie-tay-resources (main)
Vercel project: bennie-tay-resources under team bennie5
Site: https://resources.bennietay.com

Deploy the merged commit through the project's authorized production deployment workflow. Confirm the live production alias points to the expected commit and test all routes. The old deployment may remain active while Vercel access or quota is blocked.

## 2. Configure Stripe privately

Use an eligible Stripe account with live-mode merchant verification, payout details, applicable tax/VAT handling, refund policy and business details completed. Do **not** paste keys into GitHub, admin content, or ChatGPT.

Set only in Vercel production environment:
- STRIPE_SECRET_KEY — live mode secret; required.
- STRIPE_WEBHOOK_SECRET — signing secret from the exact production webhook endpoint; required.
- STRIPE_AUTOMATIC_TAX=true — OPTIONAL, only after Stripe Tax is correctly configured and validated for the selling jurisdictions.

Create the Stripe webhook endpoint at:
https://resources.bennietay.com/api/revenue/stripe-webhook

Select at least these event types:
- checkout.session.completed
- checkout.session.async_payment_succeeded
- charge.refunded
- charge.dispute.created

Ensure signed webhook calls reach the Express raw-body handler without intermediary rewriting or mutating the HTTP body. Verify signature handling against a test-mode payment first, then live mode. If webhook is unavailable, checkout is deliberately disabled in production until both secrets are supplied, but configure and test the webhook as well.

Checkout product: POD Launch & Profit Operating Kit
One-time list price: USD 79.00 (7,900 cents)
Route: /toolkit
Checkout service: Stripe-hosted Checkout
Delivery: returns buyer to /toolkit?checkout=success&session_id=... ; server verifies the paid Stripe session and checks refunds/disputes before allowing protected files.

The premium product now includes a native 24-tab Excel workbook with real formulas, 24 individually editable CSV worksheets (including 30 customisable Pinterest drafts and 20 evidence-first AI workflows), and four practical HTML playbooks (operating manual, guided 30-minute start, 30-day marketing sprint, and adaptable buyer support messages). A complete ZIP contains the full kit, and individual downloads are available after payment verification. Paid source files remain on the server, never in public/downloads.

Buyer downloads:
- complete-pod-operating-kit.zip (single archive with all buyer files)
- pod-business-workbook.xlsx (24 tabs, styled headers, formula cells and example data)
- 24 CSV worksheets; four HTML manuals/guides

Always mark demonstration assumptions as hypothetical. Spreadsheet formulas and fee inputs must be independently verified for the buyer's locale and platform. Any customer-facing promises must describe these actual files, not theoretical features.

**Important:** the checkout session ID inside a purchase's success URL acts as a delivery capability. Treat those URLs as private, avoid copying them into public support tickets, and store the files locally after purchase. Do not embed third-party trackers on the success screen that capture the full URL. Stripe API endpoints require HTTPS and server-side credentials.

## 3. Pinterest RSS auto-distribution

Feed: https://resources.bennietay.com/pinterest-feed.xml
The feed contains approved manually published guide content with usable local images and a product landing-page link. New organic articles are only eligible if their status is published and they have an approved local cover image. The RSS feed never publishes draft articles, invented images, affiliate network raw URLs or speculative content.

In Pinterest Business Settings:
1. Claim and verify resources.bennietay.com as an owned website.
2. Connect the feed URL using the RSS auto-publish workflow and select a relevant public board.
3. Review the initial feed and board (images, copyright, descriptions, landing pages).
4. Continue publishing unique, reviewed content with distinct images to trigger new Pins. Avoid repetitive reposting and misleading revenue or performance claims.

Auto-publishing is performed by Pinterest after an account owner connects and approves the feed. No direct unauthorized Pinterest posting or API access is attempted.

## 4. Affiliate funnels

Shopify / print-on-demand: approved comparison guide → provider setup → buyer decision → verified merchant referral.
Lead capture / landing pages: comparisons and useful calculators → an owner-approved merchant link.
Paid POD kit: relevant educational page → /toolkit → Stripe Checkout → receipt confirmation → protected downloads.

Use UTM campaign and source metadata for the paid product. Do not assume that CTA click = sale or that a configured affiliate URL = merchant approval. Preserve existing partner-network program rules, required disclosures and verified eligibility.

## 5. Owner-only weekly reporting

An authenticated report is available in Admin → Affiliate OS, with a protected endpoint at GET /api/revenue/weekly.

The normal daily scheduler updates the revenue report snapshot and emails a digest on Mondays (UTC) when the existing SMTP settings are configured. It does not email contact lists or advertise offers autonomously. The digest includes product gross, affiliate approved and paid USD, click counts and foreign-currency exclusions.

Definitions:
- Product gross: Stripe-confirmed paid orders in the recorded 7-day window, excluding orders known to be refunded or disputed.
- Affiliate approved: approved/paid USD commission records observed in the period.
- Affiliate paid: subset actually marked as paid by a network.
- Illustrative target: USD 1,250 gross weekly, **not profit**.
- Exclusions: other currencies without auditable FX conversion, pending commissions, costs/taxes/fees not in the dataset, missing/older transaction records beyond read limits.

The dashboard does not pretend to calculate actual net profit or verify Stripe payout settlement. Reconcile payout files and calculate true fees/refunds/costs before claiming a $1,000 weekly profit.

## 6. Minimal-human operating rhythm

Before going live:
- Verify the merchant's Stripe eligibility, identity, banking, taxes, and refund/customer support policies.
- Review the premium templates for utility and current formula accuracy.
- Verify partner approvals and affiliate program conditions.
- Claim Pinterest site and connect the approved feed.
- Run the test-mode and live-mode checkout, signed webhook, refunded-order denial and download smoke tests.

Weekly (expected routine: 60–90 minutes, not including exceptions):
- 15 minutes: compare affiliate-approved vs paid vs Stripe ledger and finance costs.
- 20 minutes: assess source quality, conversion gaps and the product funnel.
- 25 minutes: review suggested commercial content and Pinterest images.
- 15 minutes: support, refund requests, merchant health, and exception queues.

## 7. Operational safety

Never expose STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET or Firebase credentials to clients. Public visitors cannot read the weekly report or premium source templates without payment verification.

Autonomous merchant switching and autonomous article publishing remain off unless explicitly configured with owner approval and appropriate evidence.

Do not treat 7-day earnings as audited accounting or infer profit from gross. Do not automatically activate affiliates based on tracking links alone.
