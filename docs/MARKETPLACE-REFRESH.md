# Marketplace refresh — first integrated release
- New discovery homepage, query/category directory entry, reusable product cards, responsive marketplace styling, quick goal finder, side-by-side comparison, product decision summaries, static homepage alignment.
- Existing program registry, URLs, admin, partner API and analytics are retained. Merchant links use the existing status and attribution mechanisms; no new affiliate approvals or discounts asserted.
- Monograms are intentionally used instead of unlicensed or externally hosted logos. The finder is goal-based, not a validated price/feature matching engine.
- Follow-on scope: verified product screenshots, expanded editorial CRM/AI catalogue, verified offers, multi-product comparison and recommendation rules, SEO landing pages and automated accessibility/conversion tests.
- Release gate: run existing CI once, visually validate desktop/mobile and check merchant redirects before production merge.

## Brand alignment
The independently chosen green palette is superseded by the existing Bennie Studio public brand source (`bennietayhh/bennietay-studio/src/styles/publicBrand.css`, main commit 895c40b5d8c8df07e2c52b81f01ca747fa50a0b5). Use the cobalt accent #1741ed, off-white #f8f8f5, ink #141821, muted #526071, border #dfe2ea, soft accent #e9edff and dark #0b1020. Geist/Inter typography and cobalt B mark match the Studio public chrome. Public palette tokens live in the Resources stylesheet; static fallback and organic CSS are aligned as well. Product-specific identity, semantic success/error colors, admin and existing affiliate routing remain untouched. Apex live computed styles could not be captured; verify actual desktop/mobile parity before merge. Do not introduce a separate Resources brand palette.
