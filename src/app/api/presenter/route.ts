import { NextRequest } from 'next/server';
import { randomInt } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { events, presenterSessions, pollRuns } from '@/db/schema';
import { requireDatabase, ApiError, body, checkPassword, codeOf, cookieOptions, fail, hash, json, limit, makePassword, presenterToken, session, sessionLifetimeMs, token } from '@/lib/server';
import { notes } from '@/content/notes';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try { requireDatabase(); const room = await session(req); return json(room ? { room, notes, authenticated: true } : { room: null, authenticated: false }); } catch (e) { return fail(e); }
}

export async function POST(req: NextRequest) {
  try {
    requireDatabase(); const data = await body(req);
    if (data.action === 'logout') {
      const t = presenterToken(req);
      if (t) await db.delete(presenterSessions).where(eq(presenterSessions.tokenHash, hash(t)));
      const res = json({ ok: true }); res.cookies.delete('px_presenter'); return res;
    }
    const password = data.password;
    if (typeof password !== 'string' || password.length > 160 || password.length < 10) throw new ApiError(400, 'Use a passphrase between 10 and 160 characters.');
    let code: string;
    if (data.action === 'create') {
      await limit(req, 'create', 8, 60 * 60 * 1000);
      const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; code = Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('');
      const passwordHash = await makePassword(password);
      await db.transaction(async tx => { await tx.insert(events).values({ code, passwordHash }); await tx.insert(pollRuns).values(Array.from({ length: 6 }, (_, i) => ({ room: code, poll: i + 1 }))); });
    } else if (data.action === 'login') {
      code = codeOf(data.room); await limit(req, `login:${code}`, 12, 10 * 60 * 1000);
      const [r] = await db.select({ passwordHash: events.passwordHash }).from(events).where(eq(events.code, code));
      if (!r || !await checkPassword(password, r.passwordHash)) throw new ApiError(401, 'The event code or passphrase is incorrect.');
    } else throw new ApiError(400, 'Unknown presenter action.');

    const key = token();
    const expiresAt = new Date(Date.now() + sessionLifetimeMs);
    await db.insert(presenterSessions).values({ room: code, tokenHash: hash(key), expiresAt });
    // The token is returned so the tablet can restore the console after a refresh,
    // even if a hosting proxy rewrites or drops the session cookie.
    const res = json({ room: code, notes, token: key, expiresAt: expiresAt.toISOString() });
    res.cookies.set('px_presenter', key, { ...cookieOptions(req), expires: expiresAt });
    return res;
  } catch (e) { return fail(e); }
}
