"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");
const migration = fs.readFileSync("supabase/migrations/202612120006_owner_identity_lock.sql", "utf8");
const activation = fs.readFileSync("supabase/migrations/202612130001_activate_owner_identity.sql", "utf8");
const staffPermissions = fs.readFileSync("supabase/migrations/202612120004_staff_permission_foundation.sql", "utf8");
const staffRoster = fs.readFileSync("supabase/migrations/202612120005_staff_roster_management.sql", "utf8");
const ownerUi = fs.readFileSync("auth.js", "utf8");

assert.ok(migration.includes("private.kom_platform_owner_identity"), "A private owner identity anchor must exist");
assert.ok(migration.includes("check (singleton)"), "The owner identity table must enforce one singleton row");
assert.ok(!/\b[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\b/i.test(migration), "No account UUID may be committed to the public migration");
assert.ok(!/insert\s+into\s+private\.kom_platform_owner_identity/i.test(migration), "Migration must not guess or automatically seed the platform owner");
assert.ok(migration.includes("Bootstrap the singleton owner row separately"), "Owner identity bootstrap must remain a separate controlled step");
assert.ok(activation.includes("owner_anchor_preflight"), "Owner identity activation must run a bootstrap preflight");
assert.ok(!/count\(\*\) from public\.profiles where role = 'admin'\) = 1/.test(migration), "Migration must not infer owner identity from the current admin count");
assert.ok(!/values\s*\(\s*true\s*,\s*['"][0-9a-f-]{36}/i.test(migration), "Owner UUID must never be hard-coded in the public migration");
assert.ok(migration.includes("revoke all on table private.kom_platform_owner_identity from public, anon, authenticated, service_role"), "No API role may mutate or read the owner identity table directly");
assert.ok(!migration.includes("create or replace function private.is_platform_admin()"), "Owner admin checks must not switch before verified bootstrap");
assert.ok(activation.includes("oi.owner_user_id = (select auth.uid())"), "Activated owner checks must compare the authenticated user to the immutable owner identity");
assert.ok(activation.includes("p.role = 'admin'"), "The designated owner must retain the admin role");
assert.ok(activation.includes("owner_identity_not_bootstrapped_exactly_once") && activation.includes("verified_owner_profile_missing_or_not_admin"), "Activation must fail closed until exactly one verified admin owner is bootstrapped");
assert.ok(migration.toLowerCase().includes("designated platform owner"), "Role changes must be owner-only");
assert.ok(migration.includes("drop trigger if exists profiles_guard_role on public.profiles"), "Migration must reconcile the actual live trigger name");
assert.ok(migration.includes("create trigger profiles_guard_role") && migration.includes("before update on public.profiles") && migration.includes("execute function private.guard_profile_role()"), "Owner guard must replace the existing all-column profile trigger without losing updated_at behavior");
assert.ok(!/create trigger profiles_guard_role_change/i.test(migration), "Migration must not leave a duplicate profile role trigger");
assert.ok(migration.includes("current_setting('role', true)") && migration.includes("coalesce(current_setting('role', true), 'none') not in ('none', 'postgres', 'supabase_admin')"), "API roles without an authenticated owner identity must not bypass the role-change guard");
assert.ok(staffPermissions.includes("'content_review', 'member_support', 'reports_view'"), "Staff capability allowlist must remain narrow");
assert.ok(!/admin|payments|billing/i.test(staffPermissions.match(/'content_review', 'member_support', 'reports_view'/)?.[0] || ""), "Staff capabilities must not include owner-only controls");
assert.ok(staffRoster.includes("v_target_role not in ('member', 'moderator')"), "Staff management must exclude admin accounts");
assert.ok(!/set role\s*=\s*'admin'|values\s*\([^)]*'admin'/i.test(staffRoster), "Staff management must never create or promote admin accounts");


assert.ok(ownerUi.includes('if (error || profile?.role !== "admin")'), "Owner dashboard must stop when the profile role cannot be verified");
assert.ok(ownerUi.includes('.eq("status", "pending").order("created_at"'), "Moderation queue must load pending opportunities only");
assert.ok(ownerUi.includes('.eq("id", item.id).eq("status", "pending").select("id").maybeSingle()'), "Moderation decisions must use a pending-only compare-and-set update");
assert.ok(ownerUi.includes("approve.disabled = true;") && ownerUi.includes("reject.disabled = true;"), "Both moderation actions must be disabled while a decision is in flight");
assert.ok(ownerUi.includes('client.from("opportunity_private_contacts")'), "Private contact details must be read from the dedicated private table");
assert.ok(ownerUi.includes('client.rpc("get_kom_staff_roster")'), "Staff roster must be loaded through the owner-checked RPC");

console.log("KOM immutable owner identity audit passed");
console.log(JSON.stringify({
  ownerIdentity: "single private UUID anchor; bootstrap is a separate controlled step",
  staffCanBecomeOwner: false,
  staffCanManagePayments: false,
  directClientOwnerTableAccess: false,
  productionMigrationApplied: false
}, null, 2));
