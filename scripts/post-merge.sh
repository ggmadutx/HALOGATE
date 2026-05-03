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

echo "[post-merge] Installing npm dependencies (incl. dev)..."
# Replit envs run with NODE_ENV=production, which makes npm skip
# devDependencies (drizzle-kit, tsx, tsc, etc.). Force-include dev so
# the toolchain stays whole after merges.
NODE_ENV=development npm install --include=dev --ignore-scripts --no-audit --no-fund --prefer-offline

# Drizzle: push the schema so any new/changed columns are reflected in the
# dev DB. We:
#   - feed `yes n` so EVERY interactive prompt gets a "no" answer (drizzle
#     may ask multiple times for enum/table rename ambiguity, not just once)
#   - bound the whole thing with `timeout 60s` so a stuck prompt can never
#     blow past the 180s post-merge budget
#   - warn-but-continue on any failure so a pending destructive migration
#     never blocks an unrelated merge
echo "[post-merge] Pushing Drizzle schema (non-destructive only)..."
if timeout 60s sh -c 'yes n | npm run db:push' 2>&1; then
  echo "[post-merge] Schema push complete."
else
  rc=$?
  echo "[post-merge] WARNING: db:push exited $rc (timeout, refused prompt," \
       "or rename ambiguity). If a column add was intended, run"            \
       "'npm run db:push' manually after reviewing the diff." >&2
fi

echo "[post-merge] OK"
