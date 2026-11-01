# Monetization funnel ownership — resources.bennietay.com

## Decision: two independent commerce journeys

The public website has two explicit buyer intents: (1) own digital workbooks and (2) third-party software comparisons. A page must serve one **primary transaction or merchant action**. Cross-promote only when the next step completes the same user's immediate task. Optional free content is a low-pressure fallback, not a competing primary CTA.

| Route / template | Primary goal | Single primary action | Relevant follow-up / non-purchase path | Qualified outcome |
|---|---|---|---|---|
| `/` | Segment buyers | Choose **workbooks** or **compare software** | Free margin calculator if not purchase-ready | Journey choice |
| `/products` | Product selection | Open one product's detail / checkout | Free browser calculator only after product comparison | Product detail |
| `/products/etsy-pod-pricing` ($29) | Pricing workbook purchase | Start secure Stripe checkout | Example pricing sheet if hesitant | Paid $29 order |
| `/products/pod-pinterest-system` ($39) | Pinterest workbook purchase | Start secure Stripe checkout | Product detail, product contents | Paid $39 order |
| `/products/pod-launch-qa` ($49) | Launch QA workbook purchase | Start secure Stripe checkout | Product detail, product contents | Paid $49 order |
| `/toolkit` ($79) | Integrated operating kit purchase | Start secure Stripe checkout | Actual sample sheet and feature comparison | Paid $79 order |
| `/pod-profit-calculator` | Demonstrate value, sell task-specific workbook | $29 Pricing Decision Pack | CSV export is genuinely free | Qualified product click → verified order |
| `/free-pod-resources` | Deliver promised free kit and up-sell relevant next workbook | Choose and download a free kit | After success: Profit kit → $29; Launch kit → $49; Pinterest kit → $39 | Completed download → product click |
| `/tools` | Choose merchant/software | Read a fitting merchant comparison → visit provider | Filters / honest official merchant link | Verified network referral click |
| `/printify`, `/printful`, `/shopify`, `/leadpages`, `/bluehost`, `/namecheap` | Merchant signup or pricing comparison | Visit named provider (server-side approved redirect) | Read provider FAQ; no agency/workbook form | Network-attributable approved merchant visit |
| `/print-on-demand` and provider tutorial/review articles | Relevant merchant decision | Printify / relevant named provider | Related educational steps AFTER merchant CTA | Qualified merchant visit |
| `/ecommerce/etsy-pricing-strategy` | Pricing product intent | $29 pricing workbook | No unrelated Shopify/signup CTA | Product order |
| `/services` | Existing service enquiries (separate) | Submit service-specific fit request | Service page only; not in workbook/affiliate funnels | Qualified enquiry |

## Attribution and revenue truth

- **Affiliate:** client links go to first-party `/go/{slug}?pos=...`. Server verifies owner-attested network approval evidence *and* validated merchant tracking URL before appending an immutable click identifier. When unapproved, known partners redirect to official untracked website without implying commission. Never claim that an outbound click is a sale. Confirm **approved and paid commissions** in the merchant network ledger. Approval is manually verified and entered in owner settings, never fabricated.
- **Digital products:** store SKU, USD amount, acquisition source, and campaign on verified Stripe checkout; use signed `checkout.session.completed`, refund and dispute events for the Firestore ledger. A real payment must be retrieved and verified before any ZIP entitlement. Only the ordered product's files may be downloaded. Never send Stripe session IDs or private download grants into GA4, Pinterest or another external pixel.
- **Readiness gate:** checkout is disabled unless Stripe keys, Firestore, live activation flag, and enabled correctly scoped Stripe webhook are confirmed. `checkoutReady` only means technically configured; it is not proof of merchant eligibility, tax compliance, settlement or buyer delivery.
- **Consent:** GA4 conversion events require accepted cookie consent. Privacy-restricted receipt pages skip third-party analytics. First-party ledgers, not client events, are money metrics.
- **No income promises:** all worksheet scenarios and provider comparisons must be labeled illustrative; live prices, terms, commissions and supplier costs require owner verification.

## Release blockers (owner-facing)

1. Commercially compliant hosting and a deployed commit serving all `/api/revenue/*` routes; original Vercel Hobby arrangement is not sufficient for commercial use. Keep production unchanged until hosting is addressed.
2. Confirm which Stripe merchant account matches the Vercel production secret. Connected Stripe account settings alone do not prove a match.
3. Register **production signed webhook** `https://resources.bennietay.com/api/revenue/stripe-webhook` for checkout completion, asynchronous success, refund and dispute. Set its signing secret in protected Vercel production env. Verify webhook events reach Express as raw bytes.
4. Confirm Firestore credentials/database ID and order persistence; test with authorized Stripe test mode, matching test-mode webhook and all four SKUs, then appropriate live-mode payment tests and refund/dispute denial.
5. Configure the approved referral links and **evidence of merchant acceptance** in Admin; verify each merchant URL, actual referral click attribution, merchant network conversion and commission status.
6. Verify each of three free kits through `POST /api/leads`, expiring secure download grants, receipt emails and separately consented promotional messages. Never mark a form conversion successful before server returns the grant.
7. Compare confirmed payment records with bank settlement and affiliate network paid commission statements. No unverified commission estimates.
8. Inspect mobile/desktop product checkout and affiliate outbound CTA flows on **staged production** prior to promoting/merging the branch.

## Weekly KPI definition

| Funnel | Leading metric | Revenue metric |
|---|---|---|
| Paid resources | Product detail → checkout started, checkout abandonment | Verified paid SKU orders less refunds/disputes, Stripe fees and taxes |
| Affiliate | Relevant comparison → approved outbound referral, network click-match | Network-confirmed **approved and paid** commissions only |
| Free-to-paid | Download granted → relevant workbook detail → checkout | Verified downstream order by source/campaign |
| Services (separate) | Qualified service request | Actual invoiced and paid service revenue |

Do not interpret pageviews, free ZIP downloads or affiliate click counts as earnings.
