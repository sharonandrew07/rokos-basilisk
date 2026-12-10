#!/usr/bin/env bash
# Create a NEW, separate repository for a different topic, from this engine.
#
#   GH_TOKEN=ghp_xxx ./scripts/new-presentation.sh <slug> [repo-name] [public|private]
#
# Example:
#   GH_TOKEN=ghp_xxx ./scripts/new-presentation.sh ai-ethics ai-ethics private
#
# It produces a clean copy of the engine containing ONLY the new deck
# (src/content/decks/<slug>.ts + matching notes), commits it, creates the
# GitHub repository and pushes. The engine code is identical to this repo.
set -euo pipefail

SLUG="${1:-}"
REPO="${2:-$SLUG}"
VISIBILITY="${3:-private}"
[ -n "$SLUG" ] || { echo "usage: new-presentation.sh <slug> [repo-name] [public|private]" >&2; exit 1; }
[[ "$SLUG" =~ ^[a-z0-9-]+$ ]] || { echo "slug must be lowercase letters, digits and dashes" >&2; exit 1; }
[ -n "${GH_TOKEN:-}" ] || { echo "GH_TOKEN is required (classic token with the 'repo' scope)" >&2; exit 1; }

ENGINE_DIR="$(cd "$(dirname "$0")/.." && pwd)"
WORK="/tmp/${SLUG}-app"
rm -rf "$WORK"; mkdir -p "$WORK"

echo "==> exporting the engine (no .git, no node_modules, no build output)"
git -C "$ENGINE_DIR" archive HEAD | tar -x -C "$WORK"

echo "==> installing the new deck"
rm -f "$WORK/src/content/decks/roko.ts" "$WORK/src/content/decks/sample.ts" \
      "$WORK/src/content/notes/roko.ts" "$WORK/src/content/notes/sample.ts"
cp "$WORK/src/content/decks/_template.ts" "$WORK/src/content/decks/${SLUG}.ts"
cp "$WORK/src/content/notes/_template.ts" "$WORK/src/content/notes/${SLUG}.ts"

python3 - "$WORK" "$SLUG" <<'PY'
import sys, pathlib, re
work, slug = sys.argv[1], sys.argv[2]
deck_export = {'roko': 'rokoDeck', 'sample': 'sampleDeck'}.get(slug, f'{slug}Deck')
index = pathlib.Path(work, 'src/content/index.ts')
index.write_text(f"""/**
 * Deck registry — this repository presents exactly one topic.
 * Edit src/content/decks/{slug}.ts to change the presentation.
 */
import type {{ Deck }} from '../lib/deck';
import {{ {deck_export} }} from './decks/{slug}';

export const deckId = '{slug}';
export const deck: Deck = {deck_export};

export const {{ acts, scenes, polls }} = deck;

export {{ pad }} from '../lib/deck';
export type {{
  Deck, DeckAct, DeckMeta, DeckNote, DeckPoll, DeckScene, DeckVisual,
  Language, Phase, PollResult, RoomState,
}} from '../lib/deck';
""")
notes = pathlib.Path(work, 'src/content/notes/index.ts')
notes.write_text(f"""import 'server-only';
import type {{ DeckNote }} from '../../lib/deck';
import {{ deckId }} from '../index';
import {{ notes as deckNotes }} from './{slug}';

export const notes: DeckNote[] = deckNotes;
export type {{ DeckNote as SpeakerNote }} from '../../lib/deck';
""")
# the template exports templateDeck; rename to the slug's export
deck_file = pathlib.Path(work, f'src/content/decks/{slug}.ts')
deck_file.write_text(deck_file.read_text().replace('export const templateDeck: Deck', f'export const {deck_export}: Deck').replace("id: 'template'", f"id: '{slug}'"))
print('registry rewritten for', slug)
PY

echo "==> verifying the new repository type-checks"
ln -s "$ENGINE_DIR/node_modules" "$WORK/node_modules"
(cd "$WORK" && npx tsc --noEmit --pretty false)
rm "$WORK/node_modules"

echo "==> committing"
cd "$WORK"
git init -q -b main
git config user.email "deploy@parallax.local"; git config user.name "Parallax Deployment"
git add -A && git commit -q -m "New presentation: ${SLUG} (engine unchanged)"

echo "==> creating GitHub repository sharonandrew07/${REPO}"
PRIVATE=true; [ "$VISIBILITY" = "public" ] && PRIVATE=false
code=$(curl -sS -o /tmp/newrepo.json -w '%{http_code}' -X POST \
  -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github+json" -H "Content-Type: application/json" \
  -d "{\"name\":\"${REPO}\",\"private\":${PRIVATE},\"auto_init\":false,\"description\":\"Interactive presentation: ${SLUG}\"}" \
  https://api.github.com/user/repos)
[ "$code" = "201" ] || { echo "repository creation failed ($code): $(cat /tmp/newrepo.json)" >&2; exit 1; }

git remote add origin "https://x-access-token:${GH_TOKEN}@github.com/sharonandrew07/${REPO}.git"
git push -q -u origin main 2>&1 | sed -E "s/${GH_TOKEN}/***/g"
git remote set-url origin "https://github.com/sharonandrew07/${REPO}.git"

cat <<MSG

Done.
  Repository: https://github.com/sharonandrew07/${REPO}
  Deck file: src/content/decks/${SLUG}.ts
  Notes file: src/content/notes/${SLUG}.ts

Next: write the content in those two files, then deploy:
  https://render.com/deploy?repo=https://github.com/sharonandrew07/${REPO}
MSG
