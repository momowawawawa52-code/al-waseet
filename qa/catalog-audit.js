"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const source = fs.readFileSync("navigation.js", "utf8");
const seed = fs.readFileSync("supabase/seed/kom-categories.sql", "utf8");

function readObject(declaration) {
  const marker = declaration + " = ";
  const start = source.indexOf(marker);
  assert.notEqual(start, -1, "Missing declaration: " + declaration);
  const valueStart = start + marker.length;
  const end = source.indexOf("\n  };", valueStart);
  assert.notEqual(end, -1, "Could not locate end of " + declaration);
  return Function('"use strict"; return (' + source.slice(valueStart, end + 4) + ");")();
}

const tree = readObject("let tree");
const extended = readObject("const extendedSections");
for (const [name, nodes] of Object.entries(extended)) {
  if (!tree[name]) tree[name] = nodes;
}

function slugHash(value) {
  let hash = 2166136261;
  for (const char of value) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return "kom-" + hash.toString(36);
}

function iconHash(value) {
  let hash = 7;
  for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash;
}

const expected = [];
function walk(nodes, parentPath, depth) {
  nodes.forEach((node, index) => {
    const path = [...parentPath, node.name];
    const pathText = path.join(" › ");
    expected.push({
      depth,
      path: pathText,
      parent_path: parentPath.length ? parentPath.join(" › ") : null,
      name: node.name,
      slug: slugHash(pathText),
      icon_key: String(node.icon || "category"),
      sort_order: index,
      icon_hash: iconHash(pathText + " › " + node.name),
    });
    if (node.children?.length) walk(node.children, path, depth + 1);
  });
}

Object.entries(tree).forEach(([name, nodes], index) => {
  expected.push({
    depth: 0,
    path: name,
    parent_path: null,
    name,
    slug: slugHash(name),
    icon_key: "building",
    sort_order: index,
    icon_hash: iconHash(name),
  });
  walk(nodes, [name], 1);
});

const payloadMatch = seed.match(/\$kom_payload\$([\s\S]*?)\$kom_payload\$/);
assert.ok(payloadMatch, "Canonical taxonomy JSON payload is missing");
const actual = JSON.parse(payloadMatch[1]);

assert.equal(Object.keys(tree).length, 14, "Expected 14 main sections");
assert.equal(expected.length, 660, "Expected 660 taxonomy nodes after adding the home, kitchen and appliance section");
assert.equal(actual.length, expected.length, "Seed file must contain every catalogue node");
assert.equal(new Set(expected.map(item => item.path)).size, expected.length, "Catalogue paths must be unique");
assert.equal(new Set(expected.map(item => item.slug)).size, expected.length, "Stable category slugs must be unique");
assert.equal(new Set(expected.map(item => item.icon_hash)).size, expected.length, "Each catalogue path must produce a distinct icon identity");

const actualByPath = new Map(actual.map(item => [item.path, item]));
for (const item of expected) {
  const stored = actualByPath.get(item.path);
  assert.ok(stored, "Missing seed entry: " + item.path);
  for (const field of ["depth", "parent_path", "name", "slug", "sort_order"]) {
    assert.equal(stored[field], item[field], "Seed mismatch for " + item.path + " field " + field);
  }
}
assert.ok(seed.includes("SET is_active = false"), "Legacy unmatched categories must be preserved but hidden");
assert.ok(seed.includes("ON CONFLICT (slug) DO NOTHING"), "Seed must be safe to re-run");
assert.ok(!/INSERT\s+INTO\s+public\.(opportunities|profiles|opportunity_private_contacts)/i.test(seed), "Taxonomy seed must not create opportunities, profiles, or private contacts");
assert.ok(source.includes('const headers = { apikey: KOM_SUPABASE_KEY };'), "Publishable key must be sent via apikey header");
assert.ok(!source.includes('Authorization: "Bearer " + KOM_SUPABASE_KEY'), "Publishable key must not be used as a bearer token");

console.log("KOM catalog audit passed");
console.log(JSON.stringify({
  mainSections: Object.keys(tree).length,
  taxonomyNodes: expected.length,
  uniquePaths: new Set(expected.map(item => item.path)).size,
  uniqueIconIdentities: new Set(expected.map(item => item.icon_hash)).size,
  seedEntries: actual.length,
  legacyRows: "preserved and inactive when outside canonical tree"
}, null, 2));
