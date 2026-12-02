import { query } from './_lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const { rows } = await query('select * from form_versions order by form_number');
  res.status(200).json(rows);
}
