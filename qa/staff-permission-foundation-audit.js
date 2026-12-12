"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");
const migration = fs.readFileSync("supabase/migrations/202612120004_staff_permission_foundation.sql", "utf8");

assert.ok(migration.includes("private.kom_staff_permissions"), "Staff grants must be stored in the private schema");
assert.ok(migration.includes("alter table private.kom_staff_permissions enable row level security"), "Staff permission storage must enable RLS");
assert.ok(migration.includes("revoke all on table private.kom_staff_permissions from public, anon, authenticated"), "Clients must not access staff grants directly");
assert.ok(migration.includes("primary key (staff_user_id, permission_key)"), "Each staff member may have at most one grant per capability");
assert.ok(migration.includes("p.role = 'moderator'"), "Permission checks must require the moderator role");
assert.ok(migration.includes("v_target_role is distinct from 'moderator'"), "The owner RPC must refuse grants to ordinary members or admins");
assert.ok(migration.includes("or p_permission_key is null"), "The owner RPC must explicitly reject a missing capability key");
assert.ok(migration.includes("where id = p_staff_user_id\n  for update;"), "Permission changes must lock the target profile to serialize against staff demotion");
assert.ok(migration.includes("p_staff_user_id = (select auth.uid())"), "The owner RPC must prevent self-granting");
assert.ok(migration.includes("Only the platform owner can change staff permissions"), "Only the owner may grant or revoke capabilities");
assert.ok(migration.includes("Only the platform owner can view staff permissions"), "Only the owner may inspect the permission roster");
assert.ok(migration.includes("staff_permission_granted") && migration.includes("staff_permission_revoked"), "Permission changes must be recorded in the audit log");
assert.ok(migration.includes("private.has_kom_staff_permission"), "A dedicated database permission predicate must exist for future policy checks");
assert.ok(migration.includes("'content_review', 'member_support', 'reports_view'"), "The capability allowlist must exclude owner-only administration");
assert.ok(!/insert\s+into\s+private\.kom_staff_permissions[\s\S]*?values\s*\(/i.test(migration.split("create or replace function public.set_kom_staff_permission")[0]), "The migration must not pre-grant any staff capability");
assert.ok(migration.includes("Permission keys are inert until explicitly wired"), "The migration must document that grants alone do not authorize access to protected business data");
assert.ok(migration.includes("revoke all on function public.set_kom_staff_permission(uuid, text, boolean) from public, anon"), "Unauthenticated users must not call the grant RPC");
assert.ok(migration.includes("grant execute on function public.set_kom_staff_permission(uuid, text, boolean) to authenticated"), "Authenticated owner sessions must be able to use the owner-checked grant RPC");

console.log("KOM staff permission foundation audit passed");
console.log(JSON.stringify({
  permissionKeys: ["content_review", "member_support", "reports_view"],
  defaultGrants: 0,
  ownerOnlyManagement: true,
  directClientTableAccess: false,
  auditTrail: true,
  protectedDataAccess: "not granted until separate RLS integration and tests"
}, null, 2));
