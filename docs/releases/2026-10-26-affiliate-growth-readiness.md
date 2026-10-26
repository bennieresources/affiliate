# Affiliate growth readiness release — 2026-10-26

## Scope

This release adds merchant approval integrity and low-volume search-opportunity review controls. Affiliate links are eligible for tracking only when a merchant has current structured approval evidence; search observations are labeled for manual review and do not authorize content edits or publication. Admin controls record approval changes and allow search observation mode/threshold selection. Public disclosure language no longer asserts a specific unverified partner relationship or hands-on testing.

This is a readiness and measurement foundation, not a complete revenue dashboard, full content opportunity map, automated experimentation system, or revenue guarantee.

## Production snapshot (read-only)

Observed in Neon production on 2026-10-26:

- 24 pageview records (latest update 2026-10-26) and 15 click records (latest update 2026-10-23).
- 6 published and 8 approved organic articles.
- Search Console connected; report had 15 query/page rows, 24 impressions, and 0 clicks.
- No query/page row met the 100-impression growth or 300-impression mature review threshold.
- Six merchant destinations were configured, but none had verified approval evidence.
- No recorded commission records or digital-product order records were present. Recorded revenue is therefore $0; this does not establish whether untracked revenue exists outside the database.

No production database writes or schema migrations were made.

## Release checks

- `npm run lint`
- `npm run test:ci-isolated`
- `npm run build` (includes Vite build, SEO prerender checks, and HTTP route smoke checks)

All passed in the release checkout. Build output includes existing large-chunk and Firebase admin-unconfigured warnings; the latter reflects absent test-environment credentials.

## Operational follow-up

1. Obtain and record approval evidence for each affiliate program before enabling tracked links.
2. Reconcile network statements with a commission record source before reporting revenue.
3. Collect more Search Console data; use low-volume observations as editorial review prompts, not automatic content actions.
4. Add CTA impression/funnel events if placement-level conversion analysis is required.
5. Review actual pages and partner relevance before prioritizing content changes.

## Rollback

Revert this PR to restore the previous application behavior. No database migration rollback is needed. Keep current production data untouched.

## Deployment gate

This PR is not a production deployment. Promote only after owner review of partner evidence, public disclosure, and the target deployment preview.
