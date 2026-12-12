-- Shared offer/request discriminator for every marketplace category.
-- Staged migration only: do not apply to production until the owner approves the migration review.
-- Existing opportunities are preserved as offers for backwards compatibility.
alter table public.opportunities
  add column if not exists listing_type text;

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

create index if not exists opportunities_approved_listing_type_category_idx
  on public.opportunities (listing_type, category_id, created_at desc)
  where status = 'approved';

comment on column public.opportunities.listing_type is
  'Marketplace direction: offer = معروض, request = مطلوب. Existing rows default to offer.';
