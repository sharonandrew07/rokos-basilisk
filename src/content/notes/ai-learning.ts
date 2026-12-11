import type { DeckNote } from '../../lib/deck';
// Speaker notes for the AI From Zero workshop — one entry per scene, in scene order.
export const notes: DeckNote[] = [
  {
    cue: 'Start from their phone. No jargon in the first minute.',
    tamil: 'அவர்களின் தொலைபேசியிலிருந்து தொடங்குங்கள். முதல் நிமிடத்தில் கடின சொற்கள் வேண்டாம்.',
    script: `Good morning, everyone.\n\nBefore we start, I want to make a claim. You already used artificial intelligence this morning — probably several times, without noticing.\n\nToday we are not going to learn a tool. We are going to understand what this thing actually is, and then make something with it.\n\nNo coding background is needed. Only curiosity.`,
  },
  {
    cue: 'Give a definition they can repeat to a friend.',
    tamil: 'நண்பரிடம் சொல்லக்கூடிய எளிய வரையறையைக் கொடுங்கள்.',
    script: `Here is the simplest definition I know. Artificial intelligence is machines doing tasks that used to need a human mind — seeing, reading, deciding, speaking.\n\nNotice what is not in that sentence: robots, or a mind like yours. It is a machine that is good at one kind of task, and it is getting better at more of them.`,
  },
  {
    cue: 'Open poll 1. Expect people to underestimate.',
    tamil: 'முதல் கேள்வியைத் திறக்கவும். பெரும்பாலோர் குறைத்து மதிப்பிடுவார்கள்.',
    script: `So let us find out. How often do you already use AI in a normal day? Scan the code and answer honestly.`,
    after: `Read the result. Then say: whatever the numbers show, almost everyone underestimates — because most AI is invisible. It is in the map, the keyboard, the camera, the shop app.`,
  },
  {
    cue: 'Four moments only. Do not turn it into a history lecture.',
    tamil: 'நான்கு தருணங்கள் மட்டும். வரலாற்றுச் சொற்பொழிவாக மாற்றாதீர்கள்.',
    script: `The idea is not new. In 1950 a mathematician asked a simple question: can machines think?\n\nThen machines started beating humans at games. Then deep learning found patterns in images and speech. And a few years ago, chat models arrived that can write and explain things in plain language.\n\nThe idea is seventy years old. The machines caught up only recently — and that is why this feels sudden to all of us.`,
  },
  {
    cue: 'This is the core concept. Slow down and use the diagram.',
    tamil: 'இதுவே அடிப்படைக் கருத்து. மெதுவாகப் பேசுங்கள்.',
    script: `Here is how it learns, and it is simpler than people think.\n\nYou do not write rules. You give examples. The machine looks at thousands of examples, finds the pattern, and then uses that pattern to make a prediction about something new.\n\nShow it ten thousand photos of a cat, and it learns what "cat" looks like. It never understood a cat. It found the pattern.`,
  },
  {
    cue: 'Open poll 2. Let them argue a little.',
    tamil: 'இரண்டாவது கேள்வியைத் திறக்கவும். சிறிது வாதிக்க அனுமதியுங்கள்.',
    script: `Now your turn. What do you think AI is best at today?`,
    after: `Whatever wins, add the honest answer: it is best at anything that is a pattern problem — language, images, prediction. It is weakest where judgement and responsibility are required.`,
  },
  {
    cue: 'This is the most important warning in the workshop.',
    tamil: 'இதுவே பயிற்சியின் மிக முக்கிய எச்சரிக்கை.',
    script: `Now the part people skip. A pattern is not understanding.\n\nAn AI can write a confident, polished, completely wrong answer. It does not know what it does not know.\n\nSo the rule for this workshop and for life: for anything that matters, verify. Ask where the answer came from. Check it against a second source.`,
  },
  {
    cue: 'Demonstrate live if you can. Keep it to four steps.',
    tamil: 'முடிந்தால் நேரில் செய்து காட்டுங்கள். நான்கு படிகளாக வைத்திருங்கள்.',
    script: `Let us make something. A poster, for an event in your school or community.\n\nStep one: describe it — the event, the mood, the audience, in one line. Step two: generate — ask for three options, never one. Step three: edit — change the words, the colours, the size until it fits. Step four: print or share it.\n\nThat is the whole process. The skill is in describing what you want.`,
  },
  {
    cue: 'Open poll 3. Tie the answer to the next session.',
    tamil: 'மூன்றாவது கேள்வியைத் திறக்கவும். அடுத்த அமர்வுடன் இணையுங்கள்.',
    script: `So what would you make first? Pick one.`,
    after: `Note the most popular answer. Say: that is exactly what we will build next session — bring the real problem, not a made-up one.`,
  },
  {
    cue: 'Demystify it. The loop is the lesson, not the code.',
    tamil: 'அதை எளிமையாக்குங்கள். குறியீடு அல்ல, சுழற்சியே பாடம்.',
    script: `Now an app. The loop is always the same.\n\nStart with an idea — one problem a real person has. Describe it in plain words. Let the tool write the code. Then test it: break it on purpose and fix it.\n\nYou do not need to know how to write the code. You need to know how to describe the thing and how to check whether it works.`,
  },
  {
    cue: 'Open poll 4. This tells you what to teach next.',
    tamil: 'நான்காவது கேள்வியைத் திறக்கவும். அடுத்து எதைக் கற்பிக்க வேண்டும் என்பதை இது சொல்லும்.',
    script: `Be honest with me. What stops you from building something with AI?`,
    after: `Name the winner and address it directly. If it is "I don't know where to start", say: that is a ten-minute problem, and we will fix it today. If it is "I am not good enough", say: the tool does the hard part; your job is to care about the person using it.`,
  },
  {
    cue: 'Same loop, different output. Keep it short.',
    tamil: 'அதே சுழற்சி, வேறு வெளியீடு. சுருக்கமாக வைத்திருங்கள்.',
    script: `A website works the same way. Describe what you want — a page for your club, your shop, your class. Get a first version. Then refine it: move the button, change the words, add the photo.\n\nEvery change is just another instruction. That is what "building with AI" actually looks like.`,
  },
  {
    cue: 'Teach the four parts. Have them write one prompt live.',
    tamil: 'நான்கு பகுதிகளையும் கற்பியுங்கள். உடனே ஒரு கட்டளை எழுதச் சொல்லுங்கள்.',
    script: `This is the one skill that will not go out of date: how to ask.\n\nA good instruction has four parts. Role — who the AI should act as. Task — exactly what you want. Context — who it is for and what they already know. Format — how you want the answer presented.\n\nMost bad answers are not the machine's fault. They come from a missing part. Try it now: write one instruction with all four parts.`,
  },
  {
    cue: 'Open poll 5. No judgement at all.',
    tamil: 'ஐந்தாவது கேள்வியைத் திறக்கவும். எந்தத் தீர்ப்பும் இல்லை.',
    script: `When you ask AI for something, what do you usually type?`,
    after: `If most people answer "a few words", say: that is like asking a shopkeeper for "something nice". The four parts you just learned are the difference.`,
  },
  {
    cue: 'Open poll 6. Close it and compare with the first poll.',
    tamil: 'ஆறாவது கேள்வியைத் திறக்கவும். முதல் கேள்வியுடன் ஒப்பிடுங்கள்.',
    script: `Last question. After this session, what will you try first? One thing, this week.`,
    after: `Close the poll with results visible. Say: these are two different questions to two different groups — we are not tracking individuals. But notice how the room moved from "how often do I use it" to "what will I build".`,
  },
  {
    cue: 'Slow down. Land the last line and stop.',
    tamil: 'மெதுவாகப் பேசுங்கள். கடைசி வரியில் நிறுத்துங்கள்.',
    script: `Before we finish, one thing to remember.\n\nAI is a tool. The tools will change every year — the one you use today may be gone next year. What does not go out of date is the habit of asking well, checking the answer, and building something that helps a real person.\n\nSo do not try to memorise the tools. Learn to describe what you want, verify what you get, and make something useful.\n\nThank you.`,
  },
];
