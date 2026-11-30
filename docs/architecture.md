# Architecture

## Overview

H2B Navigator is a vanilla JS ES-module single-page app (Vite-built, no
frontend framework) backed by Supabase (Postgres + Auth + RLS + Edge
Functions). It has two halves:

1. **Public site** — static content, client-side only, no auth required.
   Routes: `/`, `/what-is-h2b`, `/employer-guide`, `/worker-guide`,
   `/roadmap/:key`, `/timeline-calculator`, `/eligibility-checker`,
   `/cap-info`, `/forms-library`, `/worker-rights`, `/processing-times`,
   `/faq`, `/about`, `/privacy`, `/terms`, `/disclaimer`, `/contact`.
2. **Private workspace** — authenticated, per-case collaboration space.
   Routes under `/employer/*`, `/worker/*`, `/admin/*` (not yet built in
   this pass — see the final status report for what remains).

## Routing

`src/router.js` is a minimal hash-based router (`#/path`). Hash routing was
chosen so the SPA works on any static host (Vercel, GitHub Pages, Cloudflare
Pages) without mandatory server rewrite configuration — `vercel.json` still
adds a rewrite for clean URLs on Vercel specifically, but the app does not
depend on it.

## Layers

```
pages/        → one render function per route, composes layout + components
layouts/      → shared chrome (public-layout.js: header/nav/footer)
services/     → business logic + data access, framework-agnostic, unit-tested
data/         → static content as structured JS (roadmap, FAQ, forms, sources)
utils/        → pure helpers (dates.js, dom.js)
i18n/         → en.json / tr.json dictionaries + lookup helper
config/       → runtime.js decides demo vs. live mode from env vars
```

Services are deliberately pure/testable where possible:
`timeline.service.js`, `salary.service.js`, `eligibility.service.js`, and
`risk.service.js` take plain data in and return plain data out, with no DOM
or network dependency — this is what let them ship with full Vitest
coverage in this pass, including every exact date test case from the spec.

## Demo mode vs. live mode

`src/config/runtime.js` checks for `VITE_SUPABASE_URL` /
`VITE_SUPABASE_ANON_KEY`. If both are present, the app is in **live mode**
and workspace/task/etc. services should use the Supabase-backed
implementation. If either is missing (or `VITE_FORCE_DEMO_MODE=true`), the
app is in **demo mode**: data lives only in LocalStorage, is clearly
labeled fictional, and never touches a server. The two modes are never
silently mixed — see `AGENTS.md`.

## What is implemented in this pass vs. what remains

See `docs/acceptance-tests.md` for the itemized checklist and the final
status report in the repository root for a plain-English summary. In short:
the public guidance site, timeline engine, salary/overtime illustration,
eligibility checker, risk/guidance engine, FAQ, forms library, and the full
database schema + RLS design are implemented and tested. The authenticated
private workspace (employer/worker dashboards, task persistence against a
live Supabase project, notifications, calendar/ICS export, admin CMS UI,
Playwright e2e suite) is designed (schema, service interfaces, stage
content) but not fully built out in this pass — building it against a real
Supabase project also requires credentials this agent does not have.
