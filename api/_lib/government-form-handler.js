import { query } from './db.js';

/**
 * Shared handler body for every "fill the real government PDF" endpoint.
 * Tries the live official URL first, falls back to the Vercel Blob cache
 * for forms whose source blocks requests from Vercel's IPs (see
 * docs/government-pdf-filling.md), and streams back the filled PDF. Never
 * stores the submitted draft data.
 *
 * Also falls back to the cache if the live copy fetched successfully but
 * then FAILED TO FILL — observed for real with I-129: USCIS's live PDF is
 * owner-password-encrypted in a way pdf-lib cannot read even with
 * `ignoreEncryption: true`, while the Blob cache holds a `pikepdf`-cleaned
 * copy that works fine. A successful fetch of a byte stream pdf-lib can't
 * actually use is not meaningfully different from a failed fetch, from
 * this function's point of view.
 */
export async function handleFillPdfRequest(req, res, { formNumber, pdfUrl, filler, downloadFilename }) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const draftData = req.body?.draftData ?? {};

  const live = await fetchLive(pdfUrl);
  if (live.bytes) {
    try {
      const result = await filler(live.bytes, draftData);
      return sendPdf(res, result, downloadFilename, 'live', null);
    } catch {
      // Live bytes fetched but unusable (e.g. an encryption/structure
      // issue pdf-lib can't handle) — fall through to the cache below
      // rather than failing the request outright.
    }
  }

  const cached = await fetchCached(formNumber);
  if (!cached.bytes) {
    res.status(502).json({
      error: `Could not fetch a usable official ${formNumber} PDF live or from the cached copy. Try again later, or download it directly from the official site.`
    });
    return;
  }

  let result;
  try {
    result = await filler(cached.bytes, draftData);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fill the PDF.', detail: err.message });
    return;
  }
  return sendPdf(res, result, downloadFilename, 'cache', cached.cachedAt);
}

function sendPdf(res, result, downloadFilename, source, cachedAt) {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${downloadFilename}"`);
  res.setHeader('X-Skipped-Fields-Count', String(result.skippedFields.length));
  res.setHeader('X-Pdf-Source', source);
  if (cachedAt) res.setHeader('X-Pdf-Cached-At', new Date(cachedAt).toISOString());
  res.status(200).send(Buffer.from(result.bytes));
}

async function fetchLive(pdfUrl) {
  try {
    const response = await fetch(pdfUrl);
    if (!response.ok) return { bytes: null };
    return { bytes: new Uint8Array(await response.arrayBuffer()) };
  } catch {
    return { bytes: null };
  }
}

async function fetchCached(formNumber) {
  const { rows } = await query('select cached_pdf_url, cached_pdf_synced_at from form_versions where form_number = $1', [formNumber]);
  const cached = rows[0];
  if (!cached?.cached_pdf_url) return { bytes: null };

  const response = await fetch(cached.cached_pdf_url);
  if (!response.ok) return { bytes: null };
  return { bytes: new Uint8Array(await response.arrayBuffer()), cachedAt: cached.cached_pdf_synced_at };
}
