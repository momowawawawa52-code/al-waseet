-- Stage the immutable owner identity anchor without changing current admin authorization.
-- The owner must be explicitly bootstrapped before migration 202612130001 is applied.
-- This keeps the existing owner dashboard available during the transition.
-- Never commit an account UUID to this public repository.

create table if not exists private.kom_platform_owner_identity (
  singleton boolean primary key default true check (singleton),
  owner_user_id uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

alter table private.kom_platform_owner_identity enable row level security;
revoke all on table private.kom_platform_owner_identity from public, anon, authenticated, service_role;
grant select on table private.kom_platform_owner_identity to postgres;

comment on table private.kom_platform_owner_identity is
  'Single immutable platform-owner identity anchor. It is populated only by the separately verified private bootstrap runbook before the owner-lock migration is applied.';
