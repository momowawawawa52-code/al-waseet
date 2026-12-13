"use strict";
const fs = require("node:fs");
const assert = require("node:assert/strict");

const submit = fs.readFileSync("supabase/functions/kom-submit-opportunity/index.ts", "utf8");
const migration = fs.readFileSync("supabase/migrations/202612120003_listing_intent.sql", "utf8");
const navigation = fs.readFileSync("navigation.js", "utf8");
const form = fs.readFileSync("kom-practical-tools.js", "utf8");
const auth = fs.readFileSync("auth.js", "utf8");
const workflow = fs.readFileSync(".github/workflows/kom-preview-pages.yml", "utf8");
const index = fs.readFileSync("index.html", "utf8");

const atomicMigration = fs.readFileSync("supabase/migrations/202612120009_atomic_opportunity_submission.sql", "utf8");
assert.ok(submit.includes("/auth/v1/user"), "Submission endpoint must verify the user session with Auth");
assert.ok(submit.includes("p_user_id: user.id"), "Atomic submission must use the identity returned by verified Auth");
assert.ok(submit.includes("/rest/v1/rpc/submit_kom_opportunity"), "Submission must use the single atomic database RPC");
assert.ok(!submit.includes("/rest/v1/opportunities") && !submit.includes("/rest/v1/audit_logs"), "Edge Function must not split the transaction into direct REST writes");
assert.ok(!submit.includes("consume_kom_submission_quota"), "Quota must be consumed inside the atomic database transaction");
assert.ok(submit.includes("listing_type: listingType"), "The endpoint must preserve offer/request direction");
assert.ok(submit.indexOf("invalid_expected_start_date") < submit.indexOf("/rest/v1/rpc/submit_kom_opportunity"), "All date validation must finish before the atomic transaction starts");
const submissionValidation = fs.readFileSync("supabase/functions/kom-submit-opportunity/validation.ts", "utf8");
assert.ok(submit.includes("boundedText, containsPrivateOrPaymentData, isValidPrivateContactPhone, isAllowedListingCategoryPath, parseExpectedStartDate"), "Submission must use all shared, unit-tested validation helpers");
assert.ok(submit.includes("parseExpectedStartDate(body.expected_start_date)"), "Submission must validate optional dates with the shared date parser");
assert.ok(submissionValidation.includes("parsedDate.toISOString().slice(0, 10) !== date"), "Expected start dates must be valid calendar dates, not merely parseable strings");
assert.ok(submissionValidation.includes("export function containsPrivateOrPaymentData"), "Public listing privacy validation must be a shared tested helper");
assert.ok(submissionValidation.includes("vodafone") && submissionValidation.includes("instapay"), "Shared privacy validation must detect direct payment channels");
assert.ok(submissionValidation.includes("0?1[0125]"), "Shared privacy validation must detect Egyptian mobile numbers");
const submissionTests = fs.readFileSync("supabase/functions/kom-submit-opportunity/validation_test.ts", "utf8");
assert.ok(submissionTests.includes("010 1234 5678") && submissionTests.includes("010-1234-5678"), "Deno tests must cover spaced and dashed Egyptian mobile formats");
assert.ok(submissionTests.includes("9910123456789") && submissionTests.includes("010123456789"), "Deno tests must reject longer digit strings that merely contain a mobile-like substring");
assert.ok(submissionValidation.includes("/^") && submissionValidation.includes("\\d{4}-\\d{2}-\\d{2}") && submissionValidation.includes("$/"), "Expected start dates must use the strict anchored ISO date format");
assert.ok(submit.indexOf('for (const field of ["governorate"') < submit.indexOf("/rest/v1/rpc/submit_kom_opportunity"), "Optional listing fields must be validated before the transaction starts");
assert.ok(atomicMigration.includes("opportunity_private_contacts"), "Private contact details must be stored separately inside the transaction");
assert.ok(submit.includes("remove_private_contact_or_direct_payment_details"), "Public content must reject contact/payment bypass details");
assert.ok(submit.includes("category_not_available") && atomicMigration.includes("c.is_active = true"), "The category must be verified as active");
assert.ok(submissionValidation.includes("isAllowedListingCategoryPath"), "The server must enforce the approved public category scope");
assert.ok(submit.includes("isAllowedListingCategoryPath(categoryPath)"), "The Edge Function must reject out-of-scope categories before the transaction");
assert.ok(navigation.includes("SAFE_PUBLIC_ROOTS") && navigation.includes("isSafeCategoryPath"), "The public UI must expose only the approved core category paths");
assert.ok(!submit.includes("SUPABASE_SERVICE_ROLE_KEY ="), "Service credentials must not be hardcoded");
assert.ok(migration.includes("attributes jsonb not null default '{}'::jsonb"), "Specialty-specific attributes must be stored as JSON");
assert.equal((migration.match(/\bdo \$\$/gi) || []).length, (migration.match(/\n\$\$;/g) || []).length, "Every SQL DO block must use a balanced $$ delimiter");
assert.ok(!/\bdo \$(?!\$|[a-zA-Z_][\w]*\$)/i.test(migration), "SQL DO blocks must not use an incomplete dollar-quote delimiter");
assert.ok(migration.includes("private.kom_submission_usage"), "Submission rate counters must be private");
assert.ok(migration.includes("revoke all on table private.kom_submission_usage from public, anon, authenticated"), "Client roles must not read or alter quota counters");
assert.ok(migration.includes("grant execute on function public.consume_kom_submission_quota"), "Only the server role receives quota RPC execution");
assert.ok(!migration.includes("security definer"), "Submission quota function must not bypass RLS with SECURITY DEFINER");
assert.ok(navigation.includes("KOM_CATEGORY_ID_BY_PATH"), "The selected category path must resolve to a real database category ID");
assert.ok(navigation.includes('data-kom-category-path='), "The submission form must be scoped to the selected category branch");
assert.ok(form.includes('functions.invoke("kom-submit-opportunity"'), "The form must call the authenticated submission endpoint");
assert.ok(form.includes("specialtyLabels"), "Leaf forms must use the selected specialty guide fields");
assert.ok(form.includes("المنزل والمطبخ والأجهزة"), "Household goods must have dedicated root-level offer/request fields");
assert.ok(navigation.includes("renderLeafGuide(basePath[0], basePath[basePath.length - 1])"), "Offer/request result pages must retain the matching specialty guide");
assert.ok(form.includes('window.KOM_PREVIEW_MODE'), "The isolated preview must never send production submissions");
assert.ok(form.includes("private_contact: privateContact"), "Private contact details must use the separate private payload");
assert.ok(auth.includes("loadPendingOpportunities"), "Owner dashboard must load pending submissions");

const ownerDashboardStart = auth.indexOf("async function openOwnerDashboard()");
const ownerDashboardEnd = auth.indexOf("async function refreshAccount", ownerDashboardStart);
const ownerDashboard = auth.slice(ownerDashboardStart, ownerDashboardEnd);
assert.ok(ownerDashboardStart >= 0 && ownerDashboardEnd > ownerDashboardStart, "Owner dashboard must have a bounded authorization handler");
assert.ok(ownerDashboard.includes('client.rpc("is_kom_platform_owner")'), "Only the backend-verified immutable owner identity may enter the moderation dashboard");
assert.ok(ownerDashboard.includes("ownerVerified !== true"), "Dashboard must fail closed when owner identity verification fails");
assert.ok(ownerDashboard.indexOf('client.rpc("is_kom_platform_owner")') < ownerDashboard.indexOf("await loadPendingOpportunities()"), "Pending submissions must not load before backend owner verification");
assert.ok(ownerDashboard.indexOf('client.rpc("is_kom_platform_owner")') < ownerDashboard.indexOf("await loadStaffRoster()"), "Staff roster must not load before backend owner verification");
assert.ok(!ownerDashboard.includes('profile?.role === "moderator"') && !ownerDashboard.includes("has_kom_staff_permission"), "A moderator or unconnected staff capability must never unlock owner moderation");

assert.ok(auth.includes('.eq("status", "pending")'), "Moderation queue must show pending items only");
assert.ok(auth.includes('.update({ status: nextStatus'), "Only owner moderation actions may change publication status");

const moderationStart = auth.indexOf("async function decide(nextStatus)");
const moderationEnd = auth.indexOf('approve.addEventListener("click"', moderationStart);
const moderationDecision = auth.slice(moderationStart, moderationEnd);
assert.ok(moderationStart >= 0 && moderationEnd > moderationStart, "Owner moderation must have a bounded decision handler");
assert.ok(moderationDecision.includes('.eq("status", "pending")'), "Moderation must use a pending-only compare-and-set to prevent stale or repeated decisions");
assert.ok(moderationDecision.indexOf("approve.disabled = true;") >= 0 && moderationDecision.indexOf("reject.disabled = true;") >= 0, "Both decision controls must be disabled immediately when a moderation decision starts");
assert.ok(moderationDecision.indexOf("approve.disabled = true;") < moderationDecision.indexOf(".update({ status: nextStatus"), "Duplicate approval clicks must be blocked before the database request starts");
assert.ok(moderationDecision.indexOf("reject.disabled = true;") < moderationDecision.indexOf(".update({ status: nextStatus"), "Duplicate rejection clicks must be blocked before the database request starts");
assert.ok(moderationDecision.includes('.eq("id", item.id).eq("status", "pending").select("id").maybeSingle()'), "Moderation must atomically target the selected still-pending row and require a returned row");
assert.ok(moderationDecision.includes("approve.disabled = false;") && moderationDecision.includes("reject.disabled = false;"), "A stale compare-and-set result must restore both controls so the owner can refresh safely");
assert.ok(moderationDecision.includes("if (nextStatus === \"rejected\" && rejectionReason.length < 5)"), "Rejection must require a meaningful reason before any database mutation");
assert.ok(moderationDecision.indexOf("rejectionReason.length < 5") < moderationDecision.indexOf(".update({ status: nextStatus"), "Invalid rejection reasons must be rejected before the status update");
assert.ok(moderationDecision.includes("if (error || !data?.id)"), "A failed update or stale pending row must never be reported as a saved decision");
assert.ok(moderationDecision.indexOf("if (error || !data?.id)") < moderationDecision.indexOf("await loadPendingOpportunities()"), "The moderation queue must refresh only after a confirmed row update");
assert.ok(moderationDecision.split("approve.disabled = false;").length - 1 >= 2 && moderationDecision.split("reject.disabled = false;").length - 1 >= 2, "Both moderation controls must recover after database and network failures");
assert.ok(moderationDecision.includes("لم يُحفظ القرار") && moderationDecision.includes("لم نؤكد تغيير حالة الإعلان"), "Uncertain moderation outcomes must be communicated without claiming success");

assert.ok(auth.includes("opportunity_private_contacts"), "Private contacts are visible only in the owner moderation view");
assert.ok(auth.includes("if (contactResult.error)"), "Owner moderation must stop if private contact retrieval fails");
assert.ok(auth.includes('console.error("KOM moderation decision failed:"'), "Moderation network failures must be recorded for diagnosis");
assert.ok(auth.includes("تعذر الاتصال أثناء حفظ القرار"), "Moderation must clearly report an uncertain network outcome");
assert.ok(auth.includes("approve.disabled = false;") && auth.includes("reject.disabled = false;"), "Moderation controls must be recoverable after a failed request");
assert.ok(auth.includes('.select("id,title,description,listing_type,attributes,created_at,category_id,governorate,city,work_scope,quantity,payment_terms")'), "The public opportunity query must not request private contact fields");
assert.ok(auth.includes('.select("opportunity_id,contact_name,contact_phone,contact_email,internal_notes")'), "Private contact fields must be fetched only from the protected contacts table");
assert.ok(auth.includes("أوقفنا المراجعة"), "The owner must be told when private review data is unavailable");
assert.ok(auth.includes("Object.entries(item.attributes || {})"), "Owner review must show specialty-specific attributes");
assert.ok(auth.includes('description.textContent = value'), "Specialty values must be rendered as text, not interpreted as HTML");
assert.ok(auth.includes("#a52e32") && auth.includes("#fffdf9") && auth.includes("#78372f"), "Owner dashboard must follow the approved red, vanilla and brown palette");
const moderationStyles = auth.slice(auth.indexOf(".kom-admin-moderation{"), auth.indexOf('document.head.appendChild(moderationStyle)'));
assert.ok(moderationStyles.includes("border:1px solid #ead7c4") && moderationStyles.includes("background:#fff3e5"),
  "Dynamically injected moderation queue styles must use the approved vanilla and warm-brown palette");
assert.ok(!/#dce6f4|#f4f7fc|#e2e8f0|#f2f5fa|#d8e1ed|#53657d|#63748b/.test(moderationStyles),
  "Moderation queue must not reintroduce the rejected cool-blue palette");
assert.ok(!auth.includes("background:rgba(5,20,48,.82)!important") && !auth.includes("background:#f4f7fc!important"), "Late owner-dashboard overrides must not reintroduce the rejected navy/blue palette");
assert.ok(auth.includes("background:rgba(55,20,17,.76)!important") && auth.includes("background:#fffdf9!important"), "Owner dashboard overlay and card must retain the approved warm palette");
const finalOwnerStyles = auth.slice(auth.indexOf("/* Unified owner console styling */"));
assert.ok(!/#102b55|#1746a2|#2d6bd0|#f4f7fd|rgba\(8,24,53|rgba\(16,43,85/i.test(finalOwnerStyles), "Final owner-console overrides must not reintroduce the navy/blue palette");
assert.ok(finalOwnerStyles.includes("linear-gradient(118deg,#78252b,#a52e32 62%,#c34a43)"), "Final owner-console hero must use the approved royal red palette");
assert.equal((migration.match(/\bdo \$\$/gi) || []).length, 2, "The migration must contain both correctly quoted DO blocks");
assert.ok(!/\bdo \$(?!\$|[a-zA-Z_][\w]*\$)/i.test(migration), "No malformed single-dollar DO delimiter may remain");
assert.ok(auth.includes("ownerVerified !== true"), "Dashboard access must fail closed unless the backend confirms immutable owner identity");
assert.ok(workflow.includes("deno check supabase/functions/kom-submit-opportunity/index.ts"), "Submission Edge Function must be type checked in CI");
assert.ok(index.includes("window.KOM_PREVIEW_MODE=false"), "Connected candidate must enable the guarded live submission path");
assert.ok(index.includes("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"), "Connected candidate must load the supported Supabase browser client");
assert.ok(index.includes('./auth.js?v=kom-live-auth-2'), "Connected candidate must load the owner authentication and moderation client");
assert.ok(!/id="loginBtn"[^>]*disabled/.test(index), "Owner login must be available in the connected candidate");
assert.ok(!/id="joinBtn"[^>]*disabled/.test(index), "Owner account entry must be available in the connected candidate");
const ownerGateStart = auth.indexOf("async function openOwnerDashboard()");
const ownerGateEnd = auth.indexOf("async function refreshAccount", ownerGateStart);
const ownerGate = auth.slice(ownerGateStart, ownerGateEnd);
assert.ok(ownerGateStart >= 0 && ownerGateEnd > ownerGateStart, "Owner dashboard must have a dedicated authorization gate");
assert.ok(ownerGate.includes('client.rpc("is_kom_platform_owner")'), "Owner authorization must call the immutable backend owner identity RPC");
assert.ok(ownerGate.includes('.select("display_name").eq("id", user.id)'), "Owner dashboard may load display details only after identity verification");
assert.ok(ownerGate.indexOf('client.rpc("is_kom_platform_owner")') < ownerGate.indexOf("loadPendingOpportunities()"), "Pending listings and private contacts must not be loaded before backend owner verification");
assert.ok(auth.includes('const isAdmin = profile?.role === "admin"'), "Account UI must distinguish the owner role from ordinary member accounts");
assert.ok(auth.includes("تم إنشاء حسابك كعضو عادي") && auth.includes("لا تُنشر أي فرصة للعامة إلا بعد مراجعة المالك واعتمادها"), "Self-service signup must clearly state member-only status and owner approval");
assert.ok(!/\.update\(\s*\{\s*role\s*:/i.test(auth), "The browser client must never assign or elevate profile roles");
console.log("KOM authenticated submission and owner moderation audit passed");

assert.ok(submissionValidation.includes("export function isValidPrivateContactPhone"), "Private contact phone validation must be centralized and unit-tested");
assert.ok(submit.includes("isValidPrivateContactPhone(contactPhone)"), "Submission must reject private contact phone strings with invalid characters or digit counts");
assert.ok(submissionTests.includes('isValidPrivateContactPhone("----------")') && submissionTests.includes('isValidPrivateContactPhone("1234567890123456")'), "Deno tests must reject separator-only and overlong private contact phones");

const submissionIntegrationTests = fs.readFileSync("supabase/functions/kom-submit-opportunity/submission_test.ts", "utf8");
assert.ok(submit.includes("export async function handleSubmitOpportunity"), "Submission handler must be directly testable without starting a server");
assert.ok(submit.includes("if (import.meta.main) Deno.serve(handleSubmitOpportunity)"), "Edge Function server must start only when the module is the entry point");
assert.ok(workflow.includes("deno test --allow-env supabase/functions/kom-submit-opportunity/validation_test.ts supabase/functions/kom-submit-opportunity/submission_test.ts"), "CI must execute the isolated submission integration tests");
for (const expected of ["authentication_required","invalid_session","submission_rate_limit","submit_kom_opportunity","args.p_user_id","args.p_opportunity.owner_id"]) {
  assert.ok(submissionIntegrationTests.includes(expected), "Isolated submission tests must cover " + expected);
}

assert.ok(submissionIntegrationTests.includes("profile_required"), "Isolated submission tests must cover missing profiles");
assert.ok(submissionIntegrationTests.includes("category_not_available"), "Isolated submission tests must cover inactive categories");
assert.ok(submissionIntegrationTests.includes("invalid_private_contact"), "Isolated submission tests must cover malformed private contact data");
assert.ok(submissionIntegrationTests.includes("remove_private_contact_or_direct_payment_details"), "Isolated submission tests must cover public contact leakage");

const pendingLoaderStart = auth.indexOf("function loadPendingOpportunities()");
const pendingLoaderEnd = auth.indexOf("async function loadStaffRoster()", pendingLoaderStart);
const pendingLoader = auth.slice(pendingLoaderStart, pendingLoaderEnd);
assert.ok(pendingLoaderStart >= 0 && pendingLoaderEnd > pendingLoaderStart, "Pending moderation loader must have a bounded implementation");
const publicOpportunitySelect = pendingLoader.match(/\.select\("([^"]+)"\)/);
assert.ok(publicOpportunitySelect, "Moderation must explicitly select public opportunity fields");
for (const privateField of ["contact_name", "contact_phone", "contact_email", "internal_notes"]) {
  assert.ok(!publicOpportunitySelect[1].split(",").includes(privateField), "Public opportunity query must never select private field " + privateField);
}
const privateContactQueryIndex = pendingLoader.indexOf('client.from("opportunity_private_contacts")');
const ownerPrivateLabelIndex = pendingLoader.indexOf("بيانات تواصل خاصة — للمالك فقط");
assert.ok(privateContactQueryIndex > pendingLoader.indexOf('.eq("status", "pending")'), "Private contact lookup must be limited to the already-filtered pending owner queue");
assert.ok(ownerPrivateLabelIndex > privateContactQueryIndex, "Private contact values must be displayed only in the explicitly owner-labelled review block");
assert.ok(pendingLoader.includes("contactText.textContent = ["), "Private contact details must be rendered as text, never injected as HTML");
assert.ok(pendingLoader.includes("if (contactResult.error)") && pendingLoader.indexOf("if (contactResult.error)") < pendingLoader.indexOf("rows.forEach(item =>"), "The owner review queue must fail closed before rendering cards if private contacts cannot be retrieved");
assert.ok(!pendingLoader.includes("console.log(") && !pendingLoader.includes("console.info("), "Private contact data must not be written to informational browser logs");
