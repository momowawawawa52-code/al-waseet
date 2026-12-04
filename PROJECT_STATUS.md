# AL WASEET — Project Status

## Product direction
A bilingual Arabic/English marketplace for four areas:
- Contracting and finishing opportunities
- Real estate and land
- Supplies and project materials
- Investment and partnerships

The platform is intended to help people discover structured opportunities. It is not a substitute for due diligence, legal review, or independently verifying project owners and payment terms.

## Implemented
- Responsive Arabic-first landing page with English language toggle.
- Sector navigation and basic sector search.
- Supabase browser client using a publishable key only.
- Email sign-up and sign-in UI.
- Profile bootstrap after sign-in.
- Live listing feed for approved opportunities only.
- Authenticated opportunity submission with pending-review status.
- Authenticated inquiry submission.
- Public listing cards do not expose private contact records.
- Database tables have RLS enabled; Supabase security/performance/health issue checks currently report no findings.

## Database currently present
Core tables include profiles, categories, company_profiles, company_members, opportunities, opportunity_contacts, opportunity_media, inquiries, offers, favorites, commission_agreements, commission_payments, reports, notifications, and audit_logs.

## Important launch gates
- No platform administrator is currently registered in private.admin_users. A responsible adult project owner must be designated as administrator before submitted listings can be reviewed and approved.
- No approved opportunities exist yet, so the public feed is expected to show an empty state until real opportunities are reviewed.
- GitHub Pages deployment status and the public website URL still need independent verification.
- File upload workflows, company onboarding, favorites, offers, commission management, and the moderation dashboard are not yet connected to the front end.
- Before public launch, test sign-up, email confirmation, sign-in, listing submission, inquiry submission, and RLS boundaries with separate test accounts.

## Security principles
- Never put a Supabase service-role or secret key in browser code.
- Use the publishable key only; enforce access through RLS.
- Keep opportunity contact details private and expose them only through an authenticated, authorized workflow.
- Keep new listings pending until an authorized reviewer approves them.
- Do not publish fabricated or unverified opportunities.

## Current development sequence
1. Finish authentication and live listing/inquiry flows.
2. Add adult-owned administrator onboarding and moderation.
3. Add safe image/document upload with storage policies.
4. Add company profiles and contractor/supplier verification workflow.
5. Add saved opportunities, offers, and commission-agreement tracking.
6. Add operational testing, accessibility, performance, and launch checks.
