/**
 * Daily government-source monitoring job.
 *
 * Triggered by Vercel Cron (see vercel.json's `crons` entry). Vercel signs
 * cron requests with an Authorization: Bearer <CRON_SECRET> header when
 * CRON_SECRET is set in the project's env vars — we require and check
 * that here so this endpoint can't be triggered by an arbitrary request to
 * its public URL.
 *
 * For each enabled government_sources row: fetch the page (with timeout +
 * retry), hash the visible text, compare to the last snapshot, store a new
 * source_snapshots row, and if the content changed, write a
 * government_updates row and a deduped notifications row. Never fabricates
 * a parsed value — see src/services/monitoring.service.js.
 */
import { query } from '../_lib/db.js';
import { htmlToVisibleText, sha256Hex, parseSourceContent, diffSnapshots, fetchWithRetry } from '../../src/services/monitoring.service.js';

export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  const expected = process.env.CRON_SECRET;
  const authHeader = req.headers.authorization || '';
  if (!expected || authHeader !== `Bearer ${expected}`) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const { rows: sources } = await query('select id, url from government_sources where enabled = true order by id');

  const results = [];
  for (const source of sources) {
    const fetchResult = await fetchWithRetry(source.url, { timeoutMs: 15_000, retries: 2, backoffMs: 1500 });

    if (!fetchResult.ok) {
      await query(
        `insert into source_snapshots (source_id, fetch_success, http_status, parsing_status, error_message)
         values ($1, false, $2, 'failed', $3)`,
        [source.id, fetchResult.status, fetchResult.error ?? `HTTP ${fetchResult.status}`]
      );
      await query('insert into audit_logs (actor, action, entity_type, entity_id, metadata) values ($1,$2,$3,$4,$5)', [
        'cron', 'fetch_failed', 'government_sources', source.id, JSON.stringify({ error: fetchResult.error, status: fetchResult.status })
      ]);
      results.push({ source: source.id, status: 'fetch_failed' });
      continue;
    }

    const visibleText = htmlToVisibleText(fetchResult.text);
    const hash = await sha256Hex(visibleText);
    const { parsedData, parsingStatus } = parseSourceContent(source.id, visibleText);

    const { rows: lastSnapshotRows } = await query(
      'select content_hash from source_snapshots where source_id = $1 order by checked_at desc limit 1',
      [source.id]
    );
    const previousHash = lastSnapshotRows[0]?.content_hash ?? null;
    const diff = diffSnapshots(previousHash, hash);

    await query(
      `insert into source_snapshots (source_id, fetch_success, http_status, content_hash, raw_excerpt, parsed_data, parsing_status)
       values ($1, true, $2, $3, $4, $5, $6)`,
      [source.id, fetchResult.status, hash, visibleText.slice(0, 2000), parsedData ? JSON.stringify(parsedData) : null, parsingStatus]
    );

    if (diff.changed) {
      const { rows: inserted } = await query(
        `insert into government_updates (source_id, change_summary, previous_value, current_value, severity)
         values ($1, $2, $3, $4, 'informational')
         returning id`,
        [
          source.id,
          `Content changed on ${source.id} (detected via hash comparison; see source_snapshots for the full excerpt).`,
          previousHash ? JSON.stringify({ contentHash: previousHash }) : null,
          JSON.stringify({ contentHash: hash, parsedData })
        ]
      );
      const dedupeKey = `source-change:${source.id}:${hash}`;
      await query(
        `insert into notifications (notification_type, title, body, dedupe_key, related_entity)
         values ('source_change', $1, $2, $3, $4)
         on conflict (dedupe_key) do nothing`,
        [
          `Update detected: ${source.id}`,
          `The monitored government page "${source.id}" (${source.url}) changed since the last check.`,
          dedupeKey,
          JSON.stringify({ sourceId: source.id, governmentUpdateId: inserted[0]?.id })
        ]
      );
    }

    results.push({ source: source.id, status: 'ok', changed: diff.changed, parsingStatus });
  }

  await query('insert into audit_logs (actor, action, entity_type, metadata) values ($1,$2,$3,$4)', [
    'cron', 'monitor_run_complete', 'government_sources', JSON.stringify({ count: results.length, changed: results.filter((r) => r.changed).length })
  ]);

  res.status(200).json({ ok: true, checked: results.length, results });
}
