"use strict";
const fs = require("node:fs");
const assert = require("node:assert/strict");

const migration = fs.readFileSync("supabase/migrations/202612120001_kom_ai_usage_quota.sql", "utf8");
const edge = fs.readFileSync("supabase/functions/kom-opportunity-assistant/index.ts", "utf8");

assert.ok(migration.includes("private.kom_ai_usage"), "Quota counters must live in the private schema");
assert.ok(migration.includes("ENABLE ROW LEVEL SECURITY"), "Quota table must have RLS enabled");
assert.ok(migration.includes("REVOKE ALL ON TABLE private.kom_ai_usage FROM PUBLIC, anon, authenticated"), "Client roles must have no quota-table access");
assert.ok(migration.includes("GRANT EXECUTE ON FUNCTION public.consume_kom_ai_quota"), "Only the service role should execute quota RPC");
assert.ok(!migration.includes("SECURITY DEFINER"), "Quota RPC must remain invoker-security");
assert.ok(migration.includes("'minute'") && migration.includes("'day'") && migration.includes("'month'"), "Quota must enforce minute, daily, and monthly windows");
assert.ok(edge.includes("consumePersistentQuota"), "Edge Function must use durable quota counters");
assert.ok(edge.includes("p_minute_limit: 8") && edge.includes("p_daily_limit: 30") && edge.includes("p_monthly_limit: 300"), "Quota limits must be explicit");
assert.ok(edge.includes('Deno.env.get("KOM_AI_ENABLED") === "true"'), "External model must remain opt-in");
assert.ok(edge.includes('Deno.env.get("OPENAI_API_KEY")'), "External model key must remain server-side");
assert.ok(!edge.includes("KOM_AI_DURABLE_LIMIT_READY"), "Persistent quota is enforced in code, not by a manual bypass flag");
assert.ok(edge.includes('return json({ error: "quota_service_unavailable" }, 503, origin)'), "Quota failure must fail closed");

console.log("KOM backend security audit passed");
console.log(JSON.stringify({
  quotaStorage: "private.kom_ai_usage",
  access: "service_role only",
  windows: ["8/minute", "30/day", "300/month"],
  quotaFailure: "fail closed",
  modelDefault: "disabled"
}, null, 2));
