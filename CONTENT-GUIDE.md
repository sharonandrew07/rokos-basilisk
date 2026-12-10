# Changing the topic without touching the engine

Your app is now a **presentation engine** plus a **deck**. The deck is the topic; the engine is everything else and never needs editing.

```
src/content/decks/roko.ts     ← the whole Roko presentation (edit this)
src/content/notes/roko.ts    ← speaker notes, one per scene, same order
src/content/decks/sample.ts  ← a second topic, proves it is swappable
src/content/notes/sample.ts
src/content/index.ts         ← which deck is live (NEXT_PUBLIC_DECK)
src/lib/deck.ts              ← the contract + validator (do not edit)
```

Everything else — presenter console, audience page, projector, polling, database, auth, sync — is topic-independent.

## The 5-minute topic swap

1. **Copy a deck:** `cp src/content/decks/sample.ts src/content/decks/mytopic.ts` (and the matching notes file).
2. **Edit `meta`** — title, two-line hero title, subtitle, tagline, duration, opening/closing images.
3. **Edit `acts`** — one row per act: roman numeral, name, image, accent colour, description.
4. **Edit `scenes`** — one row per scene: `id` (1,2,3…), `act` (0-based index into acts), `title`, `ta`, `line`, `taLine`, `kind`, and `poll` if a poll belongs on it.
5. **Edit `polls`** — `id` (1,2,3…), question, options (2+), Tamil versions.
6. **Edit `VISUALS`** — optional diagram per scene (see table below). Leave a scene out for a plain text slide.
7. **Write notes** — one entry per scene, in the same order.
8. **Switch deck:** set `NEXT_PUBLIC_DECK=mytopic` in your host's environment and redeploy (or change the fallback in `src/content/index.ts`).
9. **Check:** `node scripts/check-deck.mjs https://your-app.onrender.com` — prints scene/poll counts and any problems.

Scene and poll counts are free: 6 scenes with 2 polls works exactly like 15 with 6.

## Diagram types you can attach to a scene

| `type` | Renders |
|---|---|
| `statement` | one emphasised line under the heading |
| `timeline` | two labels joined by a line |
| `history` | a big year + a chain of steps |
| `flow` | two boxes with an arrow |
| `choices` | 2–3 cards with an icon each |
| `boxes` | two boxes with amounts + two short arguments |
| `tree` | a branching icon + titled notes |
| `pair` | two concepts with a ≠ between them |

Need something new? Add one `case` to `VisualBlock` in `src/components/Scenes.tsx` — that is the only engine file you ever touch for visuals.

## What you must never edit for a topic change

- `src/app/api/**` — authentication, voting, state, health
- `src/db/**` — tables and migrations
- `src/lib/server.ts`, `src/lib/client.ts`, `src/lib/audioEngine.ts`
- `src/components/Presenter.tsx`, `Audience.tsx`, `Display.tsx`, `shared.tsx`
- `src/content/index.ts` (unless switching the default deck)

## What would break it (and the guard that stops you)

| Mistake | Result | Caught by |
|---|---|---|
| Scene ids skip or repeat | wrong slide navigation | deck validator |
| Scene points at a missing act | crash on that slide | deck validator |
| Poll id referenced but not defined | poll opens empty | deck validator |
| Notes count ≠ scene count | notes misaligned | deck validator |
| Image path not in `public/` | blank backdrop | deck validator |
| Tamil option count ≠ English | runtime error on Tamil | deck validator |

The validator runs **at server boot** and is exposed at `/api/health`. If a deck has problems, health returns 503 and the host refuses to mark the deploy healthy — a broken deck cannot reach the stage.

## Rehearsal checklist after a swap

1. `node scripts/check-deck.mjs <url>` → "deck is valid".
2. Open `/display?preview=1` and click through every scene.
3. Open `/presenter`, create an event, run one poll end to end with your phone.
4. Check the Tamil toggle on one poll.
5. Reset that rehearsal poll (or create a fresh event) before the audience arrives.

## On-the-spot topic change (competition version)

If the topic is announced minutes before you present, do **not** rewrite the narrative. Instead:

1. Keep the existing 15-scene skeleton and act structure.
2. Replace only `meta` (title/subtitle/hero lines) and each scene's `title` + `line`.
3. Replace the six poll questions with questions about the new topic.
4. Swap two or three images if you have them; keep the rest.
5. Update the notes' `cue` lines; keep the scripts short.

That is roughly 15 titles, 15 lines, 6 questions and 6 short note cues — typically 10–15 minutes of typing, and the engine cannot break because the structure never changed.
