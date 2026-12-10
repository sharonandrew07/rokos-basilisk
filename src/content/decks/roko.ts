/**
 * DECK: Roko's Basilisk
 *
 * This file is the whole presentation: story, slides, visuals, polls.
 * The engine (components, API, database) never mentions this topic.
 * See CONTENT-GUIDE.md for how to replace it with a new topic.
 */
import type { Deck, DeckAct, DeckPoll, DeckScene, DeckVisual } from '../../lib/deck';

const acts: DeckAct[] = [
  { roman: 'I', name: 'The Question', start: 1, end: 3, image: '/images/act-question.jpg', color: '#76dded', description: 'An intelligence that does not exist. A question that does.' },
  { roman: 'II', name: 'The Basilisk', start: 4, end: 8, image: '/images/act-basilisk.jpg', color: '#ba9cf6', description: 'An internet thought experiment, a prediction, and a choice.' },
  { roman: 'III', name: 'The Paradox', start: 9, end: 11, image: '/images/act-paradox.jpg', color: '#65d6e5', description: 'Put the logic of a hypothetical threat to the test.' },
  { roman: 'IV', name: 'Beyond the Basilisk', start: 12, end: 14, image: '/images/act-beyond.jpg', color: '#d7a3eb', description: 'Explore the difference between intelligence and wisdom.' },
  { roman: 'V', name: 'The Conclusion', start: 15, end: 15, image: '/images/act-conclusion.jpg', color: '#eab389', description: 'The future is not a verdict. It is a choice.' },
];
const scenes: DeckScene[] = [
  { id: 1, act: 0, title: 'Roko’s Basilisk', ta: 'ரோகோவின் பாசிலிஸ்க்', line: 'What if the future could judge the past?', taLine: 'எதிர்காலம் கடந்த காலத்தைத் தீர்மானித்தால்?', kind: 'Opening scene', poll: 0 },
  { id: 2, act: 0, title: 'Imagine a future intelligence.', ta: 'எதிர்கால நுண்ணறிவைக் கற்பனை செய்யுங்கள்.', line: 'Not just faster answers. An entirely different scale of intelligence.', taLine: 'வேகமான பதில்கள் மட்டுமல்ல. மனிதனை மிஞ்சும் நுண்ணறிவு.', kind: 'The premise', poll: 0 },
  { id: 3, act: 0, title: 'Would you support it?', ta: 'நீங்கள் ஆதரிப்பீர்களா?', line: 'A remarkable possibility. A very human decision.', taLine: 'ஒரு புதிய சாத்தியம். மனிதர்கள் எடுக்கும் முடிவு.', kind: 'Audience poll', poll: 1 },
  { id: 4, act: 1, title: 'An idea born online.', ta: 'இணையத்தில் பிறந்த ஓர் எண்ணம்.', line: '23 July 2010 · LessWrong', taLine: '23 ஜூலை 2010 · LessWrong', kind: 'The origin', poll: 0 },
  { id: 5, act: 1, title: 'What is Roko’s Basilisk?', ta: 'ரோகோவின் பாசிலிஸ்க் என்றால் என்ன?', line: 'Could an imagined future threat change a decision today?', taLine: 'கற்பனையான எதிர்கால அச்சுறுத்தல் இன்றைய முடிவை மாற்றுமா?', kind: 'Thought experiment', poll: 0 },
  { id: 6, act: 1, title: 'The choice.', ta: 'உங்கள் தேர்வு.', line: 'Three ways to respond to a hypothetical threat.', taLine: 'கற்பனையான அச்சுறுத்தலுக்கு மூன்று அணுகுமுறைகள்.', kind: 'Decision point', poll: 0 },
  { id: 7, act: 1, title: 'Newcomb’s paradox.', ta: 'நியூகோம்பின் முரண்பாடு.', line: 'Two boxes. One prediction. What do you take?', taLine: 'இரண்டு பெட்டிகள். ஒரு கணிப்பு. உங்கள் தேர்வு என்ன?', kind: 'Decision theory', poll: 0 },
  { id: 8, act: 1, title: 'Would you help create it?', ta: 'அதை உருவாக்க உதவுவீர்களா?', line: 'Is cooperation a choice if it begins with a threat?', taLine: 'அச்சுறுத்தலால் ஒத்துழைப்பது உண்மையான தேர்வா?', kind: 'Audience poll', poll: 2 },
  { id: 9, act: 2, title: 'Can the future influence the present?', ta: 'எதிர்காலம் நிகழ்காலத்தைப் பாதிக்குமா?', line: 'Preparing for a possibility is not the same as fearing it.', taLine: 'தயாராக இருப்பதும் பயப்படுவதும் ஒன்றல்ல.', kind: 'Audience poll', poll: 3 },
  { id: 10, act: 2, title: 'Is punishment even rational?', ta: 'தண்டனை தருவது தர்க்கரீதியானதா?', line: 'What does punishment actually achieve?', taLine: 'தண்டனையால் உண்மையில் என்ன கிடைக்கும்?', kind: 'Question the premise', poll: 0 },
  { id: 11, act: 2, title: 'Is punishment fair?', ta: 'தண்டிப்பது நியாயமா?', line: 'What is possible is not always what is right.', taLine: 'செய்ய முடியும் என்பதாலேயே அது சரியாகிவிடாது.', kind: 'Audience poll', poll: 4 },
  { id: 12, act: 3, title: 'Intelligence is not understanding.', ta: 'நுண்ணறிவும் புரிதலும் ஒன்றல்ல.', line: 'Capability tells us what a system can do. Values tell us what it should do.', taLine: 'திறன் என்ன செய்ய முடியும் எனக் காட்டும். மதிப்புகள் என்ன செய்ய வேண்டும் என வழிகாட்டும்.', kind: 'Human values', poll: 0 },
  { id: 13, act: 3, title: 'What would make you trust AI?', ta: 'AI மீது நம்பிக்கை வர என்ன தேவை?', line: 'Intelligence alone is not a reason to trust.', taLine: 'நுண்ணறிவு மட்டுமே நம்பிக்கைக்கான காரணம் அல்ல.', kind: 'Audience poll', poll: 5 },
  { id: 14, act: 3, title: 'Has your opinion changed?', ta: 'உங்கள் கருத்து மாறியிருக்கிறதா?', line: 'Return to the question. See it with different eyes.', taLine: 'அதே கேள்வியைப் புதிய பார்வையில் பாருங்கள்.', kind: 'Reflection poll', poll: 6 },
  { id: 15, act: 4, title: 'The future is still ours to create.', ta: 'எதிர்காலத்தை உருவாக்குவது நாம்தான்.', line: 'We are the ones making the choices that lead toward it.', taLine: 'எதிர்காலத்திற்கான பாதையை நமது தேர்வுகள்தான் உருவாக்குகின்றன.', kind: 'Closing scene', poll: 0 },
];
const polls: DeckPoll[] = [
  { id: 1, title: 'The first instinct', question: 'If humans could create an AI much smarter than us, would you support it?', options: ['Yes, it could solve many problems', 'No, it could become dangerous', 'I’m not sure yet'], ta: 'மனிதர்களை விட மிகவும் புத்திசாலியான AI-ஐ உருவாக்க முடிந்தால், நீங்கள் ஆதரிப்பீர்களா?', taOptions: ['ஆம், அது பல பிரச்சினைகளைத் தீர்க்கும்', 'இல்லை, அது ஆபத்தாக மாறலாம்', 'இன்னும் உறுதியாகத் தெரியவில்லை'] },
  { id: 2, title: 'Cooperation or fear', question: 'If a future superintelligent AI could punish people who didn’t help create it, would you help?', options: ['Yes, better safe than sorry', 'No, I wouldn’t obey a threat', 'I need to know if the threat is actually possible'], ta: 'தன்னை உருவாக்க உதவாதவர்களை எதிர்கால AI தண்டிக்க முடியும் என்றால், நீங்கள் உதவுவீர்களா?', taOptions: ['ஆம், பாதுகாப்பாக இருப்பதே நல்லது', 'இல்லை, மிரட்டலுக்குப் பணிய மாட்டேன்', 'அந்த அச்சுறுத்தல் உண்மையில் சாத்தியமா என அறிய வேண்டும்'] },
  { id: 3, title: 'Future influence', question: 'Should a threat from a future that hasn’t happened yet influence the decisions we make today?', options: ['Yes, if the consequences could be serious', 'No, we shouldn’t live in fear of possibilities', 'It depends on how realistic the threat is'], ta: 'இன்னும் நிகழாத எதிர்காலத்தின் அச்சுறுத்தல் இன்றைய முடிவுகளைப் பாதிக்க வேண்டுமா?', taOptions: ['ஆம், விளைவுகள் தீவிரமாக இருக்கலாம் என்றால்', 'இல்லை, சாத்தியங்களை நினைத்துப் பயந்து வாழக் கூடாது', 'அச்சுறுத்தல் எவ்வளவு நம்பத்தகுந்தது என்பதைப் பொறுத்தது'] },
  { id: 4, title: 'The ethics of punishment', question: 'If a powerful AI existed in the future, would it be fair to punish people from the past for not helping create it?', options: ['Yes, if they deliberately opposed its creation', 'No, they can’t be punished for something that didn’t exist yet', 'It depends on the situation'], ta: 'எதிர்கால AI-ஐ உருவாக்க உதவாத கடந்தகால மனிதர்களைத் தண்டிப்பது நியாயமா?', taOptions: ['ஆம், அவர்கள் தெரிந்தே எதிர்த்திருந்தால்', 'இல்லை, அப்போது இல்லாத ஒன்றிற்காகத் தண்டிக்கக் கூடாது', 'சூழ்நிலையைப் பொறுத்தது'] },
  { id: 5, title: 'A question of trust', question: 'What would make you trust a superintelligent AI the most?', options: ['It is smarter than humans', 'It understands human needs and values', 'Its decisions are transparent and accountable', 'I wouldn’t trust it just because it’s intelligent'], ta: 'அதிநுண்ணறிவு AI மீது உங்களுக்கு அதிக நம்பிக்கை தருவது எது?', taOptions: ['மனிதர்களை விட அது புத்திசாலி', 'மனிதத் தேவைகளையும் மதிப்புகளையும் புரிந்துகொள்கிறது', 'அதன் முடிவுகள் வெளிப்படையானவை, பொறுப்புடையவை', 'அறிவு மட்டுமே இருப்பதால் நம்ப மாட்டேன்'] },
  { id: 6, title: 'The final reflection', question: 'After hearing about Roko’s Basilisk, has your opinion about AI or the future changed?', options: ['Yes, I see it differently now', 'No, I still think the same way', 'I’m more curious, but still undecided'], ta: 'ரோகோவின் பாசிலிஸ்க் பற்றிக் கேட்ட பின், AI அல்லது எதிர்காலம் குறித்த உங்கள் கருத்து மாறியதா?', taOptions: ['ஆம், இப்போது வேறு விதமாகப் பார்க்கிறேன்', 'இல்லை, என் கருத்து மாறவில்லை', 'ஆர்வம் அதிகரித்துள்ளது, இன்னும் முடிவு செய்யவில்லை'] },
];

/** Topic-specific diagram for each scene. Add or remove freely. */
const VISUALS: Record<number, DeckVisual> = {
  1: { type: 'statement', text: 'A thought experiment. Not a prediction.', textTa: 'ஒரு சிந்தனைச் சோதனை • கணிப்பு அல்ல' },
  2: { type: 'timeline', from: 'TODAY', to: 'A POSSIBLE FUTURE', fromTa: 'இன்று', toTa: 'சாத்தியமான எதிர்காலம்' },
  4: { type: 'history', year: '2010', steps: ['LessWrong', 'A global conversation'], stepsTa: ['LessWrong', 'உலகளாவிய விவாதம்'] },
  5: { type: 'flow', from: 'Imagined threat', to: 'Present choice', fromTa: 'கற்பனை அச்சுறுத்தல்', toTa: 'இன்றைய தேர்வு' },
  6: {
    type: 'choices',
    items: [
      { icon: 'hand', label: 'Cooperate', labelTa: 'ஒத்துழை' },
      { icon: 'shield', label: 'Refuse', labelTa: 'மறு' },
      { icon: 'question', label: 'Question the premise', labelTa: 'கேள்வி கேள்' },
    ],
  },
  7: {
    type: 'boxes',
    left: { tag: 'TRANSPARENT BOX', tagTa: 'திறந்த பெட்டி', amount: '$1,000', note: 'Always inside', noteTa: 'உறுதியான தொகை' },
    right: { tag: 'OPAQUE BOX', tagTa: 'மூடிய பெட்டி', amount: '$1,000,000', alt: '$0', note: 'Already set by the prediction', noteTa: 'கணிப்பால் முன்பே நிர்ணயிக்கப்பட்டது' },
    arguments: ['Both boxes: take the guaranteed extra.', 'One box: trust the accurate prediction.'],
    argumentsTa: ['இரண்டும்: உறுதியான பணத்தையும் எடு.', 'ஒன்று: கணிப்பின் துல்லியத்தை நம்பு.'],
  },
  10: {
    type: 'tree',
    items: [
      { title: 'Punishment', titleTa: 'தண்டனை', note: 'Costs resources. Cannot rewrite the past.', noteTa: 'வளம் செலவாகும்; கடந்த காலம் மாறாது.' },
      { title: 'Cooperation', titleTa: 'ஒத்துழைப்பு', note: 'Can help people in the present.', noteTa: 'மக்களுக்கு இப்போது உதவ முடியும்.' },
    ],
  },
  12: { type: 'pair', left: 'Capability', right: 'Wisdom', leftTa: 'திறமை', rightTa: 'விவேகம்' },
};

/** Optional look-and-feel hints per scene. */
const TONES: Record<number, Pick<DeckScene, 'tone' | 'layout'>> = {
  4: { tone: 'scan' },
  7: { layout: 'compact' },
  15: { tone: 'warm' },
};

const OPENING = 1;
const CLOSING = scenes.length;

const deckScenes: DeckScene[] = scenes.map(scene => ({
  ...scene,
  poll: scene.poll || undefined,
  visual: VISUALS[scene.id] ?? { type: 'none' },
  ...TONES[scene.id],
  opening: scene.id === OPENING,
  closing: scene.id === CLOSING,
}));

const deckActs: DeckAct[] = acts.map((act, index) => {
  const inAct = deckScenes.filter(scene => scene.act === index);
  return { ...act, start: inAct[0]?.id ?? 0, end: inAct[inAct.length - 1]?.id ?? 0 };
});

export const rokoDeck: Deck = {
  meta: {
    id: 'roko',
    title: 'Roko’s Basilisk',
    heroLine1: 'ROKO’S',
    heroLine2: 'BASILISK',
    subtitle: 'What if the future could judge the past?',
    taSubtitle: 'எதிர்காலம் கடந்த காலத்தைத் தீர்மானித்தால்?',
    tagline: 'INTERACTIVE THOUGHT EXPERIMENT',
    duration: '12–15 min',
    openingImage: '/images/basilisk-eye.jpg',
    closingImage: '/images/act-conclusion.jpg',
  },
  acts: deckActs,
  scenes: deckScenes,
  polls,
};
