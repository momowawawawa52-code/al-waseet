import { readdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const directory = "supabase/migrations";
const files = readdirSync(directory).filter((name) => name.endsWith(".sql"));
const seen = new Map();
for (const file of files) {
  const match = file.match(/^(\\d{12,14})_[a-z0-9_]+\\.sql$/);
  assert.ok(match, `Migration filename has an invalid numeric version: ${file}`);
  const version = match[1];
  assert.ok(!seen.has(version), `Duplicate Supabase migration version ${version}: ${seen.get(version)} and ${file}`);
  seen.set(version, file);
}
console.log(`Migration version audit passed: ${files.length} unique SQL migrations.`);
