# H2B Navigator

> Your H-2B journey, organized from start to finish.

An independent, bilingual (English/Turkish) educational and organizational
platform for the H-2B temporary non-agricultural worker visa program. Not
affiliated with the U.S. government. Not a law firm. Does not submit
government forms on your behalf. Does not guarantee any approval, cap
availability, or admission to the United States.

## Status

This build includes a fully functional public guidance site (home,
employer/worker guides, 25-stage roadmap, timeline calculator, eligibility
checker, 62-entry FAQ, forms library, worker rights, cap/processing-time
info) with 53 passing unit tests and a validated Supabase database
schema + Row Level Security design. The authenticated private workspace
(dashboards, live task persistence, notifications, admin CMS) is designed
but not yet built against a live backend. See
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
