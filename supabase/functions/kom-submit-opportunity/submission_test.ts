import { assertEquals } from "jsr:@std/assert";
import { handleSubmitOpportunity } from "./index.ts";

type Call = { url: string; method: string; headers: Headers; body: string };
type Route = (call: Call) => Response | Promise<Response>;
const ENV = ["SUPABASE_URL","SUPABASE_PUBLISHABLE_KEYS","SUPABASE_ANON_KEY","SUPABASE_SECRET_KEYS","SUPABASE_SERVICE_ROLE_KEY","KOM_TEST_PUBLISHABLE","KOM_TEST_SERVER"];

async function withHarness(route: Route, run: (calls: Call[]) => Promise<void>) {
  const prior = new Map(ENV.map((key) => [key, Deno.env.get(key)]));
  const originalFetch = globalThis.fetch;
  const calls: Call[] = [];
  Deno.env.set("SUPABASE_URL","https://kom-test.invalid");
  Deno.env.set("SUPABASE_PUBLISHABLE_KEYS",JSON.stringify({default:"KOM_TEST_PUBLISHABLE"}));
  Deno.env.set("KOM_TEST_PUBLISHABLE","publishable-test-key");
  Deno.env.set("SUPABASE_SECRET_KEYS",JSON.stringify({default:"KOM_TEST_SERVER"}));
  Deno.env.set("KOM_TEST_SERVER","server-only-test-key");
  Deno.env.delete("SUPABASE_ANON_KEY"); Deno.env.delete("SUPABASE_SERVICE_ROLE_KEY");
  globalThis.fetch=(async(input:RequestInfo|URL,init?:RequestInit)=>{
    const url=typeof input==="string"?input:input instanceof URL?input.href:input.url;
    const call={url,method:(init?.method||"GET").toUpperCase(),headers:new Headers(init?.headers),body:typeof init?.body==="string"?init.body:""};
    calls.push(call); return await route(call);
  }) as typeof fetch;
  try { await run(calls); }
  finally {
    globalThis.fetch=originalFetch;
    for(const key of ENV){const value=prior.get(key);if(value===undefined)Deno.env.delete(key);else Deno.env.set(key,value);}
  }
}
function submissionRequest(payload:Record<string,unknown>,authenticated=true){
  const headers=new Headers({Origin:"https://momowawawawa52-code.github.io","Content-Type":"application/json"});
  if(authenticated)headers.set("Authorization","Bearer member-session-token");
  return new Request("https://kom-test.invalid/submit",{method:"POST",headers,body:JSON.stringify(payload)});
}
function validPayload(){return {
  category_id:1,listing_type:"request",title:"مطلوب مقاول تشطيبات",
  description:"مطلوب تنفيذ أعمال تشطيب لمشروع سكني قائم بمدينة السادس من أكتوبر.",
  owner_id:"attacker-controlled-id",status:"approved",attributes:{work_type:"finishing"},
  private_contact:{name:"مسؤول الموقع",phone:"01012345678",email:"site@example.test"}
};}
function jsonResponse(value:unknown,status=200){return new Response(JSON.stringify(value),{status,headers:{"Content-Type":"application/json"}});}
function verifiedRoute(call:Call){
  if(call.url.endsWith("/auth/v1/user"))return jsonResponse({id:"verified-member-id"});
  if(call.url.includes("/rest/v1/profiles?"))return jsonResponse([{id:"verified-member-id"}]);
  if(call.url.includes("/rest/v1/categories?"))return jsonResponse([{id:1}]);
  if(call.url.endsWith("/rest/v1/rpc/submit_kom_opportunity"))return jsonResponse("00000000-0000-4000-8000-000000000077");
  return new Response("unexpected request",{status:404});
}

Deno.test("submission endpoint transport boundary contract",async(t)=>{
  await t.step("rejects unapproved origins before backend access",async()=>{
    await withHarness(()=>new Response("unexpected",{status:500}),async(calls)=>{
      const response=await handleSubmitOpportunity(new Request("https://kom-test.invalid/submit",{method:"POST",headers:{Origin:"https://attacker.invalid"},body:"{}"}));
      assertEquals(response.status,403);assertEquals((await response.json()).error,"origin_not_allowed");assertEquals(calls.length,0);
    });
  });
  await t.step("rejects unsupported methods without backend access",async()=>{
    await withHarness(()=>new Response("unexpected",{status:500}),async(calls)=>{
      const response=await handleSubmitOpportunity(new Request("https://kom-test.invalid/submit",{method:"GET",headers:{Origin:"https://momowawawawa52-code.github.io"}}));
      assertEquals(response.status,405);assertEquals(calls.length,0);
    });
  });
  await t.step("answers approved CORS preflight",async()=>{
    await withHarness(()=>new Response("unexpected",{status:500}),async(calls)=>{
      const response=await handleSubmitOpportunity(new Request("https://kom-test.invalid/submit",{method:"OPTIONS",headers:{Origin:"https://momowawawawa52-code.github.io"}}));
      assertEquals(response.status,204);assertEquals(response.headers.get("Access-Control-Allow-Origin"),"https://momowawawawa52-code.github.io");assertEquals(calls.length,0);
    });
  });
});

Deno.test("atomic authenticated opportunity submission contract",async(t)=>{
  await t.step("rejects missing authentication before backend access",async()=>{
    await withHarness(()=>jsonResponse({}),async(calls)=>{
      const response=await handleSubmitOpportunity(submissionRequest(validPayload(),false));
      assertEquals(response.status,401);assertEquals((await response.json()).error,"authentication_required");assertEquals(calls.length,0);
    });
  });
  await t.step("rejects invalid sessions before profile access",async()=>{
    await withHarness(call=>call.url.endsWith("/auth/v1/user")?jsonResponse({},401):jsonResponse({}),async(calls)=>{
      const response=await handleSubmitOpportunity(submissionRequest(validPayload()));
      assertEquals(response.status,401);assertEquals((await response.json()).error,"invalid_session");assertEquals(calls.length,1);
    });
  });
  await t.step("bounds streamed request bodies before buffering oversized payloads",async()=>{
    await withHarness(call=>call.url.endsWith("/auth/v1/user")?jsonResponse({id:"verified-member-id"}):new Response("unexpected",{status:404}),async(calls)=>{
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new Uint8Array(40 * 1024));
          controller.enqueue(new Uint8Array(40 * 1024));
          controller.close();
        }
      });
      const request = new Request("https://kom-test.invalid/submit", {
        method: "POST",
        headers: { Origin: "https://momowawawawa52-code.github.io", Authorization: "Bearer member-session-token", "Content-Type": "application/json" },
        body
      });
      const response = await handleSubmitOpportunity(request);
      assertEquals(response.status,413);
      assertEquals((await response.json()).error,"request_too_large");
      assertEquals(calls.length,1);
      assertEquals(calls[0].url.endsWith("/auth/v1/user"),true);
    });
  });
  await t.step("rejects oversized numeric Content-Length before reading the body",async()=>{
    await withHarness(call=>call.url.endsWith("/auth/v1/user")?jsonResponse({id:"verified-member-id"}):new Response("unexpected",{status:404}),async(calls)=>{
      const request = new Request("https://kom-test.invalid/submit", {
        method: "POST",
        headers: { Origin: "https://momowawawawa52-code.github.io", Authorization: "Bearer member-session-token", "Content-Type": "application/json", "Content-Length": String(64 * 1024 + 1) },
        body: "{}"
      });
      const response = await handleSubmitOpportunity(request);
      assertEquals(response.status,413);
      assertEquals((await response.json()).error,"request_too_large");
      assertEquals(calls.length,1);
      assertEquals(calls[0].url.endsWith("/auth/v1/user"),true);
    });
  });
  await t.step("uses one server-only transaction and ignores client owner or status",async()=>{
    await withHarness(verifiedRoute,async(calls)=>{
      const response=await handleSubmitOpportunity(submissionRequest(validPayload()));
      assertEquals(response.status,201);
      const result=await response.json();assertEquals(result.status,"pending");assertEquals(result.listing_type,"request");
      const rpc=calls.find(call=>call.url.endsWith("/rest/v1/rpc/submit_kom_opportunity"));
      assertEquals(Boolean(rpc),true);
      const args=JSON.parse(rpc!.body);
      assertEquals(args.p_user_id,"verified-member-id");
      assertEquals(args.p_opportunity.owner_id,undefined);assertEquals(args.p_opportunity.status,undefined);
      assertEquals(args.p_opportunity.listing_type,"request");assertEquals(args.p_private_contact.contact_phone,"01012345678");
      assertEquals(rpc!.headers.get("apikey"),"server-only-test-key");assertEquals(rpc!.headers.get("Authorization"),null);
      assertEquals(calls.filter(call=>call.url.includes("/rest/v1/rpc/")).length,1);
      assertEquals(calls.some(call=>call.method==="POST"&&/\/rest\/v1\/(opportunities|opportunity_private_contacts|audit_logs)$/.test(call.url)),false);
      assertEquals(calls.some(call=>call.url.endsWith("/rest/v1/rpc/consume_kom_submission_quota")),false);
    });
  });
  await t.step("maps database quota rejection to HTTP 429",async()=>{
    await withHarness(call=>{
      if(call.url.endsWith("/auth/v1/user"))return jsonResponse({id:"verified-member-id"});
      if(call.url.includes("/rest/v1/profiles?"))return jsonResponse([{id:"verified-member-id"}]);
      if(call.url.includes("/rest/v1/categories?"))return jsonResponse([{id:1}]);
      if(call.url.endsWith("/rest/v1/rpc/submit_kom_opportunity"))return jsonResponse({code:"P0001",message:"submission_rate_limit"},400);
      return new Response("unexpected",{status:404});
    },async()=>{
      const response=await handleSubmitOpportunity(submissionRequest(validPayload()));
      assertEquals(response.status,429);assertEquals((await response.json()).error,"submission_rate_limit");
    });
  });
  await t.step("fails closed when the transaction fails without compensating REST writes",async()=>{
    await withHarness(call=>{
      if(call.url.endsWith("/auth/v1/user"))return jsonResponse({id:"verified-member-id"});
      if(call.url.includes("/rest/v1/profiles?"))return jsonResponse([{id:"verified-member-id"}]);
      if(call.url.includes("/rest/v1/categories?"))return jsonResponse([{id:1}]);
      if(call.url.endsWith("/rest/v1/rpc/submit_kom_opportunity"))return jsonResponse({code:"23514",message:"audit insert failed"},500);
      return new Response("unexpected",{status:404});
    },async(calls)=>{
      const response=await handleSubmitOpportunity(submissionRequest(validPayload()));
      assertEquals(response.status,503);assertEquals((await response.json()).error,"submission_save_failed");
      assertEquals(calls.filter(call=>call.url.endsWith("/rest/v1/rpc/submit_kom_opportunity")).length,1);
      assertEquals(calls.some(call=>call.method==="DELETE"||(call.method==="POST"&&/\/rest\/v1\/(opportunities|opportunity_private_contacts|audit_logs)$/.test(call.url))),false);
    });
  });
  await t.step("requires profile before category lookup",async()=>{
    await withHarness(call=>call.url.endsWith("/auth/v1/user")?jsonResponse({id:"verified-member-id"}):call.url.includes("/rest/v1/profiles?")?jsonResponse([]):new Response("unexpected",{status:404}),async(calls)=>{
      const response=await handleSubmitOpportunity(submissionRequest(validPayload()));
      assertEquals(response.status,403);assertEquals((await response.json()).error,"profile_required");
      assertEquals(calls.some(call=>call.url.includes("/rest/v1/categories?")),false);
      assertEquals(calls.some(call=>call.url.endsWith("/rest/v1/rpc/submit_kom_opportunity")),false);
    });
  });
  await t.step("rejects inactive categories before invoking transaction",async()=>{
    await withHarness(call=>call.url.endsWith("/auth/v1/user")?jsonResponse({id:"verified-member-id"}):call.url.includes("/rest/v1/profiles?")?jsonResponse([{id:"verified-member-id"}]):call.url.includes("/rest/v1/categories?")?jsonResponse([]):new Response("unexpected",{status:404}),async(calls)=>{
      const response=await handleSubmitOpportunity(submissionRequest(validPayload()));
      assertEquals(response.status,400);assertEquals((await response.json()).error,"category_not_available");
      assertEquals(calls.some(call=>call.url.endsWith("/rest/v1/rpc/submit_kom_opportunity")),false);
    });
  });
  await t.step("rejects malformed fields and structured payloads before transaction",async()=>{
    await withHarness(call=>call.url.endsWith("/auth/v1/user")?jsonResponse({id:"verified-member-id"}):new Response("unexpected",{status:404}),async(calls)=>{
      const badTitle:Record<string,unknown>=validPayload();badTitle.title=42;
      const titleResponse=await handleSubmitOpportunity(submissionRequest(badTitle));
      assertEquals(titleResponse.status,400);assertEquals((await titleResponse.json()).error,"invalid_title");
      const badAttributes:Record<string,unknown>=validPayload();badAttributes.attributes=[];
      const attrResponse=await handleSubmitOpportunity(submissionRequest(badAttributes));
      assertEquals(attrResponse.status,400);assertEquals((await attrResponse.json()).error,"invalid_attributes");
      const badContact:Record<string,unknown>=validPayload();badContact.private_contact="invalid";
      const contactResponse=await handleSubmitOpportunity(submissionRequest(badContact));
      assertEquals(contactResponse.status,400);assertEquals((await contactResponse.json()).error,"invalid_private_contact");
      assertEquals(calls.every(call=>call.url.endsWith("/auth/v1/user")),true);
    });
  });
  await t.step("blocks public contact and direct-payment details",async()=>{
    await withHarness(call=>call.url.endsWith("/auth/v1/user")?jsonResponse({id:"verified-member-id"}):new Response("unexpected",{status:404}),async(calls)=>{
      const leaked:Record<string,unknown>=validPayload();leaked.description="تواصل عبر WhatsApp على رقم 01012345678 للتنسيق.";
      const response=await handleSubmitOpportunity(submissionRequest(leaked));
      assertEquals(response.status,400);assertEquals((await response.json()).error,"remove_private_contact_or_direct_payment_details");assertEquals(calls.length,1);
    });
  });
});
