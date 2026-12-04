# AL WASEET — Project Status

## Product direction
A bilingual Arabic/English marketplace for four areas:
- Contracting and finishing opportunities
- Real estate and land
- Supplies and project materials
- Investment and partnerships

The platform helps users discover structured opportunities. It is not a substitute for due diligence, legal review, or independently verifying project owners and payment terms.

## Implemented
- Responsive Arabic-first landing page with English language toggle.
- Opportunity discovery filters: keyword, sector, governorate, city/district, payment-terms text, site-visit availability, budget range, and sorting by date/budget; clear-all control. Filter fields are loaded from the existing opportunities schema.
- Sector navigation and basic sector search.
- Supabase browser client using a publishable key only.
- Email sign-up and sign-in UI.
- Profile bootstrap after sign-in.
- Live listing feed for approved, unexpired opportunities only.
- Authenticated opportunity submission with pending-review status.
- Authenticated inquiry submission.
- Admin-only opportunity moderation dashboard (pending queue, approve/publish, reject with reason); visibility and writes are gated by the database admin check and RLS.
- Public listing cards do not expose private contact records.
- RLS is enabled on the existing public tables.
- Security review: all existing public tables have RLS enabled; `private.admin_users` has no direct anon/authenticated table privileges; a random non-admin identity test returned `false` from the admin check. This is a defensive configuration check, not a penetration test.

## Database currently present
Core tables include profiles, categories, company_profiles, company_members, opportunities, opportunity_contacts, opportunity_media, inquiries, offers, favorites, commission_agreements, commission_payments, reports, notifications, and audit_logs.

Storage buckets already exist:
- `opportunity-media`: changed to private; verified empty and not referenced by the current frontend.
- `opportunity-documents`: private bucket, 20 MiB limit, PDF/JPEG/PNG.

## Current verified blockers
- Browser end-to-end verification of the new opportunity filters remains outstanding; static JavaScript syntax and required-control checks pass.
- Security advisor currently reports leaked-password protection disabled; enable it in Auth settings before public launch.
- The public `opportunity-media` bucket still needs a private/published-media access design before allowing uploads for pending opportunities.
- `private.admin_users` now contains the project owner's confirmed account, and the owner profile exists. The moderation dashboard should be checked in the live session to confirm the admin RPC and RLS path; do not add any other account as administrator without explicit authorization.
- There is currently one opportunity in `pending` status and no approved opportunity was found during the latest status check.
- The media bucket is public-read. The current storage policies allow owners to upload to opportunity folders, but public bucket reads are not restricted by opportunity approval status. Therefore, do not wire uploads for pending listings until public media access is redesigned (for example, private storage plus a controlled publishing/signing flow). The documents bucket remains private.
- The public GitHub Pages site has now been opened successfully by the project owner after authentication; the homepage is visibly loading. Full end-to-end deployment and feature testing remain outstanding.
- Front-end end-to-end testing of authentication, listing submission, inquiries, moderation actions, and RLS boundaries remains outstanding.

## Security principles
- Never put a Supabase service-role or secret key in browser code.
- Use the publishable key only; enforce access through RLS.
- Keep opportunity contact details and documents private.
- Keep new listings pending until an authorized reviewer approves them.
- Do not publish fabricated or unverified opportunities.
- Do not expose pending-listing media through a public bucket.

## Next development sequence
1. Establish adult-owned administrator onboarding; moderation interface and admin-check RPC are now in place.
2. Add image/PDF content moderation (OCR plus human review) so phone numbers and payment instructions cannot be hidden inside attachments; retain manual approval.
3. Connect company profiles and contractor/supplier verification.
4. Connect saved opportunities, offers, and commission tracking with appropriate safeguards.
5. Enable leaked-password protection in Supabase Auth, review rate limits/session controls, then run end-to-end security tests and verify GitHub Pages deployment before launch.\n6. Connect an official payment provider only after compliance review and end-to-end payment/refund/reconciliation testing.
