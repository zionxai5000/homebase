#!/usr/bin/env bash
# Build the browser-only HomeBase app for GitHub Pages into ./site-export.
# Each visitor's house lives in their own browser (IndexedDB). No server, no keys, no tracking.
# Usage: scripts/build-pages.sh [base-path]   (default /homebase)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BASE="${1:-/homebase}"
STAGE="$(mktemp -d "${TMPDIR:-/tmp}/homebase-pages.XXXXXX")"
OUT="$ROOT/site-export"
trap 'rm -rf "$STAGE"' EXIT

# Throwaway copy so the real app (server, API routes, actions) stays unchanged.
tar -C "$ROOT" --exclude=./node_modules --exclude=./.next --exclude=./out --exclude=./site-export \
  --exclude=./.git --exclude='./data/*.db*' --exclude='./.env*' -cf - . | tar -C "$STAGE" -xf -
cp -al "$ROOT/node_modules" "$STAGE/node_modules" 2>/dev/null || cp -a "$ROOT/node_modules" "$STAGE/node_modules"
# Run the same pages, queries and actions in the browser (SQLite in IndexedDB), no server.
python3 "$ROOT/scripts/static/prepare.py" "$STAGE"

export NEXT_PUBLIC_HOMEBASE_STATIC=1
export NEXT_PUBLIC_BASE_PATH="$BASE"
export NEXT_PUBLIC_BUILD_STAMP="${BUILD_STAMP:-$(TZ=America/Chicago date '+%b %-d, %Y, %-I:%M %p CT')}"
export NEXT_TELEMETRY_DISABLED=1
# Never let real keys into a public bundle.
unset LLM_API_KEY LLM_BASE_URL LLM_MODEL || true

(cd "$STAGE" && npx next build)

rm -rf "$OUT" && cp -a "$STAGE/out" "$OUT"
touch "$OUT/.nojekyll"
printf 'User-agent: *\nDisallow: /\n' > "$OUT/robots.txt"
echo "$NEXT_PUBLIC_BUILD_STAMP" > "$OUT/build.txt"
python3 "$ROOT/scripts/check-export.py" "$OUT"
rm -rf "$STAGE"
echo "Built $OUT (base $BASE, stamp $NEXT_PUBLIC_BUILD_STAMP)"
