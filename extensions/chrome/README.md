# Bennie Resource Intelligence — private Chrome extension (P11–P20)

Version 0.1.0. Source-only implementation on PR #84. Not installed, tested, or deployed yet. Do not pair against the live website until the corresponding server and admin release has passed acceptance.

## Install after release verification

1. Clone/download the approved repository revision. Run `npm run package:resource-extension` if a ZIP is needed. The output is in `work/resource-extension/`; no secret or configuration file is included. Alternatively use the `extensions/chrome` source directory directly.
2. In Chrome, visit `chrome://extensions`, enable Developer mode, choose Load unpacked and select the source directory (or extracted ZIP). No Chrome Web Store account is required for this private installation.
3. Log into the existing admin, open Affiliate OS → Browser extension, and generate a one-time pairing code. Paste it into the popup within 5 minutes. Device sessions expire after 30 days. Revoke from the admin or disconnect in the popup. Set RESOURCE_EXTENSION_DISABLED=1 to stop extension authentication/pairing.
4. On an authorized product or offer detail page, click Capture active page, review/edit fields, and explicitly confirm saving. Capture is never automatic; no browsing history, background tab scanning, forms, cookies, hidden data or full HTML are collected. Query strings and fragments are removed, so some marketplace links may need manual identification in notes.
5. Research tab: assess saved observations against existing commercial research, register supported merchant campaign hypotheses, or queue already evidence-ready briefs. Review competitor gaps in the admin inbox before importing. The original source remains an unverified observation until reviewed; manual review is not independent verification.
6. Monitor: inspect aggregate campaign status, attributable merchant revenue, AI reservations, known estimated token costs, SEO reservations. No paid requests are made by extension actions. Use the existing admin to configure approved referral destinations, approve content, run paid keyword research, generate drafts and publish.

## Supported capture adapters
- General HTTPS websites: title, description, headings, visible outgoing destination paths (parameters stripped).
- ClickBank, WarriorPlus, JVZoo, Digistore24, PartnerStack, Impact, Awin and CJ: bounded visible label extraction on the selected offer detail page. Missing fields remain blank; manual correction is supported. There is no full-marketplace crawling, automated account login, private endpoint integration, or guarantee that every current marketplace layout is recognized.
- Etsy: visible price, displayed rating/seller where selectors match; listing research is not proof of digital format, verified sales, or demand. Amazon: visible price, rating/review count and book format where displayed. Product Hunt and AppSumo use generic page capture.
- Eight existing campaign merchants: ClickFunnels, Systeme.io, HighLevel, Hostinger, Shopify, Printify, Make and MailerLite. Other offers can be stored unassigned; merchant onboarding is managed in admin.
- Competitor capture: headings and destinations plus original owner notes. Reviewed competitor evidence imports with null volume, difficulty and CPC; independent search evidence is still required. Existing opportunity scores are reused; new unsupported queries are unscored.

## Permissions / safety
Manifest V3; activeTab, scripting, storage; sole persistent host permission is https://resources.bennietay.com/*. Popup-only execution, no remote code or persistent content scripts. Tokens are random, hashed at rest on the server, never used as general Firebase admin tokens; authenticated admin membership is rechecked on each scoped request. Local token storage is restricted to trusted extension contexts. Max 10 active devices per owner, 30 captures and 20 campaign actions per UTC day. Never capture private customer/account data or pages without permission. No auto affiliate link rewriting, cookie injection, scraping bypass or fabricated earnings. Existing admin and Firestore access policies remain in place. Provider credentials stay server-side.

## Deferred acceptance checklist
Run `npm run test:resource-extension`, `npm run verify:release`, and package command after CI restrictions clear. In isolated preview, verify token expiry, one-use pairing, revoke and admin membership removal, scope separation, rate caps and per-owner data access. Test real Chrome activeTab permission and host/CSP request behavior, and representative authorized marketplace layouts, Etsy and Amazon; use manual fields when selectors miss. Test capture/edit, duplicates, evidence import, campaign gating, brief queue, monitoring, and ZIP extraction. Confirm that no paid requests or auto-publication occur. Review privacy and merchant terms before broader distribution. Production stays unchanged until separate release approval.
