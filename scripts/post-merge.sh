#!/bin/bash
set -e
# Skip lifecycle scripts (husky prepare) — husky is dev-only and not present
# in the post-merge environment, which would otherwise fail with exit 127.
npm install --include=dev --ignore-scripts
npx --yes drizzle-kit push --force
