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
