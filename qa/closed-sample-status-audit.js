"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const source = fs.readFileSync("navigation.js", "utf8");
assert.ok(source.includes('status:"closed",listingType:"offer"'),
  "All generated illustrative listings must be stored with closed status");
assert.ok(source.includes('(item.isSample ? "مغلقة" : "فرصة معتمدة")'),
  "Illustrative listing detail pages must show the agreed closed label");
assert.ok(source.includes('(item.isSample ? "مغلقة" : "إعلان معتمد")'),
  "Illustrative listing cards must show the agreed closed label");
assert.ok(!source.includes('item.isSample ? "نموذج توضيحي – غير حقيقي"'),
  "Do not expose the obsolete sample badge in listing UI");

console.log("KOM closed sample listing status audit passed");
