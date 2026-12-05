# Supabase cutover release gate

The existing organic Supabase shadow store and native RPC are **not** a complete application migration. Keep Firestore authoritative until all gates pass. This branch adds a native editor adapter and a bounded whole-inventory comparison, without changing routing or credentials.

## Remaining production release gates

1. Inventory all Firestore collections and every application/cron writer. Migrate and validate editorial settings, revision history, runs, indexing outbox, import and approval paths, SEO tasks and search state; for an application-wide cutover separately migrate accounts/auth, payments, orders, leads, attribution and email automation.
2. Add a database-enforced or application-wide write freeze covering editor, imports, release pack, scheduler, SEO edits and background jobs; drain in-flight operations. Pausing organic publishing alone is insufficient.
3. Reconcile complete inventories under the freeze, including source/target keys, digests, archived revisions, settings and pending jobs. A matching article sample or target-only consistency cannot certify parity.
4. Wire every reader and writer to a single validated authority. Migrate the scheduler and its daily cap transaction and durable indexing outbox. No fallback writes after authority is Supabase. Exercise review, draft, stale-revision, duplicate, manual publication, retry and concurrent scheduler behavior.
5. Test build and release in a staging environment using server-only credentials; verify public article HTML, RSS, sitemap, draft 404, protected endpoints and all non-editorial flows in scope.
6. Take recoverable source and destination backups, rehearse restore and reverse synchronization, and document the no-data-loss rollback boundary. A flag reversal after native writes is unsafe until those writes are replayed or restored.
7. Only after all gates: switch authority with native writes initially disabled, validate public reads, enable writes and monitor. Keep Firebase credentials and data intact until all dependent features are migrated and rollback is retired.

No automatic authority flip or production deployment is included in this branch. The existing native control remains fail-closed.
