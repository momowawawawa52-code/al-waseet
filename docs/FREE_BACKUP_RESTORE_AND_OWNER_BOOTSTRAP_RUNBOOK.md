# KOM Free Backup, Restore, and Owner Bootstrap Runbook

Status: prepared for staged release; **not executed against production**.
Production project: `manasakom` (`zdjkjixxgsgzcxoyepss`).

## 1. Free logical database backup

Supabase recommends regular CLI exports for Free-plan projects. The CLI uses Docker to run the compatible PostgreSQL dump tooling.

Run from a trusted local computer with Docker and the Supabase CLI installed. Obtain the database connection string from the project dashboard's Connect panel. Keep it in a local environment variable only; never paste it into chat, commit it, or put it in frontend code.

```sh
export DB_URL='postgresql://...'
supabase db dump --db-url "$DB_URL" -f roles.sql --role-only
supabase db dump --db-url "$DB_URL" -f schema.sql
supabase db dump --db-url "$DB_URL" -f data.sql --use-copy --data-only -x "storage.buckets_vectors" -x "storage.vector_indexes"
```

- Store the three files in an encrypted local folder and a second private off-site location.
- Record the export date, project ref, CLI version, and file checksums.
- Do not upload dumps to this public Git repository or any public artifact.
- The full schema/data dump includes database-resident Auth records such as `auth.users` and `auth.identities`, plus database schemas, RLS, functions, triggers, and Storage metadata. Do not narrow the dump to only `public,private` if the intent is to preserve Auth database records.
- Database dumps do **not** include the actual bytes of Storage objects. Back up bucket files separately using the Storage API/S3-compatible export path, then verify file counts and checksums. The current production read-only check found 0 buckets and 0 objects, but recheck immediately before any release backup.
- Auth provider configuration, SMTP settings, JWT/API secrets, Edge Function source/configuration, function secrets, custom domains, and DNS require separate controlled exports/records. Do not put secrets in GitHub or chat. The `auth.users` and `auth.identities` records currently each contain one row; no passwords or credential values were read.
- The commands above follow Supabase documented full logical-dump guidance. Supabase CLI filters internal platform schemas; do not substitute raw `pg_dump` without a separately reviewed compatibility plan.
- Supabase's managed daily backups and PITR are not assumed available on the Free plan.

## 2. Restore drill (must happen before production migrations)

1. Start an isolated local Supabase/Postgres environment; do not point restore commands at the production connection string.
2. Restore the roles, schema, and data dumps into that disposable local environment using the Supabase backup/restore guide.
3. Confirm key table counts, RLS enablement and policies, functions, triggers, and the presence of the private contact table.
4. Run the staged PostgreSQL integration suite against the restored disposable database.
5. Record the restore result and any objects that require separate recreation.

A successful export alone is **not** proof of recoverability. Production migration approval remains blocked until a restore drill has passed.

## 3. Safe owner identity bootstrap order

The owner identity migration is intentionally split to prevent locking the owner out:

1. Apply `202612120006_owner_identity_lock.sql`. This creates the private singleton table and owner-only role guard, but deliberately leaves the existing production `private.is_platform_admin()` check in place.
2. Independently verify the intended owner's Auth user UUID in the Supabase Auth dashboard. Confirm that the same UUID has a `public.profiles` row with `role = 'admin'`.
3. In a private SQL editor session as the database owner, insert exactly that verified UUID. Replace the placeholder locally; never commit it or share it in chat:

   ```sql
   begin;
   do $bootstrap$
   begin
     if exists (select 1 from private.kom_platform_owner_identity) then
       raise exception 'owner_identity_already_bootstrapped';
     end if;
     if not exists (
       select 1 from public.profiles
       where id = 'REPLACE_WITH_VERIFIED_AUTH_UUID'::uuid
         and role = 'admin'
     ) then
       raise exception 'verified_owner_profile_missing_or_not_admin';
     end if;
   end
   $bootstrap$;
   insert into private.kom_platform_owner_identity (singleton, owner_user_id)
   values (true, 'REPLACE_WITH_VERIFIED_AUTH_UUID'::uuid);
   commit;
   ```

4. Only after the insert is verified, apply `202612130001_activate_owner_identity.sql`. It has a fail-closed preflight and refuses activation unless exactly one valid owner anchor exists.
5. Verify the owner dashboard and moderation/contact access with a real owner session before continuing. Verify member and staff sessions cannot access owner-only actions.

Do not combine steps 1 and 4 into an unreviewed bulk deployment. Never guess the owner UUID from profile ordering or the number of admin profiles.

## 4. Rollback boundary

- No production migration or Edge Function deployment is authorized by this document.
- Before any future production write, preserve the logical dump, complete the restore drill, record current migration versions, and prepare a reviewed forward-fix/rollback plan.
- If owner activation fails its preflight, stop. Do not disable RLS, grant client access to the private schema, or broaden staff permissions as a workaround.
- Restoring a production backup can cause downtime and data loss after the restore point; it requires a separate explicit owner decision.

## References

- Supabase database backups: https://supabase.com/docs/guides/platform/backups
- Supabase CLI database dump: https://supabase.com/docs/reference/cli/supabase-db-dump
- Supabase backup and restore: https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore


## Verified production inventory — read-only check, 2026-12-13

- Project `manasakom` is `ACTIVE_HEALTHY`, PostgreSQL 17.
- Read-only counts at check time: `auth.users=1`, `auth.identities=1`, `storage.buckets=0`, `storage.objects=0`.
- The prior partial schema selection (`public,private`) would not be suitable as a complete database backup because it excludes Auth schema records. The commands in section 1 have been corrected to use the documented full schema/data dump.
- No backup was initiated: a production database connection string/password was not supplied to this workspace. Do not claim a backup exists until files are exported, checksummed, stored privately, and restored in an isolated environment.
- Supabase documentation distinguishes database backups from Storage object bytes and states Free-plan projects should regularly export via CLI. References: https://supabase.com/docs/guides/platform/backups and https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore
