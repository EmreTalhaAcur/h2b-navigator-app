#!/usr/bin/env node
/**
 * Re-fetches a government form PDF from its official URL and re-uploads it
 * to the Vercel Blob cache, updating form_versions.cached_pdf_url /
 * cached_pdf_synced_at.
 *
 * MUST be run from an environment DOL's/USCIS's WAF doesn't block — this
 * repo confirmed on 2026-12-03 that the ETA-9141 PDF's exact URL returns
 * 403 to every request from Vercel's serverless IPs (tested with and
 * without custom User-Agent headers) while succeeding from this
 * development machine. Vercel Cron can never refresh this cache itself —
 * that's the whole reason the cache exists. Run this by hand periodically,
 * especially after DOL publishes a new edition (watch the Form Version
 * Center / Government Updates pages for a sign that's worth checking).
 *
 * Usage: node scripts/refresh-form-pdf-cache.js ETA-9141
 * Requires DATABASE_URL and the Blob store's OIDC token (both present in
 * `vercel env pull`'d .env.local when run from inside this project).
 */
import pg from 'pg';
import { put } from '@vercel/blob';
import { PDF_URL as ETA9141_PDF_URL } from '../src/data/eta9141-field-map.js';
import { PDF_URL as ETA9142B_PDF_URL } from '../src/data/eta9142b-field-map.js';
import { PDF_URL as ETA9165_PDF_URL } from '../src/data/eta9165-field-map.js';

const SOURCES = {
  'ETA-9141': { url: ETA9141_PDF_URL, blobPath: 'government-forms/eta-9141.pdf' },
  'ETA-9142B': { url: ETA9142B_PDF_URL, blobPath: 'government-forms/eta-9142b.pdf' },
  'ETA-9165': { url: ETA9165_PDF_URL, blobPath: 'government-forms/eta-9165.pdf' }
};

const formNumber = process.argv[2];
if (!formNumber || !SOURCES[formNumber]) {
  console.error(`Usage: node scripts/refresh-form-pdf-cache.js <${Object.keys(SOURCES).join('|')}>`);
  process.exit(1);
}

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!connectionString) {
  console.error('DATABASE_URL is not set.');
  process.exit(1);
}

async function main() {
  const { url, blobPath } = SOURCES[formNumber];
  console.log(`Fetching ${url} ...`);
  const response = await fetch(url);
  if (!response.ok) {
    console.error(`Fetch failed: HTTP ${response.status}. If you're seeing this on a normal machine (not Vercel), the form may have genuinely moved or DOL/USCIS tightened access further — verify the URL manually before assuming it's the same IP-blocking issue.`);
    process.exit(1);
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  console.log(`Fetched ${bytes.length} bytes. Uploading to Blob at ${blobPath} ...`);

  const result = await put(blobPath, bytes, { access: 'public', contentType: 'application/pdf', addRandomSuffix: false, allowOverwrite: true });
  console.log(`Uploaded: ${result.url}`);

  const client = new pg.Client({ connectionString });
  await client.connect();
  await client.query(
    'update form_versions set cached_pdf_url = $1, cached_pdf_synced_at = now() where form_number = $2',
    [result.url, formNumber]
  );
  await client.end();
  console.log(`form_versions.${formNumber} cached_pdf_url/cached_pdf_synced_at updated.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
