# OpenAI + manually managed affiliate offer publishing

## Safety / release
- This is a preview-only source change until CI, smoke tests, admin integration and actual merchant compliance are verified.
- Do not promote a build with a failed required check.
- Never place an API key in GitHub, the client code or an admin text field. Set OPENAI_API_KEY as a server-side secret in Vercel; optional OPENAI_MODEL (default gpt-4.1-mini).
- OpenAI Responses API uses strict JSON Schema for editorial drafts, store:false, 45s timeout. API responses are drafts and are not factual verification.
- Keep publishing and automatic refresh feature modes OFF initially.

## Operator workflow
1. Go to Admin → Affiliate Tools. Save a valid approved offer, official website URL, description, and affiliate tracking URL.
2. Enter supporting source references in the Editorial Research Sources field (Label | HTTPS URL). Do not enter invented sources.
3. Select **Publish a public offer overview**; only explicitly opted-in and valid offers appear at /offers/:slug and in the /offers index.
4. In Admin → Dedicated Programs, use **Plan content** to create four deduplicated brief records. This never publishes articles, calls OpenAI or sends outreach.
5. Optionally select **OpenAI research** first; this makes a paid web-search API request and adds cited source candidates for review. Then choose **Generate OpenAI draft**. The OpenAI server secret and ASSIST mode must be enabled.
6. Review the generated draft in Admin → Organic Traffic; independently verify product facts, dates, sources, pricing, comparisons, affiliate authorization, and image rights.
7. Fix all [VERIFY:] markers; supply at least two distinct HTTPS editorial sources. QA rejects unverified markers and missing sources even when structural points would otherwise pass.
8. Approve and schedule through Organic Traffic. The configured daily cron publishes only approved, due content.
9. Verify each new page, sitemap entry, related links, tracked /go/:slug redirect, actual click record and provider-side attribution.

## Scope
- Existing SPA and organic publisher remain; /offers uses the same first-party organic.css design tokens as /learn and is server rendered.
- Merchant claims and sources are manually supplied and checked; a generated article is not live research.
- Offer slugs are never auto-indexed until manually opted in.
- This does NOT activate Stripe, email campaigns, social accounts, commission postbacks or production deployments.
- The existing /tools featured six-program section is retained; newly curated offers appear as a separate section.
- Existing revenue and Search Console statistics remain source-of-truth; no synthetic conversions or keyword demand.

## Verification
npm run lint
npm run test:offers
npm run test:openai
npm run test:affiliate-os
npm run build

Reconcile the production feature branch with main separately; do not force-push main while historic PRs are open. CI must pass on the exact reviewed commit before promotion.

## Monthly AI spend guard (UTC, USD)
- **Default is PAUSED with a $5 monthly limit preset.** No research or drafting request can reach OpenAI until the budget is explicitly enabled in Admin → Settings → OpenAI Budget.
- Every outgoing OpenAI API request reserves a worst-case allowance in a SERIALIZABLE Neon transaction. Concurrent requests cannot claim the same remaining funds.
- Model allowlist is gpt-4.1-mini ONLY. Pricing assumptions are pinned in `server/aiBudget.ts` and must be reviewed before changing the model.
- Single web search tool call max per research request, bounded 2800 output tokens. Drafts have 4500 output tokens max. Prompts are bounded at 24 KB UTF-8.
- Successes settle using response token usage and conservatively priced web-search charges. Requests that timeout or lack trustworthy usage KEEP their reservation as unconfirmed (do not automatically refund uncertain provider usage).
- The budget uses a UTC calendar month; prior months remain in separate immutable accounting buckets. Disabling halts new work; decreases below spent + reserved are rejected.
- This budget is an application-side limit, not OpenAI's invoice or a cap on other projects using the same key. Configure an independent spend/usage control in the OpenAI project.
- No key entered in admin: the secret remains server-side in Vercel. API calls never trigger when Neon budget ledger is unavailable.
