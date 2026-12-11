/**
 * TEMPLATE DECK — copy to <your-topic>.ts and fill in.
 * Not registered, so it never affects the live presentation.
 *
 * Rules the validator enforces:
 *  - scene ids run 1,2,3… with no gaps; `act` is a 0-based index into acts
 *  - poll ids run 1,2,3… and every poll is shown on some scene
 *  - notes must have exactly one entry per scene, in the same order
 */
import type { Deck, DeckAct, DeckPoll, DeckScene, DeckVisual } from '../../lib/deck';

const acts: DeckAct[] = [
  { roman: 'I', name: 'Act one', start: 0, end: 0, image: '/images/act-question.jpg', color: '#76dded', description: 'What this act does.' },
  { roman: 'II', name: 'Act two', start: 0, end: 0, image: '/images/act-conclusion.jpg', color: '#eab389', description: 'Where it lands.' },
];

const scenes: DeckScene[] = [
  { id: 1, act: 0, title: 'Opening title', ta: 'திறப்புத் தலைப்பு', line: 'The one sentence that frames the whole talk.', taLine: 'உரையைச் சுருக்கும் ஒரு வரி.', kind: 'Opening scene' },
  { id: 2, act: 0, title: 'The premise', ta: 'அடிப்படை', line: 'What the audience needs to understand first.', taLine: 'முதலில் புரிய வேண்டியது.', kind: 'The premise', poll: 1 },
  { id: 3, act: 1, title: 'Closing thought', ta: 'முடிவுரை', line: 'The line you want them to remember.', taLine: 'நினைவில் நிற்கும் வரி.', kind: 'Closing scene' },
];

const polls: DeckPoll[] = [
  { id: 1, title: 'First instinct', question: 'Your question here?', options: ['Option A', 'Option B', 'Option C'], ta: 'உங்கள் கேள்வி?', taOptions: ['விருப்பம் A', 'விருப்பம் B', 'விருப்பம் C'] },
];

const VISUALS: Record<number, DeckVisual> = {
  1: { type: 'statement', text: 'A framing line under the title.', textTa: 'தலைப்புக்குக் கீழே ஒரு வரி.' },
  3: { type: 'timeline', from: 'TODAY', to: 'WHAT NEXT', fromTa: 'இன்று', toTa: 'அடுத்து' },
};

const deckScenes: DeckScene[] = scenes.map(scene => ({
  ...scene,
  visual: VISUALS[scene.id] ?? { type: 'none' },
  opening: scene.id === 1,
  closing: scene.id === scenes.length,
}));

const deckActs: DeckAct[] = acts.map((act, index) => {
  const inAct = deckScenes.filter(scene => scene.act === index);
  return { ...act, start: inAct[0]?.id ?? 0, end: inAct[inAct.length - 1]?.id ?? 0 };
});

export const templateDeck: Deck = {
  meta: {
    id: 'template',
    title: 'Template title',
    heroLine1: 'TEMPLATE',
    heroLine2: 'TITLE',
    subtitle: 'One sentence that frames the talk.',
    taSubtitle: 'உரையைச் சுருக்கும் ஒரு வரி.',
    tagline: 'INTERACTIVE PRESENTATION',
    duration: '10 min',
    openingImage: '/images/act-question.jpg',
    closingImage: '/images/act-conclusion.jpg',
  },
  acts: deckActs,
  scenes: deckScenes,
  polls,
};
