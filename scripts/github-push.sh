#!/usr/bin/env bash
# Export this project to a GitHub repository, then print the permanent-hosting next step.
#
# Usage:
#   GH_TOKEN=github_pat_xxx ./scripts/github-push.sh
#   GH_TOKEN=github_pat_xxx REPO_NAME=rokos-basilisk PRIVATE=false ./scripts/github-push.sh
#
# The token needs, for the target account: "Administration: read and write" (create repo)
# and "Contents: read and write" (push). A classic token needs the `repo` scope.
# The token is never written to disk, never committed, and never printed.
set -euo pipefail

REPO_NAME="${REPO_NAME:-rokos-basilisk}"
VISIBILITY_PRIVATE="${PRIVATE:-true}"
BRANCH="$(git rev-parse --abbrev-ref HEAD)"

if [[ -z "${GH_TOKEN:-}" ]]; then
  cat >&2 <<'MSG'
ERROR: GH_TOKEN is not set.

Create a fine-grained personal access token (Administration: read/write,
Contents: read/write) at https://github.com/settings/tokens?type=beta and run:

  GH_TOKEN=github_pat_xxx ./scripts/github-push.sh
MSG
  exit 1
fi

cd "$(dirname "$0")/.."

if git ls-files --error-unmatch .env >/dev/null 2>&1; then
  echo "Refusing to push: .env is tracked by git." >&2
  exit 1
fi

api() { curl -sS -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github+json" -H "X-GitHub-Api-Version: 2022-11-28" "$@"; }

OWNER="${GH_OWNER:-$(api https://api.github.com/user | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);if(!j.login){console.error("Token rejected:",j.message||"unknown");process.exit(1)}process.stdout.write(j.login)})')}"
echo "GitHub account: $OWNER"
echo "Repository:     $OWNER/$REPO_NAME ($([[ "$VISIBILITY_PRIVATE" == "true" ]] && echo private || echo public))"

EXISTING="$(api -o /dev/null -w '%{http_code}' "https://api.github.com/repos/$OWNER/$REPO_NAME")"
if [[ "$EXISTING" == "200" ]]; then
  echo "Repository already exists; pushing into it."
else
  CREATED="$(api -X POST https://api.github.com/user/repos \
    -d "{\"name\":\"$REPO_NAME\",\"private\":$VISIBILITY_PRIVATE,\"description\":\"Roko's Basilisk — cinematic interactive presentation with live audience polling\",\"auto_init\":false}")"
  echo "$CREATED" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);if(!j.clone_url){console.error("Create failed:",j.message);process.exit(1)}console.log("Created:",j.html_url)})'
fi

REMOTE="https://x-access-token:${GH_TOKEN}@github.com/${OWNER}/${REPO_NAME}.git"
git remote remove origin 2>/dev/null || true
git remote add origin "$REMOTE"
git push -u origin "$BRANCH" 2>&1 | sed "s#${GH_TOKEN}#***#g"
# Store a token-free remote so credentials are not left in .git/config
git remote set-url origin "https://github.com/${OWNER}/${REPO_NAME}.git"

cat <<MSG

Pushed successfully.
  Repository:  https://github.com/${OWNER}/${REPO_NAME}
  Branch:      ${BRANCH}

Next: deploy permanent hosting with PostgreSQL in one step:
  https://render.com/deploy?repo=https://github.com/${OWNER}/${REPO_NAME}
Render reads render.yaml (web service + managed PostgreSQL + auto-deploy).
MSG
