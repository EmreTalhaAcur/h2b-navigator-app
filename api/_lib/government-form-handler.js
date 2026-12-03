import { query } from './db.js';

/**
 * Shared handler body for every "fill the real government PDF" endpoint.
 * Tries the live official URL first, falls back to the Vercel Blob cache
 * for forms whose source blocks requests from Vercel's IPs (see
 * docs/eta9141-pdf-filling.md), and streams back the filled PDF. Never
 * stores the submitted draft data.
 */
export async function handleFillPdfRequest(req, res, { formNumber, pdfUrl, filler, downloadFilename }) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const sourceResult = await fetchSourcePdf(pdfUrl, formNumber);
  if (!sourceResult.bytes) {
    res.status(502).json({
      error: `Could not fetch the official ${formNumber} PDF live or from the cached copy. Try again later, or download it directly from the official site.`
    });
    return;
  }

  const draftData = req.body?.draftData ?? {};

  let result;
  try {
    result = await filler(sourceResult.bytes, draftData);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fill the PDF.', detail: err.message });
    return;
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${downloadFilename}"`);
  res.setHeader('X-Skipped-Fields-Count', String(result.skippedFields.length));
  res.setHeader('X-Pdf-Source', sourceResult.source);
  if (sourceResult.cachedAt) res.setHeader('X-Pdf-Cached-At', new Date(sourceResult.cachedAt).toISOString());
  res.status(200).send(Buffer.from(result.bytes));
}

async function fetchSourcePdf(pdfUrl, formNumber) {
  try {
    const liveResponse = await fetch(pdfUrl);
    if (liveResponse.ok) {
      return { bytes: new Uint8Array(await liveResponse.arrayBuffer()), source: 'live' };
    }
  } catch {
    // fall through to cache
  }

  const { rows } = await query('select cached_pdf_url, cached_pdf_synced_at from form_versions where form_number = $1', [formNumber]);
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
