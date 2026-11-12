# Bennie Tay Resources — revenue root-cause audit

**Status:** implementation-based audit. Updated 12 November 2026. This document distinguishes confirmed defects from hypotheses. It is **not** a verified Google Analytics or merchant-account earnings statement.

## Confirmed observations

1. **Discovery routing was broken before the preceding release.** The canonical sitemap, Learn hub, article URLs and RSS feeds returned HTTP 404 even though corresponding API handlers worked. The repair was deployed in commit 3f1d861, and direct production checks returned HTTP 200.
2. **Learn article pageviews were not captured by the React tracking flow.** Learn pages use server-generated HTML from server/organicEngine.ts instead of src/App.tsx, and the original HTML had no first-party tracker. This undercounts Learn content in first-party analytics; it does not prove Google Analytics is disconnected. The growth release adds a consent-respecting standalone tracker.
3. **GSC reporting was incomplete by construction.** server/trafficEngine.ts retrieved the first 50 query/page rows, which cannot be summed into a complete organic search total. The upgrade adds separate site-total and page-level queries. Missing responses remain unavailable.
4. **The previous admin snapshot had very low tracked sample size.** The November 11 Affiliate OS screen showed approximately 11 tracked pageviews, 7 affiliate clicks, 0 verified conversions and zero reported USD commission. These are historical sampled internal events, **not** verified total traffic or full merchant statements.
5. **Partner readiness needs confirmation.** The previous admin screen showed multiple configured affiliate destinations without documentary network approvals. A valid URL does not establish eligibility for attributed commissions.
6. **Revenue checkout configuration exists.** The public /api/revenue/status endpoint returned checkoutReady:true, but that does not prove a paid checkout, payment webhook, fulfillment or customer demand.

## Open items / unverified claims

- Google Search Console performance for resources.bennietay.com cannot be verified from the connected OpenSEO workspace, which only contains a SiteFoundry project. The app's internal service account integration may be connected; inspect the authenticated Growth dashboard after the next Search Check.
- Whether any transactions occurred outside the sampled Firestore ledger or in merchant dashboards is unknown.
- Organic sessions, GA4 active users, search index coverage, actual keyword volumes, referring domains and revenue per qualified visit remain unverified without corresponding account access.
- The observed lack of revenue may reflect limited acquisition, weak offers, merchant approval, attribution gaps or a combination; do not assign unsupported causation.

## Prioritized operational diagnoses

| Priority | Evidence-backed problem | Corrective action | State |
|---|---|---|---|
| P0 | Public discovery URLs returned 404 | Repair Vercel Express routing | Done / verified in production |
| P0 | Server-rendered Learn pageviews missing from first-party events | Add consent-aware first-party capture | Implemented in growth release; production verification required |
| P0 | Query/page sample mistaken for a search-wide total | Fetch independent GSC totals and pages, display unavailable if missing | Implemented in growth release |
| P1 | Merchant URLs have no verified approval evidence in historical snapshot | Audit partner network acceptance, identify accepted offers and monetize only authorized traffic | Owner/network action |
| P1 | Low measured affiliate-click sample | Improve pages with specific intent and validate the funnel | Requires first-party and Search Console baseline |
| P1 | Product checkout configured but no verified orders in historical sample | Complete an authorized real checkout/webhook/delivery verification; no fake sales | Manual test required |
| P2 | Search opportunities may overlap existing pages | Prioritize measured 4–20 positions and weak CTR; refresh before expanding | Growth engine update |
| P2 | Organic growth and revenue figures previously displayed in separate screens | Show source-specific 28-day acquisition and revenue readout | Growth dashboard added |

## Measurement rules

- GSC impressions are search appearances; GSC clicks are not site sessions or pageviews.
- First-party events are consent-dependent and limited by Firestore retrieval caps; treat observed organic pageviews as a lower bound.
- Approved commissions and paid commissions are separate metrics. Digital-product paid gross is not profit.
- A configured checkout is not a verified transaction.
- Treat blank or unavailable GSC/GA4 values as unavailable, never zero.
- Content production and distribution drafts are not evidence of ranking, publication, visitors or sales.

## Primary diagnostic questions for the next operating cycle

1. Is Search Console connected to exactly https://resources.bennietay.com/ and providing 28-day totals?
2. Which existing indexed pages have nontrivial impressions and position 4–20?
3. Which affiliate programs have actual acceptance and verified commissions?
4. Do organic readers use the new free calculators and affiliate CTAs?
5. Does the authorized digital checkout complete and record a paid USD order end to end?
6. Does the tracking sample include standalone Learn sessions after explicit cookie consent?
