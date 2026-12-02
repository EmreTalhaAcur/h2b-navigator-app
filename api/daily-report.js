import { query } from './_lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const locale = req.query?.locale === 'tr' ? 'tr' : 'en';
  const { rows } = await query(
    'select * from daily_reports where locale = $1 order by report_date desc limit 14',
    [locale]
  );
  res.status(200).json(rows);
}
