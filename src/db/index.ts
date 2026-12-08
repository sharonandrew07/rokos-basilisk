import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

let isLocalDatabase = false;
try {
  const host = new URL(databaseUrl).hostname;
  isLocalDatabase = host === "localhost" || host === "127.0.0.1" || host === "postgres";
} catch {
  // Connection parsing is left to pg for provider-specific DSN formats.
}

const globalForDb = globalThis as typeof globalThis & {
  __parallaxPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__parallaxPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl,
    max: Number(process.env.DATABASE_POOL_MAX || 10),
    ssl: isLocalDatabase
      ? undefined
      : { rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== "false" },
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__parallaxPostgresqlPool = pool;
}

export const db = drizzle(pool);
