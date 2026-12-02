import { query } from './_lib/db.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const { rows } = await query('select * from application where id = 1');
    res.status(200).json(rows[0] ?? null);
    return;
  }
  res.status(405).json({ error: 'Method not allowed' });
}
