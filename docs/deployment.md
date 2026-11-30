# Deployment

**Status: this app has not been deployed anywhere by this build.** Nothing
in this repository should be described as "live" or "in production" until
a human operator actually completes the steps below and verifies the
result.

## Local development

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # outputs to dist/
npm run preview    # serve the production build locally
npm run test        # Vitest unit tests
npm run test:e2e    # Playwright (requires the dev server running separately)
npm run lint
```

## Environment configuration

Copy `.env.example` to `.env.local` and fill in only the public, frontend-
safe values (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_APP_URL`).
**Never** put a Supabase service-role key or any other server-side secret
in a `VITE_`-prefixed variable — Vite inlines these directly into the
browser bundle.

Without Supabase credentials configured, the app runs in demo mode
automatically (see `src/config/runtime.js`) — the public site works fully;
authenticated workspace features are not available until a real project is
connected.

## Supabase setup (human operator required)

1. Create a Supabase project at supabase.com.
2. In Authentication settings, enable email magic links (and OTP if
   desired). Add the deployed app's URL(s) to the allowed redirect URLs
   list.
3. Apply `supabase/migrations/0001_init.sql` via `supabase db push` or the
   SQL editor. It has been validated against a throwaway local Postgres
   instance in this build (see `docs/database.md`) but not yet applied to
   any real Supabase project.
4. Run `supabase/seed.sql` if you want the public source registry
   pre-populated (optional — the frontend also has this data locally in
   `src/data/sources.js`).
5. Confirm RLS is enabled on every table (the migration already does this,
   but double-check in the dashboard's Table Editor).
6. Deploy the Edge Functions this app's design calls for
   (`supabase/functions/` — `accept-invite` is designed but not yet
   implemented as a deployed function in this pass; implement it before
   relying on the invitation flow).
7. Configure an email provider (e.g. Resend, Postmark, or Supabase's own
   SMTP integration) only if you want email reminders — the in-app
   notification center works without one.
8. Configure a scheduled job (Supabase Cron or an external scheduler) to
   run deadline-reminder generation if email reminders are enabled.
9. Grant the first platform administrator by inserting their user id
   directly into `platform_admins` from the Supabase dashboard (never from
   client code).
10. Create the real pilot workspace by hand — see
    `docs/pilot-workspace-initialization.md` — do not use seed data for
    this.

## Vercel deployment

1. Push this repository to a GitHub repo you control.
2. In Vercel, "Import Project" from that repo.
3. Framework preset: Vite. Build command: `npm run build`. Output
   directory: `dist`.
4. Add the `VITE_*` environment variables from `.env.example` (production
   values) in Vercel's project settings.
5. Because this is a client-side hash-routed SPA (`#/path`), no server
   rewrite is strictly required — but add one for clean-URL support if you
   later switch to path-based routing. An example `vercel.json` is included
   with security headers (CSP, `X-Content-Type-Options`,
   `Referrer-Policy`); review and tighten the CSP for your actual deployed
   domains before relying on it.
6. Update the Supabase allowed redirect URLs to include the Vercel
   production domain.
7. Deploy, then manually open the deployed URL and verify: the public
   pages load, the timeline calculator computes the documented test cases
   correctly, and (once Supabase is connected) sign-in works.
8. Only after that manual verification should this deployment be described
   as live.

## Alternative: GitHub Pages

1. `npm run build`.
2. Deploy the `dist/` folder's contents to the `gh-pages` branch (e.g. via
   the `gh-pages` npm package or a GitHub Actions workflow).
3. Because GitHub Pages serves static files with no server-side rewrite
   control, the hash-based router here works without any extra
   configuration — no 404.html redirect trick is needed, unlike path-based
   routing would require.
4. Set the repository's Pages source to the `gh-pages` branch (or `/docs`
   if you choose that convention instead).
