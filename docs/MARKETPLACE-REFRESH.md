# Marketplace refresh — first integrated release
- New discovery homepage, query/category directory entry, reusable product cards, responsive marketplace styling, quick goal finder, side-by-side comparison, product decision summaries, static homepage alignment.
- Existing program registry, URLs, admin, partner API and analytics are retained. Merchant links use the existing status and attribution mechanisms; no new affiliate approvals or discounts asserted.
- Monograms are intentionally used instead of unlicensed or externally hosted logos. The finder is goal-based, not a validated price/feature matching engine.
- Follow-on scope: verified product screenshots, expanded editorial CRM/AI catalogue, verified offers, multi-product comparison and recommendation rules, SEO landing pages and automated accessibility/conversion tests.
- Release gate: run existing CI once, visually validate desktop/mobile and check merchant redirects before production merge.

## Brand alignment
The independently chosen green palette is superseded by the existing Bennie Studio public brand source (`bennietayhh/bennietay-studio/src/styles/publicBrand.css`, main commit 895c40b5d8c8df07e2c52b81f01ca747fa50a0b5). Use the cobalt accent #1741ed, off-white #f8f8f5, ink #141821, muted #526071, border #dfe2ea, soft accent #e9edff and dark #0b1020. Geist/Inter typography and cobalt B mark match the Studio public chrome. Public palette tokens live in the Resources stylesheet; static fallback and organic CSS are aligned as well. Product-specific identity, semantic success/error colors, admin and existing affiliate routing remain untouched. Apex live computed styles could not be captured; verify actual desktop/mobile parity before merge. Do not introduce a separate Resources brand palette.

## Integrated marketplace extension
- 25 editorial profiles and 9 categories; no new merchant approval or commission assertions. Primary partner campaign routes remain in the existing verified comparison workflow.
- Search and category filters, free-entry investigation filter, comparison basket (up to four), quote-aware finder, stack costing, reviews, pricing checklists, alternatives and category routes. Existing provider guides stay canonical at their existing paths and are linked rather than replaced. New pages are prerendered and included in sitemap only if built; empty deals and query comparison pages are noindex.
- Offers use an empty owner-maintained evidence registry until actual verified terms and dates are provided; expiry and merchant-domain validation prevent stale/unverified offers. No live deal ingestion or admin UI claimed.
- Provider plan labels are research hypotheses, not verified current pricing; no current price amount is assumed. Quotes are supplied by users and unknown prices never pass a budget cap.
- Consent-gated finder completion telemetry and distinct affiliate/ordinary outbound events. No invented ratings or screenshots. Official provider links are included; original screenshots/logo rights still require owner verification.
- Run npm run test:marketplace, npm run lint, npm run test:launch and npm run build, then desktop/mobile and real referral verification before production.

### Closure corrections
- Owner-managed offers now persist in a separate Firestore collection via authenticated admin endpoints; public results are filtered by expiry and verified status, with private evidence stripped. No offer was created or activated. Primary partner actions read the existing direct-referral endpoint and fall back to official sites.
- Duplicate review routes, query comparisons, thin pricing/alternatives/best pages and empty deals remain noindex until substantive editorial evidence is available. Existing canonical guides and indexed category pages are preserved. Provider brand assets require permission/provenance and live visual QA before replacing monograms.
- GitHub CI run 46342810512 reported failure; logs and step summaries were unavailable. No production merge is authorized by this result.

### Release hardening
- Fixed literal backslash regular expressions in catalogue search and official merchant-domain checks; added multi-token, host alias, hostile URL, invalid budget and expiry-boundary tests.
- Added a typed declaration for the shared JS module, URL normalization, query-aware browser history, keyboard search dialog focus/Enter handling, comparison selection limits, expiring offer display, periodic partner refresh and small-screen safeguards.
- Latest historical CI run completed in approximately five seconds with no available logs or step summaries; base main also failed before the refresh. Combined Vercel status links to the deployment-account-blocked help page. Do not bypass either release gate; resolve the account-level restriction and run the existing checks once on the final commit.

### Entry-bundle performance pass
- All non-home views, search and admin authentication are dynamic imports; calculator definitions are separated from the interactive view. Existing guide route detection is preserved.
- Shared public shell uses short CSS transitions rather than eager Motion and GSAP. Firebase auth is imported only for authenticated operations. Existing route-specific animation libraries remain available when needed.
- Production builds report and enforce a 500 KB entry JS ceiling, 220 KB gzip initial static JS ceiling and 40 KB gzip initial CSS ceiling; manifest asserts heavy routes are dynamic and not part of the initial dependency closure. These are engineering budgets, not measured Lighthouse scores.
- A per-route error boundary and accessible loading state cover chunk loading failure, while existing static prerender pages and metadata remain unchanged.

- First measured build: 156,123 bytes entry; 350,375 bytes combined initial JavaScript; 108,341 bytes gzip. The initial bundle budget passed. The build stopped because the manifest test assumed an optional isDynamicEntry field for AdminView. Updated the test to verify actual emitted files, entry reachability and absence from the eager closure. Reintroduced a separate chart chunk to reduce the 543 KB admin-only chunk. CSS animation no longer retains transforms after completion.

### Consolidated pre-publication review
- Vercel latest prior deployment e9f2b8e compiled and failed only the original manifest assertion. 8fd1ceb has no deployment record; GitHub status links to Vercel account deployment block. Do not publish until the final commit is verified.
- Fixed missing calculator type export/import from the lazy-loading refactor. Added fail-closed refresh of standard and direct merchant links, offer pause/expiry polling, retained referral attribution for custom merchant slugs, and settings-ready rerendering.
- Added actual Rollup output graph to verify lazy module membership and entry dependency closure rather than brittle manifest source keys; enforce all emitted JS chunks below 500 KB, plus existing gzip budgets. Static marketplace pages are escaped and use WebPage schema. Added 101-route prerender checks, route and unauthorized endpoint smoke tests, and one consolidated npm run verify:release command. The latter is the pre-production gate, not a substitute for browser and actual merchant attribution checks.
- Real promotions, merchant approvals, editorial evidence, permitted product imagery, and actual dashboard attribution are external inputs; no fabricated ratings, claims or offers. Production remains unchanged pending full test results and account availability.

### Final release gate
Vercel now executes the full verify:release command (standalone typecheck, existing build and post-build smoke checks) before serving any deployment. The POD calculator regression checks the actual homepage link instead of obsolete wording. Do not merge on a failed preview. Production-only Firestore credentials remain isolated from preview; verify production read-only endpoints after deployment.

### TypeScript release fix
The first full verification in the current production-owning workspace failed at tsc with 10 diagnostics. React and React DOM lacked official declarations. Pin React 19.2-compatible declarations and their csstype dependency with integrity entries from the established sibling project's lockfile. Narrow launch-watch result unions in tests and explicitly type focus-trap elements. Keep the full TypeScript release gate enabled. No production release until the corrected build is verified.

The second typecheck confirmed the original ten diagnostics were eliminated and uncovered five pre-existing AdminView diagnostics now that React is properly typed. Added the optional sender-name field to SiteSettings and replaced untyped Map inference with a typed lead-magnet map. Retain compiler and post-build release checks.
