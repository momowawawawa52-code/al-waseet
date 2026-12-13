-- Remove the redundant SELECT policy. The ALL policy already enforces the same
-- owner-only predicate for SELECT and all other operations.
-- This keeps private opportunity contact access restricted to the platform owner.
drop policy if exists platform_owner_reads_private_opportunity_contacts
  on public.opportunity_private_contacts;
