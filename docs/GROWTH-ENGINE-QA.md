# Growth engine release QA / verification register

**Scope:** Growth Intelligence, Search Console report completeness, standalone Learn tracking and measurable conversion funnel improvements.

## Implemented in this growth release

- Admin-authenticated, read-only GET /api/growth-intelligence/overview — no new Vercel function or additional cron.
- 28-day first-party revenue/traffic diagnostic view, with event caps and unverified fields identified.
- GSC separate summary totals, page-level rows and the existing query/page opportunity backlog; independently unavailable fields stay null.
- Consent-aware Learn page analytics using the existing /api/track-pageview endpoint.
- Native consent choice consistent with existing site's localStorage cookie-consent preference.
- A relevant free calculator CTA on each Learn playbook before affiliate offers.
- Read-only 100K growth milestone tracker with observed lower-bound labeling.
- Regression tests for monetary reporting, tracking consent, API auth route and missing GSC state.

## Required evidence prior to declaring success

- Vercel test:launch, build and TypeScript check pass.
- Public URLs return 200 and expected content types: /sitemap.xml (XML), /learn (HTML), one /learn/:slug (HTML), /feed.xml and /pinterest-feed.xml (RSS).
- /organic-tracking.js returns 200 with JavaScript content.
- /api/revenue/status and /api/affiliate-os/ping still work.
- Unauthenticated /api/growth-intelligence/overview is denied; signed-in admin sees a measured, source-labeled report.
- After clicking Accept on a Learn page, one first-party event is recorded; Decline does not send analytics.
- Search Console connection state is shown accurately: cached connection is not implied to be live when stale.
- Merchant approval and payment data are never created or altered by growth overview reads.
- Missing merchant approval must not be described as a verified commission stream.
- Firestore reads and scheduled jobs remain bounded.

## Limitations and owner-required validation

- Search Console property access requires an authorized Google owner granting the service account read access.
- GA4 organic-session totals and indexed-page counts are unavailable without their dedicated verified connectors; do not equate them with first-party samples.
- Merchant network approval requires evidence from each actual partner network.
- A checkoutReady flag is not proof of a completed product purchase.
- No content or distribution asset should be represented as published by these diagnostics.
- The 100K pageview objective is long term and cannot be guaranteed by deployment.
