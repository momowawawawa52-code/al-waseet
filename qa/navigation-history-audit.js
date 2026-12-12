"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const navigation = fs.readFileSync("navigation.js", "utf8");
const workflow = fs.readFileSync(".github/workflows/kom-preview-pages.yml", "utf8");

const navigateStart = navigation.indexOf("function navigate(parts)");
const navigateEnd = navigation.indexOf("function goBack()", navigateStart);
assert.ok(navigateStart >= 0 && navigateEnd > navigateStart, "Navigation must expose a bounded route transition");
const navigateSource = navigation.slice(navigateStart, navigateEnd);
assert.ok(navigateSource.includes("history.replaceState"), "Before navigating, the current route and scroll position must be preserved");
assert.ok(navigateSource.includes("scrollY:window.scrollY"), "Navigation must preserve the previous page scroll position");
assert.ok(navigateSource.includes("history.pushState"), "Every distinct page transition must create a browser-history entry");
assert.ok(navigateSource.includes("paintRoute()"), "A new route must render after history state is updated");

const backStart = navigation.indexOf("function goBack()");
const backEnd = navigation.indexOf("function findChildren(", backStart);
assert.ok(backStart >= 0 && backEnd > backStart, "A bounded back-navigation handler must exist");
const backSource = navigation.slice(backStart, backEnd);
assert.ok(backSource.includes("history.back()"), "The page back control must use browser history when available");
assert.ok(backSource.includes("current.slice(0,-1)"), "Back navigation must fall back to the parent category when no history state exists");

assert.ok(navigation.includes('app.querySelector("[data-back]")?.addEventListener("click",goBack)'),
  "Rendered page back controls must be connected to the back-navigation handler");
assert.ok(navigation.includes('window.addEventListener("popstate",syncBrowserRoute)'),
  "Browser back and forward must rerender the active route");
assert.ok(navigation.includes('window.addEventListener("hashchange",syncBrowserRoute)'),
  "Direct hash navigation must synchronize the active page");
assert.ok(navigation.includes("history.state && Number.isFinite(history.state.scrollY)"),
  "Returning to a previous page must restore its saved scroll position");
assert.ok(navigation.includes('button.dataset.detailCrumb'),
  "Opportunity detail breadcrumbs must support returning to the selected category depth");
assert.ok(workflow.includes("node qa/navigation-history-audit.js"),
  "Preview CI must run the navigation history audit");

console.log("KOM navigation history audit passed");
console.log(JSON.stringify({
  browserBackForward: true,
  pageBackControl: true,
  parentCategoryFallback: true,
  scrollRestoration: true,
  detailBreadcrumbs: true
}, null, 2));
