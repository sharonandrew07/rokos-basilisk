import { NextRequest } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { events, pollRuns, votes } from '@/db/schema';
import { polls } from '@/lib/content';
import { requireDatabase, ApiError, body, codeOf, cookieOptions, fail, hash, json, token } from '@/lib/server';
export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) {
  try {
    requireDatabase();
    const room = codeOf(req.nextUrl.searchParams.get('room'));
    const [event] = await db.select({ code: events.code }).from(events).where(eq(events.code, room)); if (!event) throw new ApiError(404, 'Event not found. Check your event code.');
    const previous = req.cookies.get('px_audience')?.value;
    const key = previous && /^[a-f0-9]{64}$/.test(previous) ? previous : token();
    const poll = Number(req.nextUrl.searchParams.get('poll'));
    let voted = false;
    if (Number.isInteger(poll) && poll >= 1 && poll <= 6) { const rows = await db.select({ poll: votes.poll }).from(votes).where(and(eq(votes.room, room), eq(votes.poll, poll), eq(votes.voterHash, hash(`${room}:${poll}:${key}`)))).limit(1); voted = rows.length > 0; }
    const res = json({ room, voted, poll }); if (key !== previous) res.cookies.set('px_audience', key, cookieOptions(req)); return res;
  } catch (e) { return fail(e); }
}
export async function POST(req: NextRequest) {
  try {
    requireDatabase(); const d = await body(req), room = codeOf(d.room), poll = d.poll, choice = d.choice;
    if (typeof poll !== 'number' || !Number.isInteger(poll) || poll < 1 || poll > 6 || typeof choice !== 'number' || !Number.isInteger(choice) || choice < 0 || choice >= polls[poll - 1].options.length) throw new ApiError(400, 'Select one of the available answers.');
    const key = req.cookies.get('px_audience')?.value; if (!key || !/^[a-f0-9]{64}$/.test(key)) throw new ApiError(401, 'Allow session cookies, then rejoin the event to vote.');
    await db.transaction(async tx => {
      const [r] = await tx.select({ phase: events.phase, active: events.activePoll, fallback: events.fallback }).from(events).where(eq(events.code, room)).for('share');
      if (!r || r.phase !== 'POLL_OPEN' || r.active !== poll || r.fallback) throw new ApiError(409, 'This poll is closed. Your response was not submitted.');
      const [run] = await tx.select({ generation: pollRuns.generation }).from(pollRuns).where(and(eq(pollRuns.room, room), eq(pollRuns.poll, poll)));
      if (d.generation !== run?.generation) throw new ApiError(409, 'This poll has been reset. Please select an answer again.');
      const inserted = await tx.insert(votes).values({ room, poll, choice, voterHash: hash(`${room}:${poll}:${key}`) }).onConflictDoNothing().returning({ poll: votes.poll });
      if (!inserted.length) throw new ApiError(409, 'Your vote has already been recorded for this poll.');
    }); return json({ accepted: true, poll }, 201);
  } catch (e) { return fail(e); }
}
