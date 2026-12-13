import { spawnSync } from "node:child_process";

const apiUrl = process.env.API_URL || process.env.SUPABASE_URL;
const anonKey = process.env.ANON_KEY || process.env.SUPABASE_ANON_KEY;
const serviceKey = process.env.SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
const dbUrl = process.env.DB_URL || process.env.SUPABASE_DB_URL;
for (const [name, value] of Object.entries({ apiUrl, anonKey, serviceKey, dbUrl })) {
  if (!value) throw new Error(`Missing local Supabase environment value: ${name}`);
}
if (!apiUrl.includes("127.0.0.1") && !apiUrl.includes("localhost")) {
  throw new Error("Refusing to run Auth integration tests against a non-local API URL");
}
if (!dbUrl.includes("127.0.0.1") && !dbUrl.includes("localhost")) {
  throw new Error("Refusing to run Auth integration tests against a non-local database URL");
}

function psql(args) {
  const result = spawnSync("psql", ["--dbname", dbUrl, "--set=ON_ERROR_STOP=1", ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (result.status !== 0) {
    throw new Error(`psql failed: ${result.stderr || result.stdout}`);
  }
  return result.stdout.trim();
}
function psqlFile(path, variables = []) {
  psql([...variables, "--file", path]);
}
async function request(path, { method = "GET", token, key = anonKey, body, prefer } = {}) {
  const headers = { apikey: key };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (prefer) headers.Prefer = prefer;
  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const raw = await response.text();
  let data = raw;
  try { data = raw ? JSON.parse(raw) : null; } catch {}
  return { status: response.status, ok: response.ok, data, raw };
}
async function createAndSignIn(label) {
  const email = `${label}@kom-auth-ci.invalid`;
  const password = "K0m-Local-CI-Only-2026!";
  const created = await request("/auth/v1/admin/users", {
    method: "POST",
    key: serviceKey,
    token: serviceKey,
    body: { email, password, email_confirm: true },
  });
  if (!created.ok || !created.data?.id) {
    throw new Error(`Auth admin create-user failed for ${label}: ${created.status} ${created.raw}`);
  }
  const signedIn = await request("/auth/v1/token?grant_type=password", {
    method: "POST",
    body: { email, password },
  });
  if (!signedIn.ok || !signedIn.data?.access_token) {
    throw new Error(`Password sign-in failed for ${label}: ${signedIn.status} ${signedIn.raw}`);
  }
  return { id: created.data.id, token: signedIn.data.access_token };
}
function assert(condition, message) {
  if (!condition) throw new Error(`ASSERTION FAILED: ${message}`);
  console.log(`PASS: ${message}`);
}
function uuid(value) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) {
    throw new Error("Auth returned an invalid user UUID");
  }
  return value;
}

const owner = await createAndSignIn("owner");
const member = await createAndSignIn("member");
const staff = await createAndSignIn("staff");
const unanchoredAdmin = await createAndSignIn("unanchored-admin");

const ids = [owner.id, member.id, staff.id, unanchoredAdmin.id].map(uuid);
psql(["--command", `
  insert into public.profiles(id, display_name, role) values
    ('${ids[0]}', 'Local owner', 'admin'),
    ('${ids[1]}', 'Local member', 'member'),
    ('${ids[2]}', 'Local staff candidate', 'member'),
    ('${ids[3]}', 'Local unanchored admin', 'admin');
  insert into private.kom_platform_owner_identity(singleton, owner_user_id)
  values (true, '${ids[0]}');
`]);

psqlFile("supabase/migrations/202612130001_activate_owner_identity.sql");
psql([
  "--command",
  "do $trigger_check$ declare v_count integer; v_update_trigger boolean; begin " +
    "select count(*), coalesce(bool_or((tgtype & 16) = 16 and coalesce(array_length(tgattr, 1), 0) = 0), false) into v_count, v_update_trigger " +
    "from pg_trigger where tgrelid = 'public.profiles'::regclass and not tgisinternal and tgname = 'profiles_guard_role'; " +
    "if v_count <> 1 or not v_update_trigger then raise exception 'expected exactly one all-column profiles_guard_role trigger'; end if; " +
  "end $trigger_check$;"
]);
psqlFile("supabase/migrations/20261212000750_private_opportunity_contacts.sql");
psqlFile("supabase/migrations/202612120008_quota_denial_no_consumption.sql");
psqlFile("supabase/migrations/202612120009_atomic_opportunity_submission.sql");
psqlFile("qa/auth-session-policies.sql", ["--set", `member_user_id=${ids[1]}`]);
// Tables and policies are added after PostgREST starts; refresh its schema cache.
psql(["--command", "notify pgrst, 'reload schema';"]);
await new Promise(resolve => setTimeout(resolve, 500));

const grantStaff = await request("/rest/v1/rpc/set_kom_staff_role", {
  method: "POST", token: owner.token,
  body: { p_staff_user_id: ids[2], p_make_staff: true },
});
assert(grantStaff.ok, "owner JWT can grant the moderator role");
const grantPermission = await request("/rest/v1/rpc/set_kom_staff_permission", {
  method: "POST", token: owner.token,
  body: { p_staff_user_id: ids[2], p_permission_key: "content_review", p_enabled: true },
});
assert(grantPermission.ok, "owner JWT can grant one explicit staff capability");

async function contactRows(token, key = anonKey) {
  return request("/rest/v1/opportunity_private_contacts?select=opportunity_id,contact_name", { token, key });
}
const ownerContacts = await contactRows(owner.token);
const memberContacts = await contactRows(member.token);
const staffContacts = await contactRows(staff.token);
const adminContacts = await contactRows(unanchoredAdmin.token);
assert(ownerContacts.ok && Array.isArray(ownerContacts.data) && ownerContacts.data.length === 1,
  `only the anchored owner JWT can read private contact details (HTTP ${ownerContacts.status}; ${JSON.stringify(ownerContacts.data).slice(0, 500)})`);
assert(memberContacts.ok && Array.isArray(memberContacts.data) && memberContacts.data.length === 0,
  "member JWT cannot read private contact details");
assert(staffContacts.ok && Array.isArray(staffContacts.data) && staffContacts.data.length === 0,
  "moderator JWT cannot read private contact details");
assert(adminContacts.ok && Array.isArray(adminContacts.data) && adminContacts.data.length === 0,
  "an admin profile not anchored as owner cannot read private contact details");
const anonymousContacts = await contactRows(undefined);
assert(!anonymousContacts.ok, "anonymous access to private contact details is denied");

const opportunityPath = "/rest/v1/opportunities?id=eq.90000000-0000-4000-8000-000000000001";
async function tryApproval(token) {
  return request(opportunityPath, {
    method: "PATCH", token,
    body: { status: "approved" },
    prefer: "return=representation",
  });
}
const memberApproval = await tryApproval(member.token);
const staffApproval = await tryApproval(staff.token);
const adminApproval = await tryApproval(unanchoredAdmin.token);
const blocked = result => !result.ok || (Array.isArray(result.data) && result.data.length === 0);
assert(blocked(memberApproval), "member JWT cannot approve an opportunity");
assert(blocked(staffApproval), "moderator JWT cannot approve an opportunity");
assert(blocked(adminApproval), "unanchored admin JWT cannot approve an opportunity");
const ownerApproval = await tryApproval(owner.token);
assert(ownerApproval.ok && Array.isArray(ownerApproval.data) && ownerApproval.data.length === 1
  && ownerApproval.data[0].status === "approved",
  "anchored owner JWT can approve an opportunity");

const displayNameUpdate = await request(`/rest/v1/profiles?id=eq.${ids[1]}`, {
  method: "PATCH", token: member.token,
  body: { display_name: "Updated member display name" }, prefer: "return=representation",
});
assert(displayNameUpdate.ok && Array.isArray(displayNameUpdate.data)
  && displayNameUpdate.data.length === 1
  && displayNameUpdate.data[0].display_name === "Updated member display name",
  "ordinary member display-name update remains allowed by the single profile trigger");

const escalation = await request(`/rest/v1/profiles?id=eq.${ids[1]}`, {
  method: "PATCH", token: member.token,
  body: { role: "admin" }, prefer: "return=representation",
});
assert(!escalation.ok, "member JWT cannot promote its own profile to admin");

const invalidSession = await request("/rest/v1/opportunities?select=id", {
  token: "not.a.valid.jwt",
});
assert(!invalidSession.ok, "invalid JWT is rejected by the local API");

console.log("Supabase Auth session integration: all real-JWT, PostgREST and RLS checks passed.");
