import { db } from "@/db";
import { requireDatabase } from "@/lib/server";
import { deckReport } from "@/lib/deck-guard";
import { sql } from "drizzle-orm";
export const dynamic = "force-dynamic";
export async function GET() {
  const started = Date.now();
  try {
    requireDatabase();
    const tablePrefix = process.env.DB_TABLE_PREFIX || 'basilisk_';
    const result = await db.execute(sql`select count(*)::int as tables from information_schema.tables where table_schema='public' and table_name like ${tablePrefix + '%'}`);
    const rows = result.rows as Array<{ tables?: number }>;
    const tables = Number(rows?.[0]?.tables ?? 0);
    const canonical = process.env.PUBLIC_BASE_URL || process.env.RENDER_EXTERNAL_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : null);
    const deck = deckReport();
    const healthy = tables >= 5 && deck.problems.length === 0;
    return Response.json({
      ok: healthy,
      deck,
      service: "rokos-basilisk",
      database: "connected",
      schemaTables: tables,
      schemaReady: tables >= 5,
      latencyMs: Date.now() - started,
      canonicalOrigin: canonical || null,
      runtime: process.env.NODE_ENV,
    }, { status: healthy ? 200 : 503 });
  } catch (error) {
    console.error('[parallax-health]', error instanceof Error ? error.message : error);
    return Response.json({ ok: false, database: "unavailable", latencyMs: Date.now() - started }, { status: 503 });
  }
}
