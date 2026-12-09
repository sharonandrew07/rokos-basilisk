#!/usr/bin/env node
/*
 * Non-interactive, idempotent schema deployment.
 * Hosting builds cannot answer drizzle-kit's interactive prompts, so production
 * schema setup runs these additive, backwards-compatible statements directly.
 */
import 'dotenv/config';
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('[db-migrate] DATABASE_URL is not set. Add it as a private server environment variable.');
  process.exit(1);
}
// Same TLS policy as src/db/index.ts so the migration can never disagree with the app.
function sslForConnection(connectionString) {
  if (process.env.DATABASE_SSL === 'false') return false;
  let host = '';
  let mode = '';
  try {
    const parsed = new URL(connectionString);
    host = parsed.hostname.toLowerCase();
    mode = (parsed.searchParams.get('sslmode') || '').toLowerCase();
  } catch { /* non-URL DSN */ }
  const local = !host || ['localhost', '127.0.0.1', '::1', 'postgres'].includes(host);
  if (local || mode === 'disable') return false;
  if (host.endsWith('.internal')) return false; // Render private network
  const override = process.env.DATABASE_SSL_REJECT_UNAUTHORIZED;
  const verify = override !== undefined ? override !== 'false' : (mode === 'verify-ca' || mode === 'verify-full');
  return { rejectUnauthorized: verify };
}
const ssl = sslForConnection(url);

const statements = [
  `CREATE TABLE IF NOT EXISTS basilisk_events (
     code text PRIMARY KEY,
     password_hash text NOT NULL,
     slide integer NOT NULL DEFAULT 1,
     phase text NOT NULL DEFAULT 'INTRO',
     active_poll integer,
     results_visible boolean NOT NULL DEFAULT true,
     fallback boolean NOT NULL DEFAULT false,
     language text NOT NULL DEFAULT 'en',
     audio_enabled boolean NOT NULL DEFAULT true,
     audio_volume integer NOT NULL DEFAULT 34,
     resume_phase text,
     public_base_url text,
     fullscreen_request integer NOT NULL DEFAULT 0,
     revision integer NOT NULL DEFAULT 0,
     created_at timestamptz NOT NULL DEFAULT now()
   )`,
  `ALTER TABLE basilisk_events ADD COLUMN IF NOT EXISTS audio_enabled boolean NOT NULL DEFAULT true`,
  `ALTER TABLE basilisk_events ADD COLUMN IF NOT EXISTS audio_volume integer NOT NULL DEFAULT 34`,
  `ALTER TABLE basilisk_events ADD COLUMN IF NOT EXISTS resume_phase text`,
  `ALTER TABLE basilisk_events ADD COLUMN IF NOT EXISTS public_base_url text`,
  `ALTER TABLE basilisk_events ADD COLUMN IF NOT EXISTS fullscreen_request integer NOT NULL DEFAULT 0`,
  `ALTER TABLE basilisk_events ADD COLUMN IF NOT EXISTS revision integer NOT NULL DEFAULT 0`,
  `CREATE TABLE IF NOT EXISTS basilisk_sessions (
     token_hash text PRIMARY KEY,
     room text NOT NULL REFERENCES basilisk_events(code) ON DELETE CASCADE,
     expires_at timestamptz NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS basilisk_sessions_room_idx ON basilisk_sessions (room)`,
  `CREATE TABLE IF NOT EXISTS basilisk_polls (
     room text NOT NULL REFERENCES basilisk_events(code) ON DELETE CASCADE,
     poll integer NOT NULL,
     generation integer NOT NULL DEFAULT 0,
     opened_at timestamptz,
     closed_at timestamptz,
     PRIMARY KEY (room, poll)
   )`,
  `CREATE TABLE IF NOT EXISTS basilisk_votes (
     room text NOT NULL REFERENCES basilisk_events(code) ON DELETE CASCADE,
     poll integer NOT NULL,
     voter_hash text NOT NULL,
     choice integer NOT NULL,
     created_at timestamptz NOT NULL DEFAULT now(),
     PRIMARY KEY (room, poll, voter_hash)
   )`,
  `CREATE INDEX IF NOT EXISTS basilisk_vote_totals ON basilisk_votes (room, poll, choice)`,
  `CREATE TABLE IF NOT EXISTS basilisk_rate_windows (
     key text PRIMARY KEY,
     hits integer NOT NULL DEFAULT 1,
     expires_at timestamptz NOT NULL
   )`,
  `DELETE FROM basilisk_sessions WHERE expires_at < now()`,
  `DELETE FROM basilisk_rate_windows WHERE expires_at < now()`,
];

const client = new pg.Client({ connectionString: url, ssl, connectionTimeoutMillis: 10000 });
const attempts = 12;
try {
  // A freshly provisioned managed database can take a short while to accept connections.
  for (let attempt = 1; ; attempt++) {
    try { await client.connect(); break; }
    catch (error) {
      if (attempt >= attempts) throw error;
      console.log(`[db-migrate] database not ready (attempt ${attempt}/${attempts}), retrying in 5s`);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
  for (const sql of statements) await client.query(sql);
  const { rows } = await client.query(`select count(*)::int as tables from information_schema.tables where table_schema='public' and table_name like 'basilisk_%'`);
  console.log(`[db-migrate] schema ready (${rows[0].tables} presentation tables present)`);
} catch (error) {
  console.error('[db-migrate] failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
