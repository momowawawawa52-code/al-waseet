-- Granular staff permissions for KOM.
-- Staged only: review and approve this migration before applying it to the live database.
-- This migration creates permission records and safe admin-only management RPCs.
-- It does NOT assign permissions, change profile roles, or grant staff access to any existing data.

create table if not exists private.kom_staff_permissions (
  staff_user_id uuid not null references public.profiles(id) on delete cascade,
  permission_key text not null
    check (permission_key in ('content_review', 'member_support', 'reports_view')),
  granted_by uuid not null references public.profiles(id),
  granted_at timestamptz not null default now(),
  primary key (staff_user_id, permission_key)
);

alter table private.kom_staff_permissions enable row level security;
revoke all on table private.kom_staff_permissions from public, anon, authenticated;
grant select, insert, update, delete on table private.kom_staff_permissions to postgres;

comment on table private.kom_staff_permissions is
  'Owner-managed staff capability grants. No grants are created by this migration. Permission keys are inert until explicitly wired into reviewed RLS policies or server-side authorization checks.';

create or replace function private.has_kom_staff_permission(p_permission_key text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select case
    when (select auth.uid()) is null then false
    when p_permission_key not in ('content_review', 'member_support', 'reports_view') then false
    when private.is_platform_admin() then true
    else exists (
      select 1
      from public.profiles p
      join private.kom_staff_permissions sp on sp.staff_user_id = p.id
      where p.id = (select auth.uid())
        and p.role = 'moderator'
        and sp.permission_key = p_permission_key
    )
  end;
$function$;

revoke all on function private.has_kom_staff_permission(text) from public, anon;
grant execute on function private.has_kom_staff_permission(text) to authenticated;

create or replace function public.get_kom_staff_permissions()
returns table (
  staff_user_id uuid,
  display_name text,
  permission_key text,
  granted_by uuid,
  granted_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $function$
begin
  if not private.is_platform_admin() then
    raise exception 'Only the platform owner can view staff permissions';
  end if;

  return query
  select sp.staff_user_id, p.display_name, sp.permission_key, sp.granted_by, sp.granted_at
  from private.kom_staff_permissions sp
  join public.profiles p on p.id = sp.staff_user_id
  where p.role = 'moderator'
  order by p.display_name, sp.permission_key;
end;
$function$;

revoke all on function public.get_kom_staff_permissions() from public, anon;
grant execute on function public.get_kom_staff_permissions() to authenticated;

create or replace function public.set_kom_staff_permission(
  p_staff_user_id uuid,
  p_permission_key text,
  p_enabled boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_target_role text;
begin
  if not private.is_platform_admin() then
    raise exception 'Only the platform owner can change staff permissions';
  end if;

  if p_staff_user_id is null
     or p_enabled is null
     or p_permission_key is null
     or p_permission_key not in ('content_review', 'member_support', 'reports_view') then
    raise exception 'Invalid staff permission request';
  end if;

  if p_staff_user_id = (select auth.uid()) then
    raise exception 'The platform owner cannot grant staff permissions to themselves';
  end if;

  select role into v_target_role
  from public.profiles
  where id = p_staff_user_id
  for update;

  if v_target_role is distinct from 'moderator' then
    raise exception 'Staff permissions can only be assigned to an existing moderator account';
  end if;

  if p_enabled then
    insert into private.kom_staff_permissions(staff_user_id, permission_key, granted_by)
    values (p_staff_user_id, p_permission_key, (select auth.uid()))
    on conflict (staff_user_id, permission_key)
    do update set granted_by = excluded.granted_by, granted_at = now();

    insert into public.audit_logs(actor_id, action, entity_type, entity_id, details)
    values (
      (select auth.uid()), 'staff_permission_granted', 'staff_permission',
      p_staff_user_id::text,
      jsonb_build_object('permission', p_permission_key)
    );
  else
    delete from private.kom_staff_permissions
    where staff_user_id = p_staff_user_id
      and permission_key = p_permission_key;

    if found then
      insert into public.audit_logs(actor_id, action, entity_type, entity_id, details)
      values (
        (select auth.uid()), 'staff_permission_revoked', 'staff_permission',
        p_staff_user_id::text,
        jsonb_build_object('permission', p_permission_key)
      );
    end if;
  end if;

  return true;
end;
$function$;

revoke all on function public.set_kom_staff_permission(uuid, text, boolean) from public, anon;
grant execute on function public.set_kom_staff_permission(uuid, text, boolean) to authenticated;


-- Read-only staff triage: return a narrow pending queue without private contact
-- details, exact site addresses, owner identity, audit data, or moderation powers.
create or replace function private.get_kom_staff_review_queue()
returns table (
  opportunity_id uuid,
  title text,
  description text,
  category_id bigint,
  governorate text,
  city text,
  work_scope text,
  quantity text,
  payment_terms text,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $function$
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;

  if not private.has_kom_staff_permission('content_review') then
    raise exception 'Insufficient permission to view the staff review queue';
  end if;

  return query
  select o.id, o.title, o.description, o.category_id,
         o.governorate, o.city, o.work_scope, o.quantity,
         o.payment_terms, o.created_at
  from public.opportunities o
  where o.status = 'pending'
  order by o.created_at asc
  limit 100;
end;
$function$;

revoke all on function private.get_kom_staff_review_queue() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.get_kom_staff_review_queue() to authenticated;

-- Public Data API entry point is invoker-security only; privileged access is
-- contained in the private function above, which validates the caller's grant.
create or replace function public.get_kom_staff_review_queue()
returns table (
  opportunity_id uuid,
  title text,
  description text,
  category_id bigint,
  governorate text,
  city text,
  work_scope text,
  quantity text,
  payment_terms text,
  created_at timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $function$
  select * from private.get_kom_staff_review_queue();
$function$;

revoke all on function public.get_kom_staff_review_queue() from public, anon;
grant execute on function public.get_kom_staff_review_queue() to authenticated;

comment on function public.get_kom_staff_review_queue() is
  'Read-only, least-privilege staff triage queue. Does not grant approval, rejection, private contacts, exact site address, or audit-log access.';
