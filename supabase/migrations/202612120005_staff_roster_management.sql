-- Owner-managed staff roster and role assignment.
-- Staged only: apply only after reviewing migration 202612120004_staff_permission_foundation.sql.
-- This does not assign any staff member automatically.

create or replace function public.get_kom_staff_roster()
returns table (
  staff_user_id uuid,
  display_name text,
  role text,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $function$
begin
  if not private.is_platform_admin() then
    raise exception 'Only the platform owner can view the staff roster';
  end if;

  return query
  select p.id, p.display_name, p.role, p.created_at
  from public.profiles p
  where p.role in ('member', 'moderator')
  order by p.created_at desc
  limit 200;
end;
$function$;

revoke all on function public.get_kom_staff_roster() from public, anon;
grant execute on function public.get_kom_staff_roster() to authenticated;

create or replace function public.set_kom_staff_role(
  p_staff_user_id uuid,
  p_make_staff boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_target_role text;
  v_removed_permissions integer := 0;
begin
  if not private.is_platform_admin() then
    raise exception 'Only the platform owner can change staff roles';
  end if;

  if p_staff_user_id is null or p_make_staff is null then
    raise exception 'Invalid staff role request';
  end if;

  if p_staff_user_id = (select auth.uid()) then
    raise exception 'The platform owner cannot change their own staff role';
  end if;

  select p.role into v_target_role
  from public.profiles p
  where p.id = p_staff_user_id
  for update;

  if v_target_role is null or v_target_role not in ('member', 'moderator') then
    raise exception 'Only an existing non-owner account can be selected';
  end if;

  if p_make_staff and v_target_role = 'member' then
    update public.profiles set role = 'moderator' where id = p_staff_user_id;
    insert into public.audit_logs(actor_id, action, entity_type, entity_id, details)
    values (
      (select auth.uid()), 'staff_role_granted', 'staff_account', p_staff_user_id::text,
      jsonb_build_object('role', 'moderator')
    );
  elsif not p_make_staff and v_target_role = 'moderator' then
    delete from private.kom_staff_permissions where staff_user_id = p_staff_user_id;
    get diagnostics v_removed_permissions = row_count;
    update public.profiles set role = 'member' where id = p_staff_user_id;
    insert into public.audit_logs(actor_id, action, entity_type, entity_id, details)
    values (
      (select auth.uid()), 'staff_role_revoked', 'staff_account', p_staff_user_id::text,
      jsonb_build_object('role', 'member', 'removed_permission_count', v_removed_permissions)
    );
  end if;

  return true;
end;
$function$;

revoke all on function public.set_kom_staff_role(uuid, boolean) from public, anon;
grant execute on function public.set_kom_staff_role(uuid, boolean) to authenticated;
