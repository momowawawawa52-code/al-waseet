-- Activate immutable owner checks only after the owner identity has been
-- independently verified and inserted into private.kom_platform_owner_identity.
-- Deployment order: apply 202612120006_owner_identity_lock.sql, bootstrap exactly
-- one verified owner UUID using the controlled procedure in the release runbook,
-- then apply this migration. Never apply this migration with an empty anchor table.

do $owner_anchor_preflight$
declare
  v_owner_id uuid;
  v_owner_count integer;
  v_admin_count integer;
begin
  select count(*) into v_owner_count
  from private.kom_platform_owner_identity
  where singleton = true;

  select owner_user_id into v_owner_id
  from private.kom_platform_owner_identity
  where singleton = true
  limit 1;

  if v_owner_count <> 1 or v_owner_id is null then
    raise exception using
      errcode = '55000',
      message = 'owner_identity_not_bootstrapped_exactly_once';
  end if;

  select count(*) into v_admin_count
  from public.profiles
  where id = v_owner_id and role = 'admin';

  if v_admin_count <> 1 then
    raise exception using
      errcode = '55000',
      message = 'verified_owner_profile_missing_or_not_admin';
  end if;
end
$owner_anchor_preflight$;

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

comment on function private.is_platform_admin() is
  'Only the independently verified singleton owner identity is platform admin; staff roles never confer owner authority.';
