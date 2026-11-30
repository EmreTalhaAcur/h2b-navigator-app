# Unresolved Legal / Technical Questions

Honest list of things that need a human (immigration counsel, a DOL/USCIS
account holder, or a project owner with Supabase/Vercel access) to resolve
— not guessed at in this build.

## Legal / procedural

1. **Current exact ETA-790/790A job-order procedure and New York-specific
   State Workforce Agency requirements** — described procedurally, not
   verified against the live NY DOL interface.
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
   rule illustrated in the Salary Calculator — a professional should verify
   exemption status and any NY-specific hospitality wage order provisions
   before finalizing a pay structure.
7. **I-129H2B fee figures ($715 / $385) and the $150 fraud-prevention fee**
   — sourced from search-engine summaries of the USCIS fee schedule (G-1055),
   not independently opened and read as a primary document in this session.
   Confirm against the live PDF before any payment decision.
8. **Whether the previous H-2B case referenced in the pilot scenario is
   certified, denied, withdrawn, or genuinely unresolved** — this is, by
   design, the first task in the roadmap (Stage 0) and must be answered by
   the actual employer checking their FLAG account, not assumed by this
   software.

## Technical / product

9. **No live Supabase project exists.** Every RLS policy and function in
   `supabase/migrations/0001_init.sql` was validated syntactically and for
   constraint correctness against a throwaway local PostgreSQL 16 instance,
   but has never run against real Supabase auth, real users, or an
   adversarial penetration test. Do this before trusting it with real data.
10. **The authenticated workspace UI (employer/worker dashboards, task
    persistence, notifications, calendar/ICS export, cost tracker UI,
    report generation, admin CMS) is designed but not built in this pass.**
    Building it is the largest remaining chunk of work — see
    `docs/architecture.md` and `docs/acceptance-tests.md`.
11. **No email provider is configured.** In-app notifications can work
    without one; email reminders cannot until a provider (Resend, Postmark,
    Supabase SMTP, etc.) is connected and tested.
12. **No Playwright end-to-end suite exists yet** — the 10 scenarios in the
    master spec's testing section need the authenticated UI to exist first.
13. **No accessibility audit tool (axe-core) was run.** Manual WCAG
    practices were followed (landmarks, skip link, focus-visible, ARIA on
    the accordion/nav) but not machine-verified.
14. **This has never been deployed.** `docs/deployment.md` has the steps;
    none have been executed. Do not describe this as "live" until they are.

## How to keep this list honest going forward

When any of the above is actually resolved, move it out of this file and
into `docs/acceptance-tests.md`'s "done" column with a note on how it was
verified (what was checked, when, by whom). Don't just delete the line.
