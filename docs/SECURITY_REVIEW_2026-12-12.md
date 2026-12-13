# KOM live security review — 2026-12-12

Scope: read-only inspection of the connected Supabase project used by the current preview branch. No SQL writes, migrations, Auth setting changes, or production deployments were performed.

## Verified controls

- Row Level Security is enabled on the public application tables inspected: `profiles`, `categories`, `opportunities`, `moderation_events`, `audit_logs`, and `opportunity_private_contacts`.
- Profile role values are constrained to `member`, `moderator`, and `admin`.
- Although the profile self-update RLS policy permits a user to update their own profile row, authenticated users have column-level UPDATE permission only for `display_name`; `role` is not updateable by authenticated users.
- The `profiles_guard_role` trigger calls `private.guard_profile_role()`, which rejects role changes unless the caller is a platform admin. The platform-admin check uses `auth.uid()` and the database profile role.
- New opportunity inserts are forced to `pending` by `opportunities_guard_status`. Non-admin users cannot change publication status.
- Moderation status changes by a platform admin are recorded by `opportunities_record_moderation` in both `moderation_events` and `audit_logs`.
- Private contact records are protected by an admin-only RLS policy.
- The `private.kom_ai_usage` table has RLS enabled and no client-facing policies. The inspected table grants are limited to `postgres` and `service_role`; no `anon` or `authenticated` table grants were present.

## Findings requiring owner decision

1. Supabase Security Advisor reports leaked-password protection is disabled. This setting was not changed; enabling it requires an explicit owner decision and a separate production change window.
2. The `moderator` profile role exists, but no granular staff-permission matrix was found in the inspected schema or current owner UI. Staff delegation remains unimplemented; do not grant moderator roles until the allowed actions are designed, enforced in the database, and tested.
3. Performance Advisor reports five indexes as unused. This is informational for a low-traffic/new project; do not remove them without workload evidence.

## Not verified

- A full authenticated RLS test matrix using separate member, moderator, and admin sessions.
- End-to-end browser moderation using real test accounts.
- Mobile visual review on physical devices.

## Change boundary

This review is documentation only. It does not apply migrations, modify database policies, change Auth settings, assign roles, or deploy the site.


## Follow-up clarification after CI 1031 — 2026-12-13

- The active development branch contains staged migrations for an allowlisted staff capability foundation: `content_review`, `member_support`, and `reports_view`. Owner-only RPCs manage the roster and grants; demotion removes all grants and audit events are written. These migrations are not evidence that the same schema is installed in the live Supabase project.
- The capability helper and owner-only management RPCs are covered by the disposable PostgreSQL integration suite. CI run `49049943475` passed, including checks that a member and moderator cannot read private contacts, an unrelated admin profile cannot read them, and only the designated owner identity can.
- Important boundary: the migration comments explicitly state that permission keys remain inert until wired into reviewed RLS policies or server-side authorization checks. Do not describe staff delegation as production-ready or grant staff access yet.
- The owner identity migration deliberately creates no owner row. The disposable CI fixture inserts a test-only owner UUID; production owner bootstrap remains a separate controlled administrative operation and has not been performed.
- Supabase Auth leaked-password protection remains disabled according to the prior live read-only review. No setting change was made. The live RLS matrix with separate real sessions and physical-device browser checks remain unverified.
- No production migration, Auth setting, database row, role, deployment, or Pages publication was changed by this follow-up.

## Owner-dashboard code review — 2026-12-13

- Read-only inspection of `auth.js` confirms the current owner dashboard can load the staff roster and add/remove the moderator role through owner-only RPCs.
- The UI explicitly tells the owner that adding a moderator does not grant operational permissions. It does not yet expose grant/revoke controls for `content_review`, `member_support`, or `reports_view`.
- No permission grant UI was found in the inspected owner-dashboard code. This is consistent with the staged migration boundary: do not enable staff actions until each capability is connected to a server-side/RLS authorization check and tested with separate identities.
- This review made no code or database changes; it prevents a misleading claim that granular staff delegation is already available in the product.

## Staff capability fail-closed hardening — 2026-12-13

- CI run #1038 exposed a malformed dollar-quote delimiter in the newly added isolated SQL test; the delimiter was corrected in commit `06a6335ca76261b02a0f9e9c301b3d8451f3a71d`. The corrected PostgreSQL integration suite passed in run #1039.
- A follow-up review found the capability helper checked the owner bypass before validating the requested capability key. The order is now reversed so unknown keys fail closed for every identity, including the owner. The isolated SQL suite explicitly asserts this behavior.
- Latest code commit: `24a0ca132b03a5f83206d3c104f1a1e1060587ac`. CI run #1041 passed all structure, navigation, practical-tools, Deno, and isolated PostgreSQL checks: https://github.com/momowawawawa52-code/al-waseet/actions/runs/49050612162
- Preview artifact `kom-preview-2026-12-11`, ID `16649081677`, size 570,958 bytes, expires 2026-12-20. It remains a downloadable preview package, not a live deployment.
- This is still a development-branch result only. Capability keys remain inert until each one is connected to reviewed RLS/server-side authorization for its actual operations; no production migration, owner bootstrap, staff grant, Auth change, or deployment occurred.


## Active Supabase project and capability-scope inventory — 2026-12-13

- The deployed frontend configuration in `auth.js` points to the Supabase project named `manasakom`; the older project named `al-waseet` is not the active project used by this branch.
- Read-only inspection of the active `manasakom` project confirms the current live schema has six public tables: `profiles`, `categories`, `opportunities`, `opportunity_private_contacts`, `moderation_events`, and `audit_logs`. RLS is enabled on all six.
- Live migration history currently contains the initial platform schema, RLS tightening, account security, signup guard, private-function defaults, and the AI quota migration. The staged staff permission and owner identity migrations from this repository are not applied to the active project.
- Live database inspection confirms `private.kom_platform_owner_identity` and `private.kom_staff_permissions` do not yet exist; there is currently one admin profile and zero moderator profiles. The live `private.is_platform_admin()` predicate is still role-based (`profiles.role = 'admin'`), and the existing profile-role trigger calls that predicate. This is not yet the immutable owner-identity model staged in migration 006.
- Existing live RLS remains owner/admin based: pending opportunity metadata is visible to the owner/admin path and the opportunity owner; private contacts, moderation events, and audit-log reads are admin-only. No staff access was added.
- The active project has no support-request/ticket table and no reports table. Therefore `member_support` and `reports_view` cannot be safely wired to real operations yet; do not expose these capabilities as functional toggles.
- Safe design boundary for `content_review`: if enabled later, it may provide read-only access to a narrow pending-review queue through an explicitly authorized server function returning only approved non-contact metadata. It must not grant direct table-wide SELECT, private-contact access, audit/moderation-log access, or approve/reject/update rights. Approval and publication remain owner-only.
- Next work is to design and test that narrow read-only queue against a disposable PostgreSQL fixture, then define real data models before implementing member-support or reporting capabilities. No active-project SQL, migration, profile, policy, Auth setting, or deployment was changed during this inspection.


## Owner dashboard verification and staff content-review grant UI — 2026-12-13

- Owner dashboard entry now requires the authenticated backend RPC `public.is_kom_platform_owner()`, which uses SECURITY INVOKER and delegates to the immutable private owner identity predicate. Frontend profile role alone is no longer sufficient to open the owner console.
- The owner roster UI can grant/revoke only `content_review`. It reads the current grant list from the owner-only RPC and writes changes through the owner-only audited permission RPC.
- The capability is read-only triage. It does not grant approval/rejection/publishing, private contact access, exact address access, or audit/moderation log access.
- `member_support` and `reports_view` remain intentionally unavailable until real support/report modules and data exist.
- These are staged code and migration changes, not active production changes. The live Supabase project has not received the owner identity migration or staff permission migrations.


## نتيجة CI النهائية — 2026-12-13

- اجتاز الالتزام `bcd034563a412e887dd5f0bc8f6617f61596af72` تشغيل GitHub Actions #1063 بنجاح كامل، بما في ذلك تدقيق الواجهة، فحص Edge Function، واختبارات PostgreSQL المعزولة لحدود المالك والموظفين.
- لوحة المالك تعتمد الآن على `public.is_kom_platform_owner()` للتحقق من هوية المالك المثبتة في جدول خاص؛ صفة admin وحدها لا تكفي.
- يمكن للمالك إدارة `content_review` فقط من واجهة الفريق، وتُدار المنحة/السحب عبر RPCs محمية ومسجلة في audit log. هذه القدرة تمنح قراءة قائمة انتظار محدودة فقط، ولا تسمح بالنشر أو الاعتماد أو الرفض أو قراءة جهات الاتصال الخاصة.
- تظل `member_support` و`reports_view` غير متاحتين حتى بناء وحدات دعم وتقارير حقيقية.
- هذه التعديلات لا تزال staged في GitHub. لا توجد migrations مطبقة على Supabase الحية، ولا تغييرات على Auth أو النشر.
- حزمة المعاينة: artifact `16649752901`، صالحة حتى 2026-12-20؛ ليست إصدارًا منشورًا.


## واجهة فرز الموظف — 2026-12-13

- أضيفت واجهة قائمة مراجعة للموظف تستدعي RPC القراءة المحدودة فقط، وتستخدم `textContent` لعرض المحتوى غير الموثوق.
- لا تشمل الواجهة بيانات تواصل خاصة، أو العنوان التفصيلي، أو owner_id، أو أي أزرار موافقة/رفض/نشر.
- يتم رفض الطلب من الخادم إذا لم يكن الموظف مسجل الدخول ولديه منحة `content_review`؛ إخفاء الزر في الواجهة ليس بديلًا عن التحقق الخادمي.
- اجتاز CI #1067 جميع الاختبارات، بما فيها التدقيق الثابت لواجهة الموظف واختبارات PostgreSQL المعزولة: https://github.com/momowawawawa52-code/al-waseet/actions/runs/49051959028
- ما زالت migrations غير مطبقة على قاعدة الإنتاج. لم يحدث تغيير حي.
