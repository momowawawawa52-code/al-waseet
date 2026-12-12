# KOM continuation — isolated submission transaction test passed (2026-12-13)

## Saved implementation
- Branch: `integration/kom-reconciliation-audit-2026-12-12`
- Latest verified CI commit: `07b97f01c23520041fe143b16b0ed50a56c86f2a`
- Added `qa/submission-transaction.integration.sql`.
- Updated `.github/workflows/kom-preview-pages.yml` to run the submission migration integration test in its own disposable PostgreSQL database, `kom_submission_test`, separate from the staff RLS test database.
- The submission SQL test applies staged migrations `202612120003_listing_intent.sql`, `20261212000750_private_opportunity_contacts.sql`, `202612120008_quota_denial_no_consumption.sql`, and `202612120009_atomic_opportunity_submission.sql` against a minimal disposable schema matching the required contracts.

## Verified workflow
- Run: [49038862869](https://github.com/momowawawawa52-code/al-waseet/actions/runs/49038862869)
- Head SHA: `07b97f01c23520041fe143b16b0ed50a56c86f2a`
- Status: `completed`
- Conclusion: `success`
- The full job completed successfully, including Node audits, Deno type-check and submission tests, PostgreSQL staff RLS tests, PostgreSQL submission transaction integration tests, and artifact upload.
- Artifact: `kom-preview-2026-12-11`, ID `16644780046`, 592,557 bytes, expires `2026-12-19T23:14:12Z`.

## Submission database behaviors verified in disposable PostgreSQL
- Only `service_role` can execute the atomic submission RPC; `anon` and `authenticated` cannot.
- A forced audit-log insert failure rolls back the opportunity, private contact, and quota counter.
- A successful submission creates a pending offer/request, stores contact details in the separate private table, and writes an audit event.
- The sixth submission in the one-hour test window is rejected and does not increment the quota counter.
- An inactive category is rejected before consuming quota.
- The Deno Edge Function tests and static checks also passed in the same workflow.

## Test correction history
- First run `49038777989` failed because the staff RLS test and submission SQL test attempted to create the `auth` schema in the same test database.
- The workflow was corrected to create a separate disposable `kom_submission_test` database for the submission integration test.
- Corrected run `49038862869` passed. The failure was isolated to test database setup; no production environment was involved.

## Remaining boundaries
- No production Supabase migration, Edge Function deployment, Pages publish, PR merge, or production data write occurred.
- There is still no confirmed, active, isolated Supabase staging project. The temporary PostgreSQL integration environment validates database transaction behavior but does not replace Auth session tests against Supabase.
- Remaining before release: obtain an explicitly approved, isolated Supabase staging target; seed the designated owner identity in a controlled way; run real owner/member/staff Auth sessions and RLS checks; verify backup and restore/rollback; complete phone and desktop preview review; then obtain separate approval for merge and production deployment.
