"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const workflow = fs.readFileSync(".github/workflows/kom-preview-pages.yml", "utf8");
const auth = fs.readFileSync("auth.js", "utf8");
const backend = fs.readFileSync("supabase/functions/kom-opportunity-assistant/index.ts", "utf8");
const ownerStage = fs.readFileSync("supabase/migrations/202612120006_owner_identity_lock.sql", "utf8");
const ownerLock = fs.readFileSync("supabase/migrations/202612130001_finalize_owner_identity_lock.sql", "utf8");
const ownerBootstrap = fs.readFileSync("docs/OWNER_IDENTITY_BOOTSTRAP_RUNBOOK.md", "utf8");
const staffPermissions = fs.readFileSync("supabase/migrations/202612120004_staff_permission_foundation.sql", "utf8");
const staffRoster = fs.readFileSync("supabase/migrations/202612120005_staff_roster_management.sql", "utf8");

assert.ok(workflow.includes("Upload connected candidate as downloadable artifact"), "Workflow must produce an isolated connected review artifact");
assert.ok(!auth.includes(String.raw`}\n    .kom-admin-overlay[hidden]`), "Owner console CSS must use a real line break between rules");
assert.ok(!/supabase\s+(db\s+push|migration\s+up)|supabase.com\/dashboard|peaceiris\/actions-gh-pages/i.test(workflow),
  "Connected deployment must not mutate the production database or use an alternate Pages publisher");
assert.ok(workflow.includes("deploy-live:"), "A dedicated live Pages deployment job must exist");
assert.ok(workflow.includes("needs: package-preview"), "Live deployment must wait for the full validation and packaging job");
const deployJob = workflow.slice(workflow.indexOf("  deploy-live:"));
assert.ok(deployJob.includes("needs: package-preview"), "Live deployment must depend on the complete package and validation job");
assert.ok(/^    if: success\(\) && github\.ref == 'refs\/heads\/main'$/m.test(deployJob), "Live deployment must run only after all required checks succeed and only from main");
assert.ok(!/^    if: false$/m.test(deployJob), "Live deployment must not be permanently disabled");
assert.ok(workflow.includes("uses: actions/deploy-pages@v4"), "Live deployment must use the official GitHub Pages deploy action");
assert.ok(!/OPENAI_API_KEY\s*[:=]/i.test(workflow), "Workflow must not inject an external model secret");
assert.ok(backend.includes('Deno.env.get("KOM_AI_ENABLED") === "true"'), "External AI must remain explicitly opt-in");
assert.ok(ownerBootstrap.includes("كتلة bootstrap اليدوية"), "Owner identity bootstrap must remain a separate controlled step");
assert.ok(!ownerStage.includes("create or replace function private.is_platform_admin"), "Owner staging must preserve the current admin check until bootstrap");
assert.ok(ownerLock.includes("owner_bootstrap_preflight"), "Final owner lock must fail closed until explicit bootstrap");
assert.ok(!/insert\s+into\s+private\.kom_platform_owner_identity/i.test(ownerLock), "No owner identity may be seeded from repository migrations");
assert.ok(staffPermissions.includes("'content_review', 'member_support', 'reports_view'"), "Staff access must stay within the narrow allowlist");
const permissionConstraint = staffPermissions.match(/check \(permission_key in \(([^)]*)\)\)/i)?.[1] || "";
assert.equal(permissionConstraint, "'content_review', 'member_support', 'reports_view'", "Staff permission keys must remain limited to the approved allowlist");
assert.ok(staffRoster.includes("v_target_role not in ('member', 'moderator')"), "Roster management must never promote staff to admin");
assert.ok(staffPermissions.includes("create or replace function private.has_kom_staff_permission"), "Granular staff permission helper must be defined");
assert.ok(staffRoster.includes("if not private.is_platform_admin()"), "Staff roster and role management must remain owner-only");
assert.ok(auth.includes("المتاح حاليًا صلاحية مراجعة المحتوى للقراءة والفرز فقط"), "Owner UI must disclose the sole scoped staff capability");
assert.ok(auth.includes('client.rpc("is_kom_platform_owner")'), "Owner dashboard must verify immutable owner identity through the backend");
assert.ok(auth.includes('client.rpc("set_kom_staff_permission"') && auth.includes('p_permission_key: "content_review"'), "Owner UI must manage only the wired content-review capability through its guarded RPC");
assert.ok(!auth.includes('p_permission_key: "member_support"') && !auth.includes('p_permission_key: "reports_view"'), "Unimplemented support and reports capabilities must remain unavailable");

console.log("KOM release boundary audit passed");
console.log(JSON.stringify({
  ownerConsoleStylesheetBoundary: "verified",
  connectedCandidate: true,
  productionDatabaseMutation: false,
  productionPagesDeployment: "enabled only after successful validation",
  liveAuthEnabledInCandidate: true,
  externalAiDefault: "disabled",
  ownerIdentityBootstrap: "separate verified step",
  staffAuthority: "limited allowlist; no owner or payment controls",
  liveRlsAndMobileE2e: "isolated integration checks required; physical-device validation remains post-deploy"
}, null, 2));
