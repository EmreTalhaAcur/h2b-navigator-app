# H2B Navigator

> Your H-2B journey, organized from start to finish.

An independent, bilingual (English/Turkish) educational and organizational
platform for the H-2B temporary non-agricultural worker visa program. Not
affiliated with the U.S. government. Not a law firm. Does not submit
government forms on your behalf. Does not guarantee any approval, cap
availability, or admission to the United States.

## Status

**Live at [h2b.emreacur.com](https://h2b.emreacur.com)** as a personal,
single-user tool — not a multi-tenant SaaS. The homepage is a dashboard
("My Dashboard") that tracks one H-2B case entirely in the browser's
LocalStorage: no sign-in, no workspace, no server. It shows the current
stage, the Next Required Action, computed deadlines, and live risk
warnings, backed by a full 25-stage bilingual roadmap, a timeline
calculator, a 62-entry FAQ, a forms library, and worker-rights content —
61 passing unit tests cover the date/timeline/risk/eligibility/state logic.

A multi-tenant Supabase schema + RLS design exists (`supabase/migrations/`)
for a possible future multi-user version but is **not wired into the live
UI** — see `AGENTS.md`'s "Pivot" note. See
[`docs/acceptance-tests.md`](docs/acceptance-tests.md) for the full,
honest status breakdown and [`FINAL_STATUS_REPORT.md`](FINAL_STATUS_REPORT.md)
for a plain-English summary.

## Quick start

```bash
npm install
npm run dev
```

Then open the printed localhost URL. The public site works immediately,
with no configuration required (it runs in demo mode automatically — see
[`src/config/runtime.js`](src/config/runtime.js)).

```bash
npm run test      # 53 unit tests
npm run build     # production build to dist/
```

## Documentation map

- [`AGENTS.md`](AGENTS.md) — persistent project requirements and hard rules
- [`docs/architecture.md`](docs/architecture.md)
- [`docs/database.md`](docs/database.md)
- [`docs/security-model.md`](docs/security-model.md)
- [`docs/source-verification.md`](docs/source-verification.md)
- [`docs/legal-content-maintenance.md`](docs/legal-content-maintenance.md)
- [`docs/deployment.md`](docs/deployment.md)
- [`docs/acceptance-tests.md`](docs/acceptance-tests.md)
- [`docs/employer-guide.md`](docs/employer-guide.md) — printable quick-start
- [`docs/pilot-workspace-initialization.md`](docs/pilot-workspace-initialization.md)
- [`SECURITY.md`](SECURITY.md), [`PRIVACY.md`](PRIVACY.md)
- [`UNRESOLVED_QUESTIONS.md`](UNRESOLVED_QUESTIONS.md)
