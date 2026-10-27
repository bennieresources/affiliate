# Affiliate revenue repair — 27 October 2026

This update removes only the site's redundant manual **merchant approval-evidence** requirement. A valid, configured affiliate URL may now be used by /go/:slug. It does **not** authorize using affiliate programs for which the publisher lacks network permission. Affiliate disclosures, verified URL validation, attribution, safe merchant fallbacks, and network-confirmed commission accounting remain.

- Program landing pages, tool cards, specialist tools and directory CTAs prefer validated, configured affiliate redirects; otherwise they direct readers to official merchants.
- Admin affiliate readiness now measures destinations actually configured, not private proof-upload paperwork.
- Redirect event persistence is awaited before the function responds, to avoid silent write loss in serverless environments.
- No paid Stripe transaction, merchant commission, or traffic figure is fabricated.
- Stripe live checkout remains fail-closed until a correct account, live webhook endpoint, matching signing secret and **signed** event + fulfillment tests have been verified. Never force the verification flag to true without that evidence.
- Analytics still requires a real GA4 measurement ID configured by the property owner; first-party events remain available independently. Do not invent a GSC verification or Pinterest connection.
- Organic articles already approved and scheduled continue using the existing daily scheduler.

## Owner verification

1. Test /api/public/partner-status and verify active only on configured, valid URLs.
2. Click one link from /tools and /printify and inspect outbound landing URL and the affiliate click database record.
3. Compare real network clicks and commissions to internal click IDs and network postbacks, and keep disclosures visible.
4. Finish Stripe endpoint/account setup, end-to-end test order, signed events, full/partial refund, dispute and protected download checks before enabling STRIPE_WEBHOOK_VERIFIED.
5. Add GA4 in Admin → Settings and independently confirm Analytics reports and Search Console access.
6. Confirm approved organic articles publish on schedule; social distribution drafts alone are not posted Pins.

No claimed paid checkout success or network sale results follow from a code build.
