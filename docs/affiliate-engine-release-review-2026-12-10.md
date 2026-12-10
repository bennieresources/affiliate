# Affiliate Intelligence Engine — P0–P10 source review

Branch: affiliate-engine-budget-20261210. PR #84. Production remains unchanged.
No new paid provider calls, subscriptions, live database writes, manual deployments or CI reruns were performed for this implementation.

## Scope and acceptance criteria

| Phase | Source implementation | Remaining acceptance |
|---|---|---|
| P0 | Existing React/Vite/Express, Firebase, Vercel and editorial bridge inspected; no duplicate platform or database migration | Full release build and preview health |
| P1 | Existing affiliate registry, contract and approval controls; ClickFunnels onboarding integrated; editor supports active existing programs | Owner confirmation of each merchant's terms and valid tracking link; actual account acceptance and referral configuration pending |
| P2 | Existing GSC and evidence-import research, paid keyword/SERP opt-in with cadence caps | Verify credentials and real evidence; shared $10 monthly app reservation ceiling implemented; provider-level invoice ceiling must be configured independently |
| P3 | Deterministic five-topic cluster builder, eight merchants, duplicate filtering, research gates | Validate actual coverage and keyword evidence; generated hypotheses are not articles |
| P4 | Gemini request/model/input/output constraints, atomic daily/monthly budget and per-article lease, usage report, stale work-item guard | Run mocked and authenticated preview checks; verify provider price and API key isolation; no live paid request needed |
| P5 | QA requires two distinct valid HTTPS source paths, no verification placeholders, explicit approval and repeat QA before automatic publishing | Manual factual/source/rights review; QA is not independent fact verification |
| P6 | Existing CMS scheduler, immutable revision history, preview; historical snapshot can be loaded without writing, then saved as a new revision under current review checks | Test live-page restoration and stale revision rejection in isolated preview; verify scheduler and editorial bridge cutover mode |
| P7 | Existing conversion tooling plus 30-day page/merchant/CTA attribution, strict matching, duplicate and bot exclusions, partial-data rate suppression, CTA test candidate indicator | Verify real events, attribution coverage and existing experiment activation; no new experiment activated |
| P8 | Existing revenue/profit reporting plus separate known AI token-cost estimate, unknown usage counts and reserved budgets | Reconcile provider invoices; no automatic deduction or actual profit claim |
| P9 | Published article metadata and merchant freshness findings, stored first-party crawl HTTP/SEO findings, non-destructive discovery; no new network calls | Live source/price validation and crawl refresh when approved; no automatic repairs |
| P10 | Owner-confirmed registration of up to three evidence-ready merchant clusters, at most fifteen hypotheses; existing editorial and research gates reused | Verify qualified merchants, caps and deduplication in preview; no automatic paid generation or publishing |

## AI budget

$10 monthly / $1 daily application-level reservation ceilings; 150 requests per month / 10 per day; $0.03 per attempt. Effective maximum reserved amounts $4.50 per month / $0.30 per day. UTC windows. Failed or ambiguous requests retain reservations. Current rates are estimates, not provider invoices. Other apps, external SEO APIs, infrastructure and tax are outside this ledger. Optional DataForSEO uses its own $10 monthly reservation ledger and explicit re-opt-in. No additional paid requests are authorized by this change. Keep provider budget/quotas independently configured.

## Release checklist (run after GitHub Actions limits are resolved)

1. Review PR diff, resolve branch conflicts without overwriting main, then run npm run test:ai-budget, npm run test:affiliate-growth-operations, npm run test:affiliate-os, npm run verify:release.
2. Verify preview authentication, read-only reporting, absent/capped/error data states, merchant permissions, batch limit and zero-external-request cluster registration.
3. Exercise draft reservation concurrency with mock provider; inspect cost ledger and kill switches. Check editor source deduplication, stale revision rejection, preview, approval and rollback via new revision. Use isolated test data.
4. Verify actual attribution and financial reconciliation, source crawl report, cron behavior, paid provider opt-in and production configuration. Record actual ClickFunnels approval and configure its referral before promotion.
5. Merge and deploy only after acceptance, with separate authorization. Do not bypass release checks or account limits.

Source code is committed, but the release is not verified. Existing CI and Vercel restrictions are unresolved. No claim of end-to-end completion or live traffic/revenue is made.
