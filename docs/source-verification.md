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

## Verified 2026-12-02 (form version tracking round)

| Claim | Finding | Source |
|---|---|---|
| ETA-9141 OMB status | OMB 1205-0508, printed expiration 2026-07-31 (passed), but an active renewal ICR (ref. 202602-1205-002) was received by OIRA 2026-07-23 and has no conclusion yet — genuinely pending, not abandoned | reginfo.gov OMB History for 1205-0508, fetched live by the monitoring cron on 2026-12-02; cross-checked against Federal Register notice 2026-05683 (2026-03-24, DOL's own comment-period notice for the same control number) |
| ETA-9142B OMB status | OMB 1205-0509, printed expiration 2026-06-30 (passed), active renewal ICR (ref. 202602-1205-003) received by OIRA 2026-06-25, no conclusion yet | reginfo.gov OMB History for 1205-0509, fetched live 2026-12-02; cross-checked against Federal Register notices 2026-05204 (60-day comment, 2026-03-17) and 2026-12759 (OMB submission, 2026-06-25) |
| ETA-9142B covers which forms | Appendices A–D, the Final Determination, and the H-2B Seafood Industry Attestation (ETA-9142-B-CAA-10) all share OMB 1205-0509 | DOL's own ETA foreign-labor forms page (fetched directly) |
| ETA-9165 exists as a distinct H-2B form | Current 508-compliant edition dated 2023-09-14 (instructions dated 2023-08-17) | Same DOL forms page; **no independent OMB control number confirmed for this specific form number** — left `unknown` rather than assumed to share 1205-0509 |
| I-129 current edition | 09/09/26, mandatory since 2026-11-09 (the prior 02/27/26 edition is now rejected); tied to a DHS 9-11 Response and Biometric Entry-Exit Fee rule effective 2026-09-09 | Multiple immigration-law-firm summaries citing the same USCIS announcement, cross-checked against each other |
| Whether that DHS fee rule changes H-2B-specific fees | **Not confirmed** — every source found discusses it only for H-1B ($4,000) and L-1 ($4,500); no H-2B figure was found, so none is claimed | — |
| I-907 current edition | 04/01/24 (older than I-129's; forms don't all update on the same cycle) | USCIS forms-updates listing via search |

This is the first time the monitoring system's own regex parser (not just a
one-off WebSearch) extracted structured status data from a live government
page and it was cross-checked by hand against independent sources before
trusting it — see `tests/unit/monitoring.test.js`'s `reginfo` tests, which
use the *actual* text the cron captured as their fixture, not an invented
one.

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
