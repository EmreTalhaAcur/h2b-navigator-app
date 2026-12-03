# Unresolved Legal / Technical Questions

Honest list of things that still need a human (immigration counsel, a
DOL/USCIS account holder, or the project owner) to resolve — not guessed
at in this build. Rewritten 2026-12-03 to match what's actually true now;
the previous version referenced a dropped architecture (Supabase/RLS) and
said "never deployed" — the site has been live at h2b.emreacur.com since
2026-12-02. See `AGENTS.md`'s "Pivot" and "V2 pivot" notes and
`V2_STATUS_REPORT.md` for how the architecture actually evolved.

## Legal / procedural

1. **Current exact ETA-790/790A job-order procedure and New York-specific
   State Workforce Agency requirements** — described procedurally in
   roadmap.js, not verified against the live NY DOL interface. (Note:
   "ETA-790/790A" itself was found to be H-2A-specific, not H-2B, during
   this build — see `docs/source-verification.md`; what remains open is
   the *actual* NY SWA job-order process for H-2B.)
2. **Current recruitment-advertising requirements** — whether any specific
   medium (print, online job board, etc.) is still mandated, and in what
   combination.
3. **Which U.S. consular post(s) in Türkiye currently process H-2B visa
   applicants**, and the currently authorized appointment-scheduling
   provider — must be checked at tr.usembassy.gov/visas/ at time of use.
4. **Interview-waiver eligibility rules** for H-2B applicants from Türkiye
   — not assumed in this build.
5. **Whether any H-2B returning-worker cap exemption is in effect** for any
   specific future fiscal year, and its exact requirements.
6. **Exact current New York State overtime/wage-and-hour rules** for
   hospitality workers beyond the general federal >40 hrs/week non-exempt
   rule illustrated in the Salary Calculator.
7. **ETA-9141 and ETA-9142B's OMB renewals are still pending** as of the
   last check (2026-12-02/03) — both forms' printed expiration dates have
   passed, with an active-but-unconcluded renewal ICR at OIRA for each
   (ETA-9141: ref. 202602-1205-002, received 2026-07-23; ETA-9142B: ref.
   202602-1205-003, received 2026-06-25). The daily monitoring cron will
   flag it automatically if either concludes, but nobody should assume a
   specific conclusion date.
8. **Whether the previous H-2B case referenced in the pilot scenario is
   certified, denied, withdrawn, or genuinely unresolved** — this is, by
   design, the first task in the roadmap (Stage 0) and must be answered by
   the actual employer checking their FLAG account, not assumed by this
   software. (No pilot-case data is stored anywhere in this repo or
   deployment — see `PRIVACY.md`.)

## Technical / product

9. **No authentication exists, and none is planned** — this is a
   deliberate, explicit product decision (single-user personal tool), not
   an unfinished feature. Don't treat this as a gap to close.
10. **ETA-9141/9142B/9165/I-129/I-907 PDF filling is live and verified**
    (see `docs/government-pdf-filling.md`), but three forms from the
    original spec's forms library have no fill-PDF workspace and
    realistically can't get one the same way: **DS-160** (a web
    application, not a downloadable PDF — no form to fill), and the
    **SWA job order** (no single federal PDF; each state runs its own
    process). These are genuine structural gaps, not oversights.
11. **Cost tracker, case status tracking, and ETA-9141 "prep report"
    UI from the original spec are not built.** The DB schema exists
    (`expenses`, `eta9141_records`, tracking columns on `form_versions`)
    but nothing writes to `expenses` or `eta9141_records` yet — the
    personal Dashboard's LocalStorage-based stage tracking covers some of
    the same ground at a shallower level.
12. **`risk_alerts` and `processing_time_snapshots` tables exist but
    nothing writes to them.** The daily-report cron computes risks
    ephemerally rather than persisting a history/trend view.
13. **No email provider is configured.** In-app notifications work
    without one; email reminders cannot until a provider (Resend,
    Postmark, etc.) is connected.
14. **No Playwright end-to-end suite or axe-core accessibility audit has
    been run** against the live site. Manual WCAG practices were
    followed, not machine-verified.
15. **GitHub push-to-deploy is still not connected** — `vercel git connect`
    fails until the Vercel account has a one-time GitHub Login Connection
    set up in the dashboard (unrelated to code; see `docs/deployment.md`).
    Deploys are manual (`vercel --prod --yes`) until that's done.
16. **The cached government PDFs (ETA-9141/9142B/9165/I-129/I-907 in
    Vercel Blob) need periodic manual refreshing** — nothing on Vercel can
    fetch them live (confirmed, not a retry-will-fix-it issue), so
    `scripts/refresh-form-pdf-cache.js` must be run by hand from a
    non-Vercel machine when a form is updated. See
    `docs/government-pdf-filling.md`.
17. **`npm audit` reports vulnerabilities** in the Vitest/Vite dev
    toolchain (not shipped to production) and in `@vercel/blob`'s
    transitive `zod` dependency (a runtime dependency, but only called
    with small, developer-controlled arguments — see
    `docs/government-pdf-filling.md`'s "Dependency note"). Neither has
    been remediated; both would require a breaking version bump.

## How to keep this list honest going forward

When any of the above is actually resolved, move it out of this file and
into the relevant doc (`docs/acceptance-tests.md`, `AGENTS.md`, or a
feature-specific doc) with a note on how it was verified — what was
checked, when, and by what method (a real HTTP request, a visual render, a
test run — not "should work"). Don't just delete the line, and don't
leave this file describing an architecture or deployment state that's no
longer true, the way the previous version did.
