# Bennie Tay Resources

An automated affiliate content site for practical online-business, print-on-demand, ecommerce, and creator-tool workflows.

## What is automated

- Public content, comparison pages, calculators, lead magnets, and affiliate CTAs
- Cloaked affiliate redirects through `/go/:slug` and `/r/:slug`
- Server-side click attribution and conversion reconciliation
- Firestore-backed lead capture, nurture sequences, commissions, and analytics
- Admin portal at `/admin` protected by Firebase Authentication and a server-side email allowlist
- Vercel Cron-triggered nurture email delivery and decision-engine snapshots

## Local setup

1. Copy `.env.example` to `.env.local` and fill in server-side credentials.
2. Install dependencies with `npm install`.
3. Run `npm run dev`.
4. Run `npm run lint` and `npm run build` before release.

The local JSON data store is for development fallback only. Production must have working Firebase Admin credentials and Firestore access.

## Vercel deployment

Connect the GitHub repository to Vercel with the project root set to the repository root. Use the default build command (`npm run build`) and configure the server-side values from `.env.example` in Vercel Production and Preview environments as appropriate.

Set `CRON_SECRET` in Vercel. The scheduled `/api/scheduler` route accepts Vercel Cron authentication and will only run when Firebase Admin and Firestore are available.

Never commit `.env.local`, Firebase service-account JSON, `.server_data_store.json`, affiliate destination URLs, SMTP credentials, or webhook secrets.

## Affiliate intelligence campaign and AI controls

- In **Organic Traffic → Commercial intelligence**, use the topical campaign builder to register up to five research hypotheses for a supported merchant. It calls no paid provider; research, coverage and approved merchant requirements remain enforced by the existing queue.
- ClickFunnels is supported by the existing merchant onboarding and campaign builder; referral promotion remains disabled until the owner confirms permitted offers and configures an approved URL.
- In **Affiliate OS**, the AI expenditure panel reports UTC daily/monthly reserved spend and request counts. These are conservative reservations, not provider invoices.
- Default hard ceilings: $10/month, $1/day, 150 requests/month, 10/day; $0.03 reserved per attempt. Therefore effective reservation ceilings are $4.50/month and $0.30/day. Maximum prompt 24,000 UTF-8 bytes; max output 4,096 tokens; no grounding/tools/images; thinking disabled. Only Gemini 2.5 Flash and Flash-Lite allowed. Prices verified against Google Gemini Developer API pricing on 2026-12-10. Recheck before changing models or pricing.
- Reservations are atomic in Firestore and never refunded on ambiguous or failed calls. Provider usage metadata is retained per request. If the ledger fails, no provider call is sent. Set AFFILIATE_AI_DISABLED=1 or use existing kill switches to stop AI. These limits apply to this drafting entry point, not other projects sharing the API key or external keyword research.
- DataForSEO remains separately opt-in with weekly caps plus a shared $10/month reservation ceiling ($1 per request, max 10 requests/month). Existing opt-ins must be reconfirmed; unknown charges or a charge above the reservation pause further requests for the UTC month. Set PAID_SEO_DISABLED=1 to stop requests. Provider invoice limits must be set independently. No additional subscriptions required by this change.
- Run npm run test:ai-budget and npm run verify:release before merging. Test authenticated admin overview, campaign registration, quota rejection, editorial approval, and preview publishing on a non-production database. Do not spend live API credits just to test a release.

## Private browser extension (P11–P20)

See [extension setup, permissions and release checklist](extensions/chrome/README.md). The unpacked extension communicates only with the existing Resources API. Paid AI, keyword requests and publishing remain in the existing authenticated admin workflows and budgets. No separate subscription or embedded provider credential.
