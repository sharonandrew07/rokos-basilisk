/**
 * DECK: AI From Zero — an interactive workshop for beginners.
 *
 * Covers: what AI is, how it developed, making posters, building apps and
 * websites with AI, prompt engineering, and beginner-friendly tools.
 * The engine is untouched; this file is the whole workshop.
 */
import type { Deck, DeckAct, DeckPoll, DeckScene, DeckVisual } from '../../lib/deck';

const acts: DeckAct[] = [
  { roman: 'I', name: 'What AI Is', start: 0, end: 0, image: '/images/act-question.jpg', color: '#76dded', description: 'The idea in plain words.' },
  { roman: 'II', name: 'How It Learned', start: 0, end: 0, image: '/images/act-basilisk.jpg', color: '#ba9cf6', description: 'Seventy years, and how machines learn.' },
  { roman: 'III', name: 'Making With AI', start: 0, end: 0, image: '/images/act-beyond.jpg', color: '#65d6e5', description: 'Posters, apps and websites.' },
  { roman: 'IV', name: 'Prompting', start: 0, end: 0, image: '/images/act-paradox.jpg', color: '#d7a3eb', description: 'How to ask so you get something useful.' },
  { roman: 'V', name: 'Conclusion', start: 0, end: 0, image: '/images/act-conclusion.jpg', color: '#eab389', description: 'The tool is yours. The choice is yours.' },
];

const scenes: DeckScene[] = [
  { id: 1, act: 0, title: 'AI, from zero', ta: 'செயற்கை நுண்ணறிவு — ஆரம்பத்திலிருந்து', line: 'You already use it every day. Let us understand what it actually is.', taLine: 'நீங்கள் அதைத் தினமும் பயன்படுத்துகிறீர்கள். அது என்ன என்பதைப் புரிந்துகொள்வோம்.', kind: 'Opening scene' },
  { id: 2, act: 0, title: 'What is artificial intelligence?', ta: 'செயற்கை நுண்ணறிவு என்றால் என்ன?', line: 'Machines doing tasks that used to need a human mind — seeing, reading, deciding, speaking.', taLine: 'மனித மூளை தேவைப்பட்ட பணிகளை இயந்திரங்கள் செய்வது — பார்ப்பது, படிப்பது, முடிவெடுப்பது, பேசுவது.', kind: 'The idea' },
  { id: 3, act: 0, title: 'How often do you already use it?', ta: 'நீங்கள் எவ்வளவு அடிக்கடி பயன்படுத்துகிறீர்கள்?', line: 'Be honest — most people underestimate.', taLine: 'நேர்மையாகச் சொல்லுங்கள் — பெரும்பாலோர் குறைத்து மதிப்பிடுகிறார்கள்.', kind: 'Audience poll', poll: 1 },
  { id: 4, act: 1, title: 'Seventy years in four moments.', ta: 'எழுபது ஆண்டுகள், நான்கு தருணங்கள்.', line: 'The idea is old. The machines caught up recently.', taLine: 'எண்ணம் பழையது. இயந்திரங்கள் சமீபத்தில்தான் நெருங்கின.', kind: 'Timeline' },
  { id: 5, act: 1, title: 'How it learns.', ta: 'அது எப்படிக் கற்றுக்கொள்கிறது?', line: 'Not rules written by a person — patterns found in examples.', taLine: 'மனிதர் எழுதிய விதிகள் அல்ல — எடுத்துக்காட்டுகளில் கண்டறியப்பட்ட வடிவங்கள்.', kind: 'How it works' },
  { id: 6, act: 1, title: 'What is it best at today?', ta: 'இன்று அது எதில் சிறந்தது?', line: 'Your guess, before I tell you mine.', taLine: 'நான் சொல்வதற்கு முன் உங்கள் ஊகம்.', kind: 'Audience poll', poll: 2 },
  { id: 7, act: 1, title: 'What it still cannot do.', ta: 'அதனால் இன்னும் முடியாதது.', line: 'It can sound certain and still be wrong. Always check what matters.', taLine: 'அது உறுதியாகப் பேசலாம், ஆனால் தவறாகவும் இருக்கலாம். முக்கியமானதைச் சரிபாருங்கள்.', kind: 'Limits' },
  { id: 8, act: 2, title: 'Make a poster with AI.', ta: 'AI மூலம் சுவரொட்டி வடிவமைப்பு.', line: 'Four steps, no design degree required.', taLine: 'நான்கு படிகள். வடிவமைப்புப் பட்டம் தேவையில்லை.', kind: 'Workshop' },
  { id: 9, act: 2, title: 'What would you make first?', ta: 'முதலில் எதை உருவாக்குவீர்கள்?', line: 'Pick one. You will build it in the next session.', taLine: 'ஒன்றைத் தேர்ந்தெடுங்கள். அடுத்த அமர்வில் அதை உருவாக்குவீர்கள்.', kind: 'Audience poll', poll: 3 },
  { id: 10, act: 2, title: 'Build an app with AI.', ta: 'AI மூலம் செயலி உருவாக்குதல்.', line: 'The same loop every time: idea, prompt, code, test.', taLine: 'ஒவ்வொரு முறையும் ஒரே சுழற்சி: யோசனை, கட்டளை, குறியீடு, சோதனை.', kind: 'Workshop' },
  { id: 11, act: 2, title: 'What stops you from building?', ta: 'உருவாக்குவதைத் தடுப்பது எது?', line: 'Say it out loud. It is almost never ability.', taLine: 'சத்தமாகச் சொல்லுங்கள். அது பெரும்பாலும் திறமையின்மை அல்ல.', kind: 'Audience poll', poll: 4 },
  { id: 12, act: 2, title: 'Build a website with AI.', ta: 'AI மூலம் இணையதளம் உருவாக்குதல்.', line: 'Describe what you want, then refine what you get.', taLine: 'என்ன வேண்டும் என்று சொல்லுங்கள், கிடைத்ததை மேம்படுத்துங்கள்.', kind: 'Workshop' },
  { id: 13, act: 3, title: 'Prompt engineering, in four parts.', ta: 'கட்டளை எழுதும் கலை — நான்கு பகுதிகள்.', line: 'Role, task, context, format. Most bad answers come from a missing part.', taLine: 'பாத்திரம், பணி, சூழல், வடிவம். பெரும்பாலான மோசமான பதில்கள் ஒரு பகுதி விடுபட்டதால்.', kind: 'Skill' },
  { id: 14, act: 3, title: 'How do you usually ask AI?', ta: 'நீங்கள் வழக்கமாக எப்படிக் கேட்கிறீர்கள்?', line: 'No judgement — this tells me what to practise next.', taLine: 'தீர்ப்பு இல்லை — அடுத்து எதைப் பயிற்சி செய்வது என்பதை இது சொல்லும்.', kind: 'Audience poll', poll: 5 },
  { id: 15, act: 3, title: 'What will you try first?', ta: 'முதலில் எதை முயற்சிப்பீர்கள்?', line: 'One thing, this week.', taLine: 'இந்த வாரம், ஒரு விஷயம்.', kind: 'Reflection poll', poll: 6 },
  { id: 16, act: 4, title: 'AI is a tool. The person holding it decides.', ta: 'AI ஒரு கருவி. அதைப் பிடிப்பவரே முடிவெடுப்பவர்.', line: 'Learn it, question it, and build something that helps someone.', taLine: 'அதைக் கற்றுக்கொள்ளுங்கள், கேள்வி கேளுங்கள், ஒருவருக்கு உதவும் ஒன்றை உருவாக்குங்கள்.', kind: 'Closing scene' },
];

const polls: DeckPoll[] = [
  {
    id: 1,
    title: 'Already using it',
    question: 'How often do you already use AI in a normal day?',
    options: ['Many times, without noticing', 'A few times, on purpose', 'Rarely or never', 'I am not sure'],
    ta: 'ஒரு சாதாரண நாளில் AI-ஐ எவ்வளவு அடிக்கடி பயன்படுத்துகிறீர்கள்?',
    taOptions: ['பல முறை, கவனிக்காமல்', 'சில முறை, வேண்டுமென்றே', 'அரிதாக அல்லது இல்லை', 'உறுதியாகத் தெரியவில்லை'],
  },
  {
    id: 2,
    title: 'What it is best at',
    question: 'What do you think AI is best at today?',
    options: ['Finding patterns in data', 'Writing and summarising text', 'Creating images and design', 'Nothing useful yet'],
    ta: 'இன்று AI எதில் சிறந்தது என்று நினைக்கிறீர்கள்?',
    taOptions: ['தரவுகளில் வடிவங்களைக் கண்டறிவது', 'எழுதுவது மற்றும் சுருக்குவது', 'படங்கள் மற்றும் வடிவமைப்பு உருவாக்குவது', 'இன்னும் பயனுள்ளதாக இல்லை'],
  },
  {
    id: 3,
    title: 'First project',
    question: 'What would you make first with AI?',
    options: ['A poster for an event', 'A small app that solves a problem', 'A website for a club or shop', 'A video or a song'],
    ta: 'AI மூலம் முதலில் எதை உருவாக்குவீர்கள்?',
    taOptions: ['நிகழ்ச்சிக்கான சுவரொட்டி', 'ஒரு சிறிய பிரச்சினையைத் தீர்க்கும் செயலி', 'குழு அல்லது கடைக்கான இணையதளம்', 'ஒரு வீடியோ அல்லது பாடல்'],
  },
  {
    id: 4,
    title: 'The blocker',
    question: 'What stops you from building something with AI?',
    options: ['I do not know where to start', 'I do not know which tools to use', 'I think it costs money', 'I do not think I am good enough'],
    ta: 'AI மூலம் ஏதாவது உருவாக்குவதைத் தடுப்பது எது?',
    taOptions: ['எங்கே தொடங்குவது என்று தெரியவில்லை', 'எந்தக் கருவிகளைப் பயன்படுத்துவது என்று தெரியவில்லை', 'அது பணம் செலவாகும் என்று நினைக்கிறேன்', 'நான் அதற்குத் தகுதியில்லை என்று நினைக்கிறேன்'],
  },
  {
    id: 5,
    title: 'How we ask',
    question: 'When you ask AI for something, what do you usually type?',
    options: ['A few words', 'One full sentence', 'A detailed instruction with context', 'I have not used it yet'],
    ta: 'AI-யிடம் ஏதாவது கேட்கும்போது வழக்கமாக என்ன தட்டச்சு செய்கிறீர்கள்?',
    taOptions: ['சில வார்த்தைகள்', 'ஒரு முழு வாக்கியம்', 'சூழலுடன் விரிவான அறிவுறுத்தல்', 'இன்னும் பயன்படுத்தவில்லை'],
  },
  {
    id: 6,
    title: 'Next step',
    question: 'After this session, what will you try first?',
    options: ['Design a poster', 'Build a small app or website', 'Write better prompts', 'Just explore the tools'],
    ta: 'இந்த அமர்வுக்குப் பிறகு முதலில் எதை முயற்சிப்பீர்கள்?',
    taOptions: ['ஒரு சுவரொட்டி வடிவமைப்பேன்', 'ஒரு சிறிய செயலி அல்லது தளம் உருவாக்குவேன்', 'சிறந்த கட்டளைகள் எழுதுவேன்', 'கருவிகளை ஆராய்வேன்'],
  },
];

const VISUALS: Record<number, DeckVisual> = {
  1: { type: 'statement', text: 'No coding background needed. Only curiosity.', textTa: 'குறியீட்டு அறிவு தேவையில்லை. ஆர்வம் மட்டுமே போதும்.' },
  2: { type: 'pair', left: 'Human intelligence', right: 'Machine pattern-finding', leftTa: 'மனித நுண்ணறிவு', rightTa: 'இயந்திர வடிவம் கண்டறிதல்' },
  4: { type: 'history', year: '1950 → 2022', steps: ['The question: can machines think?', 'Machines beat humans at games', 'Deep learning finds patterns', 'Chat models write and explain'], stepsTa: ['கேள்வி: இயந்திரங்கள் சிந்திக்க முடியுமா?', 'விளையாட்டுகளில் இயந்திரங்கள் வெல்லுகின்றன', 'ஆழமான கற்றல் வடிவங்களைக் கண்டறிகிறது', 'உரையாடல் மாதிரிகள் எழுதுகின்றன'] },
  5: { type: 'flow', from: 'Examples', to: 'Predictions', fromTa: 'எடுத்துக்காட்டுகள்', toTa: 'கணிப்புகள்' },
  7: { type: 'pair', left: 'Pattern', right: 'Understanding', leftTa: 'வடிவம்', rightTa: 'புரிதல்' },
  8: {
    type: 'tree',
    items: [
      { title: 'Describe it', titleTa: 'விவரியுங்கள்', note: 'Say the event, the mood and the audience in one line.', noteTa: 'நிகழ்ச்சி, உணர்வு, பார்வையாளர்களை ஒரே வரியில் சொல்லுங்கள்.' },
      { title: 'Generate', titleTa: 'உருவாக்குங்கள்', note: 'Ask for three options, not one.', noteTa: 'ஒன்று அல்ல, மூன்று விருப்பங்கள் கேளுங்கள்.' },
      { title: 'Edit', titleTa: 'திருத்துங்கள்', note: 'Change the words, colours and size until it fits.', noteTa: 'பொருந்தும் வரை வார்த்தைகள், நிறம், அளவை மாற்றுங்கள்.' },
      { title: 'Print or share', titleTa: 'அச்சிடுங்கள்', note: 'Save a high-quality image and use it.', noteTa: 'உயர்தரப் படத்தைச் சேமித்துப் பயன்படுத்துங்கள்.' },
    ],
  },
  10: {
    type: 'tree',
    items: [
      { title: 'Idea', titleTa: 'யோசனை', note: 'One problem a real person has.', noteTa: 'ஒரு உண்மையான நபரின் ஒரு பிரச்சினை.' },
      { title: 'Prompt', titleTa: 'கட்டளை', note: 'Describe what the app should do, in plain words.', noteTa: 'செயலி என்ன செய்ய வேண்டும் என்பதை எளிய வார்த்தைகளில்.' },
      { title: 'Code', titleTa: 'குறியீடு', note: 'The tool writes it; you read and question it.', noteTa: 'கருவி எழுதும்; நீங்கள் படித்துக் கேள்வி கேளுங்கள்.' },
      { title: 'Test', titleTa: 'சோதனை', note: 'Break it on purpose, then fix it.', noteTa: 'வேண்டுமென்றே உடைத்துப் பார்த்து, சரிசெய்யுங்கள்.' },
    ],
  },
  12: { type: 'flow', from: 'Describe the site', to: 'Refine until it fits', fromTa: 'தளத்தை விவரியுங்கள்', toTa: 'பொருந்தும் வரை மேம்படுத்துங்கள்' },
  13: {
    type: 'tree',
    items: [
      { title: 'Role', titleTa: 'பாத்திரம்', note: '“Act as a teacher for beginners.”', noteTa: '“தொடக்கநிலை மாணவர்களுக்கு ஆசிரியராக இருங்கள்.”' },
      { title: 'Task', titleTa: 'பணி', note: 'Say exactly what you want made or explained.', noteTa: 'என்ன உருவாக்க வேண்டும் அல்லது விளக்க வேண்டும் என்பதைச் சொல்லுங்கள்.' },
      { title: 'Context', titleTa: 'சூழல்', note: 'Who it is for, and what they already know.', noteTa: 'யாருக்காக, அவர்கள் ஏற்கனவே என்ன அறிவார்கள்.' },
      { title: 'Format', titleTa: 'வடிவம்', note: 'Bullet list, table, three sentences, one image.', noteTa: 'புள்ளிப் பட்டியல், அட்டவணை, மூன்று வாக்கியம், ஒரு படம்.' },
    ],
  },
  16: { type: 'statement', text: 'The tool changes every year. The habit of asking well does not.', textTa: 'கருவி ஆண்டுக்கு ஆண்டு மாறும். நன்றாகக் கேட்கும் பழக்கம் மாறாது.' },
};

const TONES: Record<number, Pick<DeckScene, 'tone' | 'layout'>> = { 16: { tone: 'warm' } };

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

export const aiLearningDeck: Deck = {
  meta: {
    id: 'ai-learning',
    title: 'AI From Zero',
    heroLine1: 'AI FROM',
    heroLine2: 'ZERO',
    subtitle: 'Understand it. Use it. Build with it.',
    taSubtitle: 'புரிந்துகொள்ளுங்கள். பயன்படுத்துங்கள். உருவாக்குங்கள்.',
    tagline: 'INTERACTIVE WORKSHOP',
    duration: '30–45 min',
    openingImage: '/images/basilisk-eye.jpg',
    closingImage: '/images/act-conclusion.jpg',
  },
  acts: deckActs,
  scenes: deckScenes,
  polls,
};
