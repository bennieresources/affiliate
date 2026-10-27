# Resources — Neon Postgres and Stripe owner go-live checklist

## What works without credentials
- Public product catalog, product details, and official direct merchant links.
- Free browser calculator at /pod-profit-calculator with arithmetic and CSV export; input data stays in the user's browser.
- SEO-first rendered content and internal navigation.
- Paid checkout and secure ZIP sales deliberately stay offline until Stripe and Neon Postgres are configured.

## Neon Postgres / admin (do this in the production Vercel environment)
1. Keep Firebase configured for Google sign-in and server-side token verification. The Vercel Neon integration supplies `DATABASE_URL`; Neon creates the app document table on first use.
2. Set FIREBASE_SERVICE_ACCOUNT_KEY to the complete service-account JSON for the existing project. Treat it as secret and never commit it.
3. Verify `/api/health` reports Neon and Firebase Auth ready, the server-side admin allowlist, and the protected `/admin` sign-in.
4. Verify /api/leads generates private time-limited grants and the free ZIP actually downloads. Test marketing-consent unchecked and checked.
5. Verify email delivery queues, sender configuration and opt-out handling before enabling promotional nurture.
6. Confirm CRON_SECRET for authorized scheduled publication and delivery jobs; monitor cron outcomes and Neon free-tier usage.

## Stripe / payouts (do not put secret keys in messages or GitHub)
1. Set STRIPE_SECRET_KEY for the correct Stripe account, initially test mode. Test keys beginning `sk_test_` are accepted for validation.
2. Add a webhook endpoint at https://resources.bennietay.com/api/revenue/stripe-webhook.
3. Subscribe to checkout.session.completed, checkout.session.async_payment_succeeded, charge.refunded, charge.dispute.created.
4. Configure STRIPE_WEBHOOK_SECRET from that specific webhook endpoint. It differs from the Stripe API key. Keep `STRIPE_WEBHOOK_VERIFIED=false` until signed event handling and paid/refund/dispute reconciliation are proven, then enable it in the correct production environment. `STRIPE_LIVE_PAYMENTS_ENABLED` is a separate live-payment switch.
5. Enable STRIPE_AUTOMATIC_TAX only if Stripe Tax registration and collection requirements are actually configured. Verify local taxes/refunds and seller obligations.
6. Redeploy once after configuring production variables, then check /api/revenue/status and /api/revenue/status?productId=etsy-pod-pricing-pack.
7. `checkoutReady=true` means a database handle, an accepted key mode and a webhook-secret format are configured. It does not prove Stripe API access, webhook delivery, Neon Postgres access, payments or payout readiness.

## Do an authorized end-to-end test before accepting live money
1. Use Stripe test-mode keys and the matching test-mode webhook signing secret.
2. Purchase each of the $29, $39, $49 and $79 digital products with a test payment.
3. Verify order amount, currency, signed webhook, receipt, secure ZIP, Excel formulas and direct CSV downloads.
4. Try forged session IDs, cross-product downloads, unpaid orders, refunded and disputed orders. Ensure access is denied.
5. Verify record idempotency, authorized download, payment cancellation, and customer support contact.
6. Move to live secrets only after completing the tests; verify an authorized live purchase and refund process when applicable.

## Affiliate and marketing launch
1. The site activates validated configured affiliate URLs without a second approval-evidence workflow. Only use links for affiliate accounts you are permitted to promote under each network's actual terms. Track confirmed conversions and commission statements; a working redirect does not itself mean a commission was earned.
2. Verify the published fee and commercial usage policies for promoted software and assets.
3. Submit /pod-profit-calculator, /products, /toolkit and product pages to Search Console for inspection.
4. Measure confirmed completed paid purchases and paid affiliate commissions, not referral clicks or impressions.

Payment event state is stored server-side in `revenue_payment_states`, keyed by Stripe PaymentIntent. It serializes paid-order verification with refund and dispute updates; do not grant client access to this collection.
