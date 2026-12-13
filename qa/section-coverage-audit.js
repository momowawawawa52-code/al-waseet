"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const html = fs.readFileSync("index.html", "utf8");
const navigation = fs.readFileSync("navigation.js", "utf8");
const identities = fs.readFileSync("kom-page-identities.css", "utf8");

const topNavStart = html.indexOf('<div class="top-nav-group">');
assert.ok(topNavStart >= 0, "Primary category navigation must exist");
const topNavEnd = html.indexOf("</div>", topNavStart);
const topNavMarkup = html.slice(topNavStart, topNavEnd);
const categories = [...topNavMarkup.matchAll(/href="#([^"]+)"/g)].map(match => match[1]);
// The live catalogue intentionally exposes only the approved safe core roots.
assert.equal(categories.length, 7, "Primary navigation must expose only the approved safe core categories");
assert.deepEqual(new Set(categories), new Set(["العقارات","المقاولات","التنمية الزراعية","الوظائف","السيارات والنقل","التعليم والتدريب","الأثاث والتجهيزات"]), "Primary navigation must match the approved core category allowlist");
assert.equal(new Set(categories).size, categories.length, "Primary category links must be unique");

const treeStart = navigation.indexOf("let tree = {");
const extendedStart = navigation.indexOf("const extendedSections = {");
const overviewStart = navigation.indexOf("const profiles = {");
const overviewEnd = navigation.indexOf("const p = profiles[category]", overviewStart);
const guideStart = navigation.indexOf("const guides = {");
const guideEnd = navigation.indexOf("if (!g) return \"\"", guideStart);
assert.ok(treeStart >= 0 && extendedStart > treeStart, "Base and extended category trees must exist");
assert.ok(overviewStart >= 0 && overviewEnd > overviewStart, "Main-section profiles must exist");
assert.ok(guideStart >= 0 && guideEnd > guideStart, "Specialist guides must exist");

const treeSource = navigation.slice(treeStart, navigation.indexOf("};", treeStart) + 2);
const extendedSource = navigation.slice(extendedStart, navigation.indexOf("};", extendedStart) + 2);
const overviewSource = navigation.slice(overviewStart, overviewEnd);
const guideSource = navigation.slice(guideStart, guideEnd);
const coreCategories = categories.filter(name => name !== "المزيد");
assert.ok(navigation.includes("SAFE_PUBLIC_ROOTS"), "Public category filtering must be enforced at the navigation layer");
assert.ok(navigation.includes('path[1] === "الأراضي والاستصلاح الزراعي"'), "Agricultural listings must remain limited to land and reclamation paths");

const mainPhotosStart = navigation.indexOf("const mainSectionPhotos = {");
const mainPhotosEnd = navigation.indexOf("};", mainPhotosStart);
assert.ok(mainPhotosStart >= 0 && mainPhotosEnd > mainPhotosStart,
  "Main-section image assignments must exist");
const mainPhotoSource = navigation.slice(mainPhotosStart, mainPhotosEnd);
const mainPhotoPairs = [...mainPhotoSource.matchAll(/"([^"]+)":"(photo-[^"]+)"/g)];
const mainPhotoMap = new Map(mainPhotoPairs.filter(match => categories.includes(match[1])).map(match => [match[1], match[2]]));
for (const category of categories) {
  assert.ok(mainPhotoMap.has(category), "Every main section must have an assigned reference image: " + category);
}
assert.equal(new Set(mainPhotoMap.values()).size, categories.length,
  "Main sections must not reuse the same reference image");

const constructionPhotosStart = navigation.indexOf("const contractingCategoryPhotos = {");
const constructionPhotosEnd = navigation.indexOf("};", constructionPhotosStart);
assert.ok(constructionPhotosStart >= 0 && constructionPhotosEnd > constructionPhotosStart,
  "Construction specialty image assignments must exist");
const constructionPhotoSource = navigation.slice(constructionPhotosStart, constructionPhotosEnd);
const constructionPhotoIds = [...constructionPhotoSource.matchAll(/:"(photo-[^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(constructionPhotoIds).size, constructionPhotoIds.length,
  "Construction category reference images must be distinct");

for (const category of categories) {
  const key = JSON.stringify(category) + ":";
  assert.ok(treeSource.includes(key) || extendedSource.includes(key),
    "Every top-level category must have a navigation-tree root: " + category);
  assert.ok(overviewSource.includes(key),
    "Every top-level category must have a dedicated overview profile: " + category);
  assert.ok(identities.includes('body[data-page-category="' + category + '"]'),
    "Every top-level category must have a dedicated page identity selector: " + category);
}
for (const category of coreCategories) {
  assert.ok(guideSource.includes(JSON.stringify(category) + ":"),
    "Every service category must have a specialist leaf guide: " + category);
}

assert.ok(navigation.includes("Object.keys(tree).forEach(name => {"),
  "Sidebar must automatically expose every category-tree root");
assert.ok(navigation.includes('side.querySelectorAll("[data-cat]")'),
  "Sidebar must avoid duplicate category links");

console.log("KOM section coverage audit passed");
console.log(JSON.stringify({
  primaryCategories: categories.length,
  specialistGuides: coreCategories.length,
  dedicatedPageIdentities: categories.length,
  distinctMainSectionImages: mainPhotoMap.size,
  distinctConstructionImages: constructionPhotoIds.length,
  sidebarAutoDiscovery: true
}, null, 2));
