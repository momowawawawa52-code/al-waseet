"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const navigation = fs.readFileSync("navigation.js", "utf8");
const stylesheet = fs.readFileSync("kom-theme.css", "utf8");
const pageIdentityStyles = fs.readFileSync("kom-page-identities.css", "utf8");
const practicalStyles = fs.readFileSync("kom-practical-tools.css", "utf8");
const practicalTools = fs.readFileSync("kom-practical-tools.js", "utf8");
const aiClient = fs.readFileSync("kom-ai-client.js", "utf8");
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
new Function(aiClient);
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
assert.ok(html.includes("kom-page-identities.css?v="), "Distinct page identity stylesheet must be loaded");
assert.ok(html.includes("kom-practical-tools.css?v="), "Practical tools stylesheet must be loaded");
assert.ok(html.includes("kom-practical-tools.js?v="), "Practical tools script must be loaded");
assert.ok(html.includes("kom-ai-client.js?v="), "Authenticated assistant client must be loaded");
assert.ok(practicalTools.includes("data-kom-ai-review"), "Guided review action must be available");
assert.ok(practicalTools.includes("window.KOM_ASSISTANT_API.review"), "Guided review must call the authenticated assistant adapter");
assert.ok(!navigation.includes('Authorization: "Bearer " + KOM_SUPABASE_KEY'), "A publishable key must never be used as a bearer token");
assert.ok(navigation.includes("const headers = { apikey: KOM_SUPABASE_KEY };"), "Data API requests must send the publishable key in the apikey header only");
assert.ok(navigation.includes("data-catalog-search"), "Category and opportunity search controls must be wired");
assert.ok(navigation.includes("data-catalog-count"), "Live search result counts must be available");
assert.ok(navigation.includes("function renderSectionOverview(category,count)"), "Category-specific workspaces must be rendered");
assert.ok(navigation.includes("function renderLeafGuide(category,heading)"), "Specialty pages must include task-specific guidance");
assert.ok(navigation.includes("renderLeafGuide(category,heading)"), "Specialty guidance must be mounted in leaf pages");
assert.ok(pageIdentityStyles.includes(".kom-leaf-guide"), "Specialty guidance panels must be styled");
for (const profile of ['layout:"engineering"','layout:"property"','layout:"agriculture"','layout:"supply"']) {
  assert.ok(navigation.includes(profile), "Missing workspace profile: " + profile);
}
assert.ok(pageIdentityStyles.includes(".kom-section-overview"), "Distinct section workspace layout must be styled");
assert.ok(pageIdentityStyles.includes(".kom-overview-agriculture"), "Agriculture workspace must have a distinct layout");
assert.ok(pageIdentityStyles.includes(".kom-overview-property"), "Property workspace must have a distinct layout");
assert.ok(navigation.includes("data-catalog-empty"), "No-match feedback must be available");
assert.ok(navigation.includes('renderOpportunityTools(results.length, "all", path)') && navigation.includes("renderOpportunityTools(results.length, selectedType, basePath)"), "Opportunity search must receive its initial result count at leaf and branch paths");
assert.ok(pageIdentityStyles.includes(".kom-catalog-empty"), "No-match feedback must be visibly styled");
assert.ok(navigation.includes("dataset.pageDepth"), "Page depth metadata is required for distinct nested layouts");
for (const category of ["المقاولات","العقارات","التنمية الزراعية","التجارة","الخدمات","الوظائف","الإعلانات","المزيد"]) {
  assert.ok(pageIdentityStyles.includes('data-page-category="' + category + '"'), "Missing distinct visual identity: " + category);
}
assert.ok(html.includes('name="viewport" content="width=device-width,initial-scale=1"'), "Responsive viewport meta tag is required");
for (const width of ["760px","420px","340px"]) {
  assert.ok(stylesheet.includes("max-width:" + width) || stylesheet.includes("max-width: " + width), "Missing mobile breakpoint: " + width);
}
assert.ok(stylesheet.includes("min-height:44px") || stylesheet.includes("min-height: 44px"), "Touch-friendly controls are required");
assert.ok(navigation.includes("function komUniqueArtwork("), "Unique artwork fallback is required");
assert.ok(navigation.includes("const fallbackDrawing = "), "Unmapped specialties need distinct dimensional icon artwork");
assert.ok(navigation.includes('kind === "category" ? fallbackDrawing'), "Unmapped category icons must use generated artwork");
assert.ok(navigation.includes("komUniqueArtwork(name, imagePath)"), "Photo exhaustion must never leave a blank image");
assert.ok(navigation.includes('imagePath.join(" › ") || context'), "Image assignment keys must use normalized full paths");

assert.ok(practicalTools.includes("fieldsByCategory"), "Category-specific preparation fields must exist");
assert.ok(practicalTools.includes("new MutationObserver(mountAssistant)"), "The assistant must mount on dynamically navigated specialty pages");
assert.ok(practicalTools.includes("navigator.clipboard.writeText"), "The prepared review summary must support copying");
assert.ok(aiClient.includes('"apikey": SUPABASE_PUBLISHABLE_KEY'), "Assistant client must use the publishable key in apikey header");
assert.ok(aiClient.includes('"Authorization": "Bearer " + token'), "Assistant client must use the signed-in user JWT as bearer token");
assert.ok(!aiClient.includes("SUPABASE_SERVICE_ROLE_KEY"), "Service role keys must never be shipped to the browser");
assert.ok(practicalTools.includes("لا يتم إرسالها أو حفظها إلا بعد ضغطك على زر الإرسال") && practicalTools.includes("قيد المراجعة حتى موافقة المالك"), "The assistant must disclose explicit submission and owner approval");
assert.ok(practicalStyles.includes(".kom-practical-assistant"), "The practical assistant must be styled");
assert.ok(practicalStyles.includes("max-width:600px"), "The practical assistant must adapt to mobile screens");

const serviceWorker = fs.readFileSync("service-worker.js", "utf8");
const appInstaller = fs.readFileSync("app-install.js", "utf8");
const appManifest = JSON.parse(fs.readFileSync("manifest.webmanifest", "utf8"));
assert.ok(html.includes('<script src="./app-install.js?v=kom-pwa-boot-1" defer></script>'), "Home page must load the PWA installer");
assert.ok(appInstaller.includes('navigator.serviceWorker.register("./service-worker.js")'), "PWA installer must register the service worker");
assert.ok(serviceWorker.includes('const CACHE_NAME = "kom-pwa-v10-public-signup";'), "PWA cache version must match the current release");
const pwaCoreStart = serviceWorker.indexOf("const CORE_FILES = [");
const pwaCoreEnd = serviceWorker.indexOf("\n];", pwaCoreStart);
assert.ok(pwaCoreStart >= 0 && pwaCoreEnd > pwaCoreStart, "Service worker must define core offline assets");
const pwaCore = serviceWorker.slice(pwaCoreStart, pwaCoreEnd);
for (const asset of ["index.html","kom-theme.css","kom-home-palette.css","kom-page-identities.css","kom-brand-tokens.css","kom-practical-tools.css","manifest.webmanifest","icons/kom-icon-registry.json","icons/app-icon.svg","icons/icon-192.png","icons/icon-512.png","navigation.js","kom-vehicle-catalog.js","kom-ai-client.js","kom-practical-tools.js","app-install.js"]) { assert.ok(pwaCore.includes(JSON.stringify(asset)), "PWA offline core is missing " + asset); }
assert.ok(serviceWorker.includes("cache.match(request, { ignoreSearch: true })"), "Offline lookup must ignore cache-busting query strings");
assert.ok(serviceWorker.includes('cache.match(BASE_PATH + "index.html")'), "Offline navigation must fall back to cached home");
assert.equal(appManifest.start_url, "./", "PWA start URL must be relative to the GitHub Pages project path");
assert.equal(appManifest.scope, "./", "PWA scope must be relative to the GitHub Pages project path");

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

