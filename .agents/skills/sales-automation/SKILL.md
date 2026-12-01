---
name: sales-automation
description: Review and improve consent-aware acquisition, lead nurture, payment, fulfilment, customer follow-up and actual revenue reporting in the existing site.
---
# Workflow
1. Inspect server.ts, server/leadDeliveryQueue.ts, server/launchNurture.ts, server/trafficAutopilot.ts, server/revenueAutopilot.ts, admin revenue views and cron configuration.
2. Map free acquisition → requested delivery → optional opt-in → education → relevant offer → provider click or verified checkout → fulfilment → reconciliation. Each boundary needs a real success/failure state. Missing configuration is unavailable, not a success or zero.
3. Keep transactional delivery distinct from promotional email. Preserve explicit consent, suppression, unsubscribe, rate limits, claims and sequence idempotency. Never silently restart or skip a sequence, and never send to nonconsenting leads. Retry only safely classified failures.
4. Reuse existing daily scheduler and controls. Queue drafts with deterministic IDs, review before public social posts. Use approved first-party destinations and merchant eligibility. No mass outreach or automatic external spending.
5. Verify Stripe in a sandbox, webhook signature, paid session status and protected downloads; never accept a return URL alone as proof. Use approved/payout records for commissions, not click estimates. Keep costs and refund/dispute state visible.
6. Report actual operational blockers, next actions and evidence. No background success claims without heartbeat, ledger or provider confirmation. A code commit is not an operating sales system.
