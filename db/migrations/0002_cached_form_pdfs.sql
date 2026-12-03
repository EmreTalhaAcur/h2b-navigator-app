-- Adds a cached-copy fallback for government form PDFs that block fetches
-- from Vercel's IP ranges (confirmed for the ETA-9141 PDF on 2026-12-03:
-- identical requests succeed from a non-cloud IP and fail with 403 from
-- Vercel serverless functions, regardless of User-Agent). Since nothing
-- running on Vercel — including the daily cron — can ever fetch that URL
-- live, a periodically-refreshed cached copy in Vercel Blob is the only
-- way the PDF-filling feature can work at all from this deployment.

alter table form_versions
  add column if not exists cached_pdf_url text,
  add column if not exists cached_pdf_synced_at timestamptz;
