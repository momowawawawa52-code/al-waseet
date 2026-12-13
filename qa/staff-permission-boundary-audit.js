"use strict";
const fs = require("node:fs");
const assert = require("node:assert/strict");

const sql = fs.readFileSync("supabase/migrations/202612120004_staff_permission_foundation.sql", "utf8");
const roster = fs.readFileSync("supabase/migrations/202612120005_staff_roster_management.sql", "utf8");
const ownerIdentity = fs.readFileSync("supabase/migrations/202612130001_finalize_owner_identity_lock.sql", "utf8");
const auth = fs.readFileSync("auth.js", "utf8");

assert.ok(sql.includes("create table if not exists private.kom_staff_permissions"), "Staff grants must live in a private table");
assert.ok(sql.includes("alter table private.kom_staff_permissions enable row level security"), "Staff grants table must have RLS enabled");
assert.ok(sql.includes("revoke all on table private.kom_staff_permissions from public, anon, authenticated"), "Client roles must have no direct grant-table access");
assert.ok(sql.includes("grant select, insert, update, delete on table private.kom_staff_permissions to postgres"), "Only the database owner role may directly manage grant records");

function bodyOf(source, marker, label) {
  const start = source.indexOf(marker);
  const end = source.indexOf("$function$;", start);
  assert.ok(start >= 0 && end > start, label + " must have a bounded SQL function body");
  return source.slice(start, end);
}

const helper = bodyOf(sql, "create or replace function private.has_kom_staff_permission(", "Capability helper");
assert.ok(helper.includes("security definer") && helper.includes("set search_path = ''"), "Capability helper must use a fixed empty search path");
assert.ok(helper.includes("when (select auth.uid()) is null then false"), "Unauthenticated callers must fail closed");
assert.ok(helper.includes("when private.is_platform_admin() then true"), "The designated owner must retain full capability");
assert.ok(helper.includes("p_permission_key not in ('content_review', 'member_support', 'reports_view')"), "Unknown capability names must fail closed");
assert.ok(helper.includes("p.role = 'moderator'"), "Only an active moderator may receive staff capabilities");
assert.ok(helper.includes("sp.permission_key = p_permission_key"), "Capability checks must match the exact requested permission");
assert.ok(sql.includes("revoke all on function private.has_kom_staff_permission(text) from public, anon"), "Anonymous users must not execute the capability helper");
assert.ok(sql.includes("grant execute on function private.has_kom_staff_permission(text) to authenticated"), "Signed-in users may invoke the helper, which must enforce its own checks");

const getter = bodyOf(sql, "create or replace function public.get_kom_staff_permissions()", "Permission-list RPC");
assert.ok(getter.includes("security definer") && getter.includes("set search_path = ''"), "Permission-list RPC must use a fixed search path");
assert.ok(getter.indexOf("if not private.is_platform_admin()") < getter.indexOf("return query"), "Owner authorization must precede permission-list reads");
assert.ok(getter.includes("where p.role = 'moderator'"), "Permission listing must exclude non-staff accounts");
assert.ok(sql.includes("revoke all on function public.get_kom_staff_permissions() from public, anon"), "Anonymous callers must not list staff grants");

const setter = bodyOf(sql, "create or replace function public.set_kom_staff_permission(", "Permission-management RPC");
assert.ok(setter.includes("security definer") && setter.includes("set search_path = ''"), "Permission-management RPC must use a fixed search path");
const ownerGate = setter.indexOf("if not private.is_platform_admin()");
for (const operation of ["select role into v_target_role", "insert into private.kom_staff_permissions", "delete from private.kom_staff_permissions", "insert into public.audit_logs"]) {
  assert.ok(ownerGate >= 0 && ownerGate < setter.indexOf(operation), "Owner authorization must precede: " + operation);
}
assert.ok(setter.includes("p_staff_user_id is null") && setter.includes("p_enabled is null") && setter.includes("p_permission_key is null"), "Null permission requests must be rejected");
assert.ok(setter.includes("p_permission_key not in ('content_review', 'member_support', 'reports_view')"), "Only the allowlisted capabilities may be assigned");
assert.ok(setter.includes("p_staff_user_id = (select auth.uid())"), "The owner cannot grant staff capabilities to themselves");
assert.ok(setter.includes("for update"), "Target role must be locked while permissions are changed");
assert.ok(setter.includes("v_target_role is distinct from 'moderator'"), "Permissions may only be assigned to an existing moderator");
assert.ok(setter.includes("on conflict (staff_user_id, permission_key)"), "Repeated grants must be idempotent");
assert.ok(setter.includes("if found then"), "Revocation must only be audited when a grant actually existed");
assert.ok(setter.includes("'staff_permission_granted'") && setter.includes("'staff_permission_revoked'"), "Both grant and revoke actions must be audited");
assert.ok(sql.includes("revoke all on function public.set_kom_staff_permission(uuid, text, boolean) from public, anon"), "Anonymous users must not alter staff permissions");
assert.ok(sql.includes("grant execute on function public.set_kom_staff_permission(uuid, text, boolean) to authenticated"), "Signed-in callers must still pass the internal owner gate");

const queue = bodyOf(sql, "create or replace function private.get_kom_staff_review_queue()", "Staff review queue");
assert.ok(queue.includes("security definer") && queue.includes("set search_path = ''"), "Private queue function must use a fixed search path");
assert.ok(queue.includes("(select auth.uid()) is null"), "Anonymous queue access must fail closed");
assert.ok(queue.includes("private.has_kom_staff_permission('content_review')"), "Queue access must require the explicit content_review capability");
assert.ok(queue.includes("where o.status = 'pending'") && queue.includes("limit 100"), "Queue must be limited to pending rows and a bounded result set");
assert.ok(!queue.includes("site_address") && !queue.includes("owner_id") && !queue.includes("opportunity_private_contacts"), "Queue must omit exact addresses, owner identity, and private contacts");
assert.ok(!/\\b(insert|update|delete)\\b/i.test(queue), "Queue capability must remain read-only");

const publicQueue = bodyOf(sql, "create or replace function public.get_kom_staff_review_queue()", "Public queue wrapper");
assert.ok(publicQueue.includes("security invoker"), "Public RPC wrapper must not be SECURITY DEFINER");
assert.ok(sql.includes("revoke all on function public.get_kom_staff_review_queue() from public, anon"), "Anonymous callers must not execute the queue RPC");
assert.ok(sql.includes("grant execute on function public.get_kom_staff_review_queue() to authenticated"), "Only signed-in callers may invoke the queue RPC");

const ownerCheck = bodyOf(ownerIdentity, "create or replace function public.is_kom_platform_owner()", "Owner verification RPC");
assert.ok(ownerCheck.includes("security invoker") && ownerCheck.includes("private.is_platform_admin()"), "Browser owner verification must delegate to the immutable private owner predicate without SECURITY DEFINER");
assert.ok(ownerIdentity.includes("revoke all on function public.is_kom_platform_owner() from public, anon"), "Anonymous callers must not execute owner verification");
assert.ok(ownerIdentity.includes("grant execute on function public.is_kom_platform_owner() to authenticated"), "Only authenticated callers may request owner verification");
assert.ok(auth.includes('client.rpc("is_kom_platform_owner")'), "Owner dashboard must verify owner identity through the backend RPC");
assert.ok(auth.includes('p_permission_key: "content_review"'), "Owner UI may grant only the wired read-only content-review capability");
assert.ok(!auth.includes('p_permission_key: "member_support"') && !auth.includes('p_permission_key: "reports_view"'), "Unimplemented support and reports capabilities must remain unavailable");

const demotion = bodyOf(roster, "create or replace function public.set_kom_staff_role(", "Staff-role RPC");
assert.ok(demotion.includes("delete from private.kom_staff_permissions") && demotion.includes("get diagnostics v_removed_permissions = row_count"), "Removing staff status must revoke and count every capability");
assert.ok(demotion.includes("'staff_role_revoked'"), "Staff demotion must be recorded in the audit log");

console.log("KOM staff permission boundary audit passed");
console.log(JSON.stringify({
  directClientGrantTableAccess: false,
  unauthenticatedCapability: false,
  unknownCapability: false,
  allowedCapabilities: ["content_review", "member_support", "reports_view"],
  grantTargets: ["moderator"],
  ownerOnlyGrantAndRevoke: true,
  grantAndRevokeAudited: true,
  demotionRevokesAllCapabilities: true
}, null, 2));
