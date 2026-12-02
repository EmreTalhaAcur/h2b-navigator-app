#!/usr/bin/env node
/**
 * Minimal migration runner: applies every .sql file in db/migrations/, in
 * filename order, exactly once, tracked in a schema_migrations table.
 * Each migration file is responsible for its own idempotency (uses
 * `if not exists` etc.) since this runner does not wrap files in savepoints
 * beyond a single transaction per file.
 *
 * Usage: node scripts/migrate.js
 * Requires DATABASE_URL (or POSTGRES_URL) in the environment, e.g. via
 * `vercel env pull .env.local` then `node -r dotenv/config scripts/migrate.js`,
 * or just export the var directly — see docs/deployment.md.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.join(__dirname, '..', 'db', 'migrations');

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!connectionString) {
  console.error('DATABASE_URL (or POSTGRES_URL) is not set. Aborting.');
  process.exit(1);
}

const client = new pg.Client({ connectionString });

async function main() {
  await client.connect();
  await client.query(`create table if not exists schema_migrations (
    id text primary key,
    applied_at timestamptz not null default now()
  )`);

  const files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const { rows } = await client.query('select 1 from schema_migrations where id = $1', [file]);
    if (rows.length > 0) {
      console.log(`skip  ${file} (already applied)`);
      continue;
    }
    const sql = readFileSync(path.join(migrationsDir, file), 'utf8');
    console.log(`apply ${file} ...`);
    await client.query('begin');
    try {
      await client.query(sql);
      await client.query('insert into schema_migrations (id) values ($1)', [file]);
      await client.query('commit');
      console.log(`  ok: ${file}`);
    } catch (err) {
      await client.query('rollback');
      console.error(`  FAILED: ${file}`);
      throw err;
    }
  }

  await client.end();
  console.log('All migrations applied.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
