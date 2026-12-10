/**
 * DECK: The Attention Economy (sample)
 *
 * A second, completely different topic in 6 scenes and 2 polls.
 * It exists to prove the engine is topic-independent: nothing in
 * src/components, src/app or src/db knows this topic exists.
 * Copy this file to start a new presentation.
 */
import type { Deck, DeckAct, DeckPoll, DeckScene, DeckVisual } from '../../lib/deck';

const acts: DeckAct[] = [
  { roman: 'I', name: 'The Hook', start: 0, end: 0, image: '/images/act-question.jpg', color: '#76dded', description: 'Where your hours actually go.' },
  { roman: 'II', name: 'The Choice', start: 0, end: 0, image: '/images/act-conclusion.jpg', color: '#eab389', description: 'What we do with the time we get back.' },
];

const scenes: DeckScene[] = [
  { id: 1, act: 0, title: 'The Attention Economy', ta: 'கவனப் பொருளாதாரம்', line: 'If the product is free, what exactly are you paying with?', taLine: 'பொருள் இலவசம் என்றால், நீங்கள் எதைக் கொடுக்கிறீர்கள்?', kind: 'Opening scene' },
  { id: 2, act: 0, title: 'Your time is the product.', ta: 'உங்கள் நேரமே பொருள்.', line: 'Every scroll is a transaction you never signed.', taLine: 'ஒவ்வொரு ஸ்க்ரோலும் நீங்கள் அறியாத ஒரு பரிவர்த்தனை.', kind: 'The premise' },
  { id: 3, act: 0, title: 'How many hours did it take?', ta: 'எத்தனை மணி நேரம் போனது?', line: 'Be honest. The number is usually a surprise.', taLine: 'நேர்மையாகச் சொல்லுங்கள். எண்ணிக்கை பெரும்பாலும் ஆச்சரியமாக இருக்கும்.', kind: 'Audience poll', poll: 1 },
  { id: 4, act: 1, title: 'It is not a moral failing.', ta: 'இது தவறு அல்ல.', line: 'These systems are engineered by the best minds alive.', taLine: 'இந்த அமைப்புகள் மிகச் சிறந்த அறிவாளிகளால் வடிவமைக்கப்பட்டவை.', kind: 'Reframe' },
  { id: 5, act: 1, title: 'What would you reclaim?', ta: 'எதை மீட்பீர்கள்?', line: 'One hour a day is 365 hours a year.', taLine: 'ஒரு நாளைக்கு ஒரு மணி நேரம் = ஆண்டுக்கு 365 மணி நேரம்.', kind: 'Audience poll', poll: 2 },
  { id: 6, act: 1, title: 'Attention is the only currency you cannot mint.', ta: 'கவனமே நீங்கள் அச்சிட முடியாத ஒரே நாணயம்.', line: 'Spend it deliberately.', taLine: 'அதை வேண்டுமென்றே செலவழியுங்கள்.', kind: 'Closing scene' },
];

const polls: DeckPoll[] = [
  {
    id: 1,
    title: 'Hours lost',
    question: 'How many hours a day do you think you spend on short-form video?',
    options: ['Less than 1 hour', '1 to 3 hours', 'More than 3 hours'],
    ta: 'குறுகிய வீடியோக்களில் ஒரு நாளைக்கு எத்தனை மணி நேரம் செல்கிறது?',
    taOptions: ['1 மணிக்குக் குறைவு', '1 முதல் 3 மணி', '3 மணிக்கு மேல்'],
  },
  {
    id: 2,
    title: 'What to reclaim',
    question: 'If you won back one hour every day, what would you do with it?',
    options: ['Learn a skill', 'Be with people I love', 'Rest properly', 'I would not give it up'],
    ta: 'ஒரு நாளைக்கு ஒரு மணி நேரம் மீண்டும் கிடைத்தால் என்ன செய்வீர்கள்?',
    taOptions: ['ஒரு திறமை கற்பேன்', 'நேசிப்பவர்களுடன் இருப்பேன்', 'நன்றாக ஓய்வெடுப்பேன்', 'அதை விட மாட்டேன்'],
  },
];

const VISUALS: Record<number, DeckVisual> = {
  1: { type: 'statement', text: 'A social question, not a technical one.', textTa: 'இது சமூகக் கேள்வி, தொழில்நுட்பக் கேள்வி அல்ல.' },
  2: { type: 'flow', from: 'Your attention', to: 'Someone else’s revenue', fromTa: 'உங்கள் கவனம்', toTa: 'பிறரின் வருவாய்' },
  4: { type: 'pair', left: 'Willpower', right: 'Design', leftTa: 'மன உறுதி', rightTa: 'வடிவமைப்பு' },
  6: { type: 'timeline', from: 'TODAY', to: 'ONE YEAR FROM NOW', fromTa: 'இன்று', toTa: 'ஓராண்டுக்குப் பிறகு' },
};

const TONES: Record<number, Pick<DeckScene, 'tone' | 'layout'>> = { 6: { tone: 'warm' } };

const deckScenes: DeckScene[] = scenes.map(scene => ({
  ...scene,
  visual: VISUALS[scene.id] ?? { type: 'none' },
  ...TONES[scene.id],
  opening: scene.id === 1,
  closing: scene.id === scenes.length,
}));

const deckActs: DeckAct[] = acts.map((act, index) => {
  const inAct = deckScenes.filter(scene => scene.act === index);
  return { ...act, start: inAct[0]?.id ?? 0, end: inAct[inAct.length - 1]?.id ?? 0 };
});

export const sampleDeck: Deck = {
  meta: {
    id: 'sample',
    title: 'The Attention Economy',
    heroLine1: 'THE ATTENTION',
    heroLine2: 'ECONOMY',
    subtitle: 'If the product is free, what are you paying with?',
    taSubtitle: 'பொருள் இலவசம் என்றால், நீங்கள் எதைக் கொடுக்கிறீர்கள்?',
    tagline: 'INTERACTIVE SOCIAL EXPERIMENT',
    duration: '6–8 min',
    openingImage: '/images/act-question.jpg',
    closingImage: '/images/act-conclusion.jpg',
  },
  acts: deckActs,
  scenes: deckScenes,
  polls,
};
