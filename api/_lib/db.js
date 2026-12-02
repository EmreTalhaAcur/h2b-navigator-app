/**
 * Shared Postgres connection pool for Vercel serverless functions.
 * Uses the pooled connection string (PgBouncer-style pooling via Prisma
 * Postgres) since each serverless invocation is short-lived and
 * connection-pool exhaustion is the classic serverless+Postgres failure
 * mode. Falls back to DATABASE_URL if the pooled variant isn't set (e.g.
 * local dev against a plain Postgres).
 */
import pg from 'pg';

let pool;

export function getPool() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL is not configured.');
    }
    pool = new pg.Pool({ connectionString, max: 5, idleTimeoutMillis: 10_000 });
  }
  return pool;
}

export async function query(text, params) {
  const pool = getPool();
  return pool.query(text, params);
}

/** True only when the expected shared secret header matches CRON_SECRET or WRITE_SECRET. */
export function isAuthorizedWrite(req, envVarName = 'WRITE_SECRET') {
  const expected = process.env[envVarName];
  if (!expected) return false;
  const header = req.headers.authorization || '';
  return header === `Bearer ${expected}`;
}

export function sendJson(res, status, body) {
  res.status(status).setHeader('content-type', 'application/json').send(JSON.stringify(body));
}
