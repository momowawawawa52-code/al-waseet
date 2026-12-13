"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const source = fs.readFileSync("navigation.js", "utf8");
const start = source.indexOf("  function sampleOpportunities() {");
const end = source.indexOf("  const visibleOpportunities", start);
assert.ok(start >= 0 && end > start, "Sample opportunity generator must exist");
const generator = source.slice(start, end);
assert.ok(generator.includes('status:"closed"'),
  "All generated illustrative listings must be stored with closed status");
assert.ok(generator.includes('listingType:"offer"') &&
          generator.includes('listingType:"request"'),
  "Illustrative listings must cover both listing directions");
assert.ok(source.includes('(item.isSample ? "مغلقة" : "فرصة معتمدة")'),
  "Illustrative listing detail pages must show the agreed closed label");
assert.ok(source.includes('(item.isSample ? "مغلقة" : "إعلان معتمد")'),
  "Illustrative listing cards must show the agreed closed label");
assert.ok(!source.includes('item.isSample ? "نموذج توضيحي – غير حقيقي"'),
  "Do not expose the obsolete sample badge in listing UI");

console.log("KOM closed sample listing status audit passed");
