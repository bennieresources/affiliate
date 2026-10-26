# Single integrated release — 26 October 2026

This branch includes upstream Neon database migration, refund/dispute checkout guards and verified affiliate claims, plus production release hardening, conversion FAQs and social SEO updates.

## Verification sequence
1. `npm ci && npm run lint && npm run test:release`; run all original unit/integration tests.
2. `npm run build` and prerender regression scripts.
3. Deploy a preview from the exact consolidated commit, verify its build, then run `BASE_URL=https://<preview-host> npm run test:smoke`. If SSO protects previews, use an authorized browser/bypass.
4. Run owner-controlled **test-mode** Stripe checkout for each SKU ($29/$39/$49/$79), verify webhook signatures, receipt, ZIP/XLSX, wrong-SKU denials and refunded/disputed order revocation. Never assert live payment readiness from a key-presence check.
5. Verify each free lead magnet form in a controlled mailbox, ZIP bytes, SMTP delivery/queue retries, separate marketing consent, unsubscribe and admin-only monitoring.
6. Affiliate partners must have verified approval evidence before tracking or being counted as active; official URLs remain fallback.
7. Verify Google Search Console ownership, GA4, sitemap indexing, actual conversions, Lighthouse mobile performance and WCAG issues using real browser inspection.
8. Account-level GitHub Actions billing/usage restrictions, email sender approval, Stripe test transactions, merchant approvals and GSC permissions cannot be fixed solely by source code.
9. Promote to production only after gates 1–8 pass. Retain prior deployment ID for rollback.

**Critical**: a Vercel READY preview proves build completion, not an authenticated end-to-end test or merchant revenue readiness. No automated promotional email or live charge should be made as a smoke test.
