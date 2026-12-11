/**
 * Deck registry — the single switch that decides which presentation is live.
 *
 * Default: roko. To publish a different deck, either
 *   1. set NEXT_PUBLIC_DECK=<deck id> in the hosting environment and redeploy, or
 *   2. change the fallback id below.
 */
import type { Deck } from '../lib/deck';
import { rokoDeck } from './decks/roko';
import { sampleDeck } from './decks/sample';

const decks: Record<string, Deck> = { roko: rokoDeck, sample: sampleDeck };

export const deckId = process.env.NEXT_PUBLIC_DECK || 'roko';
export const deck: Deck = decks[deckId] ?? rokoDeck;

export const { acts, scenes, polls } = deck;

export { pad } from '../lib/deck';
export type {
  Deck, DeckAct, DeckMeta, DeckNote, DeckPoll, DeckScene, DeckVisual,
  Language, Phase, PollResult, RoomState,
} from '../lib/deck';
