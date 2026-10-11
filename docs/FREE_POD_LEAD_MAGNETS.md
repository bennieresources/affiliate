# High-Value POD Lead Magnet Funnels

These three free ZIP downloads are working resources, not previews of an empty sales funnel.

1. POD Profit Starter: 3-sheet Excel model (contribution, discount test and real-cost proof), three CSV worksheets, and a 30-minute pricing clinic.
2. POD 7-Day Launch Plan: seven milestones, 35 launch QA checks, supplier evidence workbook, three CSV worksheets and a printable day-by-day guide.
3. POD Pinterest Starter: 12 practical Pin angles, seven-day publishing calendar, real tracking workbook and a printable traffic guide.

Each bundle has five files: a native Excel workbook, three CSV worksheets and one substantial HTML guide. All demonstration assumptions are hypothetical.

## Conversion and consent

The Toolkit page and POD beginner guide show selectable mini-kits using the existing lead capture component. Email delivery is transactional. Optional marketing consent is unchecked by default. Consenting leads follow a dedicated three-email program at 1, 3 and 6 days that adds practical lessons and offers the $79 expanded toolkit as an optional step.

## Download entitlement

The API creates an independent 192-bit random grant for each signup, stores only its SHA-256 hash, and links it to an asset and lead for 30 days. The ZIP files remain server-generated and are never public/static. Missing/expired grants fail closed. An immediate verified download link is returned to the signup browser even if SMTP is unavailable.

## Deployment QA

- Full CI must pass including the free POD kits regression suite.
- Test all three signups using an authorized preview; download the ZIP and open the native workbook.
- Confirm no promotional messages for signups without consent, and that unsubscribe works.
- Confirm an invalid or expired grant returns 403.
- Confirm the dedicated nurture sequence is selected even when default admin settings are absent.
- Validate the sample formulas against calculator assumptions and current local supplier/platform fees.
- Production marketing should not be enabled until Vercel routing, Firestore and SMTP are validated.

## Reporting

Compare signups, qualified visits, kit downloads, email clicks, premium product purchases and refunded orders. Don't represent a download, Pin click or unapproved affiliate commission as revenue.