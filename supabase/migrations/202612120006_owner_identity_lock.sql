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
  if (select auth.uid()) is not null
     and new.role is distinct from old.role
     and not private.is_platform_admin() then
    raise exception 'Profile role can only be changed by the designated platform owner';
  end if;
  new.updated_at := now();
  return new;
end;
$function$;

comment on table private.kom_platform_owner_identity is
  'Single immutable platform-owner identity anchor. Only the designated owner UUID can pass private.is_platform_admin(); staff permissions never confer owner authority.';


-- Narrow authenticated owner-verification RPC for the browser dashboard.
-- Invoker security keeps the private owner predicate as the authorization source.
create or replace function public.is_kom_platform_owner()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $function$
  select private.is_platform_admin();
$function$;

revoke all on function public.is_kom_platform_owner() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_platform_admin() to authenticated;
grant execute on function public.is_kom_platform_owner() to authenticated;
