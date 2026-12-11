"use strict";

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const registryPath = path.join("icons", "kom-icon-registry.json");
const registry = JSON.parse(fs.readFileSync(registryPath, "utf8"));
assert.equal(registry.totalRequired, 600, "The icon target must remain 600");
assert.equal(registry.items.length, registry.totalRequired, "Registry must map every category node");
assert.equal(new Set(registry.items.map(item => item.iconId)).size, 600, "Icon IDs must be unique");
assert.equal(new Set(registry.items.map(item => item.categoryPath)).size, 600, "Category paths must be unique");
assert.ok(registry.items.every(item => /^kom-[a-z0-9]+$/.test(item.iconId)), "Each icon must use a stable category slug");
assert.ok(registry.items.every(item => item.assetPath === `icons/library/${item.iconId}.svg`), "Asset paths must follow the canonical naming rule");

const created = registry.items.filter(item => fs.existsSync(item.assetPath));
const missing = registry.items.filter(item => !fs.existsSync(item.assetPath));
assert.equal(registry.created, created.length, "Registry created counter must match files present");
console.log("KOM icon registry integrity passed");
console.log(JSON.stringify({
  required: registry.totalRequired,
  mapped: registry.items.length,
  uniqueIds: new Set(registry.items.map(item => item.iconId)).size,
  assetsCreated: created.length,
  assetsRemaining: missing.length,
  phaseStatus: missing.length === 0 ? "ready-for-visual-review" : "in-progress"
}, null, 2));
