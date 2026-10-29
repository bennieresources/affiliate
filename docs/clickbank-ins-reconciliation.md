# ClickBank INS commission reconciliation

The site accepts ClickBank Instant Notification Service (INS) v8 affiliate notifications at:

`https://resources.bennietay.com/api/webhooks/clickbank/ins`

## Configure

1. In Admin → Platform Settings, set the ClickBank affiliate nickname (`bennietayh`) and save a ClickBank INS v8 secret key of at most 16 characters.
2. In ClickBank, configure INS version 8 to POST to the URL above using that same secret key. Keep the secret private; do not add it to a HopLink or campaign URL.
3. Send ClickBank's test notification and check that ClickBank reports a successful delivery. Test events are acknowledged but do not create commission ledger rows.
4. Make a real eligible transaction only through normal promotion and verify that its unique affiliate sub-ID matches the site's click ID.

The receiver decrypts ClickBank's encrypted payload, requires the `AFFILIATE` role and configured affiliate nickname, requires a stable receipt ID, and retains only fields needed for click attribution and reporting. Customer name, email, address, and payment details are not copied into the commission record.

## Reconcile commission status

- `SALE` and `BILL` notifications create pending records. A sale event alone is not treated as approved revenue.
- `RFND`, `CGBK`, and `INSF` notifications reverse the corresponding receipt.
- In Admin → ClickBank Offers → Performance Ledger, compare a pending receipt with ClickBank's transaction/reporting status. Use **Mark approved** or **Mark paid** only after that account-side check, and record the ClickBank report or statement reference. The action is recorded in `clickbank_reconciliation_audit`.
- Reports show only approved/paid USD amounts as approved commission. Pending and reversed amounts remain separate; foreign-currency rows are not combined into USD.
- Rows without a matching site click ID remain visible as untracked events and do not get assigned to an article or campaign by guesswork.

ClickBank's INS v8 sends the account/receipt, event type, role, affiliate tracking parameters, and a unique sub-ID when present. The site currently passes its own click ID through an available `unique_aff_sub` slot and the campaign, source, offer, and creative using ClickBank's tracking parameters. See [ClickBank INS](https://support.clickbank.com/en/articles/10535147-instant-notification-service-ins) and [Affiliate Tracking Parameters](https://support.clickbank.com/en/articles/10535262-affiliate-tracking-parameters).
