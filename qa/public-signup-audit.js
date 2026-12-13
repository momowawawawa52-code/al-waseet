"use strict";
const fs = require("node:fs");
const assert = require("node:assert/strict");

const migration = fs.readFileSync("supabase/migrations/202612140001_allow_public_member_signup.sql", "utf8");
const auth = fs.readFileSync("auth.js", "utf8");
const bootstrap = fs.readFileSync("qa/auth-session-bootstrap.sql", "utf8");
const integration = fs.readFileSync("qa/auth-session-integration.mjs", "utf8");

assert.match(migration, /create or replace function private\.guard_auth_signup\(\)/i);
assert.match(migration, /return new;/i);
assert.doesNotMatch(migration, /role\s*[:=].*admin|insert\s+into\s+private\.kom_platform_owner_identity/i,
  "Public signup migration must not grant admin role or change owner identity");
assert.match(migration, /revoke all on function private\.guard_auth_signup\(\) from public, anon, authenticated/i);
assert.doesNotMatch(auth, /OWNER_EMAIL|التسجيل العام مغلق|إنشاء الحساب متاح حاليًا لبريد مالك/i,
  "Browser signup must not retain the owner-email allowlist");
assert.match(auth, /إنشاء حساب/);
assert.match(auth, /عضو عادي/);
assert.match(bootstrap, /kom_signup_allowlist/);
assert.match(bootstrap, /202612140001_allow_public_member_signup\.sql/);
assert.match(integration, /createPublicAccount/);
assert.match(integration, /\/auth\/v1\/signup/);
assert.match(integration, /public signup creates a profile with member role/);

console.log("KOM public member signup audit passed");
