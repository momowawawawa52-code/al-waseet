-- Atomic submission transaction for the active manasakom schema.
-- Staged only. Apply only after separate owner approval and full migration review.
-- The Edge Function verifies the caller's session, then invokes this service-role-only
-- RPC once. Quota, public listing, private contact, and audit event share one transaction.

create or replace function public.submit_kom_opportunity(
  p_user_id uuid,
  p_opportunity jsonb,
  p_private_contact jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
set search_path = ''
as $function$
declare
  v_opportunity_id uuid;
  v_category_id bigint;
  v_title text;
  v_description text;
  v_listing_type text;
  v_attributes jsonb;
  v_private_contact jsonb;
  v_expected_start_date date;
begin
  if p_user_id is null
     or jsonb_typeof(p_opportunity) is distinct from 'object'
     or (p_private_contact is not null and jsonb_typeof(p_private_contact) is distinct from 'object') then
    raise exception using errcode = '22023', message = 'invalid_submission_payload';
  end if;

  begin
    v_category_id := nullif(p_opportunity ->> 'category_id', '')::bigint;
  exception when invalid_text_representation or numeric_value_out_of_range then
    raise exception using errcode = '22023', message = 'invalid_category';
  end;

  v_title := nullif(btrim(p_opportunity ->> 'title'), '');
  v_description := nullif(btrim(p_opportunity ->> 'description'), '');
  v_listing_type := p_opportunity ->> 'listing_type';
  v_attributes := coalesce(p_opportunity -> 'attributes', '{}'::jsonb);
  v_private_contact := coalesce(p_private_contact, '{}'::jsonb);

  begin
    v_expected_start_date := nullif(p_opportunity ->> 'expected_start_date', '')::date;
  exception when invalid_datetime_format or datetime_field_overflow then
    raise exception using errcode = '22023', message = 'invalid_expected_start_date';
  end;

  if v_category_id is null
     or v_title is null or length(v_title) < 5 or length(v_title) > 180
     or v_description is null or length(v_description) < 20 or length(v_description) > 12000
     or v_listing_type is null
     or v_listing_type not in ('offer', 'request')
     or jsonb_typeof(v_attributes) is distinct from 'object' then
    raise exception using errcode = '22023', message = 'invalid_submission_fields';
  end if;

  if not exists (select 1 from public.profiles p where p.id = p_user_id) then
    raise exception using errcode = '42501', message = 'profile_required';
  end if;

  if not exists (
    select 1 from public.categories c
    where c.id = v_category_id and c.is_active = true
  ) then
    raise exception using errcode = '22023', message = 'category_not_available';
  end if;

  -- The quota increment is part of this transaction and rolls back if any insert fails.
  if not public.consume_kom_submission_quota(p_user_id, 5, 3600) then
    raise exception using errcode = 'P0001', message = 'submission_rate_limit';
  end if;

  insert into public.opportunities (
    owner_id, category_id, listing_type, title, description, attributes,
    status, governorate, city, site_address, work_scope, quantity,
    payment_terms, expected_start_date
  ) values (
    p_user_id, v_category_id, v_listing_type, v_title, v_description, v_attributes,
    'pending',
    nullif(btrim(p_opportunity ->> 'governorate'), ''),
    nullif(btrim(p_opportunity ->> 'city'), ''),
    nullif(btrim(p_opportunity ->> 'site_address'), ''),
    nullif(btrim(p_opportunity ->> 'work_scope'), ''),
    nullif(btrim(p_opportunity ->> 'quantity'), ''),
    nullif(btrim(p_opportunity ->> 'payment_terms'), ''),
    v_expected_start_date
  )
  returning id into v_opportunity_id;

  if nullif(btrim(v_private_contact ->> 'contact_name'), '') is not null
     or nullif(btrim(v_private_contact ->> 'contact_phone'), '') is not null
     or nullif(btrim(v_private_contact ->> 'contact_email'), '') is not null then
    insert into public.opportunity_private_contacts (
      opportunity_id, contact_name, contact_phone, contact_email
    ) values (
      v_opportunity_id,
      nullif(btrim(v_private_contact ->> 'contact_name'), ''),
      nullif(btrim(v_private_contact ->> 'contact_phone'), ''),
      nullif(btrim(v_private_contact ->> 'contact_email'), '')
    );
  end if;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, details)
  values (
    p_user_id, 'opportunity_submitted', 'opportunity', v_opportunity_id::text,
    jsonb_build_object('listing_type', v_listing_type, 'category_id', v_category_id, 'status', 'pending')
  );

  return v_opportunity_id;
end;
$function$;

revoke all on function public.submit_kom_opportunity(uuid, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.submit_kom_opportunity(uuid, jsonb, jsonb) to service_role;
grant select on public.profiles, public.categories to service_role;
grant select, insert on public.opportunities to service_role;
grant select, insert on public.audit_logs to service_role;
grant insert on public.opportunity_private_contacts to service_role;
grant usage, select on sequence public.audit_logs_id_seq to service_role;

comment on function public.submit_kom_opportunity(uuid, jsonb, jsonb) is
  'Atomic, service-role-only opportunity submission: quota, pending listing, private contact, and audit event in one transaction.';
