# 100K monthly organic pageviews — execution roadmap

**North star:** 100,000 legitimate organic pageviews in a rolling 28–30-day window. This is a goal, not a forecast or promise. Search Console impressions, search clicks, organic sessions, pageviews, affiliate clicks, verified revenue and profit must be separately reported.

## Milestone gates (not invented delivery dates)

| Gate | Traffic condition | Revenue condition | Action |
|---|---|---|---|
| Baseline | GSC connected; actual page/keyword data; consent-aware tracking | merchant approvals and checkout validated | repair measurement, refresh 5 existing pages |
| 10K | 10,000 verified monthly organic pageviews | at least one attributable, verified non-test conversion | double down on useful demonstrated topics |
| 25K | 25,000 verified monthly organic pageviews | repeatable EPC and product conversion attribution | expand only top-performing content cluster |
| 50K | 50,000 verified monthly organic pageviews | transparent margin / revenue per qualified visit | improve UX and internal recirculation |
| 100K | 100,000 verified monthly organic pageviews | positive, durable unit economics | maintain winners, diversify distribution |

### First 30 days — repair and validate

- Verify live sitemap, Learn hub and published article status; monitor the 404 regression checks.
- Enable standalone Learn first-party tracking with the same explicit cookie-consent choice used by the React app.
- Confirm service account access to the correct GSC property. If not connected, report the precise setup blocker.
- Verify digital checkout and signed Stripe webhook with a real authorized transaction, including delivery/refund handling.
- Validate the real approved affiliate programs and correct disclosures.
- Use GSC to identify 5 existing pages with commercial intent and legitimate search demand; optimize those before creating net-new pages.
- Measure each page's organic search impressions, clicks and CTA activity.

### Days 31–60 — test high-intent improvements

- Improve evidence-based comparison pages and free financial calculators.
- Publish a small editorial-reviewed cohort (suggestion: no more than 5–8 genuinely differentiated pages).
- Link relevant calculators and buyer decision resources from Learn pages.
- Produce opted-in email and social distribution drafts; never claim they were posted unless authorized and confirmed.
- Evaluate early traffic and conversion data without declaring statistical winners from tiny samples.

### Days 61–90 — grow only observed winners

- Compare 28-day periods of actual GSC and event data, not hypothetical traffic.
- Refresh underperforming pages based on verified ranking/CTR.
- Build adjacent pages only when original information, clear intent and enough authority justify them.
- Measure revenue per affiliate click, per product order and per qualified organic session separately.
- Continue editorial approval and merchant compliance checks.

### Days 91–180 — scale conditionally

- Expand topic clusters with demonstrated search and commercial relevance.
- Improve mobile usability, interlinking, performance and free-to-paid funnels.
- Monitor stale pricing, commission eligibility, indexing regressions and conversion quality.
- Never mass-generate near-identical programmatic pages or manipulate clicks/views.

## Technical architecture already in use

- Existing organic cron publishes only reviewed/due articles and refreshes search snapshots.
- Existing Traffic Autopilot V1 prioritizes search opportunities; V2 prepares distribution and internal link suggestions.
- Existing Affiliate OS controls allow owners to pause or approve action modes.
- Growth intelligence is a read-only view across cached GSC, limited first-party telemetry, merchant approval metadata and reported USD revenue.
- The new growth dashboard does not bypass editorial gates, send unsolicited outreach or automate paid traffic.

## Decision policy

If GSC is missing or an opportunity has no verified demand, classify it as a research candidate, not a high-confidence publishing target. Focus on buyer usefulness and first verified revenue before volume. Review official Google Search Essentials and scaled-content guidance regularly.
