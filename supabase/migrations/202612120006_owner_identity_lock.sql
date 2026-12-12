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

-- Preserve the existing owner only when the current database has exactly one admin.
-- If there are zero or multiple admins, no identity is guessed; the migration remains
-- fail-closed and requires a separately reviewed manual owner bootstrap.
-- Never commit an account UUID to this public repository.
insert into private.kom_platform_owner_identity(singleton, owner_user_id)
select true, p.id
from public.profiles p
where p.role = 'admin'
  and (select count(*) from public.profiles where role = 'admin') = 1
on conflict (singleton) do nothing;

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
