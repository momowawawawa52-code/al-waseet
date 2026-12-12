#!/usr/bin/env bash
set -euo pipefail

: "${PGPASSWORD:?PGPASSWORD must be set for the isolated PostgreSQL test service}"
export PGHOST="${PGHOST:-127.0.0.1}"
export PGPORT="${PGPORT:-5432}"
export PGUSER="${PGUSER:-postgres}"

backup_dir="$(mktemp -d)"
cleanup() {
  for db in kom_category_test kom_test kom_submission_test; do
    dropdb --if-exists "${db}_restore" >/dev/null 2>&1 || true
  done
  rm -rf "$backup_dir"
}
trap cleanup EXIT

for db in kom_category_test kom_test kom_submission_test; do
  echo "Backup/restore smoke test: $db"
  pg_dump --format=custom --no-owner --no-acl --file "$backup_dir/$db.dump" "$db"
  createdb "${db}_restore"
  pg_restore --exit-on-error --no-owner --no-acl --dbname "${db}_restore" "$backup_dir/$db.dump"

  while IFS= read -r table; do
    [[ -z "$table" ]] && continue
    before="$(psql --no-psqlrc --tuples-only --no-align --dbname "$db" --command "SELECT count(*) FROM public.\"$table\";")"
    after="$(psql --no-psqlrc --tuples-only --no-align --dbname "${db}_restore" --command "SELECT count(*) FROM public.\"$table\";")"
    if [[ "$before" != "$after" ]]; then
      echo "RESTORE MISMATCH: $db.public.$table source=$before restored=$after" >&2
      exit 1
    fi
  done < <(psql --no-psqlrc --tuples-only --no-align --dbname "$db" --command "SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename;")

  echo "PASS: $db restored; all public table row counts match."
done
