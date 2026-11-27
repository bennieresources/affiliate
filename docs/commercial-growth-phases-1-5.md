# Commercial growth phases 1–5
## Objective
Build resources.bennietay.com as an owned affiliate and digital-product asset, not a website-builder SaaS.

## Phase 1: repository audit (source inspection, not production verification)
React/Vite app, Express API, Firestore-backed admin, Firebase authorization, Vercel static prerender and API routing. Existing: merchant runtime approval/configuration, redirects and attribution, product catalogue and payment readiness, organic publishing, editorial queue, GSC snapshot, growth diagnostics, consent controls. Reuse these rather than introduce duplicate ledgers. Production credentials, data and live checkout are not verified here. Previous CI failed without accessible logs; Vercel reported an account deployment block.

## Phase 2: free decision assets
New calculator hub and six calculators plus the existing POD and software stack calculators. All new rates are editable assumptions, not provider quotes. CSV exports, unique canonical metadata, static fallbacks and dynamic sitemap inclusion. No user calculator inputs sent to backend. Existing guides/products provide commercial destinations.

## Phases 3–5: commercial intelligence
Admin > Organic Traffic > Research before publishing. Add official offer discovery records; merchant approval remains authoritative in existing Affiliate OS. Seeded official URLs are public research leads only. Register custom content candidates, import 1–100 keyword evidence records as JSON, with market, date, source URL, optional metrics and competitor observations. GSC snapshot evidence is used only when fresh and first-party. Source values are never fabricated; no external paid API calls. Initial competitor observations show existing tools rather than asserting low competition.
Maximum scoring: intent 20, demand 25 (bounded logarithmic volume), competitor gap and difficulty 20, monetization 25, effort 10. A score is not a revenue forecast. Readiness requires positive recent demand, competitor research, and approved configured merchant with recorded evidence. Existing coverage redirects to improvement; paused/rejected programs cannot be queued. Review briefs in existing editorial queue; no automatic publication. Imported keyword data is owner supplied; human review required. Scan caps are visible and queueing stops when coverage is capped.

## Remaining validation
Run npm run lint, npm run build, npm run test:affiliate-os and npm run test:organic-engine. Verify routes in preview, authenticated admin, evidence import and queue workflows, crawler metadata, sitemap and commercial links. Do not merge/deploy until checks pass. OpenSEO returned five US keyword estimate rows out of 27 requested; these are seeded with their original source and date. Unreturned metrics remain unknown. Ahrefs and Semrush were unavailable; external provider automation is not integrated into the deployed app. Affiliate approval and actual revenue remain unverified. Automated external crawling and new-merchant onboarding beyond the existing supported editorial programs are not included; do not claim them as complete.
