import { PDF_URL } from '../../src/data/eta9141-field-map.js';
import { fillEta9141Pdf } from '../../src/services/eta9141-pdf.service.js';
import { query } from '../_lib/db.js';

/**
 * POST { draftData } -> the real ETA-9141 PDF, filled with the submitted
 * text fields. Never stores the draft data server-side and never submits
 * anything to any government system — the response is just a file for the
 * caller to download and review.
 *
 * Tries the live DOL URL first (in case the block described below is
 * intermittent or gets lifted) and falls back to a periodically-refreshed
 * cached copy in Vercel Blob storage. The cache exists because DOL's WAF
 * returns 403 to this exact PDF URL for every request from Vercel's
 * serverless IPs — confirmed 2026-12-03 with and without a custom
 * User-Agent — so nothing running on Vercel (including cron) can ever
 * fetch it live; see scripts/refresh-form-pdf-cache.js for how the cache
 * gets updated.
 */
export const config = { maxDuration: 30 };

async function fetchSourcePdf() {
  try {
    const liveResponse = await fetch(PDF_URL);
    if (liveResponse.ok) {
      return { bytes: new Uint8Array(await liveResponse.arrayBuffer()), source: 'live' };
    }
  } catch {
    // fall through to cache
  }

  const { rows } = await query('select cached_pdf_url, cached_pdf_synced_at from form_versions where form_number = $1', ['ETA-9141']);
  const cached = rows[0];
  if (!cached?.cached_pdf_url) return { bytes: null, source: 'none' };

  const cachedResponse = await fetch(cached.cached_pdf_url);
  if (!cachedResponse.ok) return { bytes: null, source: 'none' };
  return {
    bytes: new Uint8Array(await cachedResponse.arrayBuffer()),
    source: 'cache',
    cachedAt: cached.cached_pdf_synced_at
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const sourceResult = await fetchSourcePdf();
  if (!sourceResult.bytes) {
    res.status(502).json({
      error: 'Could not fetch the official ETA-9141 PDF live or from the cached copy. Try again later, or download it directly from dol.gov.'
    });
    return;
  }

  const draftData = req.body?.draftData ?? {};

  let result;
  try {
    result = await fillEta9141Pdf(sourceResult.bytes, draftData);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fill the PDF.', detail: err.message });
    return;
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="ETA-9141-draft.pdf"');
  res.setHeader('X-Skipped-Fields-Count', String(result.skippedFields.length));
  res.setHeader('X-Pdf-Source', sourceResult.source);
  if (sourceResult.cachedAt) res.setHeader('X-Pdf-Cached-At', new Date(sourceResult.cachedAt).toISOString());
  res.status(200).send(Buffer.from(result.bytes));
}
