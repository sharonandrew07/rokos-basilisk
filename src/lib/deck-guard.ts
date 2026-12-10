import 'server-only';
import { deck, deckId } from '@/content';
import { notes } from '@/content/notes';
import { deckProblems } from '@/lib/deck';

let cached: { problems: string[]; checkedAt: number } | null = null;

/** Validates the active deck once per process. */
export function deckReport() {
  if (!cached) cached = { problems: deckProblems(deck, notes), checkedAt: Date.now() };
  return {
    id: deckId,
    title: deck.meta.title,
    acts: deck.acts.length,
    scenes: deck.scenes.length,
    polls: deck.polls.length,
    notes: notes.length,
    problems: cached.problems,
  };
}

export function logDeckReport() {
  const report = deckReport();
  if (report.problems.length) {
    console.error(`[deck] "${report.id}" has ${report.problems.length} problem(s):`);
    for (const problem of report.problems) console.error(`[deck]   - ${problem}`);
  } else {
    console.log(`[deck] "${report.id}" ready — ${report.scenes} scenes, ${report.polls} polls, ${report.notes} notes`);
  }
  return report;
}
