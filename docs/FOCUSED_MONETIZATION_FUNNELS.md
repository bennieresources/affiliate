# Focused monetization routes and verification

Each public content page has one primary commercial next step.

| Source intent | Primary action | Revenue evidence |
|---|---|---|
| Homepage: product need | Select product | Verified Stripe payment in revenue_orders |
| Homepage: software need | Compare provider | Approved/paid commission in affiliate network |
| Calculator | $29 pricing workbook | Verified paid SKU, not CTA clicks |
| Free profit kit | $29 pricing workbook | Verified paid SKU |
| Free launch kit | $49 QA workbook | Verified paid SKU |
| Free Pinterest kit | $39 Pinterest workbook | Verified paid SKU |
| Product catalog | Specific workbook detail | Checkout followed by fulfilled receipt |
| Product detail / flagship | Buy that SKU | Paid Stripe session, protected download |
| Provider directory | Provider review / merchant visit | Network-confirmed commission |
| Provider detail | Safe owner-configured HTTPS referral redirect (or official site when unconfigured) | Network-confirmed commission |
| Pricing guide | Pricing workbook | Verified paid SKU |
| Provider and setup guides | Relevant provider | Network-confirmed commission |
| Services | Qualified enquiry | Real contract and payment, not lead form |

Do not falsely claim affiliate approval, merchant purchases, Stripe payouts, or resource email delivery. A successful `GET /api/revenue/status` proves routing, not a paid transaction. Preview may intentionally lack production keys.

## Production release gate
1. Commercial hosting plan compliant with provider terms.
2. Production environment credentials and Firestore read/write readiness.
3. Test-mode Stripe checkout, signed webhook, receipt and secure ZIP; then authorized live-mode small transaction and refund checks.
4. Test free lead POST, grant validation, SMTP delivery and suppression/unsubscribe.
5. Confirm actual owner-configured HTTPS partner URLs redirect successfully, preserve pre-existing sub-ID parameters, respect manual pause and fall back to the official merchant site when unconfigured. Compare network-reported commission to recorded clicks; the app does not require separate approval paperwork.
6. Confirm events contain no email, raw Stripe session ID or grants.
7. Confirm correct checkout/affiliate CTA on mobile and desktop; monitor 4xx/5xx for each conversion route.

**Status (2 November 2026):** Latest PR #38 preview and CI passed, but this is not proof of enabled paid checkout. Production points to an earlier redesign commit. Commercial hosting eligibility, actual Stripe webhook delivery, Firestore/SMTP readiness, owner-configured network URLs and credentialed purchase/download testing remain release gates. See `MONETIZATION_FUNNEL_ROADMAP.md` for the checked deployment IDs and complete owner checklist. Do not mark this launch complete based on deployment readiness alone.
