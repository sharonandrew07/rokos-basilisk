// Resolve a working PostgreSQL endpoint before the app or migration connects.
//
// Render blueprints hand web services the *private-network* database hostname
// (e.g. `dpg-abc123-a`). That name only resolves when the service and database
// sit in the same region. When it does not resolve, fall back to the public
// hostname for the same database (`dpg-abc123-a.<region>-postgres.render.com`).
//
// Render publishes DNS for every region variant, so resolution alone is not a
// reliable test: each candidate is probed with a real PostgreSQL handshake and
// only accepted when the server actually answers (a wrong host times out).
import pg from 'pg';

const RENDER_REGIONS = ['oregon', 'ohio', 'virginia', 'frankfurt', 'singapore', 'sydney'];
const SHORT_RENDER_HOST = /^dpg-[a-z0-9]+-[a-z]$/i;
// Errors that prove we reached a real PostgreSQL server for this endpoint.
const SERVER_REACHED = new Set(['28P01', '28000', '3D000', '42P04', '42601']);

export function sslForConnection(connectionString) {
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
  if (host.endsWith('.internal')) return false;
  const override = process.env.DATABASE_SSL_REJECT_UNAUTHORIZED;
  const verify = override !== undefined ? override !== 'false' : (mode === 'verify-ca' || mode === 'verify-full');
  return { rejectUnauthorized: verify };
}

async function answers(connectionString) {
  const client = new pg.Client({ connectionString, ssl: sslForConnection(connectionString), connectionTimeoutMillis: 6000 });
  try {
    await client.connect();
    await client.query('select 1');
    return true;
  } catch (error) {
    const code = error && typeof error === 'object' ? error.code : undefined;
    // Auth / database-name errors still prove the server is the right one.
    return typeof code === 'string' && SERVER_REACHED.has(code);
  } finally {
    await client.end().catch(() => {});
  }
}

export async function resolveDatabaseUrl(rawUrl) {
  if (!rawUrl) return rawUrl;
  let url;
  try { url = new URL(rawUrl); } catch { return rawUrl; }
  if (!SHORT_RENDER_HOST.test(url.hostname)) return rawUrl;

  const host = url.hostname;
  const candidates = [rawUrl];
  for (const region of RENDER_REGIONS) {
    const variant = new URL(rawUrl);
    variant.hostname = `${host}.${region}-postgres.render.com`;
    candidates.push(variant.toString());
  }
  for (const candidate of candidates) {
    if (await answers(candidate)) {
      if (candidate !== rawUrl) console.log(`[db] private database host ${host} is unreachable; using public host ${new URL(candidate).hostname}`);
      return candidate;
    }
  }
  console.warn(`[db] no reachable PostgreSQL endpoint found for ${host}; using the configured value`);
  return rawUrl;
}
