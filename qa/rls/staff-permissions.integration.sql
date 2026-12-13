-- Isolated PostgreSQL integration test for KOM staff and owner boundaries.
-- Runs only against the disposable PostgreSQL service in GitHub Actions.
\set ON_ERROR_STOP on

create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;

create schema auth;
create schema private;

-- Minimal disposable fixtures required by the staged quota/listing migrations.
create table auth.users (id uuid primary key);
create table public.categories (id bigint primary key, is_active boolean not null default true);
insert into public.categories(id, is_active) values (1, true);

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid,
  category_id bigint,
  listing_type text,
  attributes jsonb not null default '{}'::jsonb,
  title text not null default 'Fixture title',
  description text not null default 'Fixture description',
  status text not null default 'pending',
  governorate text, city text, site_address text, work_scope text, quantity text, payment_terms text,
  expected_start_date date,
  created_at timestamptz not null default now()
);
insert into auth.users(id) values
  ('00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000002'),
  ('00000000-0000-4000-8000-000000000003'),
  ('00000000-0000-4000-8000-000000000004');

create or replace function auth.uid()
returns uuid
language sql
stable
as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;
grant usage on schema auth, private to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;

create table public.profiles (
  id uuid primary key,
  display_name text not null,
  role text not null check (role in ('admin', 'member', 'moderator')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid not null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Model the currently deployed admin-role check until the explicit lock migration.
create or replace function private.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $legacy$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$legacy$;

create or replace function private.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $guard$
begin
  new.updated_at := now();
  return new;
end;
$guard$;

create trigger profiles_guard_role
before update on public.profiles
for each row execute function private.guard_profile_role();

-- Minimal grants to exercise the profile role guard as an authenticated caller.
grant select, update on public.profiles to authenticated;

insert into public.profiles(id, display_name, role) values
  ('00000000-0000-4000-8000-000000000001', 'Owner test', 'admin'),
  ('00000000-0000-4000-8000-000000000002', 'Member test', 'member'),
  ('00000000-0000-4000-8000-000000000003', 'Staff test', 'member'),
  ('00000000-0000-4000-8000-000000000004', 'Other admin test', 'member');

\ir ../../supabase/migrations/202612120001_kom_ai_usage_quota.sql
\ir ../../supabase/migrations/202612120002_vehicle_search_fields.sql
\ir ../../supabase/migrations/202612120003_listing_intent.sql
\ir ../../supabase/migrations/202612120004_staff_permission_foundation.sql
\ir ../../supabase/migrations/202612120005_staff_roster_management.sql
\ir ../../supabase/migrations/202612120006_owner_identity_lock.sql
-- Migration 006 creates the locked-down identity table but preserves current admin
-- authorization until the explicit owner row is installed and migration 010 succeeds.
do $owner_bootstrap_boundary$
begin
  if exists (select 1 from private.kom_platform_owner_identity) then
    raise exception 'ASSERTION FAILED: owner identity migration auto-seeded the singleton';
  end if;

  perform set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
  if not private.is_platform_admin() then
    raise exception 'ASSERTION FAILED: existing owner admin access was lost before bootstrap';
  end if;

  if has_table_privilege('anon', 'private.kom_platform_owner_identity', 'INSERT')
     or has_table_privilege('authenticated', 'private.kom_platform_owner_identity', 'INSERT')
     or has_table_privilege('service_role', 'private.kom_platform_owner_identity', 'INSERT') then
    raise exception 'ASSERTION FAILED: client or service role can insert the owner identity';
  end if;

  perform set_config('request.jwt.claim.sub', '', false);
end
$owner_bootstrap_boundary$;

\ir ../../supabase/migrations/202612120007_private_opportunity_contacts.sql
\ir ../../supabase/migrations/202612120008_quota_denial_no_consumption.sql
\ir ../../supabase/migrations/202612120009_atomic_opportunity_submission.sql

-- Disposable CI fixture only: explicitly designate the known owner test UUID.
-- The production equivalent is a separate, manually verified private SQL step.
insert into private.kom_platform_owner_identity(singleton, owner_user_id)
values (true, '00000000-0000-4000-8000-000000000001');

\ir ../../supabase/migrations/202612130001_finalize_owner_identity_lock.sql

-- The designated owner can now manage roles; the unrelated admin is not anchored.
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
do $owner_self_demotion$
begin
  begin
    update public.profiles set role = 'member'
    where id = '00000000-0000-4000-8000-000000000001';
    raise exception 'ASSERTION FAILED: designated owner demoted their own profile';
  exception when others then
    if sqlerrm = 'ASSERTION FAILED: designated owner demoted their own profile' then raise; end if;
  end;
end
$owner_self_demotion$;
update public.profiles set role = 'admin' where id = '00000000-0000-4000-8000-000000000004';
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000004', false);
do $unanchored_role_change$
begin
  begin
    update public.profiles set role = 'moderator'
    where id = '00000000-0000-4000-8000-000000000002';
    raise exception 'ASSERTION FAILED: unanchored admin changed a profile role';
  exception when others then
    if sqlerrm = 'ASSERTION FAILED: unanchored admin changed a profile role' then raise; end if;
  end;
end
$unanchored_role_change$;
reset role;

create or replace function public.test_assert(p_ok boolean, p_message text)
returns void
language plpgsql
as $$
begin
  if p_ok is distinct from true then
    raise exception 'ASSERTION FAILED: %', p_message;
  end if;
end;
$$;

-- Server-only quota RPCs: callers cannot execute them directly, while the
-- service role can consume bounded quotas against disposable user records.
select public.test_assert(
  not has_function_privilege('anon', 'public.consume_kom_ai_quota(uuid,integer,integer,integer)', 'EXECUTE'),
  'anon must not execute AI quota RPC');
select public.test_assert(
  not has_function_privilege('authenticated', 'public.consume_kom_ai_quota(uuid,integer,integer,integer)', 'EXECUTE'),
  'authenticated users must not execute AI quota RPC');
select public.test_assert(
  has_function_privilege('service_role', 'public.consume_kom_ai_quota(uuid,integer,integer,integer)', 'EXECUTE'),
  'service role must execute AI quota RPC');
select public.test_assert(
  not has_function_privilege('authenticated', 'public.consume_kom_submission_quota(uuid,integer,integer)', 'EXECUTE'),
  'authenticated users must not execute submission quota RPC');
select public.test_assert(
  has_function_privilege('service_role', 'public.consume_kom_submission_quota(uuid,integer,integer)', 'EXECUTE'),
  'service role must execute submission quota RPC');
select public.test_assert(
  not has_table_privilege('authenticated', 'private.kom_ai_usage', 'SELECT')
  and not has_table_privilege('anon', 'private.kom_submission_usage', 'SELECT'),
  'client roles must not read private quota counters');

set role service_role;
select public.test_assert(public.consume_kom_ai_quota(
  '00000000-0000-4000-8000-000000000002', 2, 10, 10),
  'first AI quota request is accepted');
select public.test_assert(public.consume_kom_ai_quota(
  '00000000-0000-4000-8000-000000000002', 2, 10, 10),
  'second AI quota request is accepted');
select public.test_assert(not public.consume_kom_ai_quota(
  '00000000-0000-4000-8000-000000000002', 2, 10, 10),
  'third AI quota request exceeds the minute limit');
select public.test_assert(
  (select count(*) = 3 and bool_and(request_count = 2)
   from private.kom_ai_usage
   where user_id = '00000000-0000-4000-8000-000000000002'),
  'denied AI request rolls back all three quota counters');
select public.test_assert(public.consume_kom_submission_quota(
  '00000000-0000-4000-8000-000000000002', 2, 3600),
  'first submission quota request is accepted');
select public.test_assert(public.consume_kom_submission_quota(
  '00000000-0000-4000-8000-000000000002', 2, 3600),
  'second submission quota request is accepted');
select public.test_assert(not public.consume_kom_submission_quota(
  '00000000-0000-4000-8000-000000000002', 2, 3600),
  'third submission request exceeds the hourly limit');
select public.test_assert(
  (select request_count = 2 from private.kom_submission_usage
   where user_id = '00000000-0000-4000-8000-000000000002'),
  'denied submission request does not increment the quota counter');
reset role;

select public.test_assert(not public.consume_kom_ai_quota(
  '00000000-0000-4000-8000-000000000002', null, 10, 10),
  'AI quota rejects a null minute limit');
select public.test_assert(not public.consume_kom_ai_quota(
  '00000000-0000-4000-8000-000000000002', 2, null, 10),
  'AI quota rejects a null daily limit');
select public.test_assert(not public.consume_kom_submission_quota(
  '00000000-0000-4000-8000-000000000002', null, 3600),
  'submission quota rejects a null limit');
select public.test_assert(not public.consume_kom_submission_quota(
  '00000000-0000-4000-8000-000000000002', 2, null),
  'submission quota rejects a null window');

-- Vehicle and listing constraints must reject invalid new rows.
insert into public.opportunities(manufacture_year, vehicle_condition, asking_price, odometer_km, payload_tons, axles, passenger_capacity, listing_type, attributes)
values (2020, 'used', 1000, 50000, 2.5, 2, 5, 'offer', '{}'::jsonb);
do $assert$ begin
  begin insert into public.opportunities(manufacture_year) values (1949); raise exception 'ASSERTION FAILED: invalid vehicle year accepted'; exception when check_violation then null; end;
  begin insert into public.opportunities(vehicle_condition) values ('broken'); raise exception 'ASSERTION FAILED: invalid vehicle condition accepted'; exception when check_violation then null; end;
  begin insert into public.opportunities(asking_price) values (-1); raise exception 'ASSERTION FAILED: negative asking price accepted'; exception when check_violation then null; end;
  begin insert into public.opportunities(odometer_km) values (-1); raise exception 'ASSERTION FAILED: negative odometer accepted'; exception when check_violation then null; end;
  begin insert into public.opportunities(payload_tons) values (-1); raise exception 'ASSERTION FAILED: negative payload accepted'; exception when check_violation then null; end;
  begin insert into public.opportunities(axles) values (13); raise exception 'ASSERTION FAILED: invalid axle count accepted'; exception when check_violation then null; end;
  begin insert into public.opportunities(passenger_capacity) values (501); raise exception 'ASSERTION FAILED: invalid passenger capacity accepted'; exception when check_violation then null; end;
  begin insert into public.opportunities(listing_type) values ('unknown'); raise exception 'ASSERTION FAILED: invalid listing type accepted'; exception when check_violation then null; end;
  begin insert into public.opportunities(attributes) values ('[]'::jsonb); raise exception 'ASSERTION FAILED: non-object attributes accepted'; exception when check_violation then null; end;
end $assert$;

-- Check-constraint boundaries are inclusive, and constraints also guard updates.
insert into public.opportunities(
  id, manufacture_year, vehicle_condition, asking_price, odometer_km,
  payload_tons, axles, passenger_capacity, listing_type, attributes
) values
  ('00000000-0000-4000-8000-000000000201', 1950, 'new', 0, 0, 0, 1, 1, 'request', '{}'::jsonb),
  ('00000000-0000-4000-8000-000000000102', 2100, 'used', 0, 0, 0, 12, 500, 'offer', '{}'::jsonb);

insert into public.opportunity_private_contacts(opportunity_id, contact_name, contact_phone)
values ('00000000-0000-4000-8000-000000000102', 'Private contact', '01012345678');
select public.test_assert(not has_table_privilege('anon', 'public.opportunity_private_contacts', 'SELECT'),
  'anon must not select private contacts');
select public.test_assert(has_table_privilege('authenticated', 'public.opportunity_private_contacts', 'SELECT'),
  'authenticated select must be restricted by owner-only RLS');
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', false);
select public.test_assert((select count(*) from public.opportunity_private_contacts) = 0,
  'ordinary member must not read private contacts');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000003', false);
select public.test_assert((select count(*) from public.opportunity_private_contacts) = 0,
  'moderator must not read private contacts');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000004', false);
select public.test_assert((select count(*) from public.opportunity_private_contacts) = 0,
  'an unrelated admin profile cannot read private contacts without the owner identity anchor');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
select public.test_assert((select count(*) from public.opportunity_private_contacts) = 1,
  'designated owner can read private contacts');
reset role;
do $boundary$
begin
  begin
    update public.opportunities set manufacture_year = 1949
    where id = '00000000-0000-4000-8000-000000000201';
    raise exception 'ASSERTION FAILED: invalid vehicle year update accepted';
  exception when check_violation then null;
  end;
  begin
    update public.opportunities set listing_type = 'wanted'
    where id = '00000000-0000-4000-8000-000000000102';
    raise exception 'ASSERTION FAILED: invalid listing type update accepted';
  exception when check_violation then null;
  end;
  begin
    update public.opportunities set attributes = 'null'::jsonb
    where id = '00000000-0000-4000-8000-000000000102';
    raise exception 'ASSERTION FAILED: non-object attributes update accepted';
  exception when check_violation then null;
  end;
  begin
    update public.opportunities set vehicle_condition = 'broken'
    where id = '00000000-0000-4000-8000-000000000102';
    raise exception 'ASSERTION FAILED: invalid vehicle condition update accepted';
  exception when check_violation then null;
  end;
  begin
    update public.opportunities set asking_price = -1
    where id = '00000000-0000-4000-8000-000000000102';
    raise exception 'ASSERTION FAILED: negative asking price update accepted';
  exception when check_violation then null;
  end;
  begin
    update public.opportunities set odometer_km = -1
    where id = '00000000-0000-4000-8000-000000000102';
    raise exception 'ASSERTION FAILED: negative odometer update accepted';
  exception when check_violation then null;
  end;
  begin
    update public.opportunities set payload_tons = -1
    where id = '00000000-0000-4000-8000-000000000102';
    raise exception 'ASSERTION FAILED: negative payload update accepted';
  exception when check_violation then null;
  end;
  begin
    update public.opportunities set axles = 13
    where id = '00000000-0000-4000-8000-000000000102';
    raise exception 'ASSERTION FAILED: invalid axle count update accepted';
  exception when check_violation then null;
  end;
  begin
    update public.opportunities set passenger_capacity = 501
    where id = '00000000-0000-4000-8000-000000000102';
    raise exception 'ASSERTION FAILED: invalid passenger capacity update accepted';
  exception when check_violation then null;
  end;
end
$boundary$;

-- The owner is recognized only through the fixed owner identity anchor.
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
select public.test_assert(private.is_platform_admin(), 'designated owner must be admin');
select public.test_assert(public.is_kom_platform_owner(), 'owner verification RPC must confirm the designated owner');
select public.test_assert(
  not has_function_privilege('anon', 'public.is_kom_platform_owner()', 'EXECUTE'),
  'anonymous callers must not execute the owner verification RPC');
select public.test_assert(private.has_kom_staff_permission('content_review'),
  'owner must pass the staff helper through owner authority');
select public.test_assert(not private.has_kom_staff_permission('unknown_capability'),
  'unknown capability keys must fail closed even for the owner');

select public.test_assert(
  (select owner_user_id = '00000000-0000-4000-8000-000000000001'
   from private.kom_platform_owner_identity where singleton = true),
  'the isolated test fixture explicitly anchors its designated owner after migration');

-- A different account with an admin profile must not inherit owner authority.
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000004', false);
select public.test_assert(not private.is_platform_admin(), 'unanchored admin profile must not be platform owner');
select public.test_assert(not public.is_kom_platform_owner(), 'unanchored admin profile must fail the owner verification RPC');

-- An admin profile without the immutable owner identity must not inherit
-- owner-only staff management or implicit staff capabilities.
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000004', false);
select public.test_assert(not private.has_kom_staff_permission('content_review'),
  'unanchored admin profile must not inherit staff capability or owner authority');
do $unanchored_admin$
begin
  begin
    perform * from public.get_kom_staff_permissions();
    raise exception 'ASSERTION FAILED: unanchored admin unexpectedly read staff permissions';
  exception when others then
    if sqlerrm = 'ASSERTION FAILED: unanchored admin unexpectedly read staff permissions' then raise; end if;
  end;
  begin
    perform public.set_kom_staff_permission(
      '00000000-0000-4000-8000-000000000003', 'content_review', true
    );
    raise exception 'ASSERTION FAILED: unanchored admin unexpectedly changed staff permissions';
  exception when others then
    if sqlerrm = 'ASSERTION FAILED: unanchored admin unexpectedly changed staff permissions' then raise; end if;
  end;
  begin
    perform * from public.get_kom_staff_review_queue();
    raise exception 'ASSERTION FAILED: unanchored admin unexpectedly read staff review queue';
  exception when others then
    if sqlerrm = 'ASSERTION FAILED: unanchored admin unexpectedly read staff review queue' then raise; end if;
  end;
end $unanchored_admin$;
reset role;


-- Ordinary member cannot inspect the roster or grant staff status.
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', false);
do $$
begin
  begin
    perform * from public.get_kom_staff_roster();
    raise exception 'ASSERTION FAILED: ordinary member unexpectedly read staff roster';
  exception when others then
    if sqlerrm = 'ASSERTION FAILED: ordinary member unexpectedly read staff roster' then raise; end if;
  end;
  begin
    perform public.set_kom_staff_role('00000000-0000-4000-8000-000000000003', true);
    raise exception 'ASSERTION FAILED: ordinary member unexpectedly changed staff role';
  exception when others then
    if sqlerrm = 'ASSERTION FAILED: ordinary member unexpectedly changed staff role' then raise; end if;
  end;
  begin
    perform * from public.get_kom_staff_review_queue();
    raise exception 'ASSERTION FAILED: ordinary member unexpectedly read staff review queue';
  exception when others then
    if sqlerrm = 'ASSERTION FAILED: ordinary member unexpectedly read staff review queue' then raise; end if;
  end;
end $$;
reset role;

-- Owner promotes an ordinary account, then grants one explicit capability.
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
select public.test_assert(public.set_kom_staff_role('00000000-0000-4000-8000-000000000003', true),
  'owner can promote a member to moderator');
select public.test_assert(public.set_kom_staff_permission(
  '00000000-0000-4000-8000-000000000003', 'content_review', true
), 'owner can grant an allowlisted capability to a moderator');
with inserted_review_fixture as (
  insert into public.opportunities(
    owner_id, category_id, title, description, status, governorate, city,
    site_address, work_scope, quantity, payment_terms
  ) values (
    '00000000-0000-4000-8000-000000000002',
    1, 'Staff-safe pending fixture',
    'A pending opportunity with general scope details for read-only staff triage.',
    'pending', 'Giza', '6 October', 'PRIVATE EXACT SITE ADDRESS',
    'General finishing works', '1200 square meters', 'Monthly statements'
  )
  returning id
)
insert into public.opportunity_private_contacts(opportunity_id, contact_name, contact_phone)
select id, 'Private contact fixture', '01012345678' from inserted_review_fixture;
select public.test_assert(
  (select count(*) = 1 from public.get_kom_staff_review_queue()
   where title = 'Staff-safe pending fixture'),
  'designated owner can read the narrow pending review queue');
select public.test_assert(
  position('site_address' in pg_get_function_result('public.get_kom_staff_review_queue()'::regprocedure)) = 0
  and position('owner_id' in pg_get_function_result('public.get_kom_staff_review_queue()'::regprocedure)) = 0,
  'staff review queue return type must omit exact address and owner identity');
select public.test_assert(
  not has_function_privilege('anon', 'public.get_kom_staff_review_queue()', 'EXECUTE'),
  'anonymous users must not execute the staff review queue');

-- Staff can pass only the granted capability; it cannot access owner RPCs or private rows.
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000003', false);
select public.test_assert(private.has_kom_staff_permission('content_review'),
  'moderator with explicit grant must pass the matching capability');
select public.test_assert(not private.has_kom_staff_permission('member_support'),
  'moderator must not inherit ungranted capabilities');
select public.test_assert(
  (select count(*) = 1 from public.get_kom_staff_review_queue()
   where title = 'Staff-safe pending fixture'),
  'moderator with content_review can read only the narrow pending queue');
select public.test_assert(
  (select count(*) = 0 from public.opportunity_private_contacts),
  'moderator with content_review cannot read owner-only private contacts');
do $$
begin
  begin
    perform * from public.get_kom_staff_roster();
    raise exception 'ASSERTION FAILED: moderator unexpectedly read owner roster';
  exception when others then
    if sqlerrm = 'ASSERTION FAILED: moderator unexpectedly read owner roster' then raise; end if;
  end;
  begin
    perform count(*) from private.kom_staff_permissions;
    raise exception 'ASSERTION FAILED: moderator unexpectedly read private permission table';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

-- Anonymous callers cannot execute authenticated capability helpers or owner RPCs.
set role anon;
select set_config('request.jwt.claim.sub', '', false);
do $$
begin
  begin
    perform private.has_kom_staff_permission('content_review');
    raise exception 'ASSERTION FAILED: anon unexpectedly executed capability helper';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.set_kom_staff_role('00000000-0000-4000-8000-000000000002', true);
    raise exception 'ASSERTION FAILED: anon unexpectedly executed owner role RPC';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

-- Owner demotion removes every capability and records the change.
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
select public.test_assert(public.set_kom_staff_role('00000000-0000-4000-8000-000000000003', false),
  'owner can remove staff status');
select public.test_assert(not exists (
  select 1 from private.kom_staff_permissions
  where staff_user_id = '00000000-0000-4000-8000-000000000003'
), 'demotion must delete all staff capability rows');
select public.test_assert(
  (select count(*) from public.audit_logs where action in
    ('staff_role_granted', 'staff_role_revoked', 'staff_permission_granted')) = 3,
  'role and capability changes must be audited'
);


-- Atomic transaction: quota, opportunity, private contact, and audit log commit together.
select public.test_assert(
  not has_function_privilege('anon', 'public.submit_kom_opportunity(uuid,jsonb,jsonb)', 'EXECUTE')
  and not has_function_privilege('authenticated', 'public.submit_kom_opportunity(uuid,jsonb,jsonb)', 'EXECUTE')
  and has_function_privilege('service_role', 'public.submit_kom_opportunity(uuid,jsonb,jsonb)', 'EXECUTE'),
  'only service_role can execute atomic submission RPC');

set role service_role;
do $atomic_success$
declare v_id uuid;
begin
  v_id := public.submit_kom_opportunity(
    '00000000-0000-4000-8000-000000000002',
    '{"category_id":1,"listing_type":"request","title":"مطلوب مقاول تشطيبات","description":"مطلوب تنفيذ أعمال تشطيب لمشروع سكني قائم بمدينة السادس من أكتوبر.","attributes":{"work_type":"finishing"},"status":"approved","owner_id":"00000000-0000-4000-8000-000000000001"}'::jsonb,
    '{"contact_name":"Site manager","contact_phone":"01012345678","contact_email":"site@example.test"}'::jsonb
  );
  perform public.test_assert((select owner_id='00000000-0000-4000-8000-000000000002' and status='pending' and listing_type='request' from public.opportunities where id=v_id),
    'atomic RPC forces verified owner and pending status');
  perform public.test_assert((select contact_phone='01012345678' from public.opportunity_private_contacts where opportunity_id=v_id),
    'private contact is stored separately');
  perform public.test_assert((select count(*)=1 from public.audit_logs where entity_id=v_id::text and action='opportunity_submitted'),
    'audit event is stored in the same transaction');
end
$atomic_success$;
reset role;

-- Force audit failure and prove that the listing, contact and quota all roll back.
create or replace function public.test_reject_kom_submission_audit()
returns trigger language plpgsql as $$
begin
  if new.action = 'opportunity_submitted' then raise exception 'forced audit failure'; end if;
  return new;
end;
$$;
create trigger test_reject_kom_submission_audit
before insert on public.audit_logs
for each row execute function public.test_reject_kom_submission_audit();

set role service_role;
do $atomic_rollback$
declare v_before integer; v_after integer;
begin
  select coalesce(request_count,0) into v_before
  from private.kom_submission_usage
  where user_id='00000000-0000-4000-8000-000000000002'
    and window_start=to_timestamp(floor(extract(epoch from now())/3600)*3600);
  begin
    perform public.submit_kom_opportunity(
      '00000000-0000-4000-8000-000000000002',
      '{"category_id":1,"listing_type":"offer","title":"فرصة مقاولات تجريبية","description":"تفاصيل كافية لاختبار التراجع الذري عند فشل سجل المراجعة.","attributes":{}}'::jsonb,
      '{"contact_name":"Rollback test","contact_phone":"01012345678"}'::jsonb
    );
    raise exception 'ASSERTION FAILED: audit failure did not abort submission';
  exception when others then
    if sqlerrm = 'ASSERTION FAILED: audit failure did not abort submission' then raise; end if;
  end;
  select coalesce(request_count,0) into v_after
  from private.kom_submission_usage
  where user_id='00000000-0000-4000-8000-000000000002'
    and window_start=to_timestamp(floor(extract(epoch from now())/3600)*3600);
  perform public.test_assert(v_after=v_before, 'quota counter rolls back with failed submission');
  perform public.test_assert(not exists(select 1 from public.opportunities where title='فرصة مقاولات تجريبية'),
    'opportunity row rolls back after audit failure');
  perform public.test_assert(not exists(select 1 from public.opportunity_private_contacts c join public.opportunities o on o.id=c.opportunity_id where o.title='فرصة مقاولات تجريبية'),
    'private contact row rolls back after audit failure');
end
$atomic_rollback$;
reset role;
drop trigger test_reject_kom_submission_audit on public.audit_logs;
drop function public.test_reject_kom_submission_audit();


rollback;
