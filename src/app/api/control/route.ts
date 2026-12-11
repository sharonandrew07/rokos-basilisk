import { NextRequest } from 'next/server';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { events, pollRuns, votes } from '@/db/schema';
import { requireDatabase, ApiError, authorize, body, codeOf, fail, json, normalizePublicOrigin, snapshot } from '@/lib/server';
import { scenes, type Phase } from '@/lib/content';

const resumable: Phase[] = ['PRESENTING', 'POLL_OPEN', 'POLL_CLOSED'];

export async function POST(req: NextRequest) {
  try {
    requireDatabase(); const d = await body(req), code = codeOf(d.room);
    await authorize(req, code);

    await db.transaction(async tx => {
      const [r] = await tx.select().from(events).where(eq(events.code, code)).for('update');
      if (!r) throw new ApiError(404, 'Event not found.');
      if (d.revision !== r.revision) throw new ApiError(409, 'The event changed on another device. Please try your action again.');

      const change: Partial<typeof events.$inferInsert> = { revision: r.revision + 1 };
      const pollWasOpen = r.phase === 'POLL_OPEN' || (r.phase === 'PAUSED' && r.resumePhase === 'POLL_OPEN');
      const close = async () => {
        if (r.activePoll && pollWasOpen) {
          await tx.update(pollRuns).set({ closedAt: new Date() })
            .where(and(eq(pollRuns.room, code), eq(pollRuns.poll, r.activePoll)));
        }
      };
      const p = scenes[r.slide - 1].poll;

      switch (d.action) {
        case 'start':
          if (r.phase !== 'INTRO' && r.phase !== 'PRESENTATION_ENDED') throw new ApiError(409, 'The presentation is already running.');
          change.phase = 'PRESENTING'; change.slide = 1; change.activePoll = null; change.resumePhase = null;
          break;

        case 'pause':
          if (!['PRESENTING', 'POLL_OPEN', 'POLL_CLOSED'].includes(r.phase)) throw new ApiError(409, 'There is no running presentation to pause.');
          change.resumePhase = r.phase as Phase; change.phase = 'PAUSED';
          break;

        case 'resume': {
          if (r.phase !== 'PAUSED') throw new ApiError(409, 'The presentation is not paused.');
          const requested = r.resumePhase as Phase | null;
          change.phase = requested && resumable.includes(requested)
            ? requested
            : (r.activePoll ? 'POLL_CLOSED' : 'PRESENTING');
          change.resumePhase = null;
          break;
        }

        case 'navigate': {
          if (typeof d.slide !== 'number' || !Number.isInteger(d.slide) || d.slide < 1 || d.slide > scenes.length) throw new ApiError(400, `Choose a scene from 1 to ${scenes.length}.`);
          await close();
          change.slide = d.slide; change.phase = 'PRESENTING'; change.activePoll = null; change.resumePhase = null;
          break;
        }

        case 'open':
          if (r.fallback || !p || r.phase === 'PRESENTATION_ENDED' || r.phase === 'POLL_OPEN' || r.phase === 'PAUSED') {
            throw new ApiError(409, 'Choose a poll scene, resume the presentation, and enable live voting first.');
          }
          await tx.update(pollRuns).set({ openedAt: new Date(), closedAt: null })
            .where(and(eq(pollRuns.room, code), eq(pollRuns.poll, p)));
          change.activePoll = p; change.phase = 'POLL_OPEN'; change.resumePhase = null;
          break;

        case 'close':
          if (!pollWasOpen) throw new ApiError(409, 'There is no open poll.');
          await close(); change.phase = 'POLL_CLOSED'; change.resumePhase = null;
          break;

        case 'results':
          if (!r.activePoll || typeof d.visible !== 'boolean') throw new ApiError(400, 'Open a poll before changing its results.');
          change.resultsVisible = d.visible;
          break;

        case 'audio': {
          if (d.enabled !== undefined && typeof d.enabled !== 'boolean') throw new ApiError(400, 'Audio power must be true or false.');
          if (d.volume !== undefined && (typeof d.volume !== 'number' || !Number.isFinite(d.volume) || d.volume < 0 || d.volume > 100)) {
            throw new ApiError(400, 'Volume must be between 0 and 100.');
          }
          if (d.enabled === undefined && d.volume === undefined) throw new ApiError(400, 'No audio change was supplied.');
          if (typeof d.enabled === 'boolean') change.audioEnabled = d.enabled;
          if (typeof d.volume === 'number') change.audioVolume = Math.round(d.volume);
          break;
        }

        case 'reset':
          if (!p || d.confirm !== true || pollWasOpen) throw new ApiError(409, 'Close the poll and confirm its reset first.');
          await tx.delete(votes).where(and(eq(votes.room, code), eq(votes.poll, p)));
          await tx.update(pollRuns).set({ generation: sql`${pollRuns.generation} + 1`, openedAt: null, closedAt: null })
            .where(and(eq(pollRuns.room, code), eq(pollRuns.poll, p)));
          change.activePoll = null; change.phase = 'PRESENTING'; change.resumePhase = null;
          break;

        case 'resetEvent':
          if (d.confirm !== true) throw new ApiError(400, 'Confirm the full presentation reset.');
          await close();
          await tx.delete(votes).where(eq(votes.room, code));
          await tx.update(pollRuns).set({
            generation: sql`${pollRuns.generation} + 1`, openedAt: null, closedAt: null,
          }).where(eq(pollRuns.room, code));
          change.slide = 1; change.phase = 'INTRO'; change.activePoll = null;
          change.resultsVisible = true; change.fallback = false; change.resumePhase = null;
          break;

        case 'fallback':
          if (typeof d.enabled !== 'boolean') throw new ApiError(400, 'Choose a discussion mode.');
          await close(); change.fallback = d.enabled; change.activePoll = null;
          change.phase = 'PRESENTING'; change.resumePhase = null;
          break;

        case 'language':
          if (d.language !== 'en' && d.language !== 'ta') throw new ApiError(400, 'Choose English or Tamil.');
          change.language = d.language;
          break;

        case 'origin': {
          const raw = typeof d.origin === 'string' ? d.origin.trim() : '';
          change.publicBaseUrl = raw ? normalizePublicOrigin(raw) : null;
          break;
        }

        case 'fullscreen':
          change.fullscreenRequest = r.fullscreenRequest + 1;
          break;

        case 'end':
          if (d.confirm !== true) throw new ApiError(400, 'Confirm before ending the presentation.');
          await close(); change.phase = 'PRESENTATION_ENDED'; change.activePoll = null; change.resumePhase = null;
          break;

        default:
          throw new ApiError(400, 'Unknown presentation action.');
      }

      await tx.update(events).set(change).where(eq(events.code, code));
    });

    return json(await snapshot(code, req));
  } catch (e) {
    return fail(e);
  }
}
