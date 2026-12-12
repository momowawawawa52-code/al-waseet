"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");
const source = fs.readFileSync("navigation.js", "utf8");

const poolMatch = source.match(/const komPhotoFallbackPool = \[([\s\S]*?)\n\s*\];/);
assert.ok(poolMatch, "A dedicated photo fallback pool must exist");
const fallbackIds = [...poolMatch[1].matchAll(/"([^"]+)"/g)].map(match => match[1]);
assert.ok(fallbackIds.length >= 30, "The fallback photo pool must retain a broad set of image assets");
assert.equal(new Set(fallbackIds).size, fallbackIds.length, "Fallback photo IDs must be unique");

const claimStart = source.indexOf("function komClaimPhoto(");
const artworkStart = source.indexOf("function komUniqueArtwork(", claimStart);
const photoStart = source.indexOf("function photoFor(", artworkStart);
const nextFunction = source.indexOf("\n  function collectLeafPaths(", photoStart);
assert.ok(claimStart >= 0 && artworkStart > claimStart && photoStart > artworkStart && nextFunction > photoStart,
  "Photo assignment and unique artwork helpers must remain present");
const claim = source.slice(claimStart, artworkStart);
const artwork = source.slice(artworkStart, photoStart);
const photo = source.slice(photoStart, nextFunction);

assert.ok(claim.includes("komPhotoAssignments.has(key)"), "Repeated renders of the same path must reuse its stable assignment");
assert.ok(claim.includes("!komUsedPhotoIds.has(id)"), "A photo already assigned to another path must not be reused");
assert.ok(claim.includes('if (!chosen && candidates.length) return ""'), "Exhausted photo pools must not silently reuse an old photo");
assert.ok(artwork.includes("data:image/svg+xml;charset=UTF-8,"), "Unique per-specialty artwork must be available when photo assets are exhausted");
assert.ok(photo.includes("komUniqueArtwork(name, imagePath)"), "Photo exhaustion must fall back to artwork keyed by the full specialty path");
assert.ok(photo.includes("const assignmentKey = imagePath.join(\" › \")"), "Image assignment keys must use the complete category path");
assert.ok(photo.includes("const contractingCategoryPhotos = {"), "Construction browse categories must retain individually assigned photos");
assert.ok(photo.includes("const mainSectionPhotos = {"), "Top-level categories must retain individually assigned photos");
assert.ok(photo.includes("const photoSets = ["), "Specialty photos must continue to use domain-specific image groups");

console.log("KOM photo assignment uniqueness audit passed");
console.log(JSON.stringify({
  fallbackPhotoAssets: fallbackIds.length,
  fallbackPhotoIdsUnique: true,
  globalCollisionPrevention: true,
  stablePathAssignments: true,
  uniqueSpecialtyArtworkFallback: true,
  sectionAndSpecialtyPhotoMaps: true
}, null, 2));
