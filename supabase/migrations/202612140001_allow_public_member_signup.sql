-- Allow public member registration while preserving owner-only administration.
-- New accounts are created by the existing profile trigger with role='member'.
-- The immutable owner identity remains the sole source of admin authorization.

create or replace function private.guard_auth_signup()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  -- Registration creates an ordinary member profile; this trigger must not
  -- infer or grant platform roles from email or user-supplied metadata.
  return new;
end;
$function$;

revoke all on function private.guard_auth_signup() from public, anon, authenticated;
comment on function private.guard_auth_signup() is
  'Allows public Auth signup; new profiles are members by default and owner privileges remain anchored to the private owner identity.';
