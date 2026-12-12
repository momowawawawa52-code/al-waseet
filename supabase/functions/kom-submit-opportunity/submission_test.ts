import { assertEquals } from "jsr:@std/assert";
import { handleSubmitOpportunity } from "./index.ts";

type Call = { url: string; method: string; headers: Headers; body: string };
type Route = (call: Call) => Response | Promise<Response>;

const ENV = [
  "SUPABASE_URL",
  "SUPABASE_PUBLISHABLE_KEYS",
  "SUPABASE_ANON_KEY",
  "SUPABASE_SECRET_KEYS",
  "SUPABASE_SERVICE_ROLE_KEY",
  "KOM_TEST_PUBLISHABLE",
  "KOM_TEST_SERVER",
];

async function withHarness(route: Route, run: (calls: Call[]) => Promise<void>) {
  const prior = new Map(ENV.map((key) => [key, Deno.env.get(key)]));
  const originalFetch = globalThis.fetch;
  const calls: Call[] = [];
  Deno.env.set("SUPABASE_URL", "https://kom-test.invalid");
  Deno.env.set("SUPABASE_PUBLISHABLE_KEYS", JSON.stringify({ default: "KOM_TEST_PUBLISHABLE" }));
  Deno.env.set("KOM_TEST_PUBLISHABLE", "publishable-test-key");
  Deno.env.set("SUPABASE_SECRET_KEYS", JSON.stringify({ default: "KOM_TEST_SERVER" }));
  Deno.env.set("KOM_TEST_SERVER", "server-only-test-key");
  Deno.env.delete("SUPABASE_ANON_KEY");
  Deno.env.delete("SUPABASE_SERVICE_ROLE_KEY");

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const method = (init?.method || "GET").toUpperCase();
    const headers = new Headers(init?.headers);
    const body = typeof init?.body === "string" ? init.body : "";
    const call = { url, method, headers, body };
    calls.push(call);
    return await route(call);
  }) as typeof fetch;

  try {
    await run(calls);
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of ENV) {
      const value = prior.get(key);
      if (value === undefined) Deno.env.delete(key);
      else Deno.env.set(key, value);
    }
  }
}

function submissionRequest(payload: Record<string, unknown>, authenticated = true) {
  const headers = new Headers({
    Origin: "https://momowawawawa52-code.github.io",
    "Content-Type": "application/json",
  });
  if (authenticated) headers.set("Authorization", "Bearer member-session-token");
  return new Request("https://kom-test.invalid/submit", {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
}

function validPayload() {
  return {
    category_id: 1,
    listing_type: "request",
    title: "مطلوب مقاول تشطيبات",
    description: "مطلوب تنفيذ أعمال تشطيب لمشروع سكني قائم بمدينة السادس من أكتوبر.",
    owner_id: "attacker-controlled-id",
    status: "approved",
    private_contact: {
      name: "مسؤول الموقع",
      phone: "01012345678",
      email: "site@example.test",
    },
  };
}

function jsonResponse(value: unknown, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

Deno.test("submission endpoint transport boundary contract", async (t) => {
  await t.step("rejects unapproved browser origins before backend access", async () => {
    await withHarness(() => new Response("unexpected request", { status: 500 }), async (calls) => {
      const response = await handleSubmitOpportunity(new Request("https://kom-test.invalid/submit", {
        method: "POST",
        headers: { Origin: "https://attacker.invalid", "Content-Type": "application/json" },
        body: JSON.stringify(validPayload()),
      }));
      assertEquals(response.status, 403);
      assertEquals((await response.json()).error, "origin_not_allowed");
      assertEquals(calls.length, 0);
      assertEquals(response.headers.get("Access-Control-Allow-Origin"), null);
    });
  });
  await t.step("rejects unsupported methods without backend access", async () => {
    await withHarness(() => new Response("unexpected request", { status: 500 }), async (calls) => {
      const response = await handleSubmitOpportunity(new Request("https://kom-test.invalid/submit", {
        method: "GET",
        headers: { Origin: "https://momowawawawa52-code.github.io" },
      }));
      assertEquals(response.status, 405);
      assertEquals((await response.json()).error, "method_not_allowed");
      assertEquals(calls.length, 0);
    });
  });
  await t.step("answers preflight only for the approved browser origin", async () => {
    await withHarness(() => new Response("unexpected request", { status: 500 }), async (calls) => {
      const response = await handleSubmitOpportunity(new Request("https://kom-test.invalid/submit", {
        method: "OPTIONS",
        headers: { Origin: "https://momowawawawa52-code.github.io" },
      }));
      assertEquals(response.status, 204);
      assertEquals(response.headers.get("Access-Control-Allow-Origin"), "https://momowawawawa52-code.github.io");
      assertEquals(response.headers.get("Access-Control-Allow-Methods"), "POST, OPTIONS");
      assertEquals(calls.length, 0);
    });
  });
});

Deno.test("isolated authenticated opportunity submission contract", async (t) => {
  await t.step("rejects missing authentication before making any backend request", async () => {
    await withHarness(() => jsonResponse({}), async (calls) => {
      const response = await handleSubmitOpportunity(submissionRequest(validPayload(), false));
      assertEquals(response.status, 401);
      assertEquals((await response.json()).error, "authentication_required");
      assertEquals(calls.length, 0);
    });
  });

  await t.step("rejects an invalid session before profile or data access", async () => {
    await withHarness((call) => call.url.endsWith("/auth/v1/user")
      ? jsonResponse({ message: "invalid token" }, 401)
      : jsonResponse({}), async (calls) => {
      const response = await handleSubmitOpportunity(submissionRequest(validPayload()));
      assertEquals(response.status, 401);
      assertEquals((await response.json()).error, "invalid_session");
      assertEquals(calls.length, 1);
      assertEquals(calls[0].url.endsWith("/auth/v1/user"), true);
    });
  });

  await t.step("forces the verified owner and pending status, and separates private contact data", async () => {
    await withHarness((call) => {
      if (call.url.endsWith("/auth/v1/user")) return jsonResponse({ id: "verified-member-id" });
      if (call.url.includes("/rest/v1/profiles?")) return jsonResponse([{ id: "verified-member-id" }]);
      if (call.url.includes("/rest/v1/categories?")) return jsonResponse([{ id: 1 }]);
      if (call.url.endsWith("/rest/v1/rpc/consume_kom_submission_quota")) return jsonResponse(true);
      if (call.url.endsWith("/rest/v1/opportunities") && call.method === "POST") return jsonResponse([{ id: 77 }], 201);
      if (call.url.endsWith("/rest/v1/opportunity_private_contacts")) return new Response(null, { status: 201 });
      if (call.url.endsWith("/rest/v1/audit_logs")) return new Response(null, { status: 201 });
      return new Response("unexpected request", { status: 404 });
    }, async (calls) => {
      const response = await handleSubmitOpportunity(submissionRequest(validPayload()));
      assertEquals(response.status, 201);
      const result = await response.json();
      assertEquals(result.status, "pending");
      assertEquals(result.listing_type, "request");

      const opportunityCall = calls.find((call) => call.url.endsWith("/rest/v1/opportunities") && call.method === "POST");
      assertEquals(Boolean(opportunityCall), true);
      const opportunity = JSON.parse(opportunityCall!.body);
      assertEquals(opportunity.owner_id, "verified-member-id");
      assertEquals(opportunity.status, "pending");
      assertEquals(opportunity.listing_type, "request");
      assertEquals("private_contact" in opportunity, false);
      assertEquals("contact_phone" in opportunity, false);
      assertEquals(opportunityCall!.headers.get("Authorization"), "Bearer member-session-token");
      assertEquals(opportunityCall!.headers.get("apikey"), "publishable-test-key");

      const contactCall = calls.find((call) => call.url.endsWith("/rest/v1/opportunity_private_contacts"));
      assertEquals(Boolean(contactCall), true);
      const privateContact = JSON.parse(contactCall!.body);
      assertEquals(privateContact.contact_phone, "01012345678");
      assertEquals(privateContact.opportunity_id, 77);
      assertEquals(contactCall!.headers.get("apikey"), "server-only-test-key");
      assertEquals(contactCall!.headers.get("Authorization"), null);
      assertEquals(calls.some((call) => call.url.endsWith("/rest/v1/audit_logs")), true);
    });
  });

  await t.step("does not insert when the server-side quota is exhausted", async () => {
    await withHarness((call) => {
      if (call.url.endsWith("/auth/v1/user")) return jsonResponse({ id: "verified-member-id" });
      if (call.url.includes("/rest/v1/profiles?")) return jsonResponse([{ id: "verified-member-id" }]);
      if (call.url.includes("/rest/v1/categories?")) return jsonResponse([{ id: 1 }]);
      if (call.url.endsWith("/rest/v1/rpc/consume_kom_submission_quota")) return jsonResponse(false);
      return new Response("unexpected request", { status: 404 });
    }, async (calls) => {
      const response = await handleSubmitOpportunity(submissionRequest(validPayload()));
      assertEquals(response.status, 429);
      assertEquals((await response.json()).error, "submission_rate_limit");
      assertEquals(calls.some((call) => call.url.endsWith("/rest/v1/opportunities") && call.method === "POST"), false);
    });
  });

  await t.step("rolls back the public row if private contact storage fails", async () => {
    await withHarness((call) => {
      if (call.url.endsWith("/auth/v1/user")) return jsonResponse({ id: "verified-member-id" });
      if (call.url.includes("/rest/v1/profiles?")) return jsonResponse([{ id: "verified-member-id" }]);
      if (call.url.includes("/rest/v1/categories?")) return jsonResponse([{ id: 1 }]);
      if (call.url.endsWith("/rest/v1/rpc/consume_kom_submission_quota")) return jsonResponse(true);
      if (call.url.endsWith("/rest/v1/opportunities") && call.method === "POST") return jsonResponse([{ id: 77 }], 201);
      if (call.url.endsWith("/rest/v1/opportunity_private_contacts")) return new Response("write failed", { status: 500 });
      if (call.url.includes("/rest/v1/opportunities?id=eq.77") && call.method === "DELETE") return jsonResponse([{ id: 77 }]);
      return new Response("unexpected request", { status: 404 });
    }, async (calls) => {
      const response = await handleSubmitOpportunity(submissionRequest(validPayload()));
      assertEquals(response.status, 503);
      assertEquals((await response.json()).error, "private_contact_save_failed");
      const rollbackCall = calls.find((call) => call.method === "DELETE" && call.url.includes("/rest/v1/opportunities?id=eq.77"));
      assertEquals(Boolean(rollbackCall), true);
      assertEquals(rollbackCall!.headers.get("Authorization"), "Bearer member-session-token");
      assertEquals(rollbackCall!.headers.get("apikey"), "publishable-test-key");
      assertEquals(rollbackCall!.headers.get("apikey") === "server-only-test-key", false);
      assertEquals(calls.some((call) => call.url.endsWith("/rest/v1/audit_logs")), false);
    });
  });


  await t.step("does not report success when audit logging fails and attempts to remove the pending listing", async () => {
    await withHarness((call) => {
      if (call.url.endsWith("/auth/v1/user")) return jsonResponse({ id: "verified-member-id" });
      if (call.url.includes("/rest/v1/profiles?")) return jsonResponse([{ id: "verified-member-id" }]);
      if (call.url.includes("/rest/v1/categories?")) return jsonResponse([{ id: 1 }]);
      if (call.url.endsWith("/rest/v1/rpc/consume_kom_submission_quota")) return jsonResponse(true);
      if (call.url.endsWith("/rest/v1/opportunities") && call.method === "POST") return jsonResponse([{ id: 77 }], 201);
      if (call.url.endsWith("/rest/v1/opportunity_private_contacts")) return new Response(null, { status: 201 });
      if (call.url.endsWith("/rest/v1/audit_logs")) return new Response("audit unavailable", { status: 500 });
      if (call.url.includes("/rest/v1/opportunities?id=eq.77") && call.method === "DELETE") return new Response(null, { status: 204 });
      return new Response("unexpected request", { status: 404 });
    }, async (calls) => {
      const response = await handleSubmitOpportunity(submissionRequest(validPayload()));
      assertEquals(response.status, 503);
      assertEquals((await response.json()).error, "submission_audit_failed");
      const rollbackCall = calls.find((call) => call.method === "DELETE" && call.url.includes("/rest/v1/opportunities?id=eq.77"));
      assertEquals(Boolean(rollbackCall), true);
      assertEquals(rollbackCall!.headers.get("Authorization"), "Bearer member-session-token");
      assertEquals(calls.some((call) => call.url.endsWith("/rest/v1/audit_logs")), true);
    });
  });


  await t.step("does not treat an empty successful delete response as proof of cleanup", async () => {
    await withHarness((call) => {
      if (call.url.endsWith("/auth/v1/user")) return jsonResponse({ id: "verified-member-id" });
      if (call.url.includes("/rest/v1/profiles?")) return jsonResponse([{ id: "verified-member-id" }]);
      if (call.url.includes("/rest/v1/categories?")) return jsonResponse([{ id: 1 }]);
      if (call.url.endsWith("/rest/v1/rpc/consume_kom_submission_quota")) return jsonResponse(true);
      if (call.url.endsWith("/rest/v1/opportunities") && call.method === "POST") return jsonResponse([{ id: 77 }], 201);
      if (call.url.endsWith("/rest/v1/opportunity_private_contacts")) return new Response(null, { status: 201 });
      if (call.url.endsWith("/rest/v1/audit_logs")) return new Response("audit unavailable", { status: 500 });
      if (call.url.includes("/rest/v1/opportunities?id=eq.77") && call.method === "DELETE") return jsonResponse([]);
      return new Response("unexpected request", { status: 404 });
    }, async (calls) => {
      const response = await handleSubmitOpportunity(submissionRequest(validPayload()));
      assertEquals(response.status, 503);
      assertEquals((await response.json()).error, "submission_cleanup_required");
      const rollbackCall = calls.find((call) => call.method === "DELETE" && call.url.includes("/rest/v1/opportunities?id=eq.77"));
      assertEquals(rollbackCall?.headers.get("Prefer"), "return=representation");
    });
  });

  await t.step("reports cleanup required when the audit failure rollback cannot complete", async () => {
    await withHarness((call) => {
      if (call.url.endsWith("/auth/v1/user")) return jsonResponse({ id: "verified-member-id" });
      if (call.url.includes("/rest/v1/profiles?")) return jsonResponse([{ id: "verified-member-id" }]);
      if (call.url.includes("/rest/v1/categories?")) return jsonResponse([{ id: 1 }]);
      if (call.url.endsWith("/rest/v1/rpc/consume_kom_submission_quota")) return jsonResponse(true);
      if (call.url.endsWith("/rest/v1/opportunities") && call.method === "POST") return jsonResponse([{ id: 77 }], 201);
      if (call.url.endsWith("/rest/v1/opportunity_private_contacts")) return new Response(null, { status: 201 });
      if (call.url.endsWith("/rest/v1/audit_logs")) return new Response("audit unavailable", { status: 500 });
      if (call.url.includes("/rest/v1/opportunities?id=eq.77") && call.method === "DELETE") return new Response("delete unavailable", { status: 500 });
      return new Response("unexpected request", { status: 404 });
    }, async (calls) => {
      const response = await handleSubmitOpportunity(submissionRequest(validPayload()));
      assertEquals(response.status, 503);
      assertEquals((await response.json()).error, "submission_cleanup_required");
      assertEquals(calls.some((call) => call.method === "DELETE" && call.url.includes("/rest/v1/opportunities?id=eq.77")), true);
    });
  });

  await t.step("requires a profile before category lookup or quota consumption", async () => {
    await withHarness((call) => {
      if (call.url.endsWith("/auth/v1/user")) return jsonResponse({ id: "verified-member-id" });
      if (call.url.includes("/rest/v1/profiles?")) return jsonResponse([]);
      return new Response("unexpected request", { status: 404 });
    }, async (calls) => {
      const response = await handleSubmitOpportunity(submissionRequest(validPayload()));
      assertEquals(response.status, 403);
      assertEquals((await response.json()).error, "profile_required");
      assertEquals(calls.some((call) => call.url.includes("/rest/v1/categories?")), false);
      assertEquals(calls.some((call) => call.url.endsWith("/rest/v1/rpc/consume_kom_submission_quota")), false);
    });
  });

  await t.step("rejects inactive categories before consuming quota", async () => {
    await withHarness((call) => {
      if (call.url.endsWith("/auth/v1/user")) return jsonResponse({ id: "verified-member-id" });
      if (call.url.includes("/rest/v1/profiles?")) return jsonResponse([{ id: "verified-member-id" }]);
      if (call.url.includes("/rest/v1/categories?")) return jsonResponse([]);
      return new Response("unexpected request", { status: 404 });
    }, async (calls) => {
      const response = await handleSubmitOpportunity(submissionRequest(validPayload()));
      assertEquals(response.status, 400);
      assertEquals((await response.json()).error, "category_not_available");
      assertEquals(calls.some((call) => call.url.endsWith("/rest/v1/rpc/consume_kom_submission_quota")), false);
    });
  });

  await t.step("returns client errors for malformed field types and structured payloads", async () => {
    await withHarness((call) => call.url.endsWith("/auth/v1/user")
      ? jsonResponse({ id: "verified-member-id" })
      : new Response("unexpected request", { status: 404 }), async (calls) => {
      const invalidTitle = validPayload();
      invalidTitle.title = 42 as unknown as string;
      const titleResponse = await handleSubmitOpportunity(submissionRequest(invalidTitle));
      assertEquals(titleResponse.status, 400);
      assertEquals((await titleResponse.json()).error, "invalid_title");

      const invalidField: Record<string, unknown> = validPayload();
      invalidField.governorate = 42;
      const fieldResponse = await handleSubmitOpportunity(submissionRequest(invalidField));
      assertEquals(fieldResponse.status, 400);
      assertEquals((await fieldResponse.json()).error, "invalid_governorate");

      const invalidAttributes: Record<string, unknown> = validPayload();
      invalidAttributes.attributes = [] as unknown as Record<string, unknown>;
      const attributesResponse = await handleSubmitOpportunity(submissionRequest(invalidAttributes));
      assertEquals(attributesResponse.status, 400);
      assertEquals((await attributesResponse.json()).error, "invalid_attributes");

      const invalidContact = validPayload();
      invalidContact.private_contact = "not-an-object" as unknown as typeof invalidContact.private_contact;
      const contactResponse = await handleSubmitOpportunity(submissionRequest(invalidContact));
      assertEquals(contactResponse.status, 400);
      assertEquals((await contactResponse.json()).error, "invalid_private_contact");

      assertEquals(calls.length, 4);
      assertEquals(calls.every((call) => call.url.endsWith("/auth/v1/user")), true);
    });
  });

  await t.step("rejects malformed private contact and public contact leakage before quota use", async () => {
    await withHarness((call) => call.url.endsWith("/auth/v1/user")
      ? jsonResponse({ id: "verified-member-id" })
      : new Response("unexpected request", { status: 404 }), async (calls) => {
      const invalidPhone = validPayload();
      invalidPhone.private_contact.phone = "----------";
      const phoneResponse = await handleSubmitOpportunity(submissionRequest(invalidPhone));
      assertEquals(phoneResponse.status, 400);
      assertEquals((await phoneResponse.json()).error, "invalid_contact_phone");

      const leakedContact = validPayload();
      leakedContact.description = "تواصل عبر WhatsApp على رقم 01012345678 للتنسيق.";
      const publicResponse = await handleSubmitOpportunity(submissionRequest(leakedContact));
      assertEquals(publicResponse.status, 400);
      assertEquals((await publicResponse.json()).error, "remove_private_contact_or_direct_payment_details");
      assertEquals(calls.length, 2);
    });
  });

});
