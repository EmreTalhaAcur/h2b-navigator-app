# Acceptance Tests / Definition of Done — Status

> **This is a historical snapshot from the 2026-11-30 build, before the
> single-user pivot and the V2/PDF-filling work.** Several rows below are
> now stale (e.g. Supabase/RLS was removed entirely, authentication was
> deliberately dropped rather than left unfinished, and a Dashboard +
> 5-form PDF-filling system now exist that didn't when this was written).
> Left in place as a record of what that specific build actually did —
> for current status, see `AGENTS.md`'s "Pivot"/"V2 pivot" notes,
> `V2_STATUS_REPORT.md`, `UNRESOLVED_QUESTIONS.md`, and
> `docs/government-pdf-filling.md`.

Honest status against the master spec's Definition of Done (section 45) and
testing requirements (section 40), as of this build (2026-11-30). ✅ = done
and verified in this session. 🟡 = designed/partially done. ⬜ = not done.

| Item | Status | Evidence |
|---|---|---|
| Public website functional | ✅ | Verified live in-browser: home, timeline calculator, FAQ, roadmap stage detail, forms library all render and work with zero console errors |
| Employer guide covers complete H-2B process | ✅ | All 25 roadmap stages (0–24) in `src/data/roadmap.js`, each with the A–J Diana-friendly structure |
| Worker guide covers consular + employment process | ✅ | Same roadmap data, worker-relevant stages (16–24 plus shared) |
| English and Turkish translations complete | ✅ | `tests/unit/i18n.test.js` verifies 1:1 key parity between `en.json`/`tr.json`; all 62 FAQs and all 25 roadmap stage titles/summaries are bilingual |
| Timeline calculator passes date tests | ✅ | `tests/unit/timeline.test.js` — all 4 spec-mandated test cases pass exactly (June 1→Mar 3–18; Apr 1→Jan 1–16; May 1→Jan 31–Feb 15; Jul 1→Apr 2–17), plus leap-year and other edge cases |
| Authentication works when configured | ⬜ | Designed (Supabase magic link), not implemented in this pass — no live Supabase project exists to test against |
| Workspace invitations work when configured | 🟡 | Schema + RLS policy designed and SQL-validated; `accept-invite` Edge Function designed, not implemented |
| Employer/worker roles enforced | 🟡 | RLS policies written and validated against Postgres; not tested against a live project with real users |
| RLS protects private data | ✅ (schema-level) / ⬜ (live-tested) | All 25 tables confirmed RLS-enabled via Docker Postgres validation; no live adversarial test run yet |
| Shared application progress works | ⬜ | Dashboard UI not built in this pass |
| Tasks and checklists persist | 🟡 | Schema designed; UI/persistence against live backend not built |
| Document requests work | 🟡 | Schema designed; UI not built |
| Notes and visibility rules work | 🟡 | Schema + RLS designed and validated; UI not built |
| Deadline tracking works | 🟡 | Schema designed; calendar/ICS UI not built |
| In-app notifications work | ⬜ | Schema designed; delivery/UI not built |
| Reports work | ⬜ | Not built in this pass |
| Demo mode works | ⬜ | Runtime-mode detection exists (`config/runtime.js`); demo dashboards not built |
| Mobile layouts work | ✅ | Responsive CSS (flex-wrap, grid auto-fit, mobile nav drawer); spot-checked in-browser at mobile viewport width during this session |
| Official sources documented | ✅ | `src/data/sources.js`, `docs/source-verification.md` |
| Unverified legal info clearly marked | ✅ | Every roadmap stage has `verificationNote`/`lastVerifiedDate`; every FAQ links its sources; cap/fee pages show "Verification required" badges where applicable |
| No sensitive pilot info publicly exposed | ✅ | Grep-checked; no pilot names/case details anywhere in `src/` or `public/` — see `AGENTS.md` hard rule |
| No real credentials committed | ✅ | `.env.example` only; `.gitignore` excludes `.env*` |
| No essential buttons are placeholders | 🟡 | Public site buttons are fully functional; private-workspace "Mark as Completed" etc. correctly route to a real "sign in required" state rather than faking success — but the authenticated flows themselves aren't built yet |
| No critical security issues unresolved | 🟡 | RLS design reviewed for self-elevation and cross-workspace leakage; no live penetration test possible without a deployed project |
| Production build succeeds | ✅ | `npm run build` succeeds, verified in this session (146KB JS / 46KB gzipped) |
| Automated tests executed where possible | ✅ | 53/53 Vitest unit tests pass (dates, timeline, i18n, FAQ data integrity, salary/overtime, risk + eligibility engines) — see output logs in this session |
| Deployment instructions complete | ✅ | `docs/deployment.md` |

## Testing actually executed in this session

- `npm run build` — succeeded.
- `npx vitest run` — 53/53 passed across 6 files (dates, timeline, i18n,
  FAQ, salary, risk/eligibility).
- Manual in-browser verification via the preview browser tool: homepage,
  timeline calculator (confirmed exact date output for the June 1, 2027
  case), FAQ accordion interaction, roadmap stage detail page — all with
  zero browser console errors.
- `supabase/migrations/0001_init.sql` applied against a throwaway local
  PostgreSQL 16 Docker container (with stubbed `auth.users`/`auth.uid()`)
  — applied with zero errors; confirmed RLS enabled on all 25 resulting
  tables via `pg_class.relrowsecurity`.

## Testing NOT executed (and why)

- **Playwright end-to-end scenarios** (spec section 40's 10 scenarios) —
  not implemented; no auth/workspace UI exists yet to drive most of them.
  A config stub is left for a future pass.
- **axe-core accessibility audit** — not run; would need a headless
  browser pass this session did not execute. Manual review followed WCAG
  practices (landmarks, focus-visible, skip link, `aria-expanded` on the
  FAQ accordion and nav toggle, reduced-motion media query) but was not
  machine-verified.
- **Cross-browser testing** (Firefox/Safari/Edge) — only Chromium (via the
  preview browser tool) was exercised.
- **Database authorization tests against a live Supabase project** — no
  live project exists; see `docs/security-model.md`.
- **Load/performance testing** — not applicable at this stage.

Nothing above is claimed as passing that did not actually run.
