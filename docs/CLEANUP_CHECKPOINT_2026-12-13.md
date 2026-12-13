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


## Execution update — 2026-12-13
- Applied to the active `manasakom` database, in dependency order: migrations 002 through 009, then 013001 owner identity finalization.
- The sole existing admin profile was verified to be the only profile and to match the only Auth user before the private owner identity anchor was initialized. The anchor now contains exactly one row.
- Verified post-migration: 651 categories remain; 1 profile remains; 0 opportunities; required listing, vehicle, staff, owner, quota, and submission RPCs exist; RLS remains enabled.
- Deployed Edge Function `kom-submit-opportunity` version 1 with JWT verification enabled. Existing `kom-opportunity-assistant` remains active.
- Updated `.github/workflows/kom-public-preview.yml` to manual-only. The current preview build disables sign-in and must not automatically overwrite the public site on every push.
- Updated the isolated preview workflow to run only on the active work branch and cancel overlapping older builds.

## Important legacy-data finding
- Rechecked the old `al-waseet` Supabase project: it contains 1 Auth user, 1 profile, 67 active categories, and 1 pending opportunity created 2026-12-04. Its domain schema also includes companies, media, inquiries, offers, favorites, commissions, reports, and notifications.
- The pending opportunity and its owner/category relationships have not been migrated because the two projects have separate Auth identities and category IDs. Do not delete or pause the old database until the owner confirms the pending listing and a safe mapping/backup is completed.

## Verification limits
- Database migrations and Edge Function deployment are confirmed successful.
- A simulated owner JWT could not be established through the SQL execution interface (auth.uid() remained null), so live browser owner-dashboard authorization still requires an authenticated end-to-end check.
- The Edge Function is ACTIVE, but an authenticated browser submission has not yet been exercised. No claim of a fully live production launch is made.
- The GitHub Pages preview workflow is now manual-only; public deployment and live URL remain unverified.
