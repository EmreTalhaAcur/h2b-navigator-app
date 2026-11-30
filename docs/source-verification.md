# Source Verification Report

Generated 2026-11-30 during initial build. This is the authoritative record
of what was actually checked against a live or search-engine-surfaced
source in this session, versus what still needs verification before this
content is relied upon.

## Verified this session (via WebSearch, 2026-11-30)

| Claim | Finding | Source |
|---|---|---|
| ETA-9142B ordinary filing window | 90 to 75 calendar days before the date of need, per 20 CFR 655.15 | DOL/SD workforce agency page, immigration-law summaries, cross-checked against the spec's own worked examples (all 4 matched exactly) |
| H-2B statutory cap | 66,000/year, split 33,000 first-half / 33,000 second-half | USCIS "Cap Count for H-2B Nonimmigrants" page (via search snippet) |
| FY2026 supplemental allocation | One-time 64,716 additional visas for FY2026 — explicitly NOT assumed to recur | Federal Register notice (Feb 2026), USCIS cap count page |
| I-907 premium processing fee (H-2B/R-1) | $1,780, effective for requests postmarked on/after 2026-03-01 (up from $1,685) | Federal Register "Adjustment to Premium Processing Fees" rule (Jan 2026) |
| I-907 adjudicative-action commitment | 15 business days for H-2B | Same Federal Register rule |
| I-129H2B filing fee | $715 (1–25 named beneficiaries) / $385 (unnamed-only) | Search summary citing the USCIS fee schedule (G-1055) — **not independently opened and read as a PDF in this session**, so marked `review_required` rather than `verified` |

## Explicitly marked "Verification required" (not independently checked live in this session)

Everything else with legal or procedural specificity, including:

- Exact current FLAG/ETA-9141/ETA-9142B on-screen field labels and workflow
  (the content describes the *procedure*, not specific UI text, precisely
  because the UI can change)
- Current ETA-790/790A job-order mechanics and New York State Workforce
  Agency-specific requirements
- Current recruitment requirements (whether any specific advertising medium
  is still required)
- Current I-129 form edition/instructions text
- Current DS-160 field-by-field content
- Which specific U.S. consular post(s) in Türkiye process H-2B visa
  applicants, and current appointment-scheduling provider
- Interview-waiver eligibility rules
- Current federal and New York State overtime/wage-and-hour specifics
  beyond the general >40 hrs/week non-exempt rule illustrated in the Salary
  Calculator
- Whether any H-2B returning-worker exemption is currently in effect for
  any specific fiscal year

Every one of these is flagged in the relevant `roadmap.js` stage's
`verificationNote` field and/or in `sources.js`'s `verificationStatus`,
rather than presented as settled fact.

## Process going forward

`src/data/sources.js` is the single registry; each entry has
`verificationStatus` (`verified` / `review_required` / `stale` /
`historical` / `superseded` / `unverified`) and, where applicable,
`lastVerifiedAt`. The admin content-management module described in
`docs/legal-content-maintenance.md` is where a future operator should
re-run this verification on a recurring basis — this report is a snapshot,
not a standing guarantee.
