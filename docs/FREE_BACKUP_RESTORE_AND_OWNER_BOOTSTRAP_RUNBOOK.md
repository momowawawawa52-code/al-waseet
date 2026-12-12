# KOM Free Backup, Restore, and Owner Bootstrap Runbook

Status: prepared for staged release; **not executed against production**.
Production project: `manasakom` (`zdjkjixxgsgzcxoyepss`).

## 1. Free logical database backup

Supabase recommends regular CLI exports for Free-plan projects. The CLI uses Docker to run the compatible PostgreSQL dump tooling.

Run from a trusted local computer with Docker and the Supabase CLI installed. Obtain the database connection string from the project dashboard's Connect panel. Keep it in a local environment variable only; never paste it into chat, commit it, or put it in frontend code.

```sh
export DB_URL='postgresql://...'
supabase db dump --db-url "$DB_URL" -f roles.sql --role-only
supabase db dump --db-url "$DB_URL" --schema public,private -f schema.sql
supabase db dump --db-url "$DB_URL" -f data.sql --use-copy --data-only
```

- Store the three files in an encrypted local folder and a second private off-site location.
- Record the export date, project ref, CLI version, and file checksums.
- Do not upload dumps to this public Git repository or any public artifact.
- This logical export is not a full platform snapshot: Auth-managed data/configuration, Storage file objects, Edge Function source/configuration, secrets, and DNS are not all contained in it. Preserve these separately through their respective controlled exports/configuration records. Validate whether any required Auth data needs a separate supported export before treating the backup as complete.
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
