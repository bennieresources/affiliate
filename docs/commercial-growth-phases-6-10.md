# Commercial growth phases 6–10
## Scope
This extends the existing resource website, not a separate SaaS product. Phases 1–5 remain in the same feature branch. Production was not changed.

## Phase 6: topical blueprint
Five topical clusters map published organic articles, commercial opportunities, calculators, pillar pages and conversion destinations. Internal links are recommendations, not automatic live edits. Admin may queue up to five distinct ready opportunities; the existing commercial evidence and editorial approval gates still apply.

## Phase 7: release watch
Manual scans and explicitly enabled scheduled checks of official GitHub releases for n8n, Ghost, WordPress, Next.js and Payload. Stable releases in the last 60 days, deterministic repository/tag IDs, transactional deduplication, source-level failures and a 20-hour scheduler check interval. A release is a research signal, not a claim of commercial demand. Broader SaaS and affiliate discovery and automated keyword-provider integrations are not included.

## Phase 8: digital products
Two new USD19 mini products: KDP Publishing Economics Planner and Digital Product Launch Planner. Each includes six editable spreadsheet sheets, six CSVs and an HTML operating manual, packaged using the existing private ZIP/XLSX generation and Stripe entitlement workflow. Calculator-to-product links include campaign tags. Existing price and payment guards remain authoritative. No actual checkout, sale or email delivery was performed in development.

## Phase 9: distribution and optimisation
Admin reviews existing Traffic Autopilot actions, tracked social/email drafts and newsletter selections; existing scheduled SEO/traffic flows are reused. Require fresh actual GSC data and merchant approval evidence before automatically generating eligible content briefs; existing query pages are refresh candidates. Use strict Firestore event retrieval, sampled 28-day window, verified USD commissions and capped-sample warnings. Review scale candidates manually; no automatic ad spend or social posting. Pinterest feed and JSON exports remain available. Platform publishing credentials, visual assets and consented email workflows must be verified separately.

## Phase 10: profitability
Admin monthly UTC reporting, verified live Stripe order recognition, exclusion of test orders, tax-exclusive subtotal when available, approved versus paid verified USD affiliate commission, product and checkout campaign attribution, six actual cost categories and source reconciliation. Reviewed operating contribution is withheld for open months, unknown subtotals, incomplete/capped samples, unresolved commission evidence or unreviewed cost records. This is not audited accounting profit; refunded/disputed orders are excluded in full and prior-period adjustments must be reconciled manually. No automated financial commitments.

## Admin and verification
Admin > Organic Traffic > Owned asset growth studio. Nine authenticated API endpoints use existing database/admin guards and Vercel generic routing. Scheduled release watch is off until explicitly enabled. Test suite includes fixture releases, duplicate handling, two digital product files/entitlements, profit reconciliation and route guards. Run npm run lint, npm run build and relevant existing regression suites. Verify authenticated preview, source network access, Stripe test mode, actual delivery, cron authentication, Firestore data, SEO routes and reporting before release. GitHub CI previously failed with unavailable logs and Vercel reported an account-level deployment block. No production merge or deployment until verification passes.


## Follow-up integration: reviewed research intake and financial provenance
- Launch Watch now registers reviewed release signals directly as commercial research candidates. It preserves the original release URL, version, date and notes into the content brief. Registration does not assert demand, affiliate approval or permission to publish.
- Stored competitor and affiliate SERP results can be reviewed directly in the growth workspace. The owner must provide original notes, and affiliate discoveries require a separately confirmed official programme URL. Duplicate review transactions are prevented. Competitor intake never invents volume or difficulty.
- Commercial readiness now requires fresh positive volume and competitor evidence for the same market; existing GSC page coverage still leads to review rather than duplication.
- Weekly revenue, monthly contribution and growth diagnostics share live Stripe session ID and integer-cent validation. Missing IDs and test-mode rows are excluded. Weekly reporting and growth diagnostics use actual Firestore reads rather than local development fallback. Capped and unavailable data must not be interpreted as complete reporting.
- New fixture tests cover review rejection, official offer URL confirmation, market alignment, source retention and exclusion of missing/test order IDs. Full repository CI and authenticated end-to-end verification remain required.


## P0/P1 operational hardening
- CI uses Node 22 and independent typecheck, regression and production-build jobs plus the required aggregate verify gate. Built server smoke checks run against a credential-free local bundle. No tests are bypassed. CI run 455 reported failure for all three independent jobs; the job log API returned BlobNotFound for each. Local git clone was unavailable due to DNS/network restrictions. No full build pass is claimed.
- Readiness tab checks Firestore reads and non-sensitive Stripe, SMTP, cron, DataForSEO, Pinterest, X, affiliate approval and Search Console configuration. A configured credential is not verified provider connectivity.
- Marketing sequences and newsletters require explicit consent; weekly newsletters require opt-in enablement. Durable per-recipient/step or recipient/week claims prevent automatic retry after ambiguous SMTP results. SMTP acceptance is not delivery. Review reconciliation-required claims manually. Existing legacy leads without recorded explicit consent are excluded from marketing.
- Scheduler uses a Firestore ownership-token lease; secrets accepted via headers rather than query parameters. Local isolated guard tests passed (consent, secret comparison, lease ownership and duplicate claims). Full Firestore integration remains untested.
- Pinterest: configure PINTEREST_ACCESS_TOKEN, PINTEREST_BOARD_ID and PINTEREST_ACCOUNT in server-side environment. Review actual public first-party PNG/JPEG, title, description and alt text. The backend verifies board ownership, checks published article and destination, reserves the draft and records a confirmed Pin ID or reconciliation-required status. No automatic posts, image generation or live provider calls were made.
- Stripe: persist a reversal record per payment intent even when refund/dispute arrives before checkout-completed event. Late completion cannot restore paid status; delivery rejects recorded reversals. Regression fixture added. Test-mode end-to-end checkout and delivery still require a working preview and test credentials.
- Deployment: Vercel continues to return account deployment blocked. No production merge, charge, customer message, affiliate approval, or public Pin was made. Resolve account restriction in Vercel and obtain passing CI before release.
