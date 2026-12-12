-- Shared offer/request discriminator for every marketplace category.
-- Staged migration only: do not apply to production until the owner approves the migration review.
-- Existing opportunities are preserved as offers for backwards compatibility.
alter table public.opportunities
  add column if not exists listing_type text,
  add column if not exists attributes jsonb not null default '{}'::jsonb;

update public.opportunities
set listing_type = 'offer'
where listing_type is null;

alter table public.opportunities
  alter column listing_type set default 'offer',
  alter column listing_type set not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'opportunities_listing_type_check'
      and conrelid = 'public.opportunities'::regclass
  ) then
    alter table public.opportunities
      add constraint opportunities_listing_type_check
      check (listing_type in ('offer', 'request')) not valid;
  end if;
end
$$;

alter table public.opportunities validate constraint opportunities_listing_type_check;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'opportunities_attributes_object_check'
      and conrelid = 'public.opportunities'::regclass
  ) then
    alter table public.opportunities
      add constraint opportunities_attributes_object_check
      check (jsonb_typeof(attributes) = 'object') not valid;
  end if;
end
$$;

alter table public.opportunities validate constraint opportunities_attributes_object_check;

create index if not exists opportunities_approved_listing_type_category_idx
  on public.opportunities (listing_type, category_id, created_at desc)
  where status = 'approved';

comment on column public.opportunities.listing_type is
  'Marketplace direction: offer = معروض, request = مطلوب. Existing rows default to offer.';

-- Server-only rolling quota for opportunity submissions. No prompt or contact data is stored.
create table if not exists private.kom_submission_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  window_start timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0),
  primary key (user_id, window_start)
);

alter table private.kom_submission_usage enable row level security;
revoke all on table private.kom_submission_usage from public, anon, authenticated;
grant usage on schema private to service_role;
grant select, insert, update, delete on table private.kom_submission_usage to service_role;

create or replace function public.consume_kom_submission_quota(
  p_user_id uuid,
  p_limit integer default 5,
  p_window_seconds integer default 3600
)
returns boolean
language plpgsql
set search_path = ''
as $function$
declare
  v_window timestamptz;
  v_count integer;
begin
  if p_user_id is null or p_limit is null or p_window_seconds is null
     or p_limit < 1 or p_window_seconds < 60 or p_window_seconds > 86400 then
    return false;
  end if;

  v_window := to_timestamp(
    floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds
  );

  insert into private.kom_submission_usage(user_id, window_start, request_count)
  values(p_user_id, v_window, 1)
  on conflict (user_id, window_start)
  do update set request_count = private.kom_submission_usage.request_count + 1
  returning request_count into v_count;

  delete from private.kom_submission_usage
  where window_start < now() - interval '2 days';

  return v_count <= p_limit;
end;
$function$;

revoke all on function public.consume_kom_submission_quota(uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_kom_submission_quota(uuid, integer, integer) to service_role;

create index if not exists opportunities_pending_owner_created_idx
  on public.opportunities(owner_id, created_at desc)
  where status = 'pending';
