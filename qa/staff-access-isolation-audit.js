"use strict";
const fs = require("node:fs");
const assert = require("node:assert/strict");

const permissionSql = fs.readFileSync("supabase/migrations/202612120004_staff_permission_foundation.sql", "utf8");
const rosterSql = fs.readFileSync("supabase/migrations/202612120005_staff_roster_management.sql", "utf8");
const ownerSql = fs.readFileSync("supabase/migrations/202612120006_owner_identity_lock.sql", "utf8");
const ownerActivationSql = fs.readFileSync("supabase/migrations/202612130001_activate_owner_identity.sql", "utf8");
const dashboard = fs.readFileSync("auth.js", "utf8");

const staffSql = permissionSql + "\n" + rosterSql;
const policyDeclarationPattern = /\b(?:create|alter)\s+policy\b/i;
assert.ok(policyDeclarationPattern.test("create policy staff_test on public.opportunities"), "Policy audit matcher must detect a policy declaration");
assert.ok(!policyDeclarationPattern.test("comment on table public.opportunities is 'policy review pending'"), "Policy audit matcher must ignore ordinary comments");
assert.ok(!policyDeclarationPattern.test(staffSql), "Staff foundation must not introduce RLS policies before a separately reviewed access-control design");
const protectedTables = [
  "public.opportunities",
  "public.opportunity_private_contacts",
  "public.moderation_events",
  "public.audit_logs"
];

for (const table of protectedTables) {
  const escaped = table.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  assert.ok(
    !new RegExp("\\b(?:create|alter)\\s+policy\\b[\\s\\S]{0,500}\\bon\\s+" + escaped, "i").test(staffSql),
    "Staff foundation must not add or alter access policies on " + table
  );
  assert.ok(
    !new RegExp("\\bgrant\\b[\\s\\S]{0,180}\\bon\\s+" + escaped + "\\s+to\\s+(?:public|anon|authenticated|moderator)", "i").test(staffSql),
    "Staff foundation must not grant direct table access to " + table
  );
}

assert.ok(permissionSql.includes("revoke all on table private.kom_staff_permissions from public, anon, authenticated"), "Staff permission records must remain inaccessible to client roles");
assert.ok(permissionSql.includes("revoke all on function private.has_kom_staff_permission(text) from public, anon"), "Anonymous callers must not execute the staff capability helper");
assert.ok(permissionSql.includes("grant execute on function private.has_kom_staff_permission(text) to authenticated"), "Authenticated capability checks must still be evaluated by the helper");
assert.ok(permissionSql.includes("p.role = 'moderator'"), "A capability grant must be tied to a moderator profile");
assert.ok(permissionSql.includes("p_permission_key not in ('content_review', 'member_support', 'reports_view')"), "Only the reviewed staff capability allowlist may be granted");

const setPermissionStart = permissionSql.indexOf("create or replace function public.set_kom_staff_permission(");
const setPermissionEnd = permissionSql.indexOf("$function$;", setPermissionStart);
assert.ok(setPermissionStart >= 0 && setPermissionEnd > setPermissionStart, "Staff permission RPC must have a bounded definition");
const setPermission = permissionSql.slice(setPermissionStart, setPermissionEnd);
assert.ok(setPermission.indexOf("if not private.is_platform_admin()") < setPermission.indexOf("insert into private.kom_staff_permissions"), "Only the designated owner may change staff capability records");
assert.ok(setPermission.includes("staff_permission_granted") && setPermission.includes("staff_permission_revoked"), "Capability changes must be audited");

const setRoleStart = rosterSql.indexOf("create or replace function public.set_kom_staff_role(");
const setRoleEnd = rosterSql.indexOf("$function$;", setRoleStart);
assert.ok(setRoleStart >= 0 && setRoleEnd > setRoleStart, "Staff role RPC must have a bounded definition");
const setRole = rosterSql.slice(setRoleStart, setRoleEnd);
assert.ok(setRole.indexOf("if not private.is_platform_admin()") < setRole.indexOf("update public.profiles"), "Only the designated owner may change staff roles");
assert.ok(setRole.includes("v_target_role not in ('member', 'moderator')"), "Staff role changes must never target an admin account");
assert.ok(setRole.includes("delete from private.kom_staff_permissions"), "Removing staff status must revoke every staff capability");

assert.ok(ownerActivationSql.includes("oi.owner_user_id = (select auth.uid())"), "Activated owner authority must be bound to the designated owner identity");
const ownerBootstrapPattern = /\binsert\s+into\s+private\.kom_platform_owner_identity\b/i;
assert.ok(ownerBootstrapPattern.test("insert into private.kom_platform_owner_identity (owner_user_id) values ('verified-at-runtime')"), "Owner bootstrap matcher must detect an embedded identity insert");
assert.ok(!ownerBootstrapPattern.test(ownerSql), "Owner identity migration must not automatically select or seed an admin account");
assert.ok(ownerSql.includes("Bootstrap the singleton owner row separately"), "Owner identity bootstrap must remain a separate controlled step");
assert.ok(!ownerSql.includes("count(*) from public.profiles where role = 'admin') = 1"), "Owner identity migration must not infer ownership from the admin count");
assert.ok(!/values\s*\(\s*true\s*,\s*['"][0-9a-f-]{36}/i.test(ownerSql), "Owner identity migration must not hard-code a user UUID");
assert.ok(ownerSql.includes("private.is_platform_admin()") && ownerActivationSql.includes("create or replace function private.is_platform_admin()"), "Owner guard must call the authorization predicate, activated only in the gated migration");

const openStart = dashboard.indexOf("async function openOwnerDashboard()");
const openEnd = dashboard.indexOf("async function refreshAccount", openStart);
const openOwner = dashboard.slice(openStart, openEnd);
assert.ok(openOwner.indexOf('profile?.role !== "admin"') < openOwner.indexOf("loadPendingOpportunities()"), "Owner moderation data must load only after the owner role gate");
assert.ok(openOwner.indexOf('profile?.role !== "admin"') < openOwner.indexOf("loadStaffRoster()"), "Staff roster must load only after the owner role gate");
assert.ok(!openOwner.includes("has_kom_staff_permission"), "Staff capabilities must not bypass the owner-only dashboard gate");

console.log("KOM staff access isolation audit passed");
console.log(JSON.stringify({
  protectedTables,
  staffDirectAccess: false,
  staffModeration: "not granted by staff foundation",
  ownerApproval: "designated owner only",
  productionChanges: false
}, null, 2));
