#!/bin/bash
# Post-merge setup for Halogate.
#
# Runs automatically after a project task is merged to keep this env in sync
# with the merged code. Stdin is closed when the platform invokes this, so
# every command must be non-interactive.
#
# Fail-fast on real errors; warn-but-continue on schema-push prompts so a
# pending destructive migration never blocks an unrelated merge.

set -euo pipefail

echo "[post-merge] Installing npm dependencies..."
npm install --no-audit --no-fund --prefer-offline

# Drizzle: push the schema so any new/changed columns are reflected in the
# dev DB. Pipe "n" to refuse any data-loss confirmation prompt so we never
# silently drop a column post-merge. If a destructive change is genuinely
# intended, run `npm run db:push` manually after review.
echo "[post-merge] Pushing Drizzle schema (non-destructive only)..."
if echo "n" | npm run db:push; then
  echo "[post-merge] Schema push complete."
else
  echo "[post-merge] WARNING: db:push refused a prompt or errored. If a"   \
       "column add was intended, run 'npm run db:push' manually after"     \
       "reviewing the diff." >&2
fi

echo "[post-merge] OK"
