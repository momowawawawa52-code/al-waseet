-- End-to-end PostgreSQL integration test for the staged opportunity submission migrations.
-- Runs only inside the disposable PostgreSQL service in GitHub Actions.
\set ON_ERROR_STOP on

DO $roles$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN CREATE ROLE service_role NOLOGIN BYPASSRLS; END IF;
END
$roles$;

CREATE SCHEMA auth;
CREATE SCHEMA private;
CREATE TABLE auth.users (id uuid PRIMARY KEY);
CREATE OR REPLACE FUNCTION auth.uid()
RETURNS uuid LANGUAGE sql STABLE SET search_path = '' AS $function$
  SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$function$;
GRANT USAGE ON SCHEMA auth TO authenticated;
GRANT EXECUTE ON FUNCTION auth.uid() TO authenticated;
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY,
  role text NOT NULL DEFAULT 'member',
  display_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.categories (
  id bigint PRIMARY KEY,
  name text NOT NULL,
  is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE public.opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  category_id bigint NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  governorate text,
  city text,
  site_address text,
  work_scope text,
  quantity text,
  payment_terms text,
  expected_start_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.audit_logs (
  id bigserial PRIMARY KEY,
  actor_id uuid NOT NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE TABLE private.kom_ai_usage (
  user_id uuid NOT NULL,
  window_type text NOT NULL,
  window_start timestamptz NOT NULL,
  request_count integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, window_type, window_start)
);

CREATE OR REPLACE FUNCTION private.is_platform_admin()
RETURNS boolean LANGUAGE sql STABLE SET search_path = '' AS $function$
  SELECT false
$function$;

-- Reproduce the live production profile trigger before applying the owner-lock migration.
CREATE OR REPLACE FUNCTION private.guard_profile_role()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
BEGIN
  IF (SELECT auth.uid()) IS NOT NULL
     AND NEW.role IS DISTINCT FROM OLD.role
     AND NOT private.is_platform_admin() THEN
    RAISE EXCEPTION 'Profile role can only be changed by a platform administrator';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END
$function$;
CREATE TRIGGER profiles_guard_role
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION private.guard_profile_role();

INSERT INTO auth.users (id) VALUES
  ('11111111-1111-4111-8111-111111111111'),
  ('22222222-2222-4222-8222-222222222222'),
  ('33333333-3333-4333-8333-333333333333');
INSERT INTO public.profiles (id, role, display_name) VALUES
  ('11111111-1111-4111-8111-111111111111', 'member', 'Test member'),
  ('22222222-2222-4222-8222-222222222222', 'admin', 'Test owner'),
  ('33333333-3333-4333-8333-333333333333', 'moderator', 'Test staff');
INSERT INTO public.categories (id, name, is_active) VALUES
  (10, 'مقاولات - اختبار', true),
  (11, 'قسم مغلق للاختبار', false);

\ir ../supabase/migrations/202612120003_listing_intent.sql
\ir ../supabase/migrations/202612120006_owner_identity_lock.sql

-- Seed the designated owner only inside this disposable integration database.
INSERT INTO private.kom_platform_owner_identity (singleton, owner_user_id)
VALUES (true, '22222222-2222-4222-8222-222222222222');

\ir ../supabase/migrations/202612130001_activate_owner_identity.sql

-- The migration must replace the real live trigger, not add a second overlapping trigger.
DO $trigger_reconciliation$
DECLARE
  v_trigger_count integer;
  v_definition text;
BEGIN
  SELECT count(*) INTO v_trigger_count
  FROM pg_trigger
  WHERE tgrelid = 'public.profiles'::regclass AND NOT tgisinternal;
  IF v_trigger_count <> 1 THEN
    RAISE EXCEPTION 'Expected exactly one profile trigger after owner-lock migration; got %', v_trigger_count;
  END IF;
  SELECT pg_get_triggerdef(oid) INTO v_definition
  FROM pg_trigger
  WHERE tgrelid = 'public.profiles'::regclass AND tgname = 'profiles_guard_role';
  IF v_definition IS NULL OR v_definition NOT ILIKE '%BEFORE UPDATE ON public.profiles%' THEN
    RAISE EXCEPTION 'Owner-lock migration did not preserve the existing all-column profile trigger';
  END IF;
END
$trigger_reconciliation$;

-- A regular member cannot promote their profile role, but normal profile edits remain valid.
-- Run as the harness database owner while supplying a member JWT subject; this isolates
-- trigger authorization from table-grant setup in the disposable schema.
SELECT set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
DO $member_role_lock$
BEGIN
  BEGIN
    UPDATE public.profiles SET role = 'admin'
    WHERE id = '11111111-1111-4111-8111-111111111111';
    RAISE EXCEPTION 'member_role_escalation_was_not_blocked';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  UPDATE public.profiles SET display_name = 'Updated member'
  WHERE id = '11111111-1111-4111-8111-111111111111';
END
$member_role_lock$;

\ir ../supabase/migrations/20261212000750_private_opportunity_contacts.sql
\ir ../supabase/migrations/202612120008_quota_denial_no_consumption.sql
\ir ../supabase/migrations/202612120009_atomic_opportunity_submission.sql

DO $privileges$
BEGIN
  IF has_function_privilege('anon', 'public.submit_kom_opportunity(uuid,jsonb,jsonb)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Anonymous role must not execute the submission RPC';
  END IF;
  IF has_function_privilege('authenticated', 'public.submit_kom_opportunity(uuid,jsonb,jsonb)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Authenticated browser role must not execute the submission RPC';
  END IF;
  IF NOT has_function_privilege('service_role', 'public.submit_kom_opportunity(uuid,jsonb,jsonb)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Service role must execute the submission RPC';
  END IF;
END
$privileges$;

-- Invalid dates must produce a stable validation error before any quota or row write.
SET ROLE service_role;
DO $invalid_start_date$
BEGIN
  BEGIN
    PERFORM public.submit_kom_opportunity(
      '11111111-1111-4111-8111-111111111111',
      '{"category_id":10,"listing_type":"offer","title":"اختبار تاريخ غير صالح","description":"يجب رفض التاريخ غير الصحيح برسالة تحقق واضحة قبل أي حفظ.","expected_start_date":"2026-02-31"}'::jsonb,
      '{}'::jsonb
    );
    RAISE EXCEPTION 'expected_invalid_start_date_was_not_raised';
  EXCEPTION WHEN SQLSTATE '22023' THEN
    IF SQLERRM <> 'invalid_expected_start_date' THEN RAISE; END IF;
  END;
  IF (SELECT count(*) FROM private.kom_submission_usage) <> 0 THEN
    RAISE EXCEPTION 'Invalid date consumed submission quota';
  END IF;
  IF (SELECT count(*) FROM public.opportunities) <> 0 THEN
    RAISE EXCEPTION 'Invalid date created an opportunity';
  END IF;
END
$invalid_start_date$;

-- Missing or unsupported listing directions must be rejected as validation
-- errors before consuming quota or attempting an insert.
DO $invalid_listing_type$
DECLARE
  v_payload jsonb;
  v_case text;
BEGIN
  FOREACH v_case IN ARRAY ARRAY['missing', 'unsupported'] LOOP
    v_payload := jsonb_build_object(
      'category_id', 10,
      'title', 'اختبار اتجاه الإعلان',
      'description', 'وصف كافٍ لاختبار رفض اتجاه الإعلان غير المحدد أو غير المدعوم.'
    );
    IF v_case = 'unsupported' THEN
      v_payload := v_payload || jsonb_build_object('listing_type', 'publish');
    END IF;

    BEGIN
      PERFORM public.submit_kom_opportunity(
        '11111111-1111-4111-8111-111111111111',
        v_payload,
        '{}'::jsonb
      );
      RAISE EXCEPTION 'expected_listing_type_rejection_was_not_raised: %', v_case;
    EXCEPTION WHEN SQLSTATE '22023' THEN
      IF SQLERRM <> 'invalid_submission_fields' THEN RAISE; END IF;
    END;
  END LOOP;

  IF (SELECT count(*) FROM private.kom_submission_usage) <> 0 THEN
    RAISE EXCEPTION 'Invalid listing type consumed submission quota';
  END IF;
  IF (SELECT count(*) FROM public.opportunities) <> 0 THEN
    RAISE EXCEPTION 'Invalid listing type created an opportunity';
  END IF;
END
$invalid_listing_type$;
RESET ROLE;

-- Force an audit failure after quota, listing, and private-contact inserts.
-- The function call must roll every preceding write back as one transaction.
CREATE OR REPLACE FUNCTION public.kom_test_reject_audit()
RETURNS trigger LANGUAGE plpgsql AS $function$
BEGIN
  RAISE EXCEPTION 'forced_audit_failure';
END
$function$;
CREATE TRIGGER kom_test_reject_audit
BEFORE INSERT ON public.audit_logs
FOR EACH ROW EXECUTE FUNCTION public.kom_test_reject_audit();

SET ROLE service_role;
DO $atomic_rollback$
BEGIN
  BEGIN
    PERFORM public.submit_kom_opportunity(
      '11111111-1111-4111-8111-111111111111',
      '{"category_id":10,"listing_type":"offer","title":"اختبار فرصة مقاولات","description":"وصف تفصيلي كافٍ لاختبار حفظ الفرصة بشكل ذري داخل قاعدة البيانات.","attributes":{},"governorate":"الجيزة"}'::jsonb,
      '{"contact_name":"جهة الاختبار","contact_phone":"01012345678"}'::jsonb
    );
    RAISE EXCEPTION 'expected_audit_failure_was_not_raised';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM <> 'forced_audit_failure' THEN RAISE; END IF;
  END;
END
$atomic_rollback$;
RESET ROLE;

DROP TRIGGER kom_test_reject_audit ON public.audit_logs;
DROP FUNCTION public.kom_test_reject_audit();

DO $rollback_assertions$
BEGIN
  IF (SELECT count(*) FROM public.opportunities) <> 0 THEN
    RAISE EXCEPTION 'Opportunity row survived a failed atomic transaction';
  END IF;
  IF (SELECT count(*) FROM public.opportunity_private_contacts) <> 0 THEN
    RAISE EXCEPTION 'Private contact survived a failed atomic transaction';
  END IF;
  IF (SELECT count(*) FROM private.kom_submission_usage) <> 0 THEN
    RAISE EXCEPTION 'Quota counter survived a failed atomic transaction';
  END IF;
  IF (SELECT count(*) FROM public.audit_logs) <> 0 THEN
    RAISE EXCEPTION 'Audit row unexpectedly exists after forced failure';
  END IF;
END
$rollback_assertions$;

-- A successful call stores a pending opportunity, separate private contact,
-- quota counter and audit event.
SET ROLE service_role;
DO $successful_submission$
DECLARE
  v_id uuid;
  v_i integer;
BEGIN
  v_id := public.submit_kom_opportunity(
    '11111111-1111-4111-8111-111111111111',
    '{"category_id":10,"listing_type":"request","title":"مطلوب مقاول تشطيبات","description":"نبحث عن مقاول لتنفيذ أعمال تشطيبات داخل مشروع قائم مع تحديد النطاق وشروط السداد.","attributes":{"specialty":"finishing"},"governorate":"الجيزة","city":"أكتوبر"}'::jsonb,
    '{"contact_name":"مسؤول المشروع","contact_phone":"01012345678"}'::jsonb
  );

  IF NOT EXISTS (SELECT 1 FROM public.opportunities WHERE id = v_id AND status = 'pending' AND listing_type = 'request') THEN
    RAISE EXCEPTION 'Successful opportunity was not stored as pending request';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.opportunity_private_contacts WHERE opportunity_id = v_id AND contact_phone = '01012345678') THEN
    RAISE EXCEPTION 'Private contact was not stored separately';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.audit_logs WHERE entity_id = v_id::text AND action = 'opportunity_submitted') THEN
    RAISE EXCEPTION 'Submission audit event is missing';
  END IF;

  -- Fill the remaining four slots in the one-hour quota window.
  FOR v_i IN 1..4 LOOP
    PERFORM public.submit_kom_opportunity(
      '11111111-1111-4111-8111-111111111111',
      jsonb_build_object(
        'category_id', 10,
        'listing_type', 'offer',
        'title', 'فرصة اختبار رقم ' || v_i,
        'description', 'وصف كافٍ لاختبار إرسال فرصة إضافية والتحقق من حدود عدد الإرسالات المسموح بها.',
        'attributes', '{}'::jsonb
      ),
      '{}'::jsonb
    );
  END LOOP;

  BEGIN
    PERFORM public.submit_kom_opportunity(
      '11111111-1111-4111-8111-111111111111',
      '{"category_id":10,"listing_type":"offer","title":"محاولة سادسة","description":"هذه محاولة إضافية لاختبار رفض تجاوز الحد المسموح به في نافذة الإرسال."}'::jsonb,
      '{}'::jsonb
    );
    RAISE EXCEPTION 'expected_rate_limit_was_not_raised';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM <> 'submission_rate_limit' THEN RAISE; END IF;
  END;

  IF (SELECT request_count FROM private.kom_submission_usage
      WHERE user_id = '11111111-1111-4111-8111-111111111111') <> 5 THEN
    RAISE EXCEPTION 'Denied sixth request incorrectly consumed quota';
  END IF;
  IF (SELECT count(*) FROM public.opportunities) <> 5 THEN
    RAISE EXCEPTION 'Unexpected number of committed opportunity rows';
  END IF;
  IF (SELECT count(*) FROM public.audit_logs) <> 5 THEN
    RAISE EXCEPTION 'Unexpected number of committed audit events';
  END IF;
END
$successful_submission$;
RESET ROLE;

-- Only the designated owner identity may read private opportunity contacts.
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
DO $member_contact_isolation$
BEGIN
  IF (SELECT count(*) FROM public.opportunity_private_contacts) <> 0 THEN
    RAISE EXCEPTION 'Ordinary member can read private opportunity contacts';
  END IF;
END
$member_contact_isolation$;
SELECT set_config('request.jwt.claim.sub', '33333333-3333-4333-8333-333333333333', false);
DO $staff_contact_isolation$
BEGIN
  IF (SELECT count(*) FROM public.opportunity_private_contacts) <> 0 THEN
    RAISE EXCEPTION 'Moderator can read private opportunity contacts';
  END IF;
END
$staff_contact_isolation$;
SELECT set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', false);
DO $owner_contact_access$
BEGIN
  IF (SELECT count(*) FROM public.opportunity_private_contacts) <> 1 THEN
    RAISE EXCEPTION 'Designated owner cannot read private opportunity contacts';
  END IF;
END
$owner_contact_access$;
RESET ROLE;

-- Inactive categories must be rejected and must not consume quota.
SET ROLE service_role;
DO $inactive_category$
BEGIN
  BEGIN
    PERFORM public.submit_kom_opportunity(
      '11111111-1111-4111-8111-111111111111',
      '{"category_id":11,"listing_type":"offer","title":"قسم غير نشط","description":"محاولة إرسال إلى قسم غير نشط ويجب رفضها قبل استهلاك الحصة."}'::jsonb,
      '{}'::jsonb
    );
    RAISE EXCEPTION 'expected_inactive_category_rejection_was_not_raised';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM <> 'category_not_available' THEN RAISE; END IF;
  END;
END
$inactive_category$;
RESET ROLE;

DO $final_assertions$
BEGIN
  IF (SELECT request_count FROM private.kom_submission_usage
      WHERE user_id = '11111111-1111-4111-8111-111111111111') <> 5 THEN
    RAISE EXCEPTION 'Inactive category attempt changed quota';
  END IF;
  IF (SELECT count(*) FROM public.opportunities) <> 5 THEN
    RAISE EXCEPTION 'Rejected inactive category created an opportunity';
  END IF;
END
$final_assertions$;

SELECT 'opportunity submission integration: atomic rollback, private contact isolation, pending status, owner audit, rate limit and inactive-category rejection passed' AS result;
