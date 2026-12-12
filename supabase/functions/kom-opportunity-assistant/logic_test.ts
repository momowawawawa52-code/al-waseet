import { CATEGORY_FIELDS, buildRuleReview, normalizeInput, redactFields } from "./logic.ts";

Deno.test("normalizes a valid construction review", () => {
  const input = normalizeInput({
    category: "المقاولات",
    fields: { scope: "محارة داخلية", quantity: "2500 متر", location: "الجيزة" },
  });
  if (input.category !== "المقاولات") throw new Error("category mismatch");
  if (input.fields.scope !== "محارة داخلية") throw new Error("field mismatch");
});

Deno.test("rejects unknown categories and oversized fields", () => {
  let unknownRejected = false;
  try { normalizeInput({ category: "غير معروف", fields: {} }); } catch { unknownRejected = true; }
  if (!unknownRejected) throw new Error("unknown category accepted");

  let oversizedRejected = false;
  try { normalizeInput({ category: "المقاولات", fields: { scope: "x".repeat(2501) } }); } catch { oversizedRejected = true; }
  if (!oversizedRejected) throw new Error("oversized field accepted");
});

Deno.test("redacts Egyptian mobile numbers and email addresses", () => {
  const result = redactFields({ authority: "اتصل 01012345678 أو test@example.com" });
  if (!result.privateContactFound) throw new Error("private contact not detected");
  if (result.fields.authority.includes("01012345678")) throw new Error("phone was not redacted");
  if (result.fields.authority.includes("test@example.com")) throw new Error("email was not redacted");
});

Deno.test("flags missing construction fields and always requires human review", () => {
  const result = buildRuleReview("المقاولات", { scope: "تنفيذ محارة" });
  if (result.missing_fields.length !== 4) throw new Error("missing fields were not detected");
  if (!result.needs_human_verification) throw new Error("human review must remain required");
});

Deno.test("never treats complete fields as proof of authenticity", () => {
  const result = buildRuleReview("العقارات", {
    deal: "بيع", property: "شقة 120 متر", location: "الجيزة", documents: "صور مبدئية",
  });
  if (!result.needs_human_verification) throw new Error("human verification must remain required");
  if (!result.summary.includes("لا يثبت") && !result.summary.includes("مبدئيًا")) {
    throw new Error("summary must not claim authenticity");
  }
});


Deno.test("all additional main sections have dedicated assistant fields", () => {
  const categories = ["السيارات والنقل","الصناعة والتوريدات","التعليم والتدريب","الأثاث والتجهيزات","السياحة والضيافة","الإعلانات","المنزل والمطبخ والأجهزة"];
  for (const category of categories) {
    const fields = CATEGORY_FIELDS[category];
    if (!fields || fields.length < 4) throw new Error("missing category-specific fields: " + category);
    const review = buildRuleReview(category, {});
    if (review.missing_fields.length !== fields.length) throw new Error("missing fields were not surfaced for: " + category);
    if (!review.needs_human_verification) throw new Error("human review must remain mandatory for: " + category);
  }
});

Deno.test("reviews leaf-specific specialty fields instead of requiring unrelated root fields", () => {
  const result = buildRuleReview("المقاولات", {
    specialty_a: "نوع اللوح ومقاومة الرطوبة",
    specialty_b: "المساحة والمناسيب",
    specialty_c: "قطاعات التعليق والتدعيم",
    specialty_d: "فتحات الإضاءة والتكييف",
  });
  if (result.missing_fields.length !== 0) throw new Error("complete specialty fields were not recognized");
  if (!result.needs_human_verification) throw new Error("specialty review must still require human verification");
});
