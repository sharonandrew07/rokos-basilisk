#!/usr/bin/env node
// Deck check against a running server (local or deployed).
//   node scripts/check-deck.mjs
//   node scripts/check-deck.mjs https://your-app.onrender.com
const base = process.argv[2] || process.env.CHECK_URL || 'http://127.0.0.1:3000';
const response = await fetch(`${base}/api/health`).catch(error => { console.error('Could not reach', base, '-', error.message); process.exit(2); });
const body = await response.json().catch(() => ({}));
const deck = body.deck;
if (!deck) { console.error('No deck information returned. Is this the presentation app?', body); process.exit(2); }
console.log(`deck: ${deck.id} — "${deck.title}"`);
console.log(`acts ${deck.acts} · scenes ${deck.scenes} · polls ${deck.polls} · notes ${deck.notes}`);
if (deck.problems.length) {
  console.error(`\n✗ ${deck.problems.length} problem(s):`);
  for (const problem of deck.problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log('✓ deck is valid');
