---
name: commercial-release-qa
description: Validate the complete commercial journey and release without weakening controls.
---
# Workflow
1. Inspect PR head, current production SHA, CI and browser logs. Find the exact failed assertion or runtime error. Reproduce using the existing production test harness where possible.
2. Verify every changed journey: public page → interaction → tracked CTA → download or checkout → backend state → customer confirmation. Test failure paths, no credentials, no consent, suppressed lead, duplicate request and invalid/unpaid receipt as applicable.
3. Use npm ci, lint, verify:release and scripts/test-public-ui.mjs. Maintain the existing performance budgets. Fix the root cause, not the assertion or security policy.
4. Inspect browser screenshots at supported widths and ensure actual images and downloadable files render. Distinguish automated layout assertions from human visual review.
5. Preserve verified production until release checks succeed. Confirm Vercel project, deployment status and production alias before claiming release. Do not bypass a blocked deployment or adjust billing.
6. Report exact commit, check outcome, remaining external requirements and next commercial action. Do not invent successful transactions, sends or external postings.
