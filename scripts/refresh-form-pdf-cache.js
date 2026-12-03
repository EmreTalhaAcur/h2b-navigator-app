#!/usr/bin/env node
/**
 * Re-fetches a government form PDF and re-uploads it to the Vercel Blob
 * cache, updating form_versions.cached_pdf_url / cached_pdf_synced_at.
 *
 * Two retrieval strategies, since DOL and USCIS block this differently:
 *
 * - DOL forms (ETA-9141, ETA-9142B, ETA-9165): direct fetch from the
 *   official URL works fine from a normal machine — it's specifically
 *   Vercel's serverless IPs that get 403'd (confirmed 2026-12-03, with
 *   and without custom User-Agent headers). Run this from any non-Vercel
 *   machine.
 * - USCIS forms (I-129, I-907): USCIS blocks even a real automated
 *   browser session from fetching these directly (confirmed via
 *   claude-in-chrome: an explicit Akamai "Access Denied" page). The
 *   working path is the Wayback Machine's archived copy of the same URL
 *   (`direct: false` below) — a legitimate third-party archive of public
 *   material, not a bypass of USCIS's own access control. I-129's PDF is
 *   additionally owner-password-encrypted (print/copy restrictions, not a
 *   content password) and must be decrypted with `pikepdf` before
 *   pdf-lib can touch its form fields — see `needsPikepdfDecrypt` below
 *   and run `python3 -c "import pikepdf; pikepdf.open('<in>').save('<out>')"`
 *   as a one-off manual step if this script's automatic attempt fails
 *   (pikepdf has no JS binding, so this script shells out to it).
 *
 * Usage: node scripts/refresh-form-pdf-cache.js ETA-9141
 * Requires DATABASE_URL and the Blob store's OIDC token (both present in
 * `vercel env pull`'d .env.local when run from inside this project).
 */
import pg from 'pg';
import { execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { put } from '@vercel/blob';
import { PDF_URL as ETA9141_PDF_URL } from '../src/data/eta9141-field-map.js';
import { PDF_URL as ETA9142B_PDF_URL } from '../src/data/eta9142b-field-map.js';
import { PDF_URL as ETA9165_PDF_URL } from '../src/data/eta9165-field-map.js';
import { PDF_URL as I129_PDF_URL } from '../src/data/i129-field-map.js';
import { PDF_URL as I907_PDF_URL } from '../src/data/i907-field-map.js';

const SOURCES = {
  'ETA-9141': { url: ETA9141_PDF_URL, blobPath: 'government-forms/eta-9141.pdf', direct: true },
  'ETA-9142B': { url: ETA9142B_PDF_URL, blobPath: 'government-forms/eta-9142b.pdf', direct: true },
  'ETA-9165': { url: ETA9165_PDF_URL, blobPath: 'government-forms/eta-9165.pdf', direct: true },
  'I-129': { url: I129_PDF_URL, blobPath: 'government-forms/i-129.pdf', direct: false, needsPikepdfDecrypt: true },
  'I-907': { url: I907_PDF_URL, blobPath: 'government-forms/i-907.pdf', direct: false }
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

async function fetchBytes(source) {
  if (source.direct) {
    const response = await fetch(source.url);
    if (!response.ok) throw new Error(`Direct fetch failed: HTTP ${response.status}`);
    return new Uint8Array(await response.arrayBuffer());
  }

  // Ask the Wayback Machine for its most recent snapshot, then fetch the
  // raw (unwrapped) bytes of that exact capture.
  const availability = await fetch(`https://archive.org/wayback/available?url=${encodeURIComponent(source.url)}`).then((r) => r.json());
  const snapshot = availability?.archived_snapshots?.closest;
  if (!snapshot?.available) throw new Error('No Wayback Machine snapshot available for this URL.');
  const rawUrl = snapshot.url.replace(`/web/${snapshot.timestamp}/`, `/web/${snapshot.timestamp}id_/`);
  console.log(`Using Wayback Machine snapshot from ${snapshot.timestamp}: ${rawUrl}`);
  const response = await fetch(rawUrl);
  if (!response.ok) throw new Error(`Wayback fetch failed: HTTP ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}

function decryptWithPikepdf(bytes) {
  const inPath = join(tmpdir(), `pdf-in-${Date.now()}.pdf`);
  const outPath = join(tmpdir(), `pdf-out-${Date.now()}.pdf`);
  writeFileSync(inPath, bytes);
  try {
    execFileSync('python3', ['-c', `import pikepdf; pikepdf.open("${inPath}").save("${outPath}")`]);
    return readFileSync(outPath);
  } finally {
    try { unlinkSync(inPath); } catch { /* ignore */ }
    try { unlinkSync(outPath); } catch { /* ignore */ }
  }
}

async function main() {
  const source = SOURCES[formNumber];
  console.log(`Fetching ${formNumber} (${source.direct ? 'direct' : 'via Wayback Machine'}) ...`);
  let bytes = await fetchBytes(source);
  console.log(`Fetched ${bytes.length} bytes.`);

  if (source.needsPikepdfDecrypt) {
    console.log('Decrypting with pikepdf (requires `pip install pikepdf` on this machine) ...');
    bytes = decryptWithPikepdf(bytes);
    console.log(`Decrypted, ${bytes.length} bytes.`);
  }

  console.log(`Uploading to Blob at ${source.blobPath} ...`);
  const result = await put(source.blobPath, bytes, { access: 'public', contentType: 'application/pdf', addRandomSuffix: false, allowOverwrite: true });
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
