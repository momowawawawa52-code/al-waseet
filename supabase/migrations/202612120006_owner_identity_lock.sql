-- Immutable owner identity anchor for KOM.
-- Staged development migration only. Do not apply to production without explicit owner approval.
-- Keep this identity fixed; staff remain moderators and cannot inherit owner authority.

create table if not exists private.kom_platform_owner_identity (
  singleton boolean primary key default true check (singleton),
  owner_user_id uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

alter table private.kom_platform_owner_identity enable row level security;
revoke all on table private.kom_platform_owner_identity from public, anon, authenticated, service_role;
grant select on table private.kom_platform_owner_identity to postgres;

-- Bootstrap the singleton owner row separately, after verifying the intended owner
-- through a controlled, private administrative procedure.
-- This migration deliberately does not select or seed an owner identity.
-- Never commit an account UUID to this public repository.

create or replace function private.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from private.kom_platform_owner_identity oi
    join public.profiles p on p.id = oi.owner_user_id
    where oi.singleton = true
      and oi.owner_user_id = (select auth.uid())
      and p.role = 'admin'
  );
$function$;

create or replace function private.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if new.role is distinct from old.role
     and (
       ((select auth.uid()) is not null and not private.is_platform_admin())
       or (
         (select auth.uid()) is null
         and coalesce(current_setting('role', true), 'none') not in ('none', 'postgres', 'supabase_admin')
       )
     ) then
    raise insufficient_privilege using
      message = 'Profile role can only be changed by the designated platform owner';
  end if;
  new.updated_at := now();
  return new;
end;
$function$;

drop trigger if exists profiles_guard_role_change on public.profiles;
create trigger profiles_guard_role_change
  before update of role on public.profiles
  for each row execute function private.guard_profile_role();

comment on table private.kom_platform_owner_identity is
  'Single immutable platform-owner identity anchor. Only the designated owner UUID can pass private.is_platform_admin(); staff permissions never confer owner authority.';
