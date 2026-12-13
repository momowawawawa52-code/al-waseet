# KOM Cleanup Checkpoint — 2026-12-13

## Active source
- Repository: momowawawawa52-code/al-waseet
- Active branch: work/kom-offer-request-foundation
- Cleanup commit: a84700967bcb2d5b1e924d678da94899887986d4

## Completed safe cleanup
- Updated .github/workflows/kom-preview-pages.yml so its push trigger runs only on the active work branch.
- Removed automatic preview-check runs from the old preview and design branches; their branch contents were not deleted.

## Verified dependencies — do not delete yet
- Frontend auth.js and kom-ai-client.js point to Supabase project manasakom (ref zdjkjixxgsgzcxoyepss).
- manasakom currently contains 651 categories, one profile, and the active kom-opportunity-assistant function.
- Supabase project al-waseet (ref geyojkuacyjjiylzvlft) contains additional marketplace tables and two active admin Edge Functions. The public domain tables currently show zero rows, but the schema/functions must be compared and migrated/tested before any deletion.
- GitHub repository al-waseet contains the active app. Multiple backup/design/preview branches remain; no branch-delete action is available in the connected GitHub tools.
- Independent repositories aurex-store and just-one-cent were previously inventoried as unrelated, but no repository-delete action is available.
- No Supabase project-delete action is available. No database, repository, branch, or app source files were deleted.

## Remaining cleanup
1. Compare old al-waseet database tables, RLS policies, and both admin Edge Functions against the active manasakom app.
2. Recreate any required marketplace features on manasakom, with migrations and tests.
3. Back up and verify the old project before any final retirement.
4. Consolidate branch history only after confirming all useful commits are represented in the active branch.
5. Verify the resulting GitHub Actions runs and the public preview separately.

## Safety
- No paid services were enabled.
- No production database schema or data was changed.
- Do not represent the preview as a fully operational production site.
