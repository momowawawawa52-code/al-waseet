-- Finalize the immutable owner identity lock only after explicit private bootstrap.
-- If the owner row is absent or does not reference an admin profile, abort this migration.
-- The existing admin authorization remains intact until this migration succeeds.
-- Never place a real owner UUID in this migration or in Git.

do $owner_bootstrap_preflight$
begin
  if not exists (
    select 1
    from private.kom_platform_owner_identity oi
    join public.profiles p on p.id = oi.owner_user_id
    where oi.singleton = true
      and p.role = 'admin'
  ) then
    raise exception
      'KOM owner identity is not bootstrapped. Verify the intended auth user and profile, run the private owner bootstrap runbook, then retry this migration.';
  end if;

  if (select count(*) from private.kom_platform_owner_identity) <> 1 then
    raise exception 'KOM owner identity must contain exactly one singleton row';
  end if;
end
$owner_bootstrap_preflight$;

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

revoke all on function private.is_platform_admin() from public, anon;
grant execute on function private.is_platform_admin() to authenticated;

create or replace function private.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_owner_user_id uuid;
begin
  select owner_user_id
    into v_owner_user_id
  from private.kom_platform_owner_identity
  where singleton = true;

  if new.id = v_owner_user_id and new.role is distinct from 'admin' then
    raise exception 'The designated platform owner profile must remain admin';
  end if;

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
grant execute on function public.is_kom_platform_owner() to authenticated;
