# Phase 11 — security review notes for offer/request workflow
Date: 2026-12-12
Status: review in progress; no production changes made.

## Existing connected-database controls observed (read-only inspection)
- `public.opportunities`: RLS enabled. Existing policies allow authenticated owners to insert only rows where `owner_id = auth.uid()` and `status = 'pending'`; public reads are limited to approved rows, while owners and platform admins can see their permitted records. Owner updates/deletes are limited to pending rows; platform admins can moderate.
- `public.opportunity_private_contacts`: RLS enabled with an admin-only policy. Contact details are not part of the public opportunity query.
- `public.moderation_events`: RLS enabled and admin-only.
- `public.audit_logs`: RLS enabled; admin-only read policy.
- `public.profiles`: RLS enabled; users can read their own profile and admins can read profiles. A database trigger prevents non-admin users from changing their role.
- Existing database triggers force non-admin opportunity inserts to `pending`, prevent non-admin publication-status changes, and record admin moderation changes in the moderation and audit tables.
- A signup guard currently blocks general registration while account security is being prepared. This remains unchanged.

## Advisor observations
- Informational: `private.kom_ai_usage` has RLS enabled and no policies. Client roles have been explicitly revoked; this is intentionally server-only, so do not add a broad client policy to silence the advisory.
- Warning: leaked-password protection is disabled in Auth. This was not changed because it is a live security setting and requires a separately reviewed owner-approved change.
- Informational: five existing indexes are currently unused. The opportunities and moderation tables are empty or nearly empty; do not remove indexes based only on this early observation.

## New staged implementation
- The submission Edge Function verifies the caller with Supabase Auth.
- Public opportunity insertion uses the caller's JWT, not the service credential, so the existing RLS owner and pending-only insert policy remains an independent enforcement layer.
- The server credential is reserved for the private submission quota, private contact insertion, and audit logging.
- The endpoint sets `owner_id` from the verified user and forces `status = 'pending'`; neither field is accepted from the client.
- Private contact details are inserted separately into the existing admin-only table.
- The migration adds `listing_type`, `attributes`, and a private server-side submission quota. It is staged only and has not been applied.

## Required tests before enabling live submissions
1. Anonymous submission is rejected.
2. An authenticated user cannot submit for another owner.
3. An authenticated user cannot set `approved` or any other publication status.
4. A pending listing is visible to its owner and the platform owner, but not to other members or anonymous visitors.
5. An approved listing appears in public results with the correct `offer/request` discriminator.
6. Private contact details are inaccessible to anonymous users and ordinary members, and visible only to the authorized platform owner.
7. Rejection requires a reason; approval/rejection records reviewer, timestamp, moderation event, and audit event.
8. Submission rate limits fail closed if the quota service is unavailable.

No migrations were applied, no Auth settings were changed, no Edge Function was deployed, and no branch was merged or published.


## Owner moderation resilience follow-up — 2026-12-12
- Wrapped the approval/rejection update in a guarded error path. If the request throws due to a network failure, the dashboard logs the error, shows that the result is unconfirmed, and re-enables the controls so the owner can refresh before retrying.
- Extended `qa/submission-flow-audit.js` to guard the recovery message, control re-enablement, and separation between public opportunity fields and the protected private-contact query.
- Re-audited the owner dashboard styles and removed late navy/blue overrides from the admin overlay and card; both now retain the approved warm red/vanilla/brown identity. Added regression assertions for those overrides.
- These changes are staged on the development branch only. No live account session or database integration test has been performed. No CI run was returned for the newest commits at checkpoint time; do not mark these changes CI-verified until a run is observed.

- GitHub Actions run #301 completed successfully on checkpoint commit `0f10a53e15f821b34338e88a813505ad31630c57`: structure/mobile/practical-tools audits, brand and submission-flow audits, JavaScript syntax checks, Deno type checks/tests, and preview artifact upload all passed. Run: https://github.com/momowawawawa52-code/al-waseet/actions/runs/48911519536
- Artifact `kom-preview-2026-12-11` was uploaded (157,625 bytes; artifact ID `16588789879`). This is a downloadable preview package, not a live deployment.

## Read-only policy verification — 2026-12-12
- Queried `pg_policies` on the connected project without modifying it. The opportunities table has: public/approved reads plus owner reads and platform-admin reads; authenticated inserts require `owner_id = auth.uid()` and `status = 'pending'`; owner updates/deletes are limited to their own pending rows, with the platform-admin path separate.
- `opportunity_private_contacts` has an authenticated admin-only ALL policy. `moderation_events` is admin-only; `audit_logs` has admin-only SELECT.
- The policies call `private.is_platform_admin()`, whose current definition checks that the caller's profile row has `role = 'admin'`. A read-only count returned one current admin profile. This confirms the present live account setup has a single admin, but the authorization model is role-based rather than a permanent owner-identity allowlist. Do not grant the admin role to delegated staff; a future granular staff-role design must separate viewing/triage from approval and private-contact access before staff access is introduced.
- The dashboard verifies the profile role before opening, fetches public opportunity fields separately from private contacts, and stops the review if private-contact retrieval errors. These checks were code-reviewed; no impersonation/session tests against multiple real users were performed.
- No live RLS policy, role, profile, Auth setting, migration, or Edge Function was changed during this read-only verification.

- A second read-only catalog query confirmed RLS is enabled on `opportunities`, `opportunity_private_contacts`, `moderation_events`, and `audit_logs`. The `anon` role has no SELECT table privilege on the three private/admin tables; it does have SELECT privilege on `opportunities`, where RLS limits anonymous reads to approved rows. The authenticated role has SELECT table privileges on the protected tables, but the admin-only RLS policies remain the row-level gate. `FORCE ROW LEVEL SECURITY` is not enabled; application roles are still governed by RLS, while privileged table-owner/service roles remain privileged by design.


## Owner identity and future staff separation — 2026-12-12
- The current application gate checks the signed-in user's own profiles row and permits the moderation dashboard only when role = admin. The private-contact query is issued only after this UI gate; database RLS remains the authoritative row-level enforcement.
- The connected production database currently has one admin profile. That is the current owner account, but the database model is still role-based rather than bound to an immutable owner identity. The frontend signup email check is only a registration guard; it is not an authorization boundary and does not grant the admin role.
- No employee or moderator should be assigned admin. Until a dedicated permission model exists, do not create staff accounts with elevated database roles.
- Future staff support must use separate least-privilege permissions (for example, triage metadata only) and must not grant approval/rejection, private-contact reads, audit-log reads, or role management. Owner approval must remain a distinct server-enforced capability.
- Added static regression checks for: database profile lookup tied to the authenticated user ID; role verification before pending-list/private-contact loading; member-vs-owner UI distinction; and absence of client-side role elevation.
- These are source-level regression checks, not impersonated-session/RLS integration tests. No staff role was created, no role/policy changed, and no production migration or deployment was performed.

## متابعة عزل صلاحيات الموظفين — 2026-12-12
- أضيف تدقيق آلي يمنع تغييرات أساس الموظفين من توسيع سياسات الوصول على `opportunities` أو `opportunity_private_contacts` أو `moderation_events` أو `audit_logs`.
- التدقيق يثبت أن منح القدرات لا يتجاوز المالك، وأن صفة moderator لا تتحول إلى صلاحية اعتماد أو وصول إلى بيانات الاتصال الخاصة.
- تشغيل 792 السابق نجح، لكن التدقيق الجديد لم يكن ضمن ذلك التشغيل؛ ينتظر نتيجة CI على الالتزام الجديد.
- تعذر الاتصال بأداة Supabase في هذه الجلسة؛ لا يوجد اختبار حي جديد ولا تغيير في الإنتاج.

