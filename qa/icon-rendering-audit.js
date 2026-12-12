"use strict";
const fs = require("node:fs");
const assert = require("node:assert/strict");

const navigation = fs.readFileSync("navigation.js", "utf8");
const css = fs.readFileSync("kom-theme.css", "utf8");
const start = navigation.indexOf("const iconFor =");
const end = navigation.indexOf("const icons = [", start);
assert.ok(start >= 0 && end > start, "Runtime icon renderer must exist");
const renderer = navigation.slice(start, end);
assert.ok(renderer.includes('class="kom-3d-glyph kom-icon-asset"'), "Registered SVGs must render as image assets");

const requiredContainers = [
  ".top-nav-icon", ".ticker-icon", ".home-category-photo i",
  ".home-specialty-link>span", ".pathway-icon",
  ".construction-tree-icon", ".property-shortcut>span"
];
for (const selector of requiredContainers) {
  assert.ok(css.includes(selector + " .kom-3d-glyph.kom-icon-asset"),
    "Registered SVG assets need a compact size rule in " + selector);
  assert.ok(css.includes(selector + " .kom-3d-glyph.kom-icon-asset img"),
    "Registered SVG images need contained sizing in " + selector);
}
assert.ok(css.includes("object-fit:contain"), "Icon image assets must preserve their aspect ratio");
assert.ok(css.includes("@media(max-width:620px)"), "Compact navigation must retain mobile-specific layout rules");
console.log("KOM icon rendering audit passed: compact navigation and shortcut SVG assets are constrained.");
