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

## تحقق قراءة إضافي — 2026-12-12

تمت إعادة قراءة حالة المشروع المرتبط بفرع المعاينة عبر أدوات Supabase، دون أي كتابة أو تغيير:

- المشروع الحالي النشط: `manasakom`، مرجعه `zdjkjixxgsgzcxoyepss`، وقاعدة PostgreSQL 17.12.0.002.
- جداول `profiles` و`categories` و`opportunities` و`moderation_events` و`audit_logs` و`opportunity_private_contacts` كلها مفعّل عليها RLS.
- السياسات الحالية تؤكد أن الفرص الجديدة تبدأ `pending`، والقراءة العامة للفرص المنشورة `approved` فقط، وتعديل/اعتماد الحالة مقصور على فحص `private.is_platform_admin()`.
- بيانات الاتصال الخاصة محمية بسياسة admin-only.
- صلاحيات تحديث جدول profiles للمستخدم المصادق تقتصر على عمود `display_name`؛ لا توجد صلاحية UPDATE على عمود `role` للمستخدمين المصادقين.
- جدول `private.kom_ai_usage` لا يملك سياسات RLS، ولا توجد له منح صلاحيات لـ`anon` أو `authenticated`; الوصول الجدولي مقتصر على `service_role` و`postgres`. ظهور تحذير RLS-without-policy لهذا الجدول متوقع ومقصود، وليس سببًا لإضافة سياسة عامة.
- سجل الترحيلات يؤكد أن ترحيل `kom_ai_usage_quota` موجود بالفعل في قاعدة المشروع (الإصدار `20261211225557`). لا تعِد تطبيقه.
- أعمدة المركبات المنظمة المقترحة غير موجودة بعد في جدول `opportunities`; ملف ترحيل المركبات ما زال تغييرًا منفصلًا ولم يُطبق.

## نتائج Advisor الحالية
1. تحذير واحد يحتاج قرار مالك: حماية كلمات المرور المسربة معطلة. يلزم تفعيلها من إعدادات Auth في نافذة تغيير مع اختبار تسجيل الدخول/إنشاء الحساب؛ لم يتم تغييرها.
2. ملاحظة معلوماتية: جدول `private.kom_ai_usage` عليه RLS دون سياسات؛ هذا مقصود مع غياب منح العميل.
3. لا تمنح دور `moderator` لأي مستخدم حاليًا. لا توجد مصفوفة صلاحيات موظفين دقيقة موثقة/مختبرة؛ إدارة المنصة تبقى للمالك فقط حتى استكمالها.

## ما لم يُختبر
- لم تُنشأ حسابات اختبار إضافية ولم تُجر اختبارات فعلية بجلسات منفصلة للمالك والعضو والمشرف.
- لم يتم تغيير إعداد Auth أو سياسات RLS أو الأدوار أو أي بيانات.
- لم يُنفذ اختبار واجهة على هاتف فعلي أو كمبيوتر فعلي.
