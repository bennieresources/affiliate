# Digital product catalog and affiliate partner activation

## Actual deliverables
- Free: /free-pod-resources — three complete starter ZIPs already present.
- $29: /products/etsy-pod-pricing — seven editable Excel/CSV sheets, detailed guide.
- $39: /products/pod-pinterest-system — seven sheets, 24 Pin concepts, 30-day calendar, QA and attribution.
- $49: /products/pod-launch-qa — eight sheets including 35 launch checks and support scripts.
- $79: /toolkit — existing complete 24-sheet operating kit.
- Services: /services — existing fixed-scope offers.

Every Stripe Checkout session must be verified against the server-selected product and price, with downloads limited to that SKU. Existing signature, Neon Postgres, refund and dispute checks remain in place.

## Affiliate candidates (no false approvals)
1. EverBee: https://www.everbee.io/affiliates — Etsy product research, published 30% recurring up to 12 months.
2. eRank: https://erank.com/affiliate — Etsy SEO, published 30% recurring up to 12 months.
3. Kittl: https://www.kittl.com/partners/affiliates — POD designs, advertised 30–50% for first 3 monthly or first annual payment.
4. Creative Fabrica: https://www.creativefabrica.com/affiliates/ — fonts/design assets, published 25% on first-year subscription and individual sales.
5. Gelato: https://www.gelato.com/affiliates — fulfillment alternative, up to 12% for 12 months of eligible print sales.

Verify country requirements, merchant approval and licensing. Tools directory links to official sites when no validated partner program is configured. Never invent tracking URLs or credentials.

## Required launch verification
1. GitHub CI passes and final Vercel production commit is READY.
2. /api/revenue/status?productId=... reflects Stripe and Neon Postgres readiness.
3. Authorized test checkout for each SKU, signed webhook, receipt, protected ZIP/XLSX; a $29 purchase must not unlock $79 assets.
4. Verify refunds and disputes deny access, and marketing consent remains opt-in.
5. Inspect all 7/7/8 sheet formulas in Excel with real local fee schedules before promotional claims.
6. Verify live conversion tracking and payouts. Do not forecast income from outbound clicks.
7. Do not auto-apply to merchant programs or publish spam; create genuine content with substantiated claims.