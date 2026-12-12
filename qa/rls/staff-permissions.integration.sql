-- Isolated PostgreSQL integration test for KOM staff and owner boundaries.
-- Runs only against the disposable PostgreSQL service in GitHub Actions.
\set ON_ERROR_STOP on

create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;

create schema auth;
create schema private;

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

create or replace function private.is_platform_admin()
returns boolean
language sql
stable
as $$ select false $$;

insert into public.profiles(id, display_name, role) values
  ('00000000-0000-4000-8000-000000000001', 'Owner test', 'admin'),
  ('00000000-0000-4000-8000-000000000002', 'Member test', 'member'),
  ('00000000-0000-4000-8000-000000000003', 'Staff test', 'member'),
  ('00000000-0000-4000-8000-000000000004', 'Other admin test', 'admin');

\ir ../../supabase/migrations/202612120004_staff_permission_foundation.sql
\ir ../../supabase/migrations/202612120005_staff_roster_management.sql
\ir ../../supabase/migrations/202612120006_owner_identity_lock.sql

-- This is test-only bootstrap data in the disposable database.
insert into private.kom_platform_owner_identity(singleton, owner_user_id)
values (true, '00000000-0000-4000-8000-000000000001');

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

-- The owner is recognized only through the fixed owner identity anchor.
select public.test_assert(
  private.is_platform_admin(),
  'owner identity anchor must authorize the designated owner'
) where current_setting('request.jwt.claim.sub', true) is null;

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
select public.test_assert(private.is_platform_admin(), 'designated owner must be admin');
select public.test_assert(not private.has_kom_staff_permission('content_review') is false,
  'owner must pass the staff helper through owner authority');

-- A different account with an admin profile must not inherit owner authority.
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000004', false);
select public.test_assert(not private.is_platform_admin(), 'unanchored admin profile must not be platform owner');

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
end $$;
reset role;

-- Owner promotes an ordinary account, then grants one explicit capability.
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
select public.test_assert(public.set_kom_staff_role('00000000-0000-4000-8000-000000000003', true),
  'owner can promote a member to moderator');
select public.test_assert(public.set_kom_staff_permission(
  '00000000-0000-4000-8000-000000000003', 'content_review', true
), 'owner can grant an allowlisted capability to a moderator');

-- Staff can pass only the granted capability; it cannot access owner RPCs or private rows.
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000003', false);
select public.test_assert(private.has_kom_staff_permission('content_review'),
  'moderator with explicit grant must pass the matching capability');
select public.test_assert(not private.has_kom_staff_permission('member_support'),
  'moderator must not inherit ungranted capabilities');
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

rollback;
