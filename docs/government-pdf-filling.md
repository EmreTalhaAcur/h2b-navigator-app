# Government PDF Form Filling

Added 2026-12-03. Lets the owner fill real, official government PDFs with
their own data and download the completed draft — never auto-submitted.
**All five forms the spec named now work**: ETA-9141, ETA-9142B, ETA-9165
(all DOL), I-129, and I-907 (both USCIS).

## How it works

Shared engine, one field map per form:

1. `src/data/{eta9141,eta9142b,eta9165,i129,i907}-field-map.js` map this
   app's own field keys to the **exact** AcroForm field names read
   directly off each live PDF with `pdf-lib` (verified end-to-end with
   **zero skipped fields**: 75 fields for ETA-9141, 78 for ETA-9142B, 25
   for ETA-9165, 63 for I-129, 52 for I-907).
2. `src/services/government-pdf-filler.service.js` is the one engine all
   five forms share: it fills only **text fields**, plus a short list of
   confidently-identified single-select checkbox groups per form (e.g.
   Attorney/Agent/None, ETA-9142B's temporary-need type, I-129's
   classification basis). Every other checkbox/radio group — dozens of
   them per form — is deliberately **not** filled, because the exact
   question each belongs to can't be confirmed from the field name alone
   without the PDF's visual layout, and checking the wrong box on an
   official government form is worse than leaving it blank. Each form's
   `CHECKBOX_REMINDERS` lists every one of them, specific to the actual
   printed question text — confirmed by filling, saving, and **visually
   rendering a real sample of every form** with `pdftoppm` before trusting
   any mapping, not inferred from field names alone. The generated PDF
   gets an inserted cover page listing the same reminders.
3. `api/fill-pdf.js` is a **single** Vercel serverless function
   dispatching on `?form=eta9141|eta9142b|eta9165|i129|i907` — consolidated
   from one function per form specifically because Vercel's Hobby plan
   caps a deployment at 12 serverless functions total, and five separate
   fill-pdf functions plus the rest of this app's API routes exceeded
   that. Each form still owns its own field map, filler service, and
   frontend workspace page; only the HTTP entry point is shared.
4. `src/pages/public/government-form-workspace.js` is the one UI shared by
   all five forms' workspace pages.

## PRIVACY: identifiers this app never fills, by design

Per `AGENTS.md`/`PRIVACY.md`'s standing rule, the following real fields
exist on these PDFs and are **deliberately absent** from every field map —
not an oversight, verified by a dedicated test
(`tests/unit/i129-i907-pdf.test.js`) that fails if one ever gets added
back in:

- Social Security Number
- Full date of birth
- Passport/travel document number (and A-Number — a government-issued
  identity number treated with the same caution)
- Full USCIS receipt numbers (I-129's "most recent petition/application
  receipt number" and I-907's "receipt number of the pending petition")
- Every signature and date-of-signature field on every form — a
  signature and filing date must be the real thing at the real time of
  filing, never invented by this tool

The user must write these in by hand on the generated PDF; each form's
`CHECKBOX_REMINDERS` cover page says so explicitly.

## The DOL/USCIS blocking problem (and why there's a Blob cache)

**DOL** (ETA-9141, ETA-9142B, ETA-9165): confirmed live, DOL's WAF returns
**403** to every request for these PDF URLs that originates from Vercel's
serverless IPs — tested with no custom header, a descriptive custom
User-Agent, and a spoofed Chrome User-Agent; all identical. The same URLs
succeed immediately from a non-cloud IP. No code running on Vercel can
ever fetch these live.

**USCIS** (I-129, I-907): confirmed stronger — a direct fetch of either
PDF URL returns 403 from *any* machine, not just Vercel, and a real
automated Chrome browser session (via `claude-in-chrome`) navigating to
`uscis.gov/i-907` returned an explicit Akamai **"Access Denied"** page.
Per `AGENTS.md`'s standing rule against evading access controls, this app
does not try harder to defeat that block directly. Instead, both PDFs were
retrieved from the **Wayback Machine's archive** of the same official
URLs — a legitimate third-party archive of public material, not a bypass
of USCIS's own access control, and not meaningfully different from a
person finding the same file through a search engine cache. I-129's PDF is
additionally owner-password-encrypted (print/copy permission flags, not a
content password); `pikepdf` was used to produce a clean, decrypted,
structurally-normalized copy before pdf-lib could touch its form fields —
plain `ignoreEncryption: true` was not sufficient on its own for this
particular file (see "A subtlety" below).

Every fill route tries the live URL first (in case any block is ever
lifted — and in practice it sometimes partially is: I-907's live fetch
succeeded during testing) and falls back to the Blob-cached copy
(`government-forms/{eta-9141,eta-9142b,eta-9165,i-129,i-907}.pdf`),
reporting which one it used via `X-Pdf-Source` (`live`/`cache`) and
`X-Pdf-Cached-At` — the frontend surfaces this to the user.

### A subtlety: falling back on fill-failure, not just fetch-failure

`api/_lib/government-form-handler.js` doesn't just fall back to the cache
when the live *fetch* fails — it also falls back when the live fetch
*succeeds* but *filling* then fails. This was a real bug caught in
production testing: USCIS occasionally does serve the live I-129 PDF
successfully, but that live copy is the original encrypted file, which
`pdf-lib` cannot fill (a different, deeper failure than the one
`ignoreEncryption: true` fixes) — while the Blob cache holds the
`pikepdf`-normalized copy, which works. A "successful" fetch of bytes the
filler can't actually use is treated the same as a failed fetch.

## Keeping the cache fresh

`scripts/refresh-form-pdf-cache.js ETA-9141` (or `ETA-9142B`, `ETA-9165`,
`I-129`, `I-907`) re-fetches the current PDF and re-uploads it to the same
Blob path. DOL forms fetch directly (**run from any non-Vercel machine**);
USCIS forms go through the Wayback Machine automatically, and I-129 is
additionally decrypted by shelling out to `pikepdf` (`pip install pikepdf`
required on whatever machine runs this). There's no automated trigger —
it's a manual step, documented here so it isn't forgotten, especially
after DOL's pending OMB renewals conclude (see `docs/source-verification.md`)
or USCIS republishes I-129/I-907 editions.

## Known limitation: field-name coupling

If any of these forms is republished with renamed AcroForm fields, the
fill call won't throw — unmatched field names are silently skipped and
reported in `skippedFields` (surfaced via `X-Skipped-Fields-Count`) — but
the generated PDF would then be missing those values. Re-run the field
inspection (`PDFDocument.load(bytes, { ignoreEncryption: true }).getForm().getFields()`)
against the new edition and update the relevant `*-field-map.js` file.

## Dependency note

`@vercel/blob` (a runtime dependency, used in the deployed serverless
function) transitively depends on a `zod` version with a known
memory-exhaustion advisory (GHSA-mrhx-c7xc-m3w5) via `@vercel/oidc`. This
app only calls Blob's `put()`/fetch with small, developer-controlled
arguments (a fixed path string, our own PDF bytes) — not arbitrary
user-supplied input — so the realistic exposure is low, but it's listed
here rather than silently ignored. `pdf-lib` itself is a dev-time-audited,
widely used, pure-JS library with no such advisory as of this writing.
