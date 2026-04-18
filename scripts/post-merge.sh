#!/bin/bash
set -e

# Skip lifecycle scripts (husky prepare) — husky is dev-only and not present
# in the post-merge environment, which would otherwise fail with exit 127.
npm install --include=dev --ignore-scripts

# Only attempt drizzle-kit push when this merge actually touched the schema.
# Reasons:
#   1. The DB has 700+ tables and 350+ enums; drizzle-kit's pull alone takes
#      30-90s, so paying that cost on every merge is wasteful.
#   2. drizzle-kit push asks interactively about enum/column renames whenever
#      similar names exist (e.g. "is `freshness_status` a rename of
#      `notification_channel`?"). The --force flag only covers destructive
#      column drops, NOT rename prompts. Even with `yes n` piped in the
#      prompts library doesn't reliably read from a non-TTY stdin, so the
#      command can still hang. We answer "n" anyway as best-effort, but cap
#      the runtime with `timeout` so a hang can never block a merge.
#
# Real renames must be handled by hand-written SQL migrations in
# db/migrations/. Schema-push failures are logged but never fail the script
# — install succeeded, and any drift is recoverable in a follow-up.

if git diff --name-only HEAD~1 HEAD 2>/dev/null | grep -qE '^shared/schema/'; then
  echo "[post-merge] schema files changed — running drizzle-kit push"
  timeout 120 bash -c 'yes n | npx --yes drizzle-kit push --force' 2>&1 | tail -100 \
    || echo "[post-merge] drizzle-kit push timed out or failed; run npm run db:push --force manually if schema drift appears"
else
  echo "[post-merge] no schema changes — skipping drizzle-kit push"
fi
