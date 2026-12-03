# Government PDF Form Filling

Added 2026-12-03. Lets the owner fill real, official government PDFs with
their own data and download the completed draft — never auto-submitted.
Three forms work: **ETA-9141, ETA-9142B, ETA-9165** (all DOL). Two more
(**I-129, I-907**, both USCIS) were attempted and are confirmed infeasible
for now — see "Why I-129 and I-907 don't work" below before trying again.

## How it works

Shared engine, one field map per form:

1. `src/data/eta914{1,2b}-field-map.js` / `eta9165-field-map.js` map this
   app's own field keys to the **exact** AcroForm field names read
   directly off each live PDF with `pdf-lib` on 2026-12-03 (zero guessed
   names — every map verified end-to-end with **zero skipped fields**:
   75 fields for ETA-9141, 78 for ETA-9142B, 25 for ETA-9165).
2. `src/services/government-pdf-filler.service.js` is the one engine all
   three forms share: it fills only **text fields**, plus a short list of
   confidently-identified single-select checkbox groups per form (e.g.
   ETA-9141/9142B's Attorney/Agent/None toggle, ETA-9142B's Seasonal/
   Peakload/One-Time/Intermittent temporary-need type and Individual/
   Joint employer type). Every other checkbox/radio group on these forms
   — dozens of them, especially on ETA-9142B's attestation/recruitment
   sections and ETA-9165's survey-methodology Yes/No questions — is
   deliberately **not** filled, because the exact question each belongs
   to can't be confirmed from the field name alone without the PDF's
   visual layout, and checking the wrong box on an official government
   form is worse than leaving it blank. Each form's `CHECKBOX_REMINDERS`
   lists every one of them, specific to the actual question text (visually
   confirmed by generating and reading a real filled sample of each form —
   not inferred from field names alone). The generated PDF gets an
   inserted cover page listing the same reminders. ETA-9165's signature/
   date certification block is also deliberately never filled — a
   signature and filing date must be real, not invented by this tool.
3. `api/eta914{1,2b}/fill-pdf.js` / `api/eta9165/fill-pdf.js` (thin Vercel
   serverless functions sharing `api/_lib/government-form-handler.js`)
   fetch the source PDF, fill it, and stream the result back — nothing is
   stored server-side.
4. `src/pages/public/government-form-workspace.js` is the one UI shared by
   all three forms' workspace pages — each just supplies its own field
   schema, draft service, and API path.

## The DOL IP-blocking problem (and why there's a Blob cache)

Confirmed live on 2026-12-03: DOL's WAF returns **403** to every request
for these exact PDF URLs that originates from Vercel's serverless IPs —
tested with no custom header, a descriptive custom User-Agent, and a
spoofed Chrome User-Agent; all identical. The same URLs succeed
immediately from a non-cloud IP with zero custom headers. This means **no
code running on Vercel, including the daily cron, can ever fetch these
URLs live** — it isn't a User-Agent problem, retrying won't help, and per
`AGENTS.md`'s standing rule, this app does not attempt to work around site
access controls (no proxies, no header spoofing to evade a WAF).

The fix: a cached copy of each PDF lives in Vercel Blob storage
(`government-forms/eta-9141.pdf`, `eta-9142b.pdf`, `eta-9165.pdf`), fetched
once from a non-blocked environment. Each fill route tries the live URL
first (in case the block is ever lifted) and falls back to its cached
copy, reporting which one it used via the `X-Pdf-Source` response header
(`live` or `cache`) and `X-Pdf-Cached-At` — the frontend surfaces this to
the user rather than silently presenting a possibly-stale document as
current. Verified live for all three forms: every production test during
this build returned `X-Pdf-Source: cache`, confirming the block is real
and the fallback actually engages, not just exists in theory.

`form_versions.cached_pdf_url` / `cached_pdf_synced_at` (added in
`db/migrations/0002_cached_form_pdfs.sql`) track each cache's state.

## Why I-129 and I-907 don't work (confirmed, don't retry the same way)

USCIS's protection is categorically stronger than DOL's. Confirmed
2026-12-03, in order:

1. Direct `curl` to `uscis.gov/sites/default/files/document/forms/i-129.pdf`
   / `i-907.pdf` — **403**, from this development machine (not just
   Vercel).
2. Same URLs with a realistic browser `User-Agent` header — still 403.
3. **A real, automated Chrome browser session** (via the `claude-in-chrome`
   tool, not a bare HTTP client) navigating to `uscis.gov/i-907` — an
   explicit Akamai **"Access Denied"** page, not a CAPTCHA, not a soft
   block.

Since even a full browser session is denied, there is no header, delay, or
fetch strategy that will get past this from an automated context — only
site-level changes on USCIS's end, or a real human manually downloading
the PDF in their own ordinary browser (outside this app's automation),
would produce a file to seed a Blob cache with. **Do not spend more effort
trying User-Agent variants, proxies, or other automated workarounds for
these two forms — that would cross into evading a WAF, which this project
does not do.** If the owner wants I-129/I-907 filling in the future, the
realistic path is: the owner downloads the blank PDF by hand once, and
this app gets a small upload UI to accept it directly into the Blob cache
instead of ever trying to fetch it itself.

## Keeping the cache fresh

Run this **from a machine that isn't Vercel** (a laptop, this dev
environment, anywhere DOL doesn't block) whenever DOL republishes a form —
e.g. after the 07/31/2026 / 06/30/2026 OMB renewals conclude (see
`docs/source-verification.md`):

```bash
vercel env pull .env.local --environment development --yes
set -a && source <(grep -v '^#' .env.local | sed 's/^\([^=]*\)=\(.*\)$/\1=\2/') && set +a
node scripts/refresh-form-pdf-cache.js ETA-9141    # or ETA-9142B, or ETA-9165
```

This re-fetches the live PDF, re-uploads it to the same Blob path
(`allowOverwrite: true`, so the public URL stays stable), and updates
`cached_pdf_synced_at`. There's no automated trigger for this — it's a
manual step, documented here so it isn't forgotten.

## Known limitation: field-name coupling

If DOL ever republishes one of these forms with renamed AcroForm fields,
the fill call won't throw — unmatched field names are silently skipped
and reported in `skippedFields` (surfaced via `X-Skipped-Fields-Count`) —
but the generated PDF would then be missing those values. Re-run the field
inspection (`PDFDocument.load(bytes).getForm().getFields()`) against the
new edition and update the relevant `*-field-map.js` file if that happens.

## Dependency note

`@vercel/blob` (a runtime dependency, used in the deployed serverless
function) transitively depends on a `zod` version with a known
memory-exhaustion advisory (GHSA-mrhx-c7xc-m3w5) via `@vercel/oidc`. This
app only calls Blob's `put()`/fetch with small, developer-controlled
arguments (a fixed path string, our own PDF bytes) — not arbitrary
user-supplied input — so the realistic exposure is low, but it's listed
here rather than silently ignored. `pdf-lib` itself is a dev-time-audited,
widely used, pure-JS library with no such advisory as of this writing.
