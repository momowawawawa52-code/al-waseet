"use strict";
const fs = require("node:fs");
const assert = require("node:assert/strict");
const navigation = fs.readFileSync("navigation.js", "utf8");
const practical = fs.readFileSync("kom-practical-tools.js", "utf8");
const styles = fs.readFileSync("kom-theme.css", "utf8");
const migration = fs.readFileSync("supabase/migrations/202612120003_listing_intent.sql", "utf8");
assert.ok(navigation.includes('"__listing__"'));
assert.ok(navigation.includes('urlFor([...path,"__listing__","offer"])'));
assert.ok(navigation.includes('urlFor([...path,"__listing__","request"])'));
assert.ok(navigation.includes('data-listing-filter="'));
assert.ok(navigation.includes('data-listing-type="'));
assert.ok(navigation.includes('listingType:item.listing_type === "request" ? "request" : "offer"'));
assert.ok(navigation.includes("const visibleOpportunities = () => [...approvedOpportunities(), ...sampleOpportunities()]"),
  "Closed illustrative listings must remain visible alongside live approved listings");
assert.ok(navigation.includes('status:"closed"') && navigation.includes('item.isSample ? "مغلقة" : "إعلان معتمد"'),
  "Illustrative listings must be clearly labelled closed rather than presented as live opportunities");
assert.ok(navigation.includes('cardNode.dataset.listingType === activeListingFilter'),
  "Offer/request filters must actually hide cards from the opposite listing direction");
assert.ok(navigation.includes('path[listingIndex + 1] === "request" ? "request" : "offer"'),
  "Direct request routes must open with the request filter selected");
assert.ok(navigation.includes('renderOpportunityCards(results, basePath)'),
  "Offer/request routes must render the matching category's opportunities");
assert.ok(navigation.includes('status=eq.approved'));
assert.ok(practical.includes('data-kom-listing-type'));
assert.ok(practical.includes('"نوع الإعلان: " + (listingType === "request" ? "مطلوب" : "معروض")'));
assert.ok(migration.includes("add column if not exists listing_type text"));
assert.ok(migration.includes("set listing_type = 'offer'"));
assert.ok(migration.includes("check (listing_type in ('offer', 'request'))"));
assert.ok(migration.includes("where status = 'approved'"));
assert.ok(styles.includes(".kom-listing-shortcuts") && styles.includes("@media(max-width:760px)"));
assert.ok(!/update\s+public\.opportunities\s+set\s+status\s*=\s*'approved'/i.test(migration));
console.log("KOM offer/request foundation audit passed");
