"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const navigation = fs.readFileSync("navigation.js", "utf8");
const css = fs.readFileSync("kom-page-identities.css", "utf8");
const workflow = fs.readFileSync(".github/workflows/kom-preview-pages.yml", "utf8");
const planStyles = css;

const required = [
  ["أسقف جبس بورد", "gypsum"],
  ["قواطيع وحوائط جبس بورد", "gypsum"],
  ["رخام أرضيات وحوائط", "marble"],
  ["جرانيت", "marble"],
  ["سيراميك أرضيات وحوائط", "tiles"],
  ["هدم كلي وجزئي", "demolition"],
  ["تكسير وإزالة خرسانة", "demolition"],
  ["خرسانة مسلحة", "concrete"],
  ["صب ومعالجة الخرسانة", "concrete"],
  ["تقطيع وتشكيل حديد التسليح", "rebar"],
  ["محارة داخلية", "plaster"],
  ["تمديدات وكابلات", "electrical"],
  ["شبكات تغذية المياه", "plumbing"],
  ["تكييف منفصل ومركزي", "hvac"],
  ["رصف أسفلت وخرسانة", "roads"],
  ["رفع مساحي وتوقيع محاور", "survey"],
  ["حفر عام وحفر أساسات", "excavation"],
  ["ردم وإحلال تربة", "earthwork"],
  ["دهانات داخلية وخارجية", "paint"]
];

const guideStart = navigation.indexOf("const constructionSpecialtyGuides = {");
const guideEnd = navigation.indexOf("};", guideStart);
assert.ok(guideStart >= 0 && guideEnd > guideStart, "Construction specialty guide registry must exist");
const guideSource = navigation.slice(guideStart, guideEnd);
assert.ok(navigation.includes('data-specialty-guide="'), "Rendered leaf guide must expose its specialty identity");
assert.ok(navigation.includes("constructionSpecialtyGuides[heading] || guides[category]"),
  "Construction specialty pages must prefer their own guide over generic category fallback");

for (const [name, kind] of required) {
  assert.ok(guideSource.includes(JSON.stringify(name) + ":"),
    "Missing dedicated construction specialty guide: " + name);
  assert.ok(css.includes(".kom-leaf-" + kind),
    "Missing specialty visual treatment for " + kind);
  assert.ok(planStyles.includes('body[data-page-leaf="' + name + '"]'),
    "Missing page-level identity selector for " + name);
}
assert.ok(workflow.includes("node qa/specialty-page-audit.js"),
  "Preview workflow must run the construction specialty page audit");

console.log("KOM construction specialty page audit passed");
console.log(JSON.stringify({
  dedicatedConstructionSpecialtyGuides: required.length,
  distinctGuideStyles: [...new Set(required.map(item => item[1]))].length,
  pageLevelIdentitySelectors: required.length,
  gypsumBoardAndMarble: true,
  workflowIntegrated: true
}, null, 2));
