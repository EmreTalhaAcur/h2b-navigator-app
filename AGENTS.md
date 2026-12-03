# AGENTS.md — Persistent Project Requirements for H2B Navigator

This file is the durable brief for anyone (human or agent) continuing work on
this repository. It summarizes the non-negotiable constraints from the
master specification. If a change conflicts with something here, stop and
raise it rather than silently overriding it.

## Pivot (2026-11-30): single-user personal tool, not multi-tenant SaaS

The live deployment at h2b.emreacur.com is explicitly a **personal,
single-user tool for the site owner's own H-2B case**, not a general
multi-tenant product for arbitrary employers/workers. The owner chose this
deliberately after the initial multi-tenant build. Concretely:

- The homepage is `src/pages/dashboard.js` ("My Dashboard"), not a
  marketing page — it reads/writes `src/services/personal-state.service.js`,
  which stores exactly one case in this browser's LocalStorage. There is no
  sign-in, no workspace selector, no employer/worker role split in the UI.
- `src/data/roadmap.js`, the timeline/risk/salary/eligibility services, and
  the content pages (FAQ, forms library, worker rights, etc.) are unchanged
  and still do all the real work — only the shell around them changed.
- The Supabase schema (`supabase/migrations/0001_init.sql`) and the
  multi-tenant design docs (`docs/database.md`, `docs/security-model.md`,
  parts of `docs/architecture.md`) describe a **dormant, not-wired-in**
  design for a possible future multi-user version. Do not assume the live
  site uses any of that — it currently uses zero backend, by design.
- Do not reintroduce a sign-in flow, workspace concept, or "I'm an
  Employer/I'm a Worker" split into the live UI without the owner asking
  for it again — that was explicitly undone.

## V2 pivot (2026-12-02): a real backend returned, but only for public data

The owner asked for live government-source monitoring, form version
tracking, and daily reports — these genuinely need a server + database +
scheduler, which cannot exist in a LocalStorage-only app. Rather than
reintroduce the dropped multi-tenant/auth model, the scope was split:

- **Personal case data stays in LocalStorage**, unchanged —
  `src/services/personal-state.service.js` is still authoritative. It now
  also fire-and-forgets a best-effort mirror to `/api/sync` purely so
  server-side cron jobs have something to read; this mirror is allowed to
  fail silently and the UI never depends on it.
- **A real Postgres database now exists** (Prisma Postgres, via the
  Vercel marketplace) for data that is genuinely shared/public by nature:
  government source snapshots, detected changes, form versions, cap
  updates, and daily reports. See `db/migrations/0001_v2_schema.sql`,
  `docs/database.md`.
- **Two Vercel Cron jobs run daily** against `/api/cron/monitor` (fetches
  17 real government URLs, hashes content, diffs against the last check)
  and `/api/cron/daily-report` (composes a bilingual summary). Both are
  live — confirmed by actually invoking them against production and
  inspecting the database afterward, not just by reading the code. See
  `V2_STATUS_REPORT.md` for the exact verification evidence.
- **No authentication was added.** The one write endpoint (`/api/sync`)
  is gated by a shared secret that is also shipped to the browser —
  explicitly documented as obscurity, not real security (see
  `docs/security-model.md`). Do not treat it as a real auth boundary, and
  do not route sensitive data through it.
- The old Supabase/RLS multi-tenant schema (`supabase/`) has been
  **deleted** — it was built and validated in an earlier pass but never
  deployed, and no longer matches this architecture. Do not resurrect it
  from git history without a deliberate decision to do so.

## PDF form filling (2026-12-03)

The owner explicitly asked to reverse the original spec's "never auto-fill
the official form" instruction, scoped to: fill the real government PDF's
text fields with user data and hand back a download — never auto-submit
anything. **Done for all five named forms**: ETA-9141, ETA-9142B,
ETA-9165 (DOL) and I-129, I-907 (USCIS) — shared engine in
`src/services/government-pdf-filler.service.js`, one serverless function
(`api/fill-pdf.js`, dispatched by `?form=`) to stay under Vercel Hobby's
12-function-per-deployment cap. See `docs/government-pdf-filling.md` for
the full design.

Key things to know before touching this again:
- DOL blocks these PDF URLs from Vercel's IPs specifically; USCIS blocks
  them from *any* IP, including a real automated browser session
  ("Access Denied" from Akamai). Per the standing rule against evading
  access controls, neither is worked around directly — DOL PDFs are
  cached from a non-Vercel machine, USCIS PDFs were retrieved once via
  the Wayback Machine's archive (a legitimate third-party source, not a
  bypass) and cached the same way.
- I-129's live PDF is owner-password-encrypted in a way `pdf-lib` cannot
  fill even with `ignoreEncryption: true` — only a `pikepdf`-cleaned copy
  works. The fill handler falls back to the cache not just when the live
  *fetch* fails, but also when live bytes fetch fine but *filling* then
  throws — this was a real bug caught in production testing, not a
  hypothetical.
- Checkboxes/radio groups are only auto-filled when unambiguous
  (Attorney/Agent/None, temporary-need type, classification basis, etc.);
  everything else is listed on the generated PDF's cover page.
- SSN, full date of birth, passport/travel document number, A-Number, and
  full USCIS receipt numbers are never in any field map — enforced by a
  dedicated test, not just a comment.

If this pattern is extended to another form, follow the same approach:
fetch the real PDF (via the Wayback Machine if the agency blocks direct
fetches), dump its exact AcroForm field names with pdf-lib, map only the
fields you're confident about, and verify zero skipped fields **and**
correct visual placement (render real pages with `pdftoppm`, don't trust
field names alone — this caught a real mapping error during I-129's
build) before considering it done.

## What this project is

H2B Navigator is a bilingual (English/Turkish) web platform with two halves:

1. **Public guidance platform** — anyone can learn about the H-2B temporary
   non-agricultural worker visa program, calculate filing timelines, check
   eligibility educationally, browse forms, and read FAQs. No login required.
2. **Private workspace** — an authenticated, per-case collaboration space
   shared by one employer and one or more workers, built on Supabase
   (Postgres + Auth + RLS + Edge Functions).

## Hard rules (do not violate)

- **Never claim government affiliation.** Not a government site, not a law
  firm, does not submit forms on behalf of users, does not guarantee any
  approval, cap availability, or admission.
- **Never fabricate**: government information, legal citations, verification
  dates, test results, or deployment status. If something can't be verified
  live, mark it "Verification required" / "Stale" — do not guess a plausible
  number instead.
- **Never store** passport numbers, SSNs, full dates of birth, passport
  scans, government credentials, DS-160 answers, card numbers, or full USCIS
  receipt numbers by default.
- **No real pilot-case personal data** (Diana, Emre Talha Acur, the Lake
  George restaurant, the historical messages in section 3 of the spec) may
  ever appear in: public pages, public JS bundles, public JSON, demo
  accounts, seed data, fixtures, or committed files. That information only
  ever enters the system through an authenticated admin-driven workspace
  initialization flow that a real operator runs by hand. Public demo data
  must be clearly fictional (e.g. "Sunrise Diner", "Jordan Smith").
- **RLS is the authorization boundary, not the frontend.** Every table
  holding private data must deny by default; a role check in JS is UX only.
- **One global "Approved" status is not allowed.** Every status must name
  which agency/stage it refers to (DOL PWD, DOL labor certification, USCIS
  petition, visa).
- **Progress percentage is not an approval probability.** Always pair it
  with the fixed disclaimer: "Progress measures completed planning and
  application tasks. It does not represent the probability of visa
  approval."
- **Dates need classification.** Every date shown to a user must be tagged
  as one of: regulatory deadline, official agency processing target,
  historical observation, planning estimate, user-entered date, or actual
  recorded event. Never present a planning estimate as a legal deadline.
- **Demo mode never silently mixes with real data.** If Supabase isn't
  configured, say so explicitly and run in a clearly labeled fictional demo
  mode (LocalStorage only, no sensitive data). Never fall back from an
  authenticated session to LocalStorage without telling the user.

## Verified facts as of 2026-11-30 (re-verify before relying on these)

- H-2B labor certification (ETA-9142B) ordinary filing window: **90 to 75
  calendar days** before the date of need (20 CFR 655.15). Confirmed via
  web search 2026-11-30.
- Statutory annual cap: **66,000**, split **33,000** for first-half-of-FY
  starts (Oct 1–Mar 31) and 33,000 for second-half (Apr 1–Sep 30). FY2026 had
  a supplemental allocation of 64,716 additional visas (one-time, do not
  assume it recurs). Confirmed via web search 2026-11-30, source: USCIS cap
  count page and Federal Register.
- I-907 premium processing fee for H-2B/R-1: **$1,780** effective for
  requests postmarked on/after 2026-03-01 (increased from $1,685). USCIS
  adjudicative-action commitment: 15 business days. Confirmed 2026-11-30.
- I-129 H-2B petition (Form I-129H2B) filing fee: **$715** for petitions with
  1–25 named beneficiaries, **$385** for unnamed-beneficiary-only petitions,
  per the USCIS fee schedule (G-1055). A $150 H-2B/H-2A fraud prevention and
  detection fee and the DOL ETA-9142B $10-per-worker certification fee also
  apply. **Re-verify against the live USCIS fee schedule before anyone
  relies on this for payment** — fee schedules change.

Every other dollar figure, deadline rule, or form-edition claim in this repo
that has not been explicitly re-verified must display "Verification
required" rather than a fabricated number.

## Architecture decisions made

- Vanilla JS ES modules + Vite, no frontend framework (per spec default).
- Hash-based client router (`src/router.js`) — keeps SPA routing working on
  static hosts (Vercel/GitHub Pages/Cloudflare Pages) without server rewrite
  config being mandatory, while `vercel.json` still adds a rewrite for clean
  URLs when deployed there.
- `src/services/*.service.js` define the data-access interface. Each has a
  real Supabase-backed implementation and a demo (LocalStorage) backend,
  selected by `src/config/runtime.js` based on whether Supabase env vars are
  present (and never mixed).
- Database schema and RLS policies live in `supabase/migrations/*.sql` as
  plain SQL — no ORM. They are written but **not applied to any live
  Supabase project** by this agent; a human must run them (see
  `docs/deployment.md`).

## Status of this build

See `docs/acceptance-tests.md` and the final status report for what is
implemented, what is demo-mode-only, and what still requires a human with
Supabase/Vercel/email-provider credentials to finish. Do not mark anything
in this repo's docs as "deployed" or "tested in production" unless it
actually was.
