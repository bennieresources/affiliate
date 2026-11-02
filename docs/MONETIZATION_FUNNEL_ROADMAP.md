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
| `/printify`, `/printful`, `/shopify`, `/leadpages`, `/bluehost`, `/namecheap` | Merchant signup or pricing comparison | Visit named provider (server-validated configured redirect) | Read provider FAQ; no agency/workbook form | Network-attributable approved merchant visit |
| `/print-on-demand` and provider tutorial/review articles | Relevant merchant decision | Printify / relevant named provider | Related educational steps AFTER merchant CTA | Qualified merchant visit |
| `/ecommerce/etsy-pricing-strategy` | Pricing product intent | $29 pricing workbook | No unrelated Shopify/signup CTA | Product order |
| `/services` | Existing service enquiries (separate) | Submit service-specific fit request | Service page only; not in workbook/affiliate funnels | Qualified enquiry |

## Attribution and revenue truth

- **Affiliate:** client links go to first-party `/go/{slug}?pos=...`. Server validates any owner-configured HTTPS destination (Firestore Admin settings or `AFFILIATE_<SLUG>` environment variable), respects manual merchant pause, and preserves existing query parameters and sub-IDs. When unconfigured, the visitor goes to the official untracked merchant website. External network membership/approval is the owner's responsibility; the app must **not require a duplicate approval-evidence gate** before using a valid owner-configured link. Never claim an outbound click is a sale. Confirm **approved and paid commissions** from actual network records.
- **Digital products:** store SKU, USD amount, acquisition source, and campaign on verified Stripe checkout; use signed `checkout.session.completed`, refund and dispute events for the Firestore ledger. A real payment must be retrieved and verified before any ZIP entitlement. Only the ordered product's files may be downloaded. Never send Stripe session IDs or private download grants into GA4, Pinterest or another external pixel.
- **Readiness gate:** checkout is disabled unless Stripe keys, Firestore, live activation flag, and enabled correctly scoped Stripe webhook are confirmed. `checkoutReady` only means technically configured; it is not proof of merchant eligibility, tax compliance, settlement or buyer delivery.
- **Consent:** GA4 conversion events require accepted cookie consent. Privacy-restricted receipt pages skip third-party analytics. First-party ledgers, not client events, are money metrics.
- **No income promises:** all worksheet scenarios and provider comparisons must be labeled illustrative; live prices, terms, commissions and supplier costs require owner verification.

## Release blockers (owner-facing)

1. Commercially compliant hosting and verified `/api/revenue/*` routes; the active `bennie5` Vercel Hobby arrangement is not sufficient for commercial selling. A partial redesigned commit already serves production; do not advance to the newest preview before hosting and purchase/fulfilment verification.
2. Confirm which Stripe merchant account matches the Vercel production secret. Connected Stripe account settings alone do not prove a match.
3. Register **production signed webhook** `https://resources.bennietay.com/api/revenue/stripe-webhook` for checkout completion, asynchronous success, refund and dispute. Set its signing secret in protected Vercel production env. Verify webhook events reach Express as raw bytes.
4. Confirm Firestore credentials/database ID and order persistence; test with authorized Stripe test mode, matching test-mode webhook and all four SKUs, then appropriate live-mode payment tests and refund/dispute denial.
5. Configure the owner's actual network HTTPS referral URLs in Admin or approved private environment settings; verify safe redirects, sub-ID preservation, actual network click attribution and commission status. The app does **not** demand separate evidence of merchant acceptance, and configured links must not be invented.
6. Verify each of three free kits through `POST /api/leads`, expiring secure download grants, receipt emails and separately consented promotional messages. Never mark a form conversion successful before server returns the grant.
7. Compare confirmed payment records with bank settlement and affiliate network paid commission statements. No unverified commission estimates.
8. Inspect mobile/desktop checkout, free-kit delivery and outbound provider CTA flows on the latest protected preview and a credentialed staging environment prior to promoting/merging the branch.

## Weekly KPI definition

| Funnel | Leading metric | Revenue metric |
|---|---|---|
| Paid resources | Product detail → checkout started, checkout abandonment | Verified paid SKU orders less refunds/disputes, Stripe fees and taxes |
| Affiliate | Relevant comparison → approved outbound referral, network click-match | Network-confirmed **approved and paid** commissions only |
| Free-to-paid | Download granted → relevant workbook detail → checkout | Verified downstream order by source/campaign |
| Services (separate) | Qualified service request | Actual invoiced and paid service revenue |

Do not interpret pageviews, free ZIP downloads or affiliate click counts as earnings.

## Verified deployment checkpoint — 2 November 2026

This checkpoint records observations, not an assertion that commercial activation is complete.

- **Production domain:** `resources.bennietay.com` resolves in Vercel to READY production deployment `dpl_8G3ijLni52z6F6Ftf924Zg2b812e`, commit `b80c2d64495bfeb29aef602d70f751458b81a6d2` from `fix/revenue-conversion-seo-2026-11-01`. Some V1–V4 redesign code is therefore already live even though PR #38 is unmerged.
- **Latest preview:** READY deployment `dpl_FMdpFNnZkcSQzZ8cdbjpZLMvrXTZ`, commit `c898c7e065ea08339e6b64fe894e5e97d836acdd`, contains newer configured-affiliate-redirect fixes not yet observed on the production alias. Latest PR CI `verify` passed (run `41377169065`).
- **Hosting blocker:** the Vercel account reports Hobby runtime-log retention and project is treated as Hobby until the owner verifies a paid commercial plan; Vercel's Hobby terms restrict commercial activity. Upgrade/migrate requires owner-approved billing.
- **Payment blocker:** production Vercel environment has named Stripe secret variables, but their presence alone proves nothing about valid credentials or webhook delivery. Earlier owner audit found `checkoutReady:false`, no verified production webhook and no confirmed paid orders. Do not set `STRIPE_WEBHOOK_VERIFIED=true` without an actual enabled matching webhook and signed-event test. A prior request to create a live webhook was refused; request fresh authorization rather than retrying silently.
- **Infrastructure checks:** production `FIREBASE_SERVICE_ACCOUNT_KEY` and `CRON_SECRET` variable names exist; successful Firestore writes, SMTP sending, scheduled jobs and four SKU purchase/download/refund paths still require credentialed runtime tests. Preview does not inherit production-only secrets.
- **Runtime issue:** Vercel reported six `DEP0169` legacy `url.parse()` deprecation-warning occurrences in the inspected error group, including API routes, through 2 November. Track under GitHub issue #37; investigate dependent package and audit warnings with a lockfile-based, fully tested upgrade, not an untested force fix.

### Owner-controlled production acceptance checklist

- [ ] Use an eligible commercial Vercel plan or equivalent authorized commercial hosting.
- [ ] Confirm exact live Stripe account, configure signed webhook and required checkout/refund/dispute events, safely set matching secret, and verify webhook delivery.
- [ ] Complete an authorized test-mode payment and refund/dispute denial plus protected downloads for all four SKUs; then confirm appropriate live payment, payout and refund handling.
- [ ] Test Firestore writes, grant expiry, free-lead POST, transactional email, consent separation, suppression and unsubscribe.
- [ ] Supply authentic approved-network HTTPS destination URLs; test `/go/:slug` with a real network sub-ID, pause, and official fallback.
- [ ] Complete latest-preview browser/mobile QA, SEO/sitemap and analytics consent QA. Release only after above gates pass.
