import { query } from './_lib/db.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const { rows } = await query('select * from workflow_steps order by stage_key');
    res.status(200).json(rows);
    return;
  }
  res.status(405).json({ error: 'Method not allowed' });
}
