import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { boundedText, containsPrivateOrPaymentData, isValidPrivateContactPhone, parseExpectedStartDate } from "./validation.ts";

const ALLOWED_ORIGIN = "https://momowawawawa52-code.github.io";
const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Vary": "Origin" };

function reply(body: unknown, status: number, origin: string | null) {
  const headers = new Headers(JSON_HEADERS);
  headers.set("Access-Control-Allow-Headers", "authorization, apikey, content-type, x-client-info");
  headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (origin === ALLOWED_ORIGIN) headers.set("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  return new Response(JSON.stringify(body), { status, headers });
}

function getServerKey() {
  let keys: Record<string, unknown> = {};
  try { keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); } catch { keys = {}; }
  const keyName = typeof keys.default === "string" ? keys.default : "";
  const secretKey = keyName ? Deno.env.get(keyName) : null;
  const legacyKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  return { key: secretKey || legacyKey || "", legacy: !secretKey && Boolean(legacyKey) };
}

function serviceHeaders(key: string, legacy: boolean) {
  const headers: Record<string, string> = { apikey: key, "Content-Type": "application/json" };
  if (legacy) headers.Authorization = "Bearer " + key;
  return headers;
}


async function rollbackPendingOpportunity(
  supabaseUrl: string,
  opportunityId: string,
  publishableKey: string,
  authHeader: string,
): Promise<boolean> {
  try {
    const response = await fetch(supabaseUrl + "/rest/v1/opportunities?id=eq." + encodeURIComponent(opportunityId), {
      method: "DELETE",
      headers: { apikey: publishableKey, Authorization: authHeader, Prefer: "return=representation" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return false;
    const deletedRows = await response.json();
    return Array.isArray(deletedRows) && deletedRows.length === 1 &&
      String(deletedRows[0]?.id) === opportunityId;
  } catch (error) {
    console.error("KOM pending opportunity rollback request failed", error);
    return false;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}


export async function handleSubmitOpportunity(req: Request): Promise<Response> {
  const origin = req.headers.get("origin");
  if (origin && origin !== ALLOWED_ORIGIN) return reply({ error: "origin_not_allowed" }, 403, origin);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...JSON_HEADERS, "Access-Control-Allow-Origin": ALLOWED_ORIGIN, "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" } });
  if (req.method !== "POST") return reply({ error: "method_not_allowed" }, 405, origin);

  try {
    const authHeader = req.headers.get("authorization") || "";
    const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!tokenMatch) return reply({ error: "authentication_required" }, 401, origin);

    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    let publishableKeys: Record<string, unknown> = {};
    try { publishableKeys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}"); } catch { publishableKeys = {}; }
    const publishableName = typeof publishableKeys.default === "string" ? publishableKeys.default : "";
    const publishableKey = (publishableName ? Deno.env.get(publishableName) : null) || Deno.env.get("SUPABASE_ANON_KEY") || "";
    if (!supabaseUrl || !publishableKey) return reply({ error: "auth_service_unavailable" }, 503, origin);

    const authResponse = await fetch(supabaseUrl + "/auth/v1/user", {
      headers: { apikey: publishableKey, Authorization: authHeader },
      signal: AbortSignal.timeout(8000),
    });
    if (!authResponse.ok) return reply({ error: "invalid_session" }, 401, origin);
    const user = await authResponse.json();
    if (!user?.id) return reply({ error: "invalid_session" }, 401, origin);

    const raw = await req.text();
    if (raw.length > 22000) return reply({ error: "request_too_large" }, 413, origin);
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return reply({ error: "invalid_json" }, 400, origin); }
    if (!isRecord(body)) return reply({ error: "invalid_payload" }, 400, origin);

    const categoryId = Number(body.category_id);
    if (!Number.isSafeInteger(categoryId) || categoryId < 1) return reply({ error: "invalid_category" }, 400, origin);
    const listingType = body.listing_type === "request" ? "request" : body.listing_type === "offer" ? "offer" : "";
    if (!listingType) return reply({ error: "invalid_listing_type" }, 400, origin);
    const title = boundedText(body.title, 180, "title", true)!;
    const description = boundedText(body.description, 12000, "description", true)!;
    if (title.length < 5 || description.length < 20) return reply({ error: "content_too_short" }, 400, origin);
    if (containsPrivateOrPaymentData(title) || containsPrivateOrPaymentData(description)) {
      return reply({ error: "remove_private_contact_or_direct_payment_details" }, 400, origin);
    }

    if (body.attributes !== undefined && body.attributes !== null && !isRecord(body.attributes)) {
      return reply({ error: "invalid_attributes" }, 400, origin);
    }
    const attributesInput = isRecord(body.attributes) ? body.attributes : {};
    const entries = Object.entries(attributesInput);
    if (entries.length > 20) return reply({ error: "too_many_attributes" }, 400, origin);
    const attributes: Record<string, string> = {};
    let attributesLength = 0;
    for (const [key, value] of entries) {
      if (!/^[a-z_]{1,32}$/.test(key) || typeof value !== "string" || value.trim().length > 2000) {
        return reply({ error: "invalid_attribute" }, 400, origin);
      }
      const normalized = value.trim();
      if (containsPrivateOrPaymentData(normalized)) return reply({ error: "private_data_in_public_attributes" }, 400, origin);
      attributes[key] = normalized;
      attributesLength += normalized.length;
    }
    if (attributesLength > 10000) return reply({ error: "attributes_too_large" }, 400, origin);

    if (body.private_contact !== undefined && body.private_contact !== null && !isRecord(body.private_contact)) {
      return reply({ error: "invalid_private_contact" }, 400, origin);
    }
    const privateInput = isRecord(body.private_contact) ? body.private_contact : {};
    const contactName = boundedText(privateInput.name, 100, "contact_name");
    const contactPhone = boundedText(privateInput.phone, 32, "contact_phone");
    const contactEmail = boundedText(privateInput.email, 254, "contact_email");
    if (contactPhone && !isValidPrivateContactPhone(contactPhone)) {
      return reply({ error: "invalid_contact_phone" }, 400, origin);
    }
    if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      return reply({ error: "invalid_contact_email" }, 400, origin);
    }

    const optionalFields: Record<string, string> = {};
    for (const field of ["governorate", "city", "site_address", "work_scope", "quantity", "payment_terms"]) {
      const value = boundedText(body[field], field === "site_address" ? 240 : 500, field);
      if (value && containsPrivateOrPaymentData(value)) return reply({ error: "private_data_in_" + field }, 400, origin);
      if (value) optionalFields[field] = value;
    }
    let expectedStartDate: string | null = null;
    try {
      expectedStartDate = parseExpectedStartDate(body.expected_start_date);
    } catch {
      return reply({ error: "invalid_expected_start_date" }, 400, origin);
    }

    const { key: serverKey, legacy } = getServerKey();
    if (!serverKey) return reply({ error: "submission_service_unavailable" }, 503, origin);
    const adminHeaders = serviceHeaders(serverKey, legacy);

    const profileResponse = await fetch(supabaseUrl + "/rest/v1/profiles?select=id&id=eq." + encodeURIComponent(user.id), {
      headers: { apikey: publishableKey, Authorization: authHeader },
      signal: AbortSignal.timeout(8000),
    });
    if (!profileResponse.ok) return reply({ error: "profile_verification_failed" }, 403, origin);
    const profiles = await profileResponse.json();
    if (!Array.isArray(profiles) || profiles.length !== 1) return reply({ error: "profile_required" }, 403, origin);

    const categoryResponse = await fetch(supabaseUrl + "/rest/v1/categories?select=id&id=eq." + categoryId + "&is_active=eq.true", {
      headers: { apikey: publishableKey },
      signal: AbortSignal.timeout(8000),
    });
    if (!categoryResponse.ok) return reply({ error: "category_verification_failed" }, 503, origin);
    const categories = await categoryResponse.json();
    if (!Array.isArray(categories) || categories.length !== 1) return reply({ error: "category_not_available" }, 400, origin);

    const opportunity: Record<string, unknown> = {
      owner_id: user.id,
      category_id: categoryId,
      listing_type: listingType,
      title,
      description,
      attributes,
      status: "pending",
      ...optionalFields,
      ...(expectedStartDate ? { expected_start_date: expectedStartDate } : {}),
    };

    // Consume quota only after every field has passed validation, so malformed requests
    // cannot exhaust a member's submission allowance.
    const quotaResponse = await fetch(supabaseUrl + "/rest/v1/rpc/consume_kom_submission_quota", {
      method: "POST",
      headers: adminHeaders,
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ p_user_id: user.id, p_limit: 5, p_window_seconds: 3600 }),
    });
    if (!quotaResponse.ok) return reply({ error: "submission_quota_unavailable" }, 503, origin);
    if (await quotaResponse.json() !== true) return reply({ error: "submission_rate_limit" }, 429, origin);

    // Insert the public opportunity with the caller's JWT so RLS independently enforces
    // owner_id = auth.uid() and status = pending. The service credential is never used here.
    const insertResponse = await fetch(supabaseUrl + "/rest/v1/opportunities", {
      method: "POST",
      headers: {
        apikey: publishableKey,
        Authorization: authHeader,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify(opportunity),
    });
    if (!insertResponse.ok) {
      console.error("KOM submission insert failed", insertResponse.status, await insertResponse.text());
      return reply({ error: "submission_save_failed" }, 503, origin);
    }
    const insertedRows = await insertResponse.json();
    const opportunityId = Array.isArray(insertedRows) ? insertedRows[0]?.id : null;
    if (!opportunityId) return reply({ error: "submission_reference_missing" }, 500, origin);

    if (contactName || contactPhone || contactEmail) {
      const contactResponse = await fetch(supabaseUrl + "/rest/v1/opportunity_private_contacts", {
        method: "POST",
        headers: { ...adminHeaders, Prefer: "return=minimal" },
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify({
          opportunity_id: opportunityId,
          contact_name: contactName,
          contact_phone: contactPhone,
          contact_email: contactEmail,
        }),
      });
      if (!contactResponse.ok) {
        const rollbackSucceeded = await rollbackPendingOpportunity(supabaseUrl, String(opportunityId), publishableKey, authHeader);
        console.error("KOM private contact save failed", contactResponse.status, await contactResponse.text());
        return reply({ error: rollbackSucceeded ? "private_contact_save_failed" : "private_contact_cleanup_required" }, 503, origin);
      }
    }

    const auditResponse = await fetch(supabaseUrl + "/rest/v1/audit_logs", {
      method: "POST",
      headers: { ...adminHeaders, Prefer: "return=minimal" },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        actor_id: user.id,
        action: "opportunity_submitted",
        entity_type: "opportunity",
        entity_id: String(opportunityId),
        details: { listing_type: listingType, category_id: categoryId, status: "pending" },
      }),
    });
    if (!auditResponse.ok) {
      // Do not report a successful submission when its required audit record is missing.
      // This compensating delete is best-effort; a single SQL transaction remains the
      // required follow-up to guarantee atomicity across all three records.
      const rollbackSucceeded = await rollbackPendingOpportunity(supabaseUrl, String(opportunityId), publishableKey, authHeader);
      if (!rollbackSucceeded) {
        console.error("KOM submission rollback after audit failure did not complete");
      }
      console.error("KOM submission audit log failed", auditResponse.status);
      return reply({ error: rollbackSucceeded ? "submission_audit_failed" : "submission_cleanup_required" }, 503, origin);
    }

    return reply({ ok: true, id: opportunityId, status: "pending", listing_type: listingType, message: "تم استلام الإعلان وإرساله لمراجعة المالك. لن يظهر للعامة قبل الموافقة." }, 201, origin);
  } catch (error) {
    const validationError = error instanceof Error ? error.message : "";
    if (/^(missing|invalid)_[a-z_]+$/.test(validationError)) {
      return reply({ error: validationError }, 400, origin);
    }
    console.error("KOM submission error", error);
    return reply({ error: "submission_failed" }, 500, origin);
  }
}

if (import.meta.main) Deno.serve(handleSubmitOpportunity);
