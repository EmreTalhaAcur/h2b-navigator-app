# ETA-9141 PDF Filling

Added 2026-12-03. Lets the owner fill the real, official ETA-9141 PDF with
their own data and download the completed draft — never auto-submitted.

## How it works

1. `src/data/eta9141-field-map.js` maps ~75 of this app's own field keys to
   the **exact** AcroForm field names read directly off the live DOL PDF
   with `pdf-lib` on 2026-12-03 (zero guessed names — verified against the
   real document with zero skipped fields in an end-to-end test).
2. `src/services/eta9141-pdf.service.js` fills only **text fields**. The
   form's ~90 checkboxes/radio groups (education level, wage-survey type,
   pay period, special-skill Yes/No/N/A toggles, etc.) are deliberately
   **not** filled — their exact question-mapping can't be confirmed from a
   field name alone without the PDF's visual layout, and checking the
   wrong box on an official government form is worse than leaving it
   blank. `CHECKBOX_REMINDERS` lists every one of them; the generated PDF
   gets an inserted cover page listing the same reminders. The one
   exception is the unambiguous Agent/Attorney toggle, which is filled.
3. `api/eta9141/fill-pdf.js` (Vercel serverless function) fetches the
   source PDF, fills it, and streams the result back — nothing is stored
   server-side.

## The DOL IP-blocking problem (and why there's a Blob cache)

Confirmed live on 2026-12-03: DOL's WAF returns **403** to every request
for this exact PDF URL that originates from Vercel's serverless IPs —
tested with no custom header, a descriptive custom User-Agent, and a
spoofed Chrome User-Agent; all three failed identically. The same URL
succeeds immediately from a non-cloud IP with zero custom headers. This
means **no code running on Vercel, including the daily cron, can ever
fetch this URL live** — it isn't a User-Agent problem, retrying won't help,
and per `AGENTS.md`'s standing rule, this app does not attempt to work
around site access controls (no proxies, no header spoofing to evade a WAF).

The fix: a copy of the PDF lives in Vercel Blob storage
(`government-forms/eta-9141.pdf`), fetched once from a non-blocked
environment. `api/eta9141/fill-pdf.js` tries the live DOL URL first (in
case the block is ever lifted) and falls back to the cached copy,
reporting which one it used via the `X-Pdf-Source` response header (`live`
or `cache`) and `X-Pdf-Cached-At` — the frontend surfaces this to the user
rather than silently presenting a possibly-stale document as current.

`form_versions.cached_pdf_url` / `cached_pdf_synced_at` (added in
`db/migrations/0002_cached_form_pdfs.sql`) track the cache's state.

## Keeping the cache fresh

Run this **from a machine that isn't Vercel** (a laptop, this dev
environment, anywhere DOL doesn't block) whenever DOL republishes the
form — e.g. after the 07/31/2026 OMB renewal concludes (see
`docs/source-verification.md`):

```bash
vercel env pull .env.local --environment development --yes
set -a && source <(grep -v '^#' .env.local | sed 's/^\([^=]*\)=\(.*\)$/\1=\2/') && set +a
node scripts/refresh-form-pdf-cache.js ETA-9141
```

This re-fetches the live PDF, re-uploads it to the same Blob path
(`allowOverwrite: true`, so the public URL stays stable), and updates
`cached_pdf_synced_at`. There's no automated trigger for this — it's a
manual step, documented here so it isn't forgotten.

## Known limitation: field-name coupling

If DOL ever republishes ETA-9141 with renamed AcroForm fields,
`fillEta9141Pdf` won't throw — unmatched field names are silently skipped
and reported in `skippedFields` (surfaced via `X-Skipped-Fields-Count`) —
but the generated PDF would then be missing those values. Re-run the field
inspection (`PDFDocument.load(bytes).getForm().getFields()`) against the
new edition and update `src/data/eta9141-field-map.js` if that happens.

## Dependency note

`@vercel/blob` (a runtime dependency, used in the deployed serverless
function) transitively depends on a `zod` version with a known
memory-exhaustion advisory (GHSA-mrhx-c7xc-m3w5) via `@vercel/oidc`. This
app only calls Blob's `put()`/fetch with small, developer-controlled
arguments (a fixed path string, our own PDF bytes) — not arbitrary
user-supplied input — so the realistic exposure is low, but it's listed
here rather than silently ignored. `pdf-lib` itself is a dev-time-audited,
widely used, pure-JS library with no such advisory as of this writing.
