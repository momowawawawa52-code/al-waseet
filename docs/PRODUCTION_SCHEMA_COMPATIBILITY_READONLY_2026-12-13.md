# Read-only production schema compatibility check — 2026-12-13

## Scope
Read-only metadata inspection of active Supabase project `manasakom` (`zdjkjixxgsgzcxoyepss`). No data or schema was changed.

## Findings relevant to staged opportunity submission
- `public.opportunities` already contains the base columns used by the staged atomic submission RPC: `id` (UUID with `gen_random_uuid()` default), `owner_id`, `category_id`, `title`, `description`, `status`, `governorate`, `city`, `site_address`, `work_scope`, `quantity`, `payment_terms`, `expected_start_date`, and `created_at`.
- `listing_type` and `attributes` are not yet present in production; staged migration `202612120003_listing_intent.sql` adds them.
- `public.profiles` contains the required `id`, `role`, `display_name`, `created_at`, and `updated_at` fields.
- `public.categories` contains `id` and `is_active`, as required by the submission validation.
- `public.audit_logs` contains `actor_id`, `action`, `entity_type`, `entity_id`, and `details`. Its `id` is a BY DEFAULT identity column backed by `public.audit_logs_id_seq`; the staged sequence grant therefore has a matching sequence in production.
- `public.opportunity_private_contacts` already exists with the contact columns used by the RPC. Its live table does not currently expose the `updated_at` column declared by the staged create-table definition, but the submission RPC and current owner review code do not reference that column. Because the migration uses `CREATE TABLE IF NOT EXISTS`, it will not add that optional column to an existing table.

## Implications
- The key table/column contracts used by the submission RPC are present or are added by the staged listing-intent migration.
- The audit identity sequence assumption has been verified, not guessed.
- The existing private contacts table requires a policy reconciliation, which the staged migration explicitly performs by enabling RLS, resetting the owner-read policy, and setting service-role write grants.
- This is a metadata compatibility review only. It does not prove that the staged migrations will apply cleanly to the full production schema, and it is not approval to apply them.

## Safety status
- All queries were SELECT-only metadata queries.
- No production SQL writes, migrations, Edge Function deployment, data changes, Pages changes, or merge occurred.
- Full migration dry-run against a separate Supabase staging database, real Auth sessions, and backup/restore evidence remain release gates.
