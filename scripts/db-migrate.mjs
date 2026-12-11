#!/usr/bin/env node
/*
 * Non-interactive, idempotent schema deployment.
 * Hosting builds cannot answer drizzle-kit's interactive prompts, so production
 * schema setup runs these additive, backwards-compatible statements directly.
 */
import 'dotenv/config';
import pg from 'pg';
import { resolveDatabaseUrl, sslForConnection } from './db-url.mjs';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('[db-migrate] DATABASE_URL is not set. Add it as a private server environment variable.');
  process.exit(1);
}
// Render may hand us a private-network hostname that only resolves in the
// database's own region; fall back to the public hostname when needed.
const resolvedUrl = await resolveDatabaseUrl(url);
const ssl = sslForConnection(resolvedUrl);

const prefix = process.env.DB_TABLE_PREFIX || 'basilisk_';
const t = name => `${prefix}${name}`;
const statements = [
  `CREATE TABLE IF NOT EXISTS ${t('events')} (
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
  `ALTER TABLE ${t('events')} ADD COLUMN IF NOT EXISTS audio_enabled boolean NOT NULL DEFAULT true`,
  `ALTER TABLE ${t('events')} ADD COLUMN IF NOT EXISTS audio_volume integer NOT NULL DEFAULT 34`,
  `ALTER TABLE ${t('events')} ADD COLUMN IF NOT EXISTS resume_phase text`,
  `ALTER TABLE ${t('events')} ADD COLUMN IF NOT EXISTS public_base_url text`,
  `ALTER TABLE ${t('events')} ADD COLUMN IF NOT EXISTS fullscreen_request integer NOT NULL DEFAULT 0`,
  `ALTER TABLE ${t('events')} ADD COLUMN IF NOT EXISTS revision integer NOT NULL DEFAULT 0`,
  `CREATE TABLE IF NOT EXISTS ${t('sessions')} (
     token_hash text PRIMARY KEY,
     room text NOT NULL REFERENCES ${t('events')}(code) ON DELETE CASCADE,
     expires_at timestamptz NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS ${t('sessions_room_idx')} ON ${t('sessions')} (room)`,
  `CREATE TABLE IF NOT EXISTS ${t('polls')} (
     room text NOT NULL REFERENCES ${t('events')}(code) ON DELETE CASCADE,
     poll integer NOT NULL,
     generation integer NOT NULL DEFAULT 0,
     opened_at timestamptz,
     closed_at timestamptz,
     PRIMARY KEY (room, poll)
   )`,
  `CREATE TABLE IF NOT EXISTS ${t('votes')} (
     room text NOT NULL REFERENCES ${t('events')}(code) ON DELETE CASCADE,
     poll integer NOT NULL,
     voter_hash text NOT NULL,
     choice integer NOT NULL,
     created_at timestamptz NOT NULL DEFAULT now(),
     PRIMARY KEY (room, poll, voter_hash)
   )`,
  `CREATE INDEX IF NOT EXISTS ${t('vote_totals')} ON ${t('votes')} (room, poll, choice)`,
  `CREATE TABLE IF NOT EXISTS ${t('rate_windows')} (
     key text PRIMARY KEY,
     hits integer NOT NULL DEFAULT 1,
     expires_at timestamptz NOT NULL
   )`,
  `DELETE FROM ${t('sessions')} WHERE expires_at < now()`,
  `DELETE FROM ${t('rate_windows')} WHERE expires_at < now()`,
];

const client = new pg.Client({ connectionString: resolvedUrl, ssl, connectionTimeoutMillis: 10000 });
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
  const { rows } = await client.query(`select count(*)::int as tables from information_schema.tables where table_schema='public' and table_name like '${prefix}%'`);
  console.log(`[db-migrate] schema ready (${rows[0].tables} presentation tables present)`);
} catch (error) {
  console.error('[db-migrate] failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
