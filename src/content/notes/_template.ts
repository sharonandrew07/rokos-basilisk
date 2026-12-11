import type { DeckNote } from '../../lib/deck';
// One entry per scene, in scene order.
export const notes: DeckNote[] = [
  { cue: 'Open with the framing question, then pause.', tamil: 'கேள்வியுடன் தொடங்கி மௌனமாக இருங்கள்.', script: 'Good morning, everyone.\n\nStart with the question that frames the talk.' },
  { cue: 'Open the poll and let people answer before you comment.', tamil: 'கேள்வியைத் திறந்து பதில்களைப் பெறுங்கள்.', script: 'Scan the code and answer — there is no wrong answer.', after: 'Reflect what the room actually said.' },
  { cue: 'Slow down and land the last line.', tamil: 'மெதுவாகப் பேசி கடைசி வரியில் நிறுத்துங்கள்.', script: 'The closing thought.\n\nThank you.' },
];
