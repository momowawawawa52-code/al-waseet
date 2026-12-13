-- Disposable RLS policies based on the read-only production policy inventory.
-- Applied only to the local Supabase stack created in CI.
\set ON_ERROR_STOP on

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.opportunities enable row level security;
alter table public.audit_logs enable row level security;
alter table public.moderation_events enable row level security;

grant select, update on public.profiles to authenticated;
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
grant select on public.opportunities to anon, authenticated;
grant insert, update, delete on public.opportunities to authenticated;
grant select on public.audit_logs, public.moderation_events to authenticated;

create policy profiles_select_self_or_admin
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_platform_admin()));
create policy profiles_update_self
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select private.is_platform_admin()))
  with check (id = (select auth.uid()) or (select private.is_platform_admin()));

create policy categories_read_active
  on public.categories for select to anon, authenticated
  using (is_active or (select private.is_platform_admin()));
create policy categories_admin_insert
  on public.categories for insert to authenticated
  with check ((select private.is_platform_admin()));
create policy categories_admin_update
  on public.categories for update to authenticated
  using ((select private.is_platform_admin()))
  with check ((select private.is_platform_admin()));
create policy categories_admin_delete
  on public.categories for delete to authenticated
  using ((select private.is_platform_admin()));

create policy opportunities_read_approved_or_owner_or_admin
  on public.opportunities for select to anon, authenticated
  using (status = 'approved' or owner_id = (select auth.uid())
         or (select private.is_platform_admin()));
create policy opportunities_insert_pending
  on public.opportunities for insert to authenticated
  with check (owner_id = (select auth.uid()) and status = 'pending');
create policy opportunities_update_owner_pending_or_admin
  on public.opportunities for update to authenticated
  using ((owner_id = (select auth.uid()) and status = 'pending')
         or (select private.is_platform_admin()))
  with check ((owner_id = (select auth.uid()) and status = 'pending')
              or (select private.is_platform_admin()));
create policy opportunities_delete_owner_pending_or_admin
  on public.opportunities for delete to authenticated
  using ((owner_id = (select auth.uid()) and status = 'pending')
         or (select private.is_platform_admin()));

create policy audit_admin_read
  on public.audit_logs for select to authenticated
  using ((select private.is_platform_admin()));
create policy moderation_admin_only
  on public.moderation_events for all to authenticated
  using ((select private.is_platform_admin()))
  with check ((select private.is_platform_admin()));

insert into public.opportunities(
  id, owner_id, category_id, title, description, status
) values (
  '90000000-0000-4000-8000-000000000001',
  :'member_user_id',
  1,
  'Member pending CI opportunity',
  'A sufficiently detailed pending opportunity used only for isolated authorization tests.',
  'pending'
);
insert into public.opportunity_private_contacts(
  opportunity_id, contact_name, contact_phone
) values (
  '90000000-0000-4000-8000-000000000001',
  'Private CI contact',
  '01000000000'
);

