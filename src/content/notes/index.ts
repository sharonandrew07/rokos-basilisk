import 'server-only';
import type { DeckNote } from '../../lib/deck';
import { deckId } from '../index';
import { notes as roko } from './roko';
import { notes as sample } from './sample';

const byDeck: Record<string, DeckNote[]> = { roko, sample };

/** Speaker notes for the active deck. Never bundled into the browser. */
export const notes: DeckNote[] = byDeck[deckId] ?? roko;
export type { DeckNote as SpeakerNote } from '../../lib/deck';
