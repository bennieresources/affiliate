# Organic traffic operating system

## What runs automatically

- Vercel checks `/api/organic-cron` daily at 05:00 UTC (around 1 PM Malaysia time; Hobby has a one-hour scheduling window), separately from email automation. `CRON_SECRET` must exist in production. Requests without the bearer secret fail closed.
- At most one approved, due article publishes per UTC day. Neon transactions atomically enforce approval, revision, daily cap, publication and distribution-draft creation. Retries cannot create duplicate releases. Missed days catch up one article per day.
- Public `/learn` pages return complete HTML without requiring JavaScript. The library, related links, RSS and sitemap reflect published content automatically (up to two minutes of cache delay).
- Search Console checks the last approximately 28 days with a three-day lag. Top query/page opportunities become a deduplicated improvement queue. Missing permissions and empty results never turn into demo traffic. Older opportunity entries retain their last-seen date.
- Published articles create Pinterest caption drafts with UTM-tagged links. They are not posted automatically and need original images plus account scheduling.
- When `INDEXNOW_KEY` is configured in Vercel, each newly published playbook is submitted to IndexNow and `/indexnow-key.txt` proves key ownership. A missing key is reported as `not_configured`; it never creates traffic data.
- Each successful publication also sends one idempotent operator notification through the configured SMTP account to `adminNotifyEmail`. The message contains the live title, excerpt, article link, admin link, and affiliate disclosure. It does not broadcast to subscribers; subscriber communication remains governed by the separate weekly newsletter and lead sequences.
- Lead-magnet emails and form responses use `/download/:assetId` for the built-in assets. The endpoint records a first-party `lead_asset_events` event and the last downloaded asset on the lead before serving the file.

## Initial activation and ongoing use

In Admin → Organic Traffic, activate the six-week starter pack. It creates six original educational worksheets once, publishes the first due article, and schedules the rest weekly. Repeated activation preserves existing content and settings. No firsthand tests, earnings claims, paid API generation, or automated emails are included.

The starter pack is finite: after six releases the engine continues checking but needs more approved content. Use real query opportunities to improve existing pages first. For genuinely new reader needs, create a draft, research it, add original useful steps, cite supporting sources, check accuracy and rights, then approve and schedule. New editor-approved articles need 600+ words, four headings, two distinct sources, and a meaningful limitation or alternative. These remain minimum gates; the owner still reviews originality, usefulness, accuracy, and fit. Existing starter-pack records keep their original validation path and are not rewritten by this change.

Approved articles can be returned to draft. A published edit requires editorial confirmation and immediately updates the live page while preserving its publication timestamp. Slugs cannot be changed in the editor, avoiding accidental broken URLs. Publishing may be paused globally. Read the run log to distinguish a completed check from an actual new publication.

## Search Console setup

Verify `https://resources.bennietay.com/` (or select the matching domain property in the panel). Enable Search Console API on the service-account project and grant the displayed account read access (Restricted permission) to that exact verified property. Submit `https://resources.bennietay.com/sitemap.xml` once in Search Console. Subsequent sitemap content is automatic; indexing is Google's decision.

The server can use dedicated `GSC_CLIENT_EMAIL` + `GSC_PRIVATE_KEY`, or the existing Firebase service account when a dedicated pair is absent. Private keys never enter browser responses. Firebase authentication does not grant Search Console permission. The property must match exactly, including a URL-prefix trailing slash.

## Weekly owner review (20–30 minutes)

1. Check the run log and whether enough approved articles remain.
2. Check Search Console coverage, real queries and landing pages. A new site may have no data for some time; do not treat that as a reason to mass-publish.
3. Improve one page based on evidence. Avoid making several pages compete for the same query.
4. Reconcile resource visits, leads and affiliate commissions in the existing admin. Internal article links preserve article attribution as UTM content on entry to the resource page; downstream conversion attribution depends on the existing tracking implementation.
5. Review distribution drafts and add original visual assets before posting. No automated community spam, link purchases or bulk submissions.

## Monetization loop

1. Configure each partner destination under Admin → Tools. Public CTAs route through `/go/:slug`, which creates a click ID and attaches the network-specific sub-ID.
2. Capture a lead with a relevant worksheet. The immediate delivery link and later sequence emails route through tracked resource links and `/go/:slug` CTAs.
3. Configure the partner-network webhook or use the custom conversion postback. Approved/paid commissions reconcile to the original click and lead when the network returns the sub-ID.
4. Review confirmed revenue, EPC, RPV and service applications in Admin. Pending commissions remain separate from cash-realistic revenue.

The site can automate delivery, follow-up and attribution, but it cannot manufacture partner commissions. Affiliate URLs, network postbacks, SMTP credentials and real audience distribution remain external prerequisites.

## Verification

`npm run lint`, `node --import tsx scripts/test-organic-engine.ts`, `node --import tsx scripts/test-production-fixes.ts`, and `npm run build`.

The organic tests use a deterministic in-memory serialized transaction harness, not a Neon emulator. Live verification must additionally check authenticated activation, repeated run behavior, public source HTML, draft 404s, protected endpoints, sitemap/RSS and deployment cron configuration. Tests never invoke the email scheduler.

## Limits and next integrations

This is scheduled editorial publishing and a search feedback loop, not an unlimited autonomous writer or a promise of rankings, traffic or income. Articles route readers to existing program/resource pages; the owner supplies affiliate URLs. Search Console owner permission and social-account connections remain external prerequisites. No paid tools or advertising are enabled by this feature.

## Growth Engine V3 — search feedback, revenue relevance, and safe autonomy (2026-10-27)

The daily Vercel job now runs at **05:00 UTC**, after the 04:53 UTC scheduled seed-article time, avoiding a routine one-day publishing lag. Its owner-approved publication cap, duplicate-run guard, and pause switch are retained.

The engine records a growth-health snapshot plus idempotent review tasks. It audits published article age (120+ days), missing owner-reviewed social images, duplicated exact primary keywords, and low Search Console CTR **only after at least 100 measured impressions**. Reviews never silently rewrite source material, change canonical URLs, or falsely report crawling errors.

Search Console now queries two distinct, non-overlapping 14-day windows with an approximately three-day data lag. Site-wide summaries use separate date-dimension queries, not the limited top 50 query/page rows. Under 100 impressions in either period, the dashboard labels the comparison too small for confident inference. Failure in secondary trend queries leaves existing Search Console reporting available.

The Traffic Autopilot observes even one real GSC impression in early-stage mode with low confidence and review-only actions, instead of discarding observations on a new site. New content briefs still require at least 100 measured impressions. Speculative merchant-only review brief creation was removed to prevent duplicate affiliate pages and unsupported first-hand review claims.

Each published playbook includes a relevant, accurately priced digital-product CTA (pricing $29, Pinterest $39, launch QA $49, or integrated kit $79) and a free calculator link, with UTM attribution. No increased sales are asserted.

### What runs automatically versus what requires review

- **Automatic:** daily publishing of approved articles, GSC observation and comparison, XML sitemap/RSS, IndexNow notification when configured, contextual internal links, content-health tasks, product matching, click attribution, distribution-asset drafts.
- **Requires review:** new factual articles, updated vendor claims or prices, original social images, SEO title changes, new third-party partner contracts.
- **Requires connected accounts:** actual social posts and campaign email delivery. The distribution queue is not proof of posting.
- **Ranking limitation:** indexing and position are ultimately controlled by search engines. Google's Indexing API cannot be used for ordinary affiliate pages; IndexNow is not the Google Search indexing interface.
- **Measurement:** real Search Console impressions and clicks, first-party referral clicks, opted-in leads, paid digital-product orders and merchant-confirmed commissions. No synthetic growth forecasts.

### October 27 search-query hygiene and canonical links
Search Console records included owner `site:` operator checks and crawled internal links with UTM parameters. Site-operator checks are now excluded from the commercial query/page opportunity queue; measured aggregate search impressions are not rewritten or fabricated. The engine now uses clean internal links to playbooks, products, free calculators and services; inbound external campaigns can still use UTMs. Canonical tags remain self-referential. This prevents the resource recommendation engine from treating diagnostic searches as potential buyers or generating unnecessary parameterized crawl URLs.
