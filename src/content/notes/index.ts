import 'server-only';
import type { DeckNote } from '../../lib/deck';
import { deckId } from '../index';
import { notes as deckNotes } from './ai-learning';

export const notes: DeckNote[] = deckNotes;
export type { DeckNote as SpeakerNote } from '../../lib/deck';
