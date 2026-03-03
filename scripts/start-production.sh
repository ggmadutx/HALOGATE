#!/bin/bash
set -e

export NODE_ENV=production

echo "=== Halogate Production Startup ==="
echo "Environment: $NODE_ENV"
echo "Node version: $(node --version)"
echo "Start time: $(date -u +%Y-%m-%dT%H:%M:%SZ)"

echo ""
echo "=== Running database migrations ==="
npm run db:push || echo "Warning: db:push failed or no changes needed"

echo ""
echo "=== Starting server ==="
exec node dist/index.mjs
