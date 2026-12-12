"use strict";
const fs = require("node:fs");
const assert = require("node:assert/strict");

const tokens = fs.readFileSync("kom-brand-tokens.css", "utf8");
const palette = fs.readFileSync("kom-home-palette.css", "utf8");

function cssColor(source, variable) {
  const match = source.match(new RegExp(variable.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\$&") + "\\s*:\\s*(#[0-9a-fA-F]{6})"));
  assert.ok(match, "Missing color token " + variable);
  return match[1];
}
function luminance(hex) {
  const rgb = [0, 2, 4].map(offset => parseInt(hex.slice(offset + 1, offset + 3), 16) / 255)
    .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function contrast(foreground, background) {
  const a = luminance(foreground), b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const red = cssColor(tokens, "--kom-brand-primary");
const brown = cssColor(tokens, "--kom-brand-brown");
const text = cssColor(tokens, "--kom-brand-text");
const muted = cssColor(tokens, "--kom-brand-muted");
const surface = cssColor(tokens, "--kom-brand-surface");
const white = "#FFFFFF";

assert.ok(contrast(red, surface) >= 4.5, "Royal red must meet WCAG AA for normal text on vanilla");
assert.ok(contrast(brown, surface) >= 4.5, "Royal brown must meet WCAG AA for normal text on vanilla");
assert.ok(contrast(text, surface) >= 4.5, "Primary text must meet WCAG AA on vanilla");
assert.ok(contrast(muted, surface) >= 4.5, "Muted text must meet WCAG AA on vanilla");
assert.ok(contrast(white, red) >= 4.5, "White text on the primary red must meet WCAG AA");
assert.ok(tokens.includes(":focus-visible"), "Visible keyboard focus styles are required");
assert.ok(tokens.includes("prefers-reduced-motion:reduce"), "Reduced-motion preferences must be respected");
assert.ok(palette.includes("#a91524") && palette.includes("#fff8ed"), "Home palette must retain the approved royal red and vanilla identity");
console.log("KOM brand contrast and accessibility token audit passed");
