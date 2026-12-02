import { query } from './_lib/db.js';

/**
 * Public read of government source monitoring state: each source plus its
 * most recent snapshot and its most recent 5 detected updates. No secret
 * required — this is all information about public government pages, not
 * anything personal.
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { rows: sources } = await query('select * from government_sources where enabled = true order by category, id');

  const { rows: latestSnapshots } = await query(`
    select distinct on (source_id) source_id, checked_at, fetch_success, http_status, parsing_status, content_hash, error_message
    from source_snapshots
    order by source_id, checked_at desc
  `);
  const snapshotBySource = Object.fromEntries(latestSnapshots.map((s) => [s.source_id, s]));

  const { rows: updates } = await query(`
    select source_id, detected_at, change_summary, severity
    from government_updates
    order by detected_at desc
    limit 50
  `);
  const updatesBySource = {};
  for (const u of updates) {
    (updatesBySource[u.source_id] ??= []).push(u);
  }

  const result = sources.map((s) => ({
    ...s,
    latestSnapshot: snapshotBySource[s.id] ?? null,
    recentUpdates: (updatesBySource[s.id] ?? []).slice(0, 5)
  }));

  res.status(200).json(result);
}
