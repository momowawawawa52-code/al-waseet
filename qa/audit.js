"use strict";

// Run from the repository root with: node qa/audit.js
const fs = require("node:fs");
const assert = require("node:assert/strict");

const navigation = fs.readFileSync("navigation.js", "utf8");
const stylesheet = fs.readFileSync("kom-theme.css", "utf8");
const pageIdentityStyles = fs.readFileSync("kom-page-identities.css", "utf8");
const practicalStyles = fs.readFileSync("kom-practical-tools.css", "utf8");
const practicalTools = fs.readFileSync("kom-practical-tools.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");

function readObject(declaration) {
  const marker = declaration + " = ";
  const start = navigation.indexOf(marker);
  assert.notEqual(start, -1, "Missing declaration: " + declaration);
  const valueStart = start + marker.length;
  const end = navigation.indexOf("\n  };", valueStart);
  assert.notEqual(end, -1, "Could not locate end of " + declaration);
  return Function('"use strict"; return (' + navigation.slice(valueStart, end + 4) + ");")();
}

new Function(navigation);
new Function(practicalTools);
const tree = readObject("let tree");
const extended = readObject("const extendedSections");
for (const [name, nodes] of Object.entries(extended)) {
  if (!tree[name]) tree[name] = nodes;
}

let nodeCount = 0;
let leafCount = 0;
function inspect(nodes, path) {
  assert.ok(Array.isArray(nodes), "Children must be an array at " + path.join(" / "));
  const names = new Set();
  for (const node of nodes) {
    nodeCount += 1;
    const current = [...path, node.name];
    assert.ok(node && typeof node.name === "string" && node.name.trim(), "Unnamed node at " + path.join(" / "));
    assert.ok(!names.has(node.name), "Duplicate sibling: " + current.join(" / "));
    names.add(node.name);
    if (!Array.isArray(node.children) || node.children.length === 0) leafCount += 1;
    else inspect(node.children, current);
  }
}

for (const [name, nodes] of Object.entries(tree)) {
  assert.ok(Array.isArray(nodes) && nodes.length > 0, "Empty main category: " + name);
  inspect(nodes, [name]);
}

let braceBalance = 0;
for (const char of stylesheet + pageIdentityStyles + practicalStyles) {
  if (char === "{") braceBalance += 1;
  if (char === "}") braceBalance -= 1;
  assert.ok(braceBalance >= 0, "CSS has an unexpected closing brace");
}
assert.equal(braceBalance, 0, "CSS braces are unbalanced");
assert.match(html, /kom-page-identities\\.css\\?v=/, "Distinct page identity stylesheet must be loaded");
assert.match(html, /kom-practical-tools\\.css\\?v=/, "Practical tools stylesheet must be loaded");
assert.match(html, /kom-practical-tools\\.js\\?v=/, "Practical tools script must be loaded");
assert.match(navigation, /data-catalog-search/, "Category and opportunity search controls must be wired");
assert.match(navigation, /data-catalog-count/, "Live search result counts must be available");
assert.match(navigation, /function renderSectionOverview\\(category,count\\)/, "Category-specific workspaces must be rendered");
assert.match(navigation, /function renderLeafGuide\\(category,heading\\)/, "Specialty pages must include task-specific guidance");
assert.match(navigation, /renderLeafGuide\\(category,heading\\)/, "Specialty guidance must be mounted in leaf pages");
assert.match(pageIdentityStyles, /\\.kom-leaf-guide/, "Specialty guidance panels must be styled");
assert.match(navigation, /layout:"engineering"/, "Construction workspace profile must exist");
assert.match(navigation, /layout:"property"/, "Property workspace profile must exist");
assert.match(navigation, /layout:"agriculture"/, "Agriculture workspace profile must exist");
assert.match(navigation, /layout:"supply"/, "Supply workspace profile must exist");
assert.match(pageIdentityStyles, /\\.kom-section-overview/, "Distinct section workspace layout must be styled");
assert.match(pageIdentityStyles, /\\.kom-overview-agriculture/, "Agriculture workspace must have a distinct layout");
assert.match(pageIdentityStyles, /\\.kom-overview-property/, "Property workspace must have a distinct layout");
assert.match(navigation, /data-catalog-empty/, "No-match feedback must be available");
assert.match(navigation, /renderOpportunityTools\\(results\\.length\\)/, "Opportunity search must receive its initial result count");
assert.match(pageIdentityStyles, /\\.kom-catalog-empty/, "No-match feedback must be visibly styled");
assert.match(navigation, /dataset\\.pageDepth/, "Page depth metadata is required for distinct nested layouts");
for (const category of ["المقاولات","العقارات","التنمية الزراعية","التجارة","الخدمات","الوظائف","الإعلانات","المزيد"]) {
  assert.ok(pageIdentityStyles.includes(`data-page-category="${category}"`), "Missing distinct visual identity: " + category);
}
assert.match(html, /name="viewport" content="width=device-width,initial-scale=1"/, "Responsive viewport meta tag is required");
assert.match(stylesheet, /@media\\s*\\(max-width:\\s*760px\\)/, "Tablet/mobile breakpoint is required");
assert.match(stylesheet, /@media\\s*\\(max-width:\\s*420px\\)/, "Small-phone breakpoint is required");
assert.match(stylesheet, /@media\\s*\\(max-width:\\s*340px\\)/, "Narrow-phone breakpoint is required");
assert.match(stylesheet, /min-height:\\s*44px/, "Touch-friendly controls are required");
assert.match(navigation, /function komUniqueArtwork\\(/, "Unique artwork fallback is required");
assert.match(navigation, /const fallbackDrawing = /, "Unmapped specialties need distinct dimensional icon artwork");
assert.match(navigation, /kind === "category" \\? fallbackDrawing/, "Unmapped icon names must use generated artwork, not one repeated generic glyph");
assert.match(navigation, /: komUniqueArtwork\\(name, imagePath\\)/, "Photo exhaustion must never leave a blank image");
assert.match(navigation, /const assignmentKey = imagePath\\.join\\(" › " \\) \\|\\| context;/, "Image assignment keys must use normalized full paths");

// The guided preparation helper is local-only: it neither publishes nor stores user-entered data.
assert.match(practicalTools, /fieldsByCategory/, "Category-specific preparation fields must exist");
assert.match(practicalTools, /new MutationObserver\\(mountAssistant\\)/, "The assistant must mount on dynamically navigated specialty pages");
assert.match(practicalTools, /navigator\\.clipboard\\.writeText/, "The prepared review summary must support copying");
assert.match(practicalTools, /لا تحفظ بياناتك|لا تحفظ/, "The assistant must disclose that it does not store entered data");
assert.match(practicalStyles, /\\.kom-practical-assistant/, "The practical assistant must be styled");
assert.match(practicalStyles, /@media\\(max-width:600px\\)/, "The practical assistant must adapt to mobile screens");

console.log("KOM audit passed");
console.log(JSON.stringify({
  mainCategories: Object.keys(tree).length,
  categoryNodes: nodeCount,
  leaves: leafCount,
  responsiveViewport: true,
  distinctSectionIdentity: true,
  liveCatalogSearch: true,
  practicalOpportunityAssistant: true,
  assistantDataStorage: false,
  mobileBreakpoints: [760, 420, 340, 600],
  touchTargetMinimum: "44px",
  blankArtworkFallback: true
}, null, 2));
