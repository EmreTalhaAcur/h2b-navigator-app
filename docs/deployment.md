# Deployment

**Status: this is actually deployed and live** at
[h2b.emreacur.com](https://h2b.emreacur.com), as of 2026-12-02. The
frontend is a static Vite build served by Vercel; `/api/*` are Vercel
serverless functions backed by a real Postgres database (Prisma Postgres,
provisioned via the Vercel marketplace); two Vercel Cron jobs run daily
against live government sources. Everything below has actually been run,
not just planned — see `V2_STATUS_REPORT.md` for exact verification
evidence (including real output from the live cron run).

## Local development

```bash
npm install
npm run dev          # http://localhost:5173 — frontend only, no /api/*
npm run build        # outputs to dist/
npm run preview      # serve the production build locally
npm run test         # Vitest unit tests (104 passing)
npm run lint
npm run db:migrate   # apply db/migrations/*.sql (needs DATABASE_URL)
npm run db:seed      # seed government_sources / form_versions / workflow_steps
```

`npm run dev` only serves the static frontend — Vercel serverless
functions under `api/` are not available there (pages that call them,
like Government Updates, correctly show a "backend not reachable" message
rather than fake data; this was verified during this build). To exercise
the API locally, run `vercel dev` instead, or just test against the
deployed `h2b.emreacur.com`.

## Environment configuration

Copy `.env.example` to `.env.local`. In this deployment, `vercel env pull`
is the actual source of truth — the committed `.env.example` just
documents what each variable is for. Nothing here is Supabase anymore
(see `AGENTS.md`'s "Pivot" notes) — the backend is plain Postgres + `pg`,
accessed from Vercel serverless functions.

## Backend setup (Postgres + cron) — what was actually done

1. **Provision Postgres.** This deployment uses Prisma Postgres via the
   Vercel marketplace:
   ```bash
   vercel install prisma-postgres --name <db-name>
   ```
   This requires a one-time marketplace Terms of Service acceptance in the
   browser (the CLI prints a `verification_uri` — open it, accept, then
   re-run the install command). It then auto-connects the database to the
   linked project and writes `DATABASE_URL` / `DATABASE_URL_POOLED` to
   both the Vercel project's env vars and your local `.env.local`.
2. **Apply the schema:**
   ```bash
   vercel env pull .env.local --environment development --yes
   set -a && source <(grep -v '^#' .env.local | sed 's/^\([^=]*\)=\(.*\)$/\1=\2/') && set +a
   node scripts/migrate.js
   node db/seed.js
   ```
   `scripts/migrate.js` tracks applied files in a `schema_migrations`
   table, so re-running it is always safe. This was actually run against
   the live database for this deployment — confirmed by querying
   `information_schema.tables` afterward (17 tables).
3. **Set the two shared secrets** (server-side `CRON_SECRET` /
   `WRITE_SECRET`, and the public `VITE_WRITE_SECRET` mirroring
   `WRITE_SECRET` — see `.env.example` for what each protects):
   ```bash
   openssl rand -hex 32   # use for CRON_SECRET
   openssl rand -hex 24   # use for WRITE_SECRET / VITE_WRITE_SECRET
   vercel env add CRON_SECRET --environment production --type secret --value "<value>" --yes
   # repeat --environment preview / development, and for WRITE_SECRET / VITE_WRITE_SECRET
   ```
4. **Deploy:**
   ```bash
   vercel --prod --yes
   ```
   Vercel auto-detects `api/*.js` as serverless functions and
   `vercel.json`'s `crons` array registers the two scheduled jobs. Confirm
   with `vercel crons ls` — this deployment shows:
   ```
   /api/cron/daily-report   30 13 * * *
   /api/cron/monitor        0 13 * * *
   ```
5. **Verify the cron actually works**, don't just trust the schedule exists:
   ```bash
   curl -X GET https://<your-domain>/api/cron/monitor \
     -H "Authorization: Bearer <CRON_SECRET>"
   ```
   On this deployment, this returned `{"ok":true,"checked":17,...}` —
   14 of 17 government sources fetched successfully; the other 3
   (travel.state.gov, uscis.gov's H-2B overview page, tr.usembassy.gov)
   returned 403/404 from Akamai-style bot protection, which is reported
   honestly rather than retried indefinitely or faked.

## Vercel deployment (frontend + API together)

1. Push this repository to a GitHub repo you control (this deployment
   uses `github.com/EmreTalhaAcur/h2b-navigator-app`, public).
2. `vercel link` to create/attach the Vercel project, then `vercel --prod`
   to deploy. Framework preset: Vite (build command `npm run build`,
   output directory `dist`) — Vercel builds this and the `api/` functions
   in the same deploy.
3. Attach a custom domain:
   ```bash
   vercel domains add <subdomain>.yourdomain.com <project-name>
   vercel domains verify <subdomain>.yourdomain.com
   ```
   `verify` prints the exact DNS record to add at your registrar (a CNAME
   to a Vercel-assigned target — not always the generic `cname.vercel-dns.com`,
   so always use the value the command actually prints). This deployment's
   DNS is at a third-party registrar (Spaceship), not Vercel-managed
   nameservers, which is fully supported — Vercel just needs that one CNAME.
4. `vercel.json` ships security headers (CSP restricted to `'self'` now
   that there's no external Supabase origin to allow, `X-Frame-Options`,
   etc.) — review before pointing this at a different domain.
5. One remaining manual step: `vercel git connect` currently fails with
   *"You need to add a Login Connection to your GitHub account first"* —
   the Vercel account needs a one-time GitHub OAuth connection (Vercel
   dashboard → Account Settings → Login Connections) before
   push-to-deploy will work. Until then, deploy manually with
   `vercel --prod --yes` after each push.

## Alternative: GitHub Pages

Static-only fallback if you ever want to drop the backend: `npm run build`
and publish `dist/` to a `gh-pages` branch. You would lose the
government-monitoring pages (Government Updates, Form Version Center,
Daily Reports) and the sync endpoint, since GitHub Pages has no serverless
functions — the rest of the app degrades gracefully (see
`src/services/api-client.js`), so this isn't catastrophic, just a reduced
feature set.
