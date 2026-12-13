"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const runbook = fs.readFileSync("docs/FREE_BACKUP_RESTORE_AND_OWNER_BOOTSTRAP_RUNBOOK.md", "utf8");

assert.ok(runbook.includes('supabase db dump --db-url "$DB_URL" -f roles.sql --role-only'));
assert.ok(runbook.includes('supabase db dump --db-url "$DB_URL" -f schema.sql'));
assert.ok(runbook.includes('supabase db dump --db-url "$DB_URL" -f data.sql --use-copy --data-only -x "storage.buckets_vectors" -x "storage.vector_indexes"'));
assert.ok(!runbook.includes("--schema public,private"), "A partial schema dump must not be described as the complete database backup");
assert.ok(runbook.includes("auth.users") && runbook.includes("auth.identities"), "Auth database records must be accounted for");
assert.ok(runbook.includes("actual bytes of Storage objects") || runbook.includes("Storage objects"), "Storage object bytes must be backed up separately");
assert.ok(runbook.includes("Auth provider configuration") && runbook.includes("Edge Function source/configuration"), "Non-database configuration must be inventoried separately");
assert.ok(runbook.includes("No backup was initiated"), "The runbook must not imply a production backup was already taken");
assert.ok(!/postgres(?:ql)?:\/\/[^\s'"]+:[^\s'"]+@/i.test(runbook), "No real database connection string may be committed");
assert.ok(!/service_role\s*[:=]\s*['"][^'"]+['"]/i.test(runbook), "No service-role secret may be committed");

console.log("KOM backup runbook scope audit passed");
