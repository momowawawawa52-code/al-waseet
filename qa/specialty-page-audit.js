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

const additionalNames = [
  "سيارات جديدة",
  "سيارات مستعملة",
  "شاحنات",
  "معدات نقل",
  "نقل داخلي",
  "تخزين وتوزيع",
  "قطع غيار سيارات",
  "صيانة دورية",
  "معدات المصانع",
  "توريد وتركيب خطوط",
  "خامات ومكونات",
  "مواد التعبئة",
  "أعمال تصنيع",
  "تدريب مهني متخصص",
  "مهارات العمل",
  "دورات هندسية",
  "دورات إدارية",
  "مراكز تدريب",
  "ثلاجات","غسالات","بوتاجازات وأفران","تكييفات","تلفزيونات وشاشات","خلاطات ومحضرات طعام","حلل وطاسات","أطقم أطباق","أكواب وفناجين","ملاعق وشوك","مفروشات وأطقم سرير","نجف ووحدات إضاءة",
  "غرف نوم",
  "أثاث غرف المعيشة",
  "مكاتب وكراسي",
  "تجهيز مقرات",
  "تصميم وتنفيذ",
  "حجوزات وإقامة",
  "وحدات سياحية",
  "تنظيم فعاليات",
  "تجهيز وتشغيل"
];
const additionalStart = navigation.indexOf("const additionalSpecialtyGuides = {");
const additionalEnd = navigation.indexOf("};", additionalStart);
assert.ok(additionalStart >= 0 && additionalEnd > additionalStart, "Additional sector specialty guide registry must exist");
const additionalSource = navigation.slice(additionalStart, additionalEnd);
for (const name of additionalNames) {
  assert.ok(additionalSource.includes(JSON.stringify(name) + ":"), "Missing additional sector guide: " + name);
  assert.ok(css.includes('body[data-page-leaf="' + name + '"]'), "Missing additional sector page identity: " + name);
}
const propertyNames = [
  "شقق جاهزة","شقق تحت الإنشاء","فيلات مستقلة","تاون هاوس","أراضٍ سكنية","أراضٍ تجارية",
  "شقق للإيجار","فيلات للإيجار","بيع محلات","إيجار محلات","مكاتب","مخازن"
];
const agricultureNames = [
  "أراضٍ مستصلحة","أراضٍ قابلة للاستصلاح","إيجار موسمي","إيجار طويل الأجل",
  "قمح وذرة ومحاصيل حبوب","محاصيل زيتية وعلفية","إنتاج الخضر","إنتاج الفاكهة",
  "صوب زراعية","مشاتل وشتلات","تربية وتسمين","مزارع ألبان","مزارع دواجن",
  "إنتاج بيض","أحواض وتربية أسماك","مستلزمات وأعلاف سمكية","شبكات ري حديث",
  "طلمبات وآبار","جرارات وحصادات","معدات خدمة الأرض","بذور وتقاوي",
  "أسمدة ومحسنات تربة","مستلزمات وقاية نبات"
];
const propertyStart = navigation.indexOf("const propertySpecialtyGuides = {");
const propertyEnd = navigation.indexOf("};", propertyStart);
const agricultureStart = navigation.indexOf("const agricultureSpecialtyGuides = {");
const agricultureEnd = navigation.indexOf("};", agricultureStart);
assert.ok(propertyStart >= 0 && propertyEnd > propertyStart, "Property specialty guide registry must exist");
assert.ok(agricultureStart >= 0 && agricultureEnd > agricultureStart, "Agriculture specialty guide registry must exist");
const propertySource = navigation.slice(propertyStart, propertyEnd);
const agricultureSource = navigation.slice(agricultureStart, agricultureEnd);
for (const name of propertyNames) {
  assert.ok(propertySource.includes(JSON.stringify(name) + ":"), "Missing property guide: " + name);
  assert.ok(css.includes('body[data-page-leaf="' + name + '"]'), "Missing property page identity: " + name);
}
for (const name of agricultureNames) {
  assert.ok(agricultureSource.includes(JSON.stringify(name) + ":"), "Missing agriculture guide: " + name);
  assert.ok(css.includes('body[data-page-leaf="' + name + '"]'), "Missing agriculture page identity: " + name);
}

const guideStart = navigation.indexOf("const constructionSpecialtyGuides = {");
const guideEnd = navigation.indexOf("};", guideStart);
assert.ok(guideStart >= 0 && guideEnd > guideStart, "Construction specialty guide registry must exist");
const guideSource = navigation.slice(guideStart, guideEnd);
assert.ok(navigation.includes('data-specialty-guide="'), "Rendered leaf guide must expose its specialty identity");
assert.ok(navigation.includes("specialtyRegistry[heading] || additionalSpecialtyGuides[heading] || guides[category]"),
  "Specialty pages must prefer their exact guide over generic category fallback");
assert.ok(navigation.includes('renderLeafGuide(category,heading) + renderListingShortcuts(path)'),
  "Every specialty leaf page must expose direct offer and request routes");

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
  propertySpecialtyGuides: propertyNames.length,
  agricultureSpecialtyGuides: agricultureNames.length,
  additionalSectorSpecialtyGuides: additionalNames.length,
  workflowIntegrated: true
}, null, 2));
