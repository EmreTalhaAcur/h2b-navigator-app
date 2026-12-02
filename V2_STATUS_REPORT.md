# H2B Navigator V2 — Status Report

Build date: 2026-12-02. Deployed live at https://h2b.emreacur.com.

## What was actually built, deployed, and verified this round

### Real infrastructure (not simulated)

- **Postgres database provisioned**: Prisma Postgres via the Vercel
  marketplace (`vercel install prisma-postgres`), connected to the
  `h2b-navigator-app` Vercel project. Connectivity verified by directly
  querying it: `PostgreSQL 17.2 on x86_64-pc-linux-musl`.
- **Schema applied for real**: `db/migrations/0001_v2_schema.sql` (17
  tables) run via `scripts/migrate.js` against the live database.
  Confirmed afterward by querying `information_schema.tables` and getting
  back exactly the expected 17 tables plus `schema_migrations`.
- **Seed data loaded**: 17 government sources, 5 tracked forms, 25
  workflow steps (one per roadmap stage) — confirmed by the seed script's
  own row-count output against the live database.
- **Two Vercel Cron jobs registered and confirmed** via `vercel crons ls`:
  `/api/cron/monitor` (daily, 13:00 UTC) and `/api/cron/daily-report`
  (daily, 13:30 UTC). These will keep running on their own going forward
  without any further action.

### The monitoring engine actually ran against real government sites

Manually invoked `/api/cron/monitor` against production (the same way
Vercel Cron will invoke it automatically) and got:

```
{"ok":true,"checked":17,"results":[...]}
```

- **14 of 17 sources fetched successfully** (DOL/FLAG pages, OMB/Reginfo,
  USCIS I-129/G-1055, Federal Register, SeasonalJobs.dol.gov).
- **3 failed with 403/404** — travel.state.gov, tr.usembassy.gov, and
  USCIS's H-2B overview page. Confirmed via a direct `curl -I` that this
  is the sites' own bot protection (Akamai), not a bug — reported
  honestly as a failed fetch rather than retried forever or faked.
- **Two of the narrow regex parsers actually matched real content** on
  the live pages, inspected directly in the database afterward:
  - `uscis-cap-count` → `{"firstHalfCapReachedMentioned": true}` — the
    live USCIS cap page does contain "first half of fiscal year cap...
    met" language.
  - `flag-processing-times` → `{"mostRecentReportingMonthMentioned":
    "September 2026"}` — correctly extracted from the live DOL page.
  - This is genuine extraction from genuinely fetched live pages, not
    hardcoded — the monitoring.service.js parsers were written and
    unit-tested against fake strings *before* ever being run against the
    real sites, and they held up.
- **The daily-report cron also ran for real** and produced a stored
  report readable at `GET /api/daily-report?locale=en`, correctly noting
  "No government source changes detected today" (true — it was the first
  run, so there was no prior snapshot to diff against) and correctly
  surfacing the "employment start date is missing" risk (true — no one
  has used the live Dashboard with real dates yet, so the DB mirror is
  still empty).

### New testable logic (30 new unit tests, 104 total, all passing)

- `src/utils/business-days.js` — U.S. federal holiday calendar and
  business-day arithmetic. Every holiday date for 2026 and 2027 checked
  by hand against known actual observed dates, including the
  Saturday→Friday and Sunday→Monday shift rules (Independence Day lands
  on both a Saturday in 2026 and a Sunday in 2027, so both shift
  directions got real coverage).
- `src/services/workflow-engine.service.js` — the V2 status enum
  (`NOT_STARTED`...`COMPLETED`) and prerequisite-gating logic: a stage
  can't move to `READY`/`SUBMITTED` until its prerequisite is
  `APPROVED`/`COMPLETED`/`NOT_APPLICABLE`, but `IN_PROGRESS` prep work on
  a later stage is never blocked (parallel preparation, per spec).
- `src/services/timeline.service.js` gained
  `calculateRecommendedPwdFilingDate` and `isPwdValidForFiling`. The
  former reproduces the spec's exact worked example (employment start
  June 1, 2027 → recommended ETA-9141 filing date January 2, 2027).
- `src/services/monitoring.service.js` — HTML-to-text stripping, SHA-256
  hashing, the narrow per-source parsers, and `fetchWithRetry` (tested
  with fake timers to verify actual retry/backoff behavior without a real
  3-attempt network wait).

### New API surface (`api/*.js`, Vercel serverless functions)

Public reads (no secret needed — none of this is sensitive):
`GET /api/application`, `/api/workflow-steps`, `/api/sources`,
`/api/form-versions`, `/api/cap-updates`, `/api/daily-report`.

Protected writes: `POST /api/sync` (shared-secret header, mirrors
LocalStorage personal state to Postgres for the cron jobs to read) and
the two `/api/cron/*` jobs (Vercel's own `CRON_SECRET` bearer token).

### New frontend pages, verified live

Government Updates, Form Version Center, and Daily Reports — all added to
the nav, all confirmed present in the live production JS bundle via
`curl`, and confirmed to degrade honestly (not crash, not fake data) when
the backend is unreachable (tested in local `npm run dev`, which has no
`/api/*`).

## What was explicitly scoped down, and why

The original V2 request (Turkish spec, 19 sections) described a
multi-role (Employer/Worker/Admin) product with full authentication. The
owner, when asked, explicitly chose to **keep the single-user,
no-authentication model** from the prior pivot, and to add the backend
*only* for data that is genuinely public/shared (government monitoring),
not for personal case data. Concretely scoped down or deferred:

- **No login, no roles.** Sections 2, 16, and 18's role-based-permission
  tests don't apply to this deployment by the owner's own choice — noted
  here rather than silently ignored.
- **ETA-9141 workspace UI (section 4), cost tracker UI (section 13), and
  case status tracking UI (section 14)**: the database schema for all
  three exists (`eta9141_records`, `expenses`, plus tracking columns) and
  is ready, but no frontend page was built to write to them this round.
  The personal Dashboard's existing LocalStorage-based stage tracking
  covers the same ground at a shallower level.
- **`processing_time_snapshots` and `risk_alerts` tables exist but
  nothing writes to them yet.** The daily-report cron computes risks
  ephemerally (via the existing `risk.service.js`) rather than persisting
  them to `risk_alerts` — the history/trend view the spec describes isn't
  built.
- **Email notifications**: `notifications.email_queued`/`email_sent_at`
  columns exist; no email provider is connected. In-app-only for now, as
  was already true before this round.
- **Document upload (PWD PDF, etc.)**: `documents` table exists for
  metadata; no Vercel Blob upload UI was wired up this round.
- **LLM-assisted summarization**: not used anywhere, per the spec's own
  preference and `AGENTS.md`'s existing "never fabricate" rule — the
  daily report is purely templated from stored data.

## Known limitations / honest caveats

- **The personal-case DB mirror (`application`, `workflow_steps`) will be
  stale** until the owner actually opens the live Dashboard and the
  fire-and-forget sync fires — it is not currently populated by anything
  else. The daily report's "application status" section will look empty
  until then; this is expected, not a bug.
- **`npm audit` shows 6 vulnerabilities**, all in the Vitest/Vite dev
  toolchain, none reachable in the deployed production site. Fixing
  requires a breaking Vitest 5 upgrade, not attempted this round.
- **GitHub push-to-deploy is still not connected** (`vercel git connect`
  fails until the Vercel account has a GitHub Login Connection set up in
  the dashboard — a one-time manual step, unrelated to code). Deploys are
  manual (`vercel --prod --yes`) until that's done.
- **No Playwright/e2e or axe-core accessibility run** this round either —
  same gap as the V1 report, still outstanding.
- **The three blocked government sources** (travel.state.gov,
  tr.usembassy.gov, USCIS H-2B overview) will keep failing every day
  until/unless those sites' bot protection changes or a different access
  method is used — this is a genuine, disclosed limitation, not something
  to silently retry around.

## Commands to verify any of this yourself

```bash
npm test                                   # 104 unit tests
vercel crons ls                            # confirm the two scheduled jobs
curl https://h2b.emreacur.com/api/sources  # live government-source state
curl https://h2b.emreacur.com/api/daily-report?locale=en
```
