# Automated POD Lead Magnet Delivery

## Visitor experience

Visitors choose one of the three free POD mini-kits on /free-pod-resources, /print-on-demand, or /toolkit. When they submit a valid email, the server persists a lead and creates a separate, unpredictable grant giving 30 days of access to one ZIP archive. The same-origin download is returned immediately. SMTP errors never remove the already available browser download.

**Delivery email is transactional**, not permission for further marketing. The promotional checkbox is separate and defaults to off. No automated educational follow-up occurs for a new free-kit subscriber unless `marketingConsent === true`.

## Delivery queue

Every free-kit signup creates an idempotent delivery job in Neon Postgres (`lead_delivery_jobs`), scoped by lead ID, kit, and UTC calendar day. A duplicate submission that day will not send duplicates. The job does not store the plaintext ZIP-download grant.

The request attempts immediate SMTP delivery when configured. A successful SMTP acceptance marks the job sent. A failure records only a sanitized SMTP error code and leaves the job pending, with delays of 15 minutes, one hour, four hours and one day. After five attempts it is marked failed for owner review. Each attempt creates a new 30-day grant, so stale links cannot be replayed from queue data.

Suppressed contacts do not receive mail. A transactional delivery is separate from consent to newsletters.

## Automation trigger

The existing authenticated Vercel `/api/scheduler` job (see `vercel.json`, daily at 03:00 UTC) now retries up to eight due free-kit emails **before** running expensive content and affiliate jobs. No additional third-party scheduler or cron is needed.

Admins can inspect SMTP configuration readiness and job counts in **Admin → Affiliate OS → Lead magnet delivery automation**. An admin-authorized retry button invokes `POST /api/lead-delivery/retry`; status is at `GET /api/lead-delivery/status`. Both endpoints require the existing Firebase admin authorization. SMTP passwords and recipient addresses are never returned in the status response.

## SMTP configuration

SMTP may be configured in the existing Admin Email Settings, or through Vercel production environment variables (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`). Admin settings take precedence. Use a reputable provider that authorizes your sending domain, validate SPF/DKIM/DMARC, and test one email to an account you own. Do not commit SMTP credentials to GitHub or paste them into chat.

The Vercel production variables checked during development included `CRON_SECRET` and Firebase settings but no visible `SMTP_*` entries. SMTP may still be configured in Neon Postgres admin settings; this has not been independently verified. **Until a working SMTP account is connected, email jobs remain pending** and browser downloads are the only guaranteed delivery path.

## Opted-in education

Once opted in, leads receive three program-specific educational messages at day 1, 3, and 6 after signup. The scheduler checks the existing suppression and unsubscribe controls. The original system's other email sequences keep their own delay semantics.

## Testing

Run `node --import tsx scripts/test-lead-delivery-automation.ts` and full CI. The test covers real in-memory queue state, email failure, pending retry, duplicate prevention, SMTP not configured, suppression, hashed temporary grants, admin health counts, consent guards, email escaping, and front-end JSON request correctness.

Before claiming live activation, confirm the production domain targets the merged GitHub commit, test a free-kit signup with and without promotional consent, verify a received email and ZIP, and use the admin health panel to ensure the queue is processing. A passing CI build is not proof that external SMTP works.

## Known operational limits

An SMTP provider's acceptance does not guarantee final inbox placement. Scheduled jobs run daily, so outages may not be resolved immediately even when the backoff is 15 minutes. The admin retry button can process due jobs between schedules. Failed jobs after five attempts require owner review; they are not automatically resent forever. The first 100 pending jobs are read per run to avoid oversized Neon Postgres queries; scale and indexing should be reviewed if delivery volume regularly exceeds that.