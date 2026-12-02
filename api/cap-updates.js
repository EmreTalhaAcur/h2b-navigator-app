import { query } from './_lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const { rows } = await query('select * from cap_updates order by fiscal_year desc, allocation_period, created_at desc');
  res.status(200).json(rows);
}
