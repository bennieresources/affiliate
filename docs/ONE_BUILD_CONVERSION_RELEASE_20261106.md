# Resources one-build conversion release — 2026-11-06

Base: exact production commit 0d9d843; Vercel team bennie5; project bennie-tay-resources.

Shipped: problem-based homepage, customer-first navigation, direct public excerpts from actual sample worksheets with HTML escaping and no paid-file exposure, relevant post-free-kit paths, consent-gated lead/download measurement, contact form fails closed if database is unavailable, keyboard accessibility and reduced motion, and a build-time source test.

Keep payment keys and approved affiliate destinations unchanged. Source commit does NOT configure external email sender credentials, merchant approval, Google Search Console, or Stripe production verification.

## Required external acceptance
- Configure SMTP in Admin Email Settings or Vercel, authenticate sending domain (SPF, DKIM, DMARC), test with owner-owned email, verify retries, opt-in/out and suppression before enabling nurture.
- Verify controlled Stripe TEST mode checkout for $29/$39/$49/$79, webhooks, receipt, refunds, disputes, and downloads; only enable live after explicit owner-controlled payments readiness.
- Verify persistence for /api/contact and /api/service-applications and avoid false successes if DB unavailable.
- Check mobile and desktop, keyboard navigation, actual receipt delivery, source attribution, GA4 consent, SEO and affiliate postbacks.
- Do not activate automated publishing or revenue features purely on source success.

Run `npm ci && npm run lint && npm run build`. Preserve last READY deployment for rollback.

## Contact inbox addendum
Contact messages are available only to authenticated admins under **Admin → Contact Inbox**, including unread/read/replied/archived status. This avoids silently losing leads when outbound SMTP is unavailable. Status changes do not send external messages.
