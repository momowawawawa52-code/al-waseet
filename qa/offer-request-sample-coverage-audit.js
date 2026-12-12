"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const source = fs.readFileSync("navigation.js", "utf8");
const start = source.indexOf("  function sampleOpportunities() {");
const end = source.indexOf("  const visibleOpportunities", start);
assert.ok(start >= 0 && end > start, "Sample opportunity generator must exist");
const generator = source.slice(start, end);
assert.ok(generator.includes("return leaves.flatMap("),
  "Every specialty leaf must generate both listing directions");
assert.ok(generator.includes('listingType:"offer"') &&
          generator.includes('listingType:"request"'),
  "Every specialty leaf must have an offer and request sample");
assert.ok(generator.includes('status:"closed"'),
  "All illustrative listings must remain closed");
assert.ok(generator.includes('id:"demo-kom-"+index+"-offer"') &&
          generator.includes('id:"demo-kom-"+index+"-request"'),
  "Offer and request samples must have distinct stable identifiers");

console.log("KOM offer/request sample coverage audit passed");
