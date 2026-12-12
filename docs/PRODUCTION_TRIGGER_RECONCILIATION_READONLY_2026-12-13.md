# Production trigger reconciliation review — 2026-12-13

## Scope
Read-only inspection of active Supabase project `manasakom` (`zdjkjixxgsgzcxoyepss`), followed by a staged-only migration and integration-test correction in the GitHub development branch. No production writes, migrations, Edge Function deployment, or Pages publication were performed.

## Finding
The live production schema has one profile trigger named `profiles_guard_role` defined as `BEFORE UPDATE ON public.profiles`. It calls `private.guard_profile_role()` and runs for every profile update, including display-name edits; the function also maintains `updated_at`.

The staged owner-identity migration previously dropped a different name (`profiles_guard_role_change`) and created a second trigger with that name for `UPDATE OF role`. On the live schema this would have left the existing all-column trigger in place and added a duplicate trigger for role changes. Both would invoke the replaced guard function; this is unnecessary and risks confusing future maintenance. It also obscures the existing trigger's all-column `updated_at` behavior.

## Staged correction
Migration `202612120006_owner_identity_lock.sql` now:
- drops the staged trigger name if it exists;
- drops the actual live trigger name `profiles_guard_role`;
- recreates exactly one `profiles_guard_role` trigger as `BEFORE UPDATE ON public.profiles`, preserving the all-column behavior while using the owner-identity-aware guard.

The disposable PostgreSQL integration harness now creates the same legacy trigger before applying the migration, asserts that exactly one all-column profile trigger remains, and checks that a member role-escalation attempt is denied while an ordinary display-name update remains allowed.

The static owner-identity audit was updated to enforce the live trigger name and behavior.

## Related defense-in-depth observation
The submission Edge Function validates public title, description, attributes, and optional public fields for private contact/payment details before calling the service-role RPC. The live `opportunities` trigger only performs its contact-data scan when `auth.uid()` is non-null; a service-role RPC call has no end-user `auth.uid()`. The current trusted Edge Function therefore remains the effective validation boundary for that submission path. This is not a public-client bypass because the RPC is service-role-only, but a future database-only caller must not assume the trigger repeats the Edge Function checks. Keep the service key server-side and add a database-level validator if the RPC ever gains another trusted caller.

## Verification status
- Live metadata/function/trigger inspection: read-only and completed.
- Staged migration and tests updated in branch `integration/kom-reconciliation-audit-2026-12-12`.
- Full CI run after these changes: pending verification; do not mark this correction as passed until the workflow completes successfully.
- Production migration, owner bootstrap, real Auth sessions, backup/restore, and rollback test: not performed and remain release gates.

## Owner bootstrap sequencing gate
The live RLS policies and moderation functions call `private.is_platform_admin()`. Migration `202612120006_owner_identity_lock.sql` replaces that function so it returns true only when the authenticated UUID matches the singleton owner row. Because the migration deliberately does not seed an account UUID, applying it before the owner row exists would temporarily make the current admin fail owner checks, including moderation/private-contact access. Production rollout must therefore create/verify the singleton owner row and switch the function in one controlled transaction or an equivalently atomic deployment sequence. Do not apply the migration as a standalone production step and then plan to seed the owner later. The owner UUID must be verified from the trusted Auth account and supplied privately at deployment time; never add it to Git.
