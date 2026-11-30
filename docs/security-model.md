# Security Model

## Principle

Row Level Security (RLS), not the frontend, is the authorization boundary.
Every private-data table has RLS enabled and defaults to deny; access comes
only from explicit policies (see `docs/database.md` and
`supabase/migrations/0001_init.sql`). A role check in `src/` is a UX
convenience (hiding a button a user couldn't use anyway) and must never be
relied on as the only gate.

## Key mechanisms

- **No self-elevation.** `platform_admins` has zero client-facing policies;
  only the service role or a trusted server-side script can grant admin.
  `workspace_members` role changes are gated behind the workspace owner's
  id, not the acting user's own row.
- **Invitations** are single-use, expiring, role-scoped, and store only a
  hash of the invitation token (`token_hash`), never the raw token.
  Acceptance is designed to run through a `SECURITY DEFINER` Edge Function
  (`supabase/functions/accept-invite`, to be implemented against a live
  project) that checks the hash, expiry, and intended email before
  creating the `workspace_members` row — never a direct client `INSERT`.
- **Employer-only / worker-only visibility** on `tasks`, `notes`, and
  `comments` (via their parent task) is enforced inside the RLS policy
  itself by checking `workspace_member_role()`, so it holds even against
  direct REST/GraphQL calls to Supabase, not only through this app's UI.
- **No service-role key in the frontend.** `.env.example` documents only
  the public anon key and URL; anything requiring elevated privilege
  (sending email, granting admin, processing invitations) is designed to
  run in a Supabase Edge Function using the service role key, which lives
  only in Supabase's own server-side function configuration.
- **Sensitive data minimization.** Passport numbers, SSNs, full dates of
  birth, document scans, DS-160 answers, card numbers, and full USCIS
  receipt numbers are never collected by schema design (see `PRIVACY.md`)
  — there's no column for them, so there's nothing to leak.

## What still needs doing against a live deployment

- Implement and deploy the `accept-invite` Edge Function.
- Add rate limiting on invitation acceptance and any public-facing
  mutation endpoints (Supabase/Vercel edge config or middleware).
- Configure a Content Security Policy and standard security headers at the
  hosting layer (`vercel.json` — see `docs/deployment.md` for the specific
  headers to add once a real deployment exists).
- Run `supabase/tests/` (RLS authorization tests: cross-workspace access,
  visibility bypass attempts, expired/reused invitations, role-escalation
  attempts) against the live project once it exists. This pass designed
  the policies and validated them syntactically against Postgres; it did
  not have a live Supabase project to run adversarial authorization tests
  against.
- Run a dependency vulnerability scan (`npm audit` / Dependabot) before
  production deployment.
