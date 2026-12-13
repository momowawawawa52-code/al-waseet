"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const contacts = fs.readFileSync("supabase/migrations/202612120007_private_opportunity_contacts.sql", "utf8").toLowerCase();
const quota = fs.readFileSync("supabase/migrations/202612120008_quota_denial_no_consumption.sql", "utf8").toLowerCase();
const atomic = fs.readFileSync("supabase/migrations/202612120009_atomic_opportunity_submission.sql", "utf8").toLowerCase();
const integration = fs.readFileSync("qa/rls/staff-permissions.integration.sql", "utf8").toLowerCase();
const workflow = fs.readFileSync(".github/workflows/kom-preview-pages.yml", "utf8");

// 007: contact data is isolated and only the immutable owner predicate can read it.
assert.ok(contacts.includes("create table if not exists public.opportunity_private_contacts"), "Private contact table must exist");
assert.ok(contacts.includes("alter table public.opportunity_private_contacts enable row level security"), "Private contact table must have RLS enabled");
assert.ok(contacts.includes("revoke all on table public.opportunity_private_contacts from public, anon, authenticated"), "Client roles must have no direct write or default read grants");
assert.ok(contacts.includes("grant select on table public.opportunity_private_contacts to authenticated"), "Authenticated SELECT must be constrained by owner-only RLS");
assert.ok(contacts.includes("grant select, insert, update, delete on table public.opportunity_private_contacts to service_role"), "Trusted submission service must manage private contacts");
assert.ok(contacts.includes("using ((select private.is_platform_admin()))"), "Private contact SELECT policy must use the owner authorization predicate");
assert.ok(!contacts.includes("for all"), "Private contact migration must not create a broad all-operations policy");

// 008: quota denial must not consume counters, and only the server role may call quota RPCs.
assert.ok(quota.includes("where private.kom_submission_usage.request_count < p_limit"), "Submission quota upsert must not increment after the limit");
assert.ok(quota.includes("return v_count is not null"), "Submission quota must return denial when the conditional upsert changes no row");
assert.ok(quota.includes("begin") && quota.includes("with bumped as"), "Multi-window AI quota updates must use a rollback-capable subtransaction");
assert.ok(quota.includes("if v_bumped_count <> 3 then"), "AI quota must reject partial minute/day/month increments");
assert.ok(quota.includes("exception when sqlstate") && quota.includes("return false"), "AI quota denial must roll back partial window updates and return false");
assert.ok(quota.includes("revoke all on function public.consume_kom_submission_quota(uuid, integer, integer) from public, anon, authenticated"), "Clients must not execute submission quota RPC");
assert.ok(quota.includes("grant execute on function public.consume_kom_submission_quota(uuid, integer, integer) to service_role"), "Only service_role may execute submission quota RPC");
assert.ok(quota.includes("revoke all on function public.consume_kom_ai_quota(uuid, integer, integer, integer) from public, anon, authenticated"), "Clients must not execute AI quota RPC");

// 009: one server-only transaction owns quota, pending listing, private contact and audit.
assert.ok(atomic.includes("create or replace function public.submit_kom_opportunity("), "Atomic submission RPC must exist");
assert.ok(atomic.includes("revoke all on function public.submit_kom_opportunity(uuid, jsonb, jsonb) from public, anon, authenticated"), "Atomic submission RPC must be inaccessible to clients");
assert.ok(atomic.includes("grant execute on function public.submit_kom_opportunity(uuid, jsonb, jsonb) to service_role"), "Atomic submission RPC must be server-only");
assert.ok(atomic.includes("if not public.consume_kom_submission_quota(p_user_id, 5, 3600) then"), "Quota must be consumed inside the atomic transaction");
assert.ok(atomic.includes("'pending',"), "New opportunities must always enter pending review");
assert.ok(atomic.includes("insert into public.opportunity_private_contacts"), "Private contact must be written separately in the same transaction");
assert.ok(atomic.includes("insert into public.audit_logs"), "Submission audit event must be written in the same transaction");
assert.ok(atomic.includes("where c.id = v_category_id and c.is_active = true"), "Inactive categories must be rejected");
assert.ok(atomic.includes("v_title is null or length(v_title) < 5 or length(v_title) > 180"), "Title length must be bounded");
assert.ok(atomic.includes("v_description is null or length(v_description) < 20 or length(v_description) > 12000"), "Description length must be bounded");
assert.ok(!atomic.includes("security definer"), "Atomic submission must not silently bypass RLS with SECURITY DEFINER");

// The existing disposable PostgreSQL integration suite must actually apply and exercise 007–009.
for (const migration of [
  "202612120007_private_opportunity_contacts.sql",
  "202612120008_quota_denial_no_consumption.sql",
  "202612120009_atomic_opportunity_submission.sql"
]) assert.ok(integration.includes(migration), "PostgreSQL integration suite must apply " + migration);
for (const scenario of [
  "ordinary member must not read private contacts",
  "moderator must not read private contacts",
  "designated owner can read private contacts",
  "denied submission request does not increment the quota counter",
  "only service_role can execute atomic submission RPC",
  "atomic RPC forces verified owner and pending status",
  "private contact is stored separately",
  "audit event is stored in the same transaction",
  "quota counter rolls back with failed submission",
  "opportunity row rolls back after audit failure",
  "private contact row rolls back after audit failure"
]) assert.ok(integration.includes(scenario.toLowerCase()), "PostgreSQL integration suite must cover: " + scenario);

assert.ok(workflow.includes("qa/rls/staff-permissions.integration.sql"), "CI must execute the disposable PostgreSQL integration suite");
console.log("KOM migrations 007–009 security and integration-coverage audit passed");
console.log(JSON.stringify({
  privateContacts: "owner-only RLS; service-role writes",
  quotaDenial: "no counter consumption; multi-window rollback",
  submission: "server-only atomic transaction; pending by default",
  postgresIntegrationScenarios: 11,
  productionDatabaseTouched: false
}, null, 2));
