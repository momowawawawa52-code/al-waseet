"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");
const migration = fs.readFileSync("supabase/migrations/202612120006_owner_identity_lock.sql", "utf8");
const finalizeMigration = fs.readFileSync("supabase/migrations/202612130001_finalize_owner_identity_lock.sql", "utf8");
const bootstrapRunbook = fs.readFileSync("docs/OWNER_IDENTITY_BOOTSTRAP_RUNBOOK.md", "utf8");
const staffPermissions = fs.readFileSync("supabase/migrations/202612120004_staff_permission_foundation.sql", "utf8");
const staffRoster = fs.readFileSync("supabase/migrations/202612120005_staff_roster_management.sql", "utf8");

assert.ok(migration.includes("private.kom_platform_owner_identity"), "A private owner identity anchor must exist");
assert.ok(migration.includes("check (singleton)"), "The owner identity table must enforce one singleton row");
assert.ok(!/\b[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\b/i.test(migration), "No account UUID may be committed to the public migration");
assert.ok(!/insert\s+into\s+private\.kom_platform_owner_identity/i.test(migration), "Migration must not guess or automatically seed the platform owner");
assert.ok(bootstrapRunbook.includes("كتلة bootstrap اليدوية"), "Owner identity bootstrap must remain a separate controlled step");
assert.ok(!migration.includes("create or replace function private.is_platform_admin"), "Table staging must not replace the live admin predicate before bootstrap");
assert.ok(finalizeMigration.includes("owner_bootstrap_preflight"), "Final owner lock must require a bootstrap preflight");
assert.ok(finalizeMigration.includes("private.kom_platform_owner_identity"), "Final owner lock must use the private identity anchor");
assert.ok(finalizeMigration.includes("raise exception"), "Final owner lock must fail closed when bootstrap is missing");
assert.ok(!/count\(\*\) from public\.profiles where role = 'admin'\) = 1/.test(migration), "Migration must not infer owner identity from the current admin count");
assert.ok(!/values\s*\(\s*true\s*,\s*['"][0-9a-f-]{36}/i.test(migration), "Owner UUID must never be hard-coded in the public migration");
assert.ok(migration.includes("revoke all on table private.kom_platform_owner_identity from public, anon, authenticated, service_role"), "No API role may mutate or read the owner identity table directly");
assert.ok(finalizeMigration.includes("oi.owner_user_id = (select auth.uid())"), "Owner checks must compare the authenticated user to the immutable owner identity");
assert.ok(finalizeMigration.includes("p.role = 'admin'"), "The designated owner must retain the admin role");
assert.ok(finalizeMigration.toLowerCase().includes("designated platform owner"), "Role changes must be owner-only");
assert.ok(finalizeMigration.includes("new.id = v_owner_user_id") && finalizeMigration.includes("new.role is distinct from 'admin'"), "The designated owner profile must not be demoted accidentally");
assert.ok(staffPermissions.includes("'content_review', 'member_support', 'reports_view'"), "Staff capability allowlist must remain narrow");
assert.ok(!/admin|payments|billing/i.test(staffPermissions.match(/'content_review', 'member_support', 'reports_view'/)?.[0] || ""), "Staff capabilities must not include owner-only controls");
assert.ok(staffRoster.includes("v_target_role not in ('member', 'moderator')"), "Staff management must exclude admin accounts");
assert.ok(!/set role\s*=\s*'admin'|values\s*\([^)]*'admin'/i.test(staffRoster), "Staff management must never create or promote admin accounts");

console.log("KOM immutable owner identity audit passed");
console.log(JSON.stringify({
  ownerIdentity: "single private UUID anchor; bootstrap is a separate controlled step",
  staffCanBecomeOwner: false,
  staffCanManagePayments: false,
  directClientOwnerTableAccess: false,
  productionMigrationApplied: false
}, null, 2));
