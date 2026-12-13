-- Private contact details for opportunity owners and designated platform owner.
-- Staged only: do not apply to production without explicit owner approval.
-- The service role writes contact details; only the designated owner can read them.
create table if not exists public.opportunity_private_contacts (
  opportunity_id uuid primary key references public.opportunities(id) on delete cascade,
  contact_name text,
  contact_phone text,
  contact_email text,
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint opportunity_private_contacts_nonempty_check
    check (contact_name is not null or contact_phone is not null or contact_email is not null or internal_notes is not null)
);
alter table public.opportunity_private_contacts enable row level security;
revoke all on table public.opportunity_private_contacts from public, anon, authenticated;
grant select on table public.opportunity_private_contacts to authenticated;
grant select, insert, update, delete on table public.opportunity_private_contacts to service_role;
grant usage on schema private to authenticated;
revoke all on function private.is_platform_admin() from public, anon;
grant execute on function private.is_platform_admin() to authenticated;
drop policy if exists "platform_owner_reads_private_opportunity_contacts" on public.opportunity_private_contacts;
create policy "platform_owner_reads_private_opportunity_contacts"
  on public.opportunity_private_contacts for select to authenticated
  using ((select private.is_platform_admin()));
comment on table public.opportunity_private_contacts is
  'Private contact details, separated from public opportunity content. Only the designated platform owner may read rows; writes are performed by the trusted submission Edge Function service role.';
