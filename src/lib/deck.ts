/**
 * The presentation contract.
 *
 * Everything the engine renders comes from a `Deck`. A deck is plain data:
 * no React, no database, no topic-specific logic. To change the presentation
 * you replace the deck — never the engine.
 */

export type Language = 'en' | 'ta';

export type DeckVisual =
  | { type: 'none' }
  | { type: 'statement'; text: string; textTa?: string }
  | { type: 'timeline'; from: string; to: string; fromTa?: string; toTa?: string }
  | { type: 'history'; year: string; steps: string[]; stepsTa?: string[] }
  | { type: 'flow'; from: string; to: string; fromTa?: string; toTa?: string }
  | { type: 'choices'; items: { icon: 'hand' | 'shield' | 'question'; label: string; labelTa?: string }[] }
  | {
      type: 'boxes';
      left: { tag: string; tagTa?: string; amount: string; note: string; noteTa?: string };
      right: { tag: string; tagTa?: string; amount: string; alt?: string; note: string; noteTa?: string };
      arguments: string[];
      argumentsTa?: string[];
    }
  | { type: 'tree'; items: { title: string; titleTa?: string; note: string; noteTa?: string }[] }
  | { type: 'pair'; left: string; right: string; leftTa?: string; rightTa?: string };

export type DeckMeta = {
  /** Stable identifier, also used to pick the deck (NEXT_PUBLIC_DECK). */
  id: string;
  title: string;
  /** Two-line hero title on the opening scene and the landing page. */
  heroLine1: string;
  heroLine2: string;
  subtitle: string;
  taSubtitle?: string;
  tagline: string;
  duration: string;
  /** Backdrop for the opening scene (and the landing page hero). */
  openingImage: string;
  /** Optional image used by the closing fade. Defaults to the last act image. */
  closingImage?: string;
};

export type DeckAct = {
  roman: string;
  name: string;
  image: string;
  color: string;
  description: string;
  /** Derived from the scenes; do not edit by hand. */
  start: number;
  end: number;
};

export type DeckScene = {
  id: number;
  /** Index into deck.acts (0-based). */
  act: number;
  title: string;
  ta: string;
  line: string;
  taLine: string;
  kind: string;
  /** Poll id shown on this scene, if any. */
  poll?: number;
  visual?: DeckVisual;
  tone?: 'default' | 'scan' | 'warm';
  layout?: 'default' | 'compact';
  /** Derived: first scene. */
  opening?: boolean;
  /** Derived: last scene. */
  closing?: boolean;
};

export type DeckPoll = {
  /** Must be 1..N with no gaps. */
  id: number;
  title: string;
  question: string;
  options: string[];
  ta: string;
  taOptions: string[];
};

export type DeckNote = {
  cue: string;
  tamil: string;
  script: string;
  after?: string;
  source?: string;
  url?: string;
};

export type Deck = {
  meta: DeckMeta;
  acts: DeckAct[];
  scenes: DeckScene[];
  polls: DeckPoll[];
};

export const pad = (n: number) => String(n).padStart(2, '0');

/* ---------- shared runtime types (backend + client) ---------- */

export type Phase = 'INTRO' | 'PRESENTING' | 'PAUSED' | 'POLL_OPEN' | 'POLL_CLOSED' | 'PRESENTATION_ENDED';

export type PollResult = {
  id: number;
  generation: number;
  counts: number[];
  total: number;
  openedAt: string | null;
  closedAt: string | null;
};

export type RoomState = {
  code: string;
  slide: number;
  phase: Phase;
  activePoll: number | null;
  resultsVisible: boolean;
  fallback: boolean;
  language: Language;
  audioEnabled: boolean;
  audioVolume: number;
  resumePhase: Phase | null;
  publicBaseUrl: string | null;
  fullscreenRequest: number;
  revision: number;
  polls: PollResult[];
  audienceUrl: string | null;
};

/** Structural checks every deck must pass. Returns human-readable problems. */
export function deckProblems(deck: Deck, notes: DeckNote[]): string[] {
  const problems: string[] = [];
  const { scenes, acts, polls, meta } = deck;
  if (!meta.title || !meta.heroLine1) problems.push('meta.title and meta.heroLine1 are required.');
  if (!scenes.length) problems.push('deck.scenes is empty.');
  if (!acts.length) problems.push('deck.acts is empty.');

  scenes.forEach((scene, index) => {
    if (scene.id !== index + 1) problems.push(`scene #${index + 1} has id ${scene.id}; ids must run 1,2,3… with no gaps.`);
    if (scene.act < 0 || scene.act >= acts.length) problems.push(`scene ${scene.id} points at act ${scene.act}, which does not exist.`);
    if (!scene.title || !scene.line) problems.push(`scene ${scene.id} needs a title and a line.`);
    if (scene.poll !== undefined && (scene.poll < 1 || scene.poll > polls.length)) {
      problems.push(`scene ${scene.id} references poll ${scene.poll}, which does not exist.`);
    }
  });

  polls.forEach((poll, index) => {
    if (poll.id !== index + 1) problems.push(`poll #${index + 1} has id ${poll.id}; ids must run 1,2,3… with no gaps.`);
    if (!poll.question) problems.push(`poll ${poll.id} needs a question.`);
    if (!poll.options || poll.options.length < 2) problems.push(`poll ${poll.id} needs at least two options.`);
    if (poll.taOptions && poll.taOptions.length !== poll.options.length) problems.push(`poll ${poll.id}: Tamil options must match the English option count.`);
  });

  if (notes.length !== scenes.length) problems.push(`notes has ${notes.length} entries but the deck has ${scenes.length} scenes.`);
  notes.forEach((note, index) => { if (!note.script) problems.push(`note ${index + 1} needs a script.`); });

  const used = new Set(scenes.map(s => s.poll).filter(Boolean) as number[]);
  polls.forEach(poll => { if (!used.has(poll.id)) problems.push(`poll ${poll.id} is never shown on a scene.`); });

  return problems;
}
