-- Establish the private schema before any migration creates private objects.
-- This is safe to apply repeatedly and contains no project-specific identity.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;
