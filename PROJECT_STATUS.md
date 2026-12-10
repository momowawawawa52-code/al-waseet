# AL WASEET — Project Status

## Product direction
A bilingual Arabic/English marketplace for contracting and finishing opportunities, real estate and land, supplies and project materials, and investment and partnerships.

The platform helps users discover structured opportunities. It is not a substitute for due diligence, legal review, or independent verification of project owners and payment terms.

## Implemented
- Responsive Arabic-first landing page with English language toggle.
- Sector and multi-level specialty navigation.
- Opportunity discovery filters: keyword, sector, governorate, city/district, payment-terms text, site-visit availability, budget range, and sorting by date/budget.
- Supabase browser client uses a publishable key only; no service-role key is intended in frontend code.
- Email sign-up and sign-in UI, profile bootstrap, approved/unexpired listing feed, authenticated opportunity submission with pending-review status, and authenticated inquiry submission.
- Admin moderation panel is shown only when the database admin RPC returns true; moderation writes are also protected by RLS.
- Public listing cards do not expose private contact records. All existing public tables have RLS enabled.

## Security hardening completed
- private.admin_users has no direct anon/authenticated table privileges. A random non-admin identity returned false from the admin check.
- The frontend hides the admin panel unless the admin RPC returns true; the database remains the actual access-control boundary.
- Database triggers block Egyptian mobile numbers (including Arabic numerals), phone-like number strings, email addresses, URLs, and instructions to send money to named personal wallets in opportunities, company profiles, profiles, inquiries, offers, and media captions.
- Listing and inquiry forms also provide client-side warnings and block common contact/payment patterns. Database triggers remain the server-side backstop.
- Uploaded file names supplied by users are no longer embedded in storage object paths.
- Authenticated users cannot directly update inquiry or offer rows. Broker-created commission agreements are restricted to unsigned drafts with no payer assigned.
- The unused opportunity-media bucket was changed from public to private after confirming it contained zero objects and was not referenced by the frontend.
- opportunity-documents remains private. Uploaded images/documents are associated with an opportunity and are not publicly served as raw bucket objects.
- The payment section states that no platform payment collection is active and warns users not to transfer money to personal accounts claiming to represent Al Waseet.

## Verification performed
- All three JavaScript blocks in the current homepage pass syntax compilation.
- Database content-guard tests: normal Arabic description and legitimate monthly interim-payment terms are allowed; Egyptian mobile numbers in Western and Arabic numerals, email, URLs, and personal-wallet transfer instructions are detected.
- A test update containing a phone number was rejected by the database trigger; the existing pending test opportunity remained unchanged.
- Permission checks confirmed anon/authenticated cannot read or modify private.admin_users; authenticated users cannot update inquiries or offers; the unused media bucket is private and empty.
- Supabase security advisor still reports leaked-password protection disabled. The INFO notice for private.admin_users having RLS but no direct policies is expected for this private admin lookup table; do not add public policies to it.

## Current launch blockers
- Enable leaked-password protection in Supabase Auth before public launch: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection
- Browser end-to-end tests are still required for signup/login, normal-user attempts to access the admin panel, direct API/RLS attempts, listing submission, inquiry submission, and admin approval/rejection.
- Text filters cannot detect phone numbers or payment instructions embedded visually inside uploaded images or PDFs. Review every attachment before approval; automated OCR/content moderation is a future step.
- No payment gateway is connected. Do not accept or advertise payments until an official provider is selected and server-side verification, settlement reconciliation, receipts, refunds, and support procedures are implemented.
- One opportunity is currently pending review; no approved opportunity was found in the latest status check.
- The current security review is not a penetration test and does not guarantee complete protection.

## Storage buckets
- opportunity-media: private, empty, unused by current frontend.
- opportunity-documents: private, 20 MiB limit, PDF/JPEG/PNG.

## Security principles
- Never put a Supabase service-role or secret key in browser code.
- Keep access control in RLS and server-side authorization, not merely hidden buttons.
- Keep private contact details and documents private.
- Keep every new opportunity pending until an authorized reviewer approves it.
- Inspect images and PDFs for phone numbers, off-platform links, and personal payment requests.
- Never ask users to transfer money to an individual's wallet or bank account as a platform payment.
- Never publish fabricated or unverified opportunities.

## Next development sequence
1. Enable leaked-password protection and review Auth rate limits/session controls.
2. Complete browser end-to-end security tests, including direct API attempts by a normal account.
3. Add attachment moderation (OCR plus mandatory human review).
4. Complete company and contractor verification workflows.
5. Complete controlled opportunity details, inquiries, offers, and commission workflows.
6. Connect an official payment provider only after compliance review and end-to-end payment/refund/reconciliation testing.

## 2026-12-10 follow-up
- Moderation approval/rejection in the homepage now calls the database RPC `review_pending_opportunity` instead of issuing a direct browser-side status update and a separate audit insert. The RPC verifies the authenticated platform-admin identity, changes only rows still in `pending`, and writes the audit log in the same database transaction.
- Verified the updated homepage file on the main branch contains both approve/reject RPC calls and no longer contains the former direct approval update.
- Current database snapshot: 1 platform-admin record; 1 opportunity total and pending; 0 approved opportunities; 1 active top-level agriculture category; all public tables have RLS enabled.
- Staff delegation with granular permissions is not implemented yet. Until it is built and tested, do not give anyone else the admin login or access to the admin account.
- Payment providers (Vodafone Cash, PayPal, cards or others) are not connected. No platform payment collection should be accepted until an official merchant/provider integration and server-side payment verification are implemented and tested.


## 2026-12-10 navigation and category quality pass
- Added the vehicles and home/furniture sectors to the primary navigation, fixed sidebar, and homepage category cards.
- Preserved the existing Kom palette (white, royal blue, navy, gold) and independent sector/specialty/listing page routing.
- Added consistent hover and keyboard-focus states for category cards, sidebar links, and specialty cards, plus reduced-motion support.
- Code-level verification: 11 homepage category cards and 11 sidebar category links are present; vehicles and home/furniture links, independent directory routing, back control, keyboard focus states, and reduced-motion support are present.
- Physical-device visual testing has not yet been independently completed; code-level verification is not a substitute for mobile browser QA.
