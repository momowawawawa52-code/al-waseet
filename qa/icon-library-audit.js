"use strict";

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const navigation = fs.readFileSync("navigation.js", "utf8");

const registryPath = path.join("icons", "kom-icon-registry.json");
const registry = JSON.parse(fs.readFileSync(registryPath, "utf8"));
assert.equal(registry.totalRequired, 601, "The icon target must cover all 601 category nodes");
assert.equal(registry.items.length, registry.totalRequired, "Registry must map every category node");
assert.ok(navigation.startsWith("// Icon registry reconciliation complete: all 601/601 registered SVG assets are present."),
  "Navigation checkpoint must reflect the verified complete 601-icon registry");
assert.equal(new Set(registry.items.map(item => item.iconId)).size, 601, "Icon IDs must be unique");
assert.equal(new Set(registry.items.map(item => item.categoryPath)).size, 601, "Category paths must be unique");
const iconMapStart = navigation.indexOf("const initialIconAssets = {");
const iconMapEnd = navigation.indexOf("};", iconMapStart);
assert.ok(iconMapStart >= 0 && iconMapEnd > iconMapStart, "Runtime icon asset map must exist");
const runtimeIconMap = navigation.slice(iconMapStart, iconMapEnd);
const runtimeIconPaths = [...runtimeIconMap.matchAll(/"([^"]+)":"kom-[a-z0-9]+"/g)].map(match => match[1]);
assert.equal(runtimeIconPaths.length, registry.items.length, "Runtime icon map must contain exactly one entry per registered category");
assert.equal(new Set(runtimeIconPaths).size, runtimeIconPaths.length, "Runtime icon map must not contain duplicate category paths");
assert.ok(registry.items.every(item => /^kom-[a-z0-9]+$/.test(item.iconId)), "Each icon must use a stable category slug");
assert.ok(registry.items.every(item => item.assetPath === `icons/library/${item.iconId}.svg`), "Asset paths must follow the canonical naming rule");

const created = registry.items.filter(item => fs.existsSync(item.assetPath));
const missing = registry.items.filter(item => !fs.existsSync(item.assetPath));
assert.equal(registry.created, created.length, "Registry created counter must match files present");
assert.equal(registry.items.filter(item => item.status === "created").length, created.length, "Created statuses must match files present");
const rootItems = registry.items.filter(item => item.depth === 0);
assert.equal(rootItems.length, 13, "All 13 main sections must have registered icons");
assert.ok(rootItems.every(item => fs.existsSync(item.assetPath)), "Every main section must have a real SVG icon");
for (const item of rootItems) {
  assert.ok(navigation.includes(JSON.stringify(item.categoryPath) + ":" + JSON.stringify(item.iconId)), "Main section icon is not wired into navigation: " + item.categoryName);
}
assert.ok(created.every(item => fs.readFileSync(item.assetPath, "utf8").includes("<svg")), "Every created asset must contain SVG markup");
const createdContents = created.map(item => fs.readFileSync(item.assetPath, "utf8"));
assert.equal(new Set(createdContents).size, createdContents.length, "Created icon SVG source must not be duplicated");
const constructionBranchIcons = registry.items.filter(item => item.depth === 1 && item.categoryPath.startsWith("المقاولات › ") && item.status === "created");
for (const item of constructionBranchIcons) {
  assert.ok(navigation.includes(JSON.stringify(item.categoryPath) + ":" + JSON.stringify(item.iconId)), "Construction branch icon is not wired into navigation: " + item.categoryName);
}

const allCreatedBranchIcons = registry.items.filter(item => item.depth > 0 && item.depth <= 3 && item.status === "created");
for (const item of allCreatedBranchIcons) {
  assert.ok(navigation.includes(JSON.stringify(item.categoryPath) + ":" + JSON.stringify(item.iconId)), "Created branch icon is not wired into navigation: " + item.categoryName);
}

console.log("KOM icon registry integrity passed");
console.log(JSON.stringify({
  required: registry.totalRequired,
  mapped: registry.items.length,
  uniqueIds: new Set(registry.items.map(item => item.iconId)).size,
  assetsCreated: created.length,
  assetsRemaining: missing.length,
  constructionBranchAssetsWired: constructionBranchIcons.length,
  allCreatedBranchAssetsWired: allCreatedBranchIcons.length,
  distinctCreatedAssets: new Set(createdContents).size,
  phaseStatus: missing.length === 0 ? "ready-for-visual-review" : "in-progress"
}, null, 2));
