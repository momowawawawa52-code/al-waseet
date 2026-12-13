"use strict";
const fs = require("node:fs");
const assert = require("node:assert/strict");
const css = fs.readFileSync("kom-page-identities.css", "utf8");
const categories = ["المقاولات","العقارات","التنمية الزراعية","التجارة","الخدمات","الوظائف","الإعلانات","المزيد","البحث","السيارات والنقل","الصناعة والتوريدات","التعليم والتدريب","الأثاث والتجهيزات","السياحة والضيافة","المنزل والمطبخ والأجهزة"];
const allowed = new Set(["#b7192b","#a8b2bb","#f6eee5","#382820","#8b5638","#c99b68","#f5f0e4","#40352a","#9a542e","#d3a16b","#f7ecdd","#493321","#a52b31","#d7aa75","#f8eee3","#8c4b36","#c9a06e","#f6ece2","#71302a","#d5a24a","#f2e9dd","#c65b24","#e4b34c","#fff0df","#553522","#76513d","#bd8b60","#44354c","#bd1728","#fff4df","#38251f","#9b3b2f","#8a4b36","#b7a18a","#f3e9dd","#9b5540","#f6eee3","#8a583b","#d9b27f","#f5ede1","#a05236","#d8aa78","#f7ede1","#f7ecdf"]);
const vars = ["--kom-page-accent","--kom-page-accent-2","--kom-page-wash","--kom-page-ink"];
for (const category of categories) {
  const marker = `body[data-page-category="${category}"]{`;
  const start = css.lastIndexOf(marker);
  assert.ok(start >= 0, "Missing final page identity: " + category);
  const end = css.indexOf("}", start);
  const block = css.slice(start, end);
  for (const name of vars) {
    const match = block.match(new RegExp(name + ":\\s*(#[0-9a-fA-F]{6})"));
    assert.ok(match, "Missing " + name + " for " + category);
    assert.ok(allowed.has(match[1].toLowerCase()), "Out-of-brand color " + match[1] + " in " + category);
  }
}
const finalGuardrail = css.slice(css.lastIndexOf("/* Final brand guardrail"));
for (const color of ["#2367a8","#087f83","#39783d","#315a91","#76518a"]) assert.ok(!finalGuardrail.includes(color), "Cool accent reintroduced: " + color);
for (const layout of ["grid-template-columns:1.12fr .88fr","grid-template-columns:.88fr 1.12fr","grid-template-columns:.78fr 1.22fr"]) assert.ok(css.includes(layout), "A specialist page layout was lost: " + layout);
const theme = fs.readFileSync("kom-theme.css", "utf8");
assert.match(theme, /\.kom-listing-shortcut\.is-request\{border-top-color:#8a949e\}/, "Request shortcut must use restrained silver accent");
assert.match(theme, /\.kom-listing-intent-request\{background:#f0f2f4;color:#46515b;border-color:#c9d0d6\}/, "Request intent badge must use readable silver palette");
const requestShortcut = theme.slice(theme.lastIndexOf(".kom-listing-shortcut.is-request{"), theme.indexOf("}", theme.lastIndexOf(".kom-listing-shortcut.is-request{")));
assert.match(requestShortcut, /border-top-color:#8a949e/, "Final request shortcut rule must override the legacy blue accent");
console.log("KOM section brand palette audit passed");
console.log(JSON.stringify({sectionIdentitiesChecked:categories.length,semanticTokensChecked:vars.length,allowedBrandColors:allowed.size,layoutsRetained:true,coolSectionAccentsBlocked:true},null,2));
