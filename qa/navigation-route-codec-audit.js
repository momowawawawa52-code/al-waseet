"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const source = fs.readFileSync("navigation.js", "utf8");
const readStart = source.indexOf("const readRoute = ");
const readEnd = source.indexOf(";\n  const urlFor", readStart);
const urlStart = source.indexOf("const urlFor = ", readEnd);
const urlEnd = source.indexOf(";\n  // Professional route controller", urlStart);
assert.ok(readStart >= 0 && readEnd > readStart, "Route reader must be present");
assert.ok(urlStart > readEnd && urlEnd > urlStart, "Route encoder must be present");

const readExpression = source.slice(readStart + "const readRoute = ".length, readEnd);
const urlExpression = source.slice(urlStart + "const urlFor = ".length, urlEnd);
const readRoute = location => new Function("location", "return (" + readExpression + ")();")(location);
const urlFor = new Function("return (" + urlExpression + ");")();

const roundTripCases = [
  ["المقاولات", "التشطيبات", "رخام وسيراميك"],
  ["نتائج البحث", "معدات | خرسانة 50%"],
  ["العقارات", "بيع/إيجار", "شقة (150 م²)"],
  ["السيارات والنقل", "نقل ثقيل + مقطورات"]
];

for (const parts of roundTripCases) {
  const hash = urlFor(parts);
  const decoded = readRoute({ hash });
  assert.deepEqual(decoded, parts, "Route segments must round-trip without losing reserved characters: " + parts.join(" / "));
}

const legacyParts = ["المقاولات", "التشطيبات", "رخام وسيراميك"];
const legacyHash = "#" + encodeURIComponent(legacyParts.join("|"));
assert.deepEqual(readRoute({ hash: legacyHash }), legacyParts, "Previously saved whole-path encoded links must remain compatible");
assert.deepEqual(readRoute({ hash: "#%E0%A4%A" }), ["الرئيسية"], "Malformed route encoding must safely fall back to home");
assert.deepEqual(readRoute({ hash: "" }), ["الرئيسية"], "An empty hash must resolve to home");

console.log("KOM route codec audit passed");
console.log(JSON.stringify({
  roundTripScenarios: roundTripCases.length,
  reservedCharacters: ["|", "%", "/", "+", "(", ")"],
  legacyBookmarks: "compatible",
  malformedHashFallback: "home"
}, null, 2));
