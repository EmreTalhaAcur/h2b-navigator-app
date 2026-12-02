# Security Model

## This deployment has no authentication, by design

h2b.emreacur.com is a single-user personal tool with no login, no
workspaces, and no RLS — see `AGENTS.md`'s "Pivot" notes. An earlier
Supabase/RLS multi-tenant design was built and validated in this repo's
history but was never deployed and has since been removed (`supabase/` no
longer exists). Do not reintroduce it without the owner explicitly asking.

## What actually protects what, today

- **Personal case data** (employment dates, wage, stage statuses, notes)
  lives only in the browser's LocalStorage (`personal-state.service.js`).
  It never leaves the device except via the best-effort `/api/sync`
  mirror described below. There's nothing to authorize because there's no
  concept of "another user" who could read it through this app.
- **The one write endpoint, `/api/sync`** (`api/sync.js`), is gated by a
  shared secret: the server checks an `Authorization: Bearer <WRITE_SECRET>`
  header against the `WRITE_SECRET` env var. The matching value is also
  shipped to the browser as `VITE_WRITE_SECRET` — which means it is
  **publicly readable in the JS bundle**. This is explicitly obscurity,
  not real authorization: anyone who reads the bundle can forge a sync
  call. That's an accepted risk because the only data at stake is
  non-sensitive planning assumptions (see `PRIVACY.md`) — it deters casual
  tampering, not a motivated attacker. Do not route anything sensitive
  through this endpoint.
- **`/api/cron/*` endpoints** are gated by `CRON_SECRET`, which is
  server-side only (never shipped to the browser) and matches what Vercel
  Cron sends automatically. This is real protection — the secret never
  appears in client-visible code, only in Vercel's and this deployment's
  own env var store.
- **All GET endpoints are intentionally public, no secret required** —
  government source monitoring data, form versions, cap updates, and the
  singleton `application` row are not sensitive, so there was no reason to
  gate reads.
- **Sensitive data minimization is unchanged from V1**: passport numbers,
  SSNs, full dates of birth, document scans, DS-160 answers, card details,
  and full USCIS receipt numbers are never collected — no column exists
  for them anywhere in `db/migrations/0001_v2_schema.sql`.
- **The monitoring engine never attempts to bypass access controls.**
  `src/services/monitoring.service.js`'s `fetchWithRetry` just does a
  plain HTTP GET with a timeout and a couple of retries; when a government
  site's bot protection (Akamai, etc.) returns a 403/404, that's recorded
  honestly as a failed fetch — confirmed live for travel.state.gov,
  tr.usembassy.gov, and USCIS's H-2B overview page during this build — and
  nothing attempts to work around it.

## What still needs doing

- Rate limiting on `/api/*` isn't implemented. Low priority given there's
  no sensitive mutation path, but worth adding (Vercel Edge Config or a
  simple IP-based limiter) if this ever gets meaningfully more traffic.
- `npm audit` currently reports 6 vulnerabilities, all in the Vitest/Vite
  dev toolchain (not shipped to production, not reachable by an attacker
  of the deployed site) — fixing requires a breaking Vitest 5 upgrade, not
  done in this pass. See `V2_STATUS_REPORT.md`.
- If personal case data ever needs to sync across devices for real (not
  just mirror to the cron job), that would need actual authorization on
  `/api/sync` and `/api/application` — currently out of scope per the
  single-user decision.
