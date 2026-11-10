# Primary affiliate programme focus — 10 November 2026

Only two SaaS programmes are in the active monetisation roadmap: HighLevel and Systeme.io.

## Systeme.io
Owner-supplied tracked link:
https://systeme.io/?sa=sa0023338785d3aed46dc97caea2f27ba53731b15e

The Systeme.io help documentation confirms that ?sa= URLs on the bare systeme.io hostname are the intended affiliate format. The main comparison links directly to the exact owner-supplied destination with a disclosed referral label and a first-party click event. Do not add www to the destination and do not replace the existing affiliate ID. Merchant-side trial/purchase attribution has not been independently confirmed. Dashboard reporting is authoritative.

## HighLevel
Owner-confirmed referral URL (10 November 2026):
https://affiliate.gohighlevel.com?sref=ykdkpr0

The owner explicitly confirmed this URL is correct for their intended HighLevel affiliate promotion. The application now permits this **exact** URL as the default disclosed HighLevel CTA, without cloaking, rewriting parameters or admitting unknown affiliate-portal URLs.

This confirmation is a URL-owner statement, **not** independent evidence of a tracked paying customer or commission. Check whether the actual landing journey reaches the intended customer signup flow and verify referrals in HighLevel's Affiliate Portal.

An explicitly disabled HighLevel override in Admin > Affiliate OS continues to disable this default; administrators can enable a different verified customer campaign URL with evidence. Merchant payouts and account status remain merchant-controlled.

Primary sources:
https://help.systeme.io/article/162-how-the-systeme-io-affiliate-program-works
https://help.gohighlevel.com/support/solutions/articles/48001202637-how-to-use-affiliate-portal
https://www.gohighlevel.com/affiliate-policy/program-rules

## Portfolio
Hide Kit and beehiiv from the homepage, main software comparison, buyer-guide listing, static landing HTML and sitemap. Preserve the existing archival article as noindex for users of old links. Keep legacy POD resources available but secondary to the two recurring SaaS programmes.

## Acceptance
- Test Systeme.io signup attribution through the user affiliate dashboard using permitted methods.
- Verify the intended HighLevel campaign destination reaches a customer trial/signup, not an affiliate signup/login.
- Verify first-party click event and UTM context; do not report commission without a merchant-approved payout event.
- Check relevant current merchant copy and affiliate policies before publishing videos or paid campaigns.

## Direct HighLevel link setup in admin
A verified customer referral link can be entered in `/admin → Affiliate OS → Primary customer referral links`. This form requires a non-secret campaign approval reference and an explicit activation checkbox. The endpoint will not accept the affiliate portal domain. After saving, public `/api/public/primary-partners` exposes only the direct merchant URL for the comparison CTA and does not append third-party parameters.

## Launch verification checklist
The repository's `npm run test:launch` exercises 12 active guide entries, unique slugs, source links, scorecard presence, archive exclusion and the direct customer-link validator. Run it before every production build. For clicks and commissions, merchant dashboards remain authoritative.
