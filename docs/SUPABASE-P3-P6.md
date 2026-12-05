# P3–P6 implementation status
The additive P3–P6 migration introduces transactional native daily publishing, revision-keyed IndexNow claims and retry completion, an immutable service-only business shadow, explicit administrator identity mappings, and cutover control state. Production authority remains Firestore. The adapters are intentionally not wired into live routing yet.
 
## Release gates
- P3: route every article writer, settings mutation, import/approval, manual publishing, cron and index drain through the same authority; reconcile historical runs and pending jobs. Current native scheduler validates snapshots, uses the SQL daily cap and revision guard, and fails atomically if due inventory changes.
- P4: use server-only page import with explicit collections; enumerate all Firestore top-level and nested paths, securely handle credential-bearing settings and unsupported Firestore types, compare counts and digests both directions under a write freeze, then implement native operational repositories and atomic order/consent/delivery transitions. Shadow rows are not operational replacements. Do not export raw data to GitHub.
- P5: provision confirmed Supabase Auth identities via owner-approved account migration; verify original Firebase UID mapping and allowlist, configure client login/session and logout, test administrator and non-administrator access. Never use editable metadata for authorization. Existing Firebase auth remains active.
- P6: implement and verify application-wide freeze (including read routes with side effects, webhooks, cron, and in-flight transactions), full reconciliation, backup restore and reverse replay. A requested freeze is not a proven freeze. Do not set authority flags or enable native writes until these gates are complete.
 
## Test
Run npm run lint, npm run build, and node --import tsx scripts/test-resource-cutover.ts. SQL migration must be verified with disabled guard probes before considering staging activation. Test enabled scheduler/index lifecycle against an isolated staging database, never the live article inventory.
