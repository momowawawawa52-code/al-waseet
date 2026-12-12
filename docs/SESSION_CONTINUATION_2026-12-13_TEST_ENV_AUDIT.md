# KOM session continuation — 2026-12-13 (test-environment and artifact audit)

## Current branch and saved code
- Working branch: `integration/kom-reconciliation-audit-2026-12-12`
- Latest implementation commit in this session: `fc37408f0e45fc7f9eedc58c441dd19513e3bd3f`
- Change: updated `.github/workflows/kom-preview-pages.yml` so the isolated preview artifact explicitly includes the opportunity-submission Edge Function source and SQL migrations `202612120008_quota_denial_no_consumption.sql` and `202612120009_atomic_opportunity_submission.sql`; required-file checks also include these migrations and the submission test file.
- This is packaging and CI configuration only. It does not deploy the Edge Function, run migrations on Supabase, publish GitHub Pages, or modify production data.

## CI verification
- New workflow run triggered by the commit above: [run 49038429507](https://github.com/momowawawawa52-code/al-waseet/actions/runs/49038429507)
- At checkpoint time, status was `in_progress`; container initialization was underway. No success claim is made until the run completes.
- Existing test code includes Deno endpoint and validation tests for the submission flow. The workflow now packages the corresponding source and migrations in the downloadable artifact as well.

## Supabase environment discovery (read-only)
- Current project `manasakom`: `zdjkjixxgsgzcxoyepss`, `ACTIVE_HEALTHY`; its Supabase development-branch list is empty.
- Project `just-one-cent`: `zqvvklfbniznjjxbkgjz`, `INACTIVE`; not activated or used.
- Project `al-waseet`: `geyojkuacyjjiylzvlft`, `ACTIVE_HEALTHY`, but its migration history is an older, different schema lineage (10 migrations through `20261207224420`). It is not assumed to be a clean staging environment and was not used.
- The organization ID is available in the connected project listing, but no paid branch or new project was created.
- Therefore there is currently no confirmed, active, isolated Supabase staging database suitable for applying the pending migrations.

## Migration review
- Staged owner identity migration: `202612120006_owner_identity_lock.sql`; it creates the immutable owner identity table but deliberately does not seed an owner UUID.
- Staged atomic submission migration: `202612120009_atomic_opportunity_submission.sql`; service-role-only RPC groups quota, pending opportunity, private contact, and audit event into one transaction.
- The Edge Function `supabase/functions/kom-submit-opportunity/index.ts` verifies the bearer session through Auth, validates content, and invokes that RPC using a server-only key.
- Production project migration history still ends at `20261211225557_kom_ai_usage_quota`; neither the owner identity anchor nor atomic submission RPC is present there, per prior read-only audit.

## Safety boundary
- No SQL writes, migrations, Edge Function deployment, project activation, branch creation, Pages configuration change, PR merge, or production publish occurred.
- Do not use the legacy `al-waseet` project as a test target without explicit confirmation of its intended role and a verified backup.
- Next: check run 49038429507; continue static review of submission SQL and test coverage; arrange a genuinely isolated staging target only after cost/identity are clear; then execute owner/member/staff sessions and backup/restore checks. Keep production untouched until a separate explicit approval.
