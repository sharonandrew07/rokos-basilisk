/**
 * Deck registry — this repository presents exactly one topic.
 * Edit src/content/decks/ai-learning.ts (and its notes) to change the workshop.
 */
import type { Deck } from '../lib/deck';
import { aiLearningDeck } from './decks/ai-learning';

export const deckId = 'ai-learning';
export const deck: Deck = aiLearningDeck;

export const { acts, scenes, polls } = deck;

export { pad } from '../lib/deck';
export type {
  Deck, DeckAct, DeckMeta, DeckNote, DeckPoll, DeckScene, DeckVisual,
  Language, Phase, PollResult, RoomState,
} from '../lib/deck';
