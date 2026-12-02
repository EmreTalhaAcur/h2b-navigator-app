# H2B Navigator

> Your H-2B journey, organized from start to finish.

An independent, bilingual (English/Turkish) educational and organizational
platform for the H-2B temporary non-agricultural worker visa program. Not
affiliated with the U.S. government. Not a law firm. Does not submit
government forms on your behalf. Does not guarantee any approval, cap
availability, or admission to the United States.

## Status

**Live at [h2b.emreacur.com](https://h2b.emreacur.com)** — a personal,
single-user tool with a real backend behind it for the parts that
genuinely need one.

- **Personal dashboard**: tracks one H-2B case entirely in the browser's
  LocalStorage (no sign-in, no workspace) — current stage, Next Required
  Action, computed deadlines, live risk warnings — over a full 25-stage
  bilingual roadmap, timeline calculator, 62-entry FAQ, forms library, and
  worker-rights content.
- **Live government monitoring**: two Vercel Cron jobs run daily against
  a real Postgres database (Prisma Postgres), fetching 17 official
  government URLs (DOL/FLAG, USCIS, OMB/Reginfo, Federal Register, etc.),
  hashing content to detect real changes, and generating a bilingual
  daily report — see Government Updates, Form Version Center, and Daily
  Reports in the nav. Verified working against the live government sites
  during this build (14/17 fetched successfully; the other 3 are blocked
  by those sites' own bot protection, reported honestly rather than
  bypassed).
- 104 passing unit tests cover date/timeline/business-day/workflow-gating/
  risk/eligibility/monitoring-parser logic.

No multi-tenant auth, no Supabase (an earlier design was built, validated,
then removed when the product pivoted — see `AGENTS.md`'s "Pivot" notes).
See [`V2_STATUS_REPORT.md`](V2_STATUS_REPORT.md) for the detailed,
evidence-backed status of this round of work, and
[`docs/acceptance-tests.md`](docs/acceptance-tests.md) /
[`FINAL_STATUS_REPORT.md`](FINAL_STATUS_REPORT.md) for the original build.

## Quick start

```bash
npm install
npm run dev
```

The frontend works immediately with no configuration. Pages that call the
`/api/*` backend (Government Updates, Form Version Center, Daily Reports)
correctly show "backend not reachable" in plain local dev, since
`npm run dev` doesn't run serverless functions — use `vercel dev`, or just
test against the deployed site, to exercise those.

```bash
npm run test         # 104 unit tests
npm run build        # production build to dist/
npm run db:migrate   # apply db/migrations/*.sql (needs DATABASE_URL)
npm run db:seed      # seed government sources / form versions / workflow steps
```

## Documentation map

- [`AGENTS.md`](AGENTS.md) — persistent project requirements and hard rules
- [`V2_STATUS_REPORT.md`](V2_STATUS_REPORT.md) — government monitoring/backend round
- [`docs/architecture.md`](docs/architecture.md)
- [`docs/database.md`](docs/database.md)
- [`docs/security-model.md`](docs/security-model.md)
- [`docs/source-verification.md`](docs/source-verification.md)
- [`docs/legal-content-maintenance.md`](docs/legal-content-maintenance.md)
- [`docs/deployment.md`](docs/deployment.md)
- [`docs/acceptance-tests.md`](docs/acceptance-tests.md)
- [`docs/employer-guide.md`](docs/employer-guide.md) — printable quick-start
- [`SECURITY.md`](SECURITY.md), [`PRIVACY.md`](PRIVACY.md)
- [`UNRESOLVED_QUESTIONS.md`](UNRESOLVED_QUESTIONS.md)
