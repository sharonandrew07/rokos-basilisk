import 'server-only';
import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { NextRequest, NextResponse } from 'next/server';
import { and, eq, gt, count, sql } from 'drizzle-orm';
import { db } from '@/db';
import { events, presenterSessions, pollRuns, votes, rateWindows } from '@/db/schema';
import { polls, type RoomState, type Phase, type Language } from './content';
const derive = promisify(scrypt);
export const hash = (v: string) => createHash('sha256').update(v).digest('hex');
export const token = () => randomBytes(32).toString('hex');
export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }
export function requireDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new ApiError(503, 'This server has no database configured. Set DATABASE_URL in the hosting environment and redeploy.');
  }
}
export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
export function fail(e: unknown) {
  if (e instanceof ApiError) return json({ error: e.message }, e.status);
  const detail = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
  console.error('[parallax-api]', detail);
  return json({ error: 'The server could not complete that request. Please try again. If it continues, check /api/health.' }, 503);
}
export function codeOf(value: unknown) { const code = typeof value === 'string' ? value.toUpperCase().trim() : ''; if (!/^[A-Z2-9]{6}$/.test(code)) throw new ApiError(400, 'Enter the six-character event code shown by your presenter.'); return code; }
function canonicalHosts(): string[] {
  const hosts: string[] = [];
  for (const raw of [process.env.PUBLIC_BASE_URL, process.env.RENDER_EXTERNAL_URL]) {
    if (!raw) continue;
    try { hosts.push(new URL(raw).host); } catch { /* ignore malformed configuration */ }
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) hosts.push(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  return hosts;
}
export async function body(req: NextRequest): Promise<Record<string, unknown>> {
  const origin = req.headers.get('origin');
  if (origin) {
    let host = '';
    try { host = new URL(origin).host; } catch { throw new ApiError(403, 'This request is not allowed.'); }
    const allowed = [req.headers.get('host'), req.headers.get('x-forwarded-host')?.split(',')[0].trim(), req.nextUrl.host, ...canonicalHosts()];
    if (!allowed.includes(host)) throw new ApiError(403, 'This request came from a different site. Open the console from your public presentation address and try again.');
  }
  if (!req.headers.get('content-type')?.includes('application/json')) throw new ApiError(415, 'A JSON request is required.');
  if (Number(req.headers.get('content-length')) > 4096) throw new ApiError(413, 'Request is too large.');
  const raw = await req.text(); if (raw.length > 4096) throw new ApiError(413, 'Request is too large.');
  try { const data = JSON.parse(raw); if (!data || Array.isArray(data) || typeof data !== 'object') throw Error(); return data; } catch { throw new ApiError(400, 'Invalid request.'); }
}
function publicHost(req: NextRequest): string {
  return req.headers.get('x-forwarded-host')?.split(',')[0].trim() || req.headers.get('host')?.trim() || req.nextUrl.host;
}
function publicProtocol(req: NextRequest, host = publicHost(req)): 'https' | 'http' {
  const forwarded = req.headers.get('x-forwarded-proto')?.split(',')[0].trim();
  if (forwarded === 'https' || req.nextUrl.protocol === 'https:') return 'https';
  // These no-account tunnel edges terminate TLS but forward X-Forwarded-Proto: http.
  if (/(^|\.)(app\.lhr\.life|lhr\.life|trycloudflare\.com)$/i.test(host)) return 'https';
  return 'http';
}
export function cookieOptions(req: NextRequest) { return { httpOnly: true, sameSite: 'lax' as const, secure: publicProtocol(req) === 'https', path: '/' }; }
export async function limit(req: NextRequest, scope: string, max: number, ms: number) {
  const ip = req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0] || 'local';
  const key = hash(scope + ':' + ip), expiresAt = new Date(Date.now() + ms);
  const [row] = await db.insert(rateWindows).values({ key, expiresAt }).onConflictDoUpdate({ target: rateWindows.key, set: {
    hits: sql`case when ${rateWindows.expiresAt} < now() then 1 else ${rateWindows.hits} + 1 end`,
    expiresAt: sql`case when ${rateWindows.expiresAt} < now() then ${expiresAt.toISOString()}::timestamptz else ${rateWindows.expiresAt} end`,
  } }).returning({ hits: rateWindows.hits });
  if (row.hits > max) throw new ApiError(429, 'Too many attempts. Please wait before trying again.');
}
export async function makePassword(value: string) { const salt = randomBytes(16).toString('hex'); return salt + ':' + ((await derive(value, salt, 64)) as Buffer).toString('hex'); }
export async function checkPassword(value: string, stored: string) {
  try {
    const [salt, key] = String(stored || '').split(':');
    if (!salt || !/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(key || '')) return false;
    const candidate = await derive(value, salt, 64) as Buffer;
    const expected = Buffer.from(key, 'hex');
    return candidate.length === expected.length && timingSafeEqual(candidate, expected);
  } catch (e) {
    console.error('[parallax-auth] verification failed:', e instanceof Error ? e.message : e);
    return false;
  }
}
export function presenterToken(req: NextRequest): string | null {
  const bearer = req.headers.get('authorization');
  const fromHeader = bearer?.startsWith('Bearer ') ? bearer.slice(7).trim() : '';
  const candidate = fromHeader || req.cookies.get('px_presenter')?.value || '';
  return /^[a-f0-9]{64}$/.test(candidate) ? candidate : null;
}
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
export async function session(req: NextRequest) {
  const t = presenterToken(req);
  if (!t) return null;
  const [s] = await db.select({ room: presenterSessions.room, expiresAt: presenterSessions.expiresAt })
    .from(presenterSessions).where(eq(presenterSessions.tokenHash, hash(t)));
  if (!s) return null;
  if (s.expiresAt.getTime() <= Date.now()) {
    await db.delete(presenterSessions).where(eq(presenterSessions.tokenHash, hash(t)));
    return null;
  }
  // Sliding expiry: an actively used console never expires mid-presentation.
  const extended = new Date(Date.now() + SESSION_MS);
  if (s.expiresAt.getTime() - Date.now() < SESSION_MS - 60_000) {
    await db.update(presenterSessions).set({ expiresAt: extended }).where(eq(presenterSessions.tokenHash, hash(t)));
  }
  return s.room;
}
export const sessionLifetimeMs = SESSION_MS;
export async function authorize(req: NextRequest, room: string) {
  if (await session(req) !== room) {
    throw new ApiError(401, 'Your presenter session ended. Re-enter this event passphrase to reconnect. Slides, polls and votes are safe.');
  }
}
const roomOrigins = new Map<string, string>();
function requestOrigin(req?: NextRequest): string | null {
  if (!req) return null;
  const host = publicHost(req);
  if (!host) return null;
  return `${publicProtocol(req, host)}://${host}`;
}
export function normalizePublicOrigin(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw new ApiError(400, 'Enter your public HTTPS site address, for example https://roko.example.com');
  let url: URL;
  try { url = new URL(value.trim()); } catch { throw new ApiError(400, 'That is not a valid web address. Include https:// and the full domain.'); }
  if (url.protocol !== 'https:') throw new ApiError(400, 'The public address must start with https:// so phones can trust the QR link.');
  if (url.username || url.password) throw new ApiError(400, 'Do not include a username or password in the public address.');
  if (url.search || url.hash) throw new ApiError(400, 'Enter only the site address, with no query string or fragment.');
  const path = url.pathname.replace(/\/+$/, '');
  return url.origin + path;
}
export function audienceUrl(room: string, req?: NextRequest, stored?: string | null) {
  const vercelProduction = process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : '';
  const candidates = [
    stored || '',
    process.env.PUBLIC_BASE_URL || '',
    process.env.RENDER_EXTERNAL_URL || '',
    vercelProduction,
    requestOrigin(req) || '',
    roomOrigins.get(room) || '',
  ];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const url = new URL(candidate);
      if (url.protocol !== 'https:' || url.username || url.password) continue;
      if (/(^localhost$|\.local$|\.e2b\.app$|^127\.|^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[01])\.)/.test(url.hostname)) continue;
      const origin = url.origin;
      roomOrigins.set(room, origin);
      return `${origin}/audience?room=${room}`;
    } catch { /* Try the next production-origin source. */ }
  }
  return null;
}
export async function snapshot(code: string, req?: NextRequest): Promise<RoomState> {
  requireDatabase();
  return db.transaction(async tx => {
    const [r] = await tx.select({ code: events.code, slide: events.slide, phase: events.phase, activePoll: events.activePoll, resultsVisible: events.resultsVisible, fallback: events.fallback, language: events.language, audioEnabled: events.audioEnabled, audioVolume: events.audioVolume, resumePhase: events.resumePhase, publicBaseUrl: events.publicBaseUrl, fullscreenRequest: events.fullscreenRequest, revision: events.revision }).from(events).where(eq(events.code, code));
    if (!r) throw new ApiError(404, 'Event not found. Check the code with your presenter.');
    if (req) { const origin = requestOrigin(req); if (origin) roomOrigins.set(code, origin); }
    const runs = await tx.select().from(pollRuns).where(eq(pollRuns.room, code));
    const rows = await tx.select({ poll: votes.poll, choice: votes.choice, n: count() }).from(votes).where(eq(votes.room, code)).groupBy(votes.poll, votes.choice);
    return { ...r, phase: r.phase as Phase, language: r.language as Language, resumePhase: (r.resumePhase as Phase | null) ?? null, audienceUrl: audienceUrl(code, req, r.publicBaseUrl), polls: polls.map(p => {
      const run = runs.find(x => x.poll === p.id); const counts = p.options.map((_, i) => Number(rows.find(x => x.poll === p.id && x.choice === i)?.n || 0));
      return { id: p.id, generation: run?.generation || 0, counts, total: counts.reduce((a, b) => a + b, 0), openedAt: run?.openedAt?.toISOString() || null, closedAt: run?.closedAt?.toISOString() || null };
    }) };
  }, { isolationLevel: 'repeatable read', accessMode: 'read only' });
}
