import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// DATABASE_URL is a runtime secret. Hosting providers run `next build` before
// runtime environment variables exist, so this module must never throw at
// import time — the check happens when a request actually needs the database.
const databaseUrl = process.env.DATABASE_URL;

export function assertDatabaseConfigured(): void {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. Add it in the hosting environment (Render → Environment).");
  }
}

/**
 * TLS policy that matches how managed Postgres providers actually behave:
 *  - local development / docker-compose hosts: no TLS
 *  - Render private-network hosts (*.internal): no TLS (traffic is already isolated)
 *  - `sslmode=require` / `no-verify`: encrypt but do not verify the certificate
 *    (this is libpq's own definition and what Neon/Supabase/Render external URLs use)
 *  - `sslmode=verify-ca` / `verify-full`: verify the certificate
 *  - DATABASE_SSL_REJECT_UNAUTHORIZED explicitly overrides the above
 */
export function sslForConnection(connectionString: string): false | { rejectUnauthorized: boolean } {
  if (process.env.DATABASE_SSL === "false") return false;
  let host = "";
  let mode = "";
  try {
    const url = new URL(connectionString);
    host = url.hostname.toLowerCase();
    mode = (url.searchParams.get("sslmode") || "").toLowerCase();
  } catch {
    // Non-URL DSNs are handled by pg itself.
  }
  const local = !host || host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "postgres";
  if (local || mode === "disable") return false;
  if (host.endsWith(".internal")) return false;
  const override = process.env.DATABASE_SSL_REJECT_UNAUTHORIZED;
  const verify = override !== undefined
    ? override !== "false"
    : mode === "verify-ca" || mode === "verify-full";
  return { rejectUnauthorized: verify };
}

const globalForDb = globalThis as typeof globalThis & {
  __parallaxPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__parallaxPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl ?? "",
    max: Number(process.env.DATABASE_POOL_MAX || 10),
    ssl: databaseUrl ? sslForConnection(databaseUrl) : undefined,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__parallaxPostgresqlPool = pool;
}

export const db = drizzle(pool);
