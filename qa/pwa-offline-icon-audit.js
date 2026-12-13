"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const registry = JSON.parse(fs.readFileSync("icons/kom-icon-registry.json", "utf8"));
const worker = fs.readFileSync("service-worker.js", "utf8");
const assets = (registry.items || []).map((item) => item && item.assetPath);
const validAssets = assets.filter((path) =>
  typeof path === "string" && /^icons\/library\/[a-z0-9-]+\.svg$/.test(path)
);

assert.equal(registry.totalRequired, 601, "The approved icon registry must retain its 601-item scope");
assert.equal(registry.created, 601, "All approved icons must be present in the registry");
assert.equal(assets.length, 601, "Every approved icon must have a registry entry");
assert.equal(validAssets.length, 601, "Every approved icon must point to a safe library SVG path");
assert.equal(new Set(validAssets).size, 601, "Offline icon paths must be unique");
const missingAssets = validAssets.filter((assetPath) => !fs.existsSync(assetPath));
assert.deepEqual(missingAssets, [], "Every registered offline icon must exist in the repository");
assert.ok(worker.includes('const CACHE_NAME = "kom-pwa-v10-public-signup";'), "Offline asset changes must activate a fresh cache version");
assert.ok(worker.includes('BASE_PATH + "icons/kom-icon-registry.json"'), "Service worker must precache the icon registry");
assert.ok(worker.includes("const registry = await registryResponse.json()"), "Service worker must parse the approved icon registry");
assert.ok(worker.includes("index += 24"), "Icon downloads must be bounded in batches");
assert.ok(worker.includes("await cache.put(url, response)"), "Successful icon responses must enter the offline cache");
assert.ok(worker.includes('cache.match(request, { ignoreSearch: true })'), "Offline icon lookup must ignore cache-busting query strings");

console.log("KOM offline icon audit passed");
console.log(JSON.stringify({
  approvedIcons: validAssets.length,
  uniqueOfflinePaths: new Set(validAssets).size,
  boundedBatchSize: 24,
  offlineIconPrecache: true
}, null, 2));
