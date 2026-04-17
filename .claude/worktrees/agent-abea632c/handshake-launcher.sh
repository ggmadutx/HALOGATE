#!/bin/bash
# HALOGATE Sync-Handshake Launcher
# Restores baseline stability after migration
export $(cat .env | grep -v '^#' | xargs)
export SKIP_STARTUP_SEEDS=true
export SKIP_BLOCKING_INIT=true
export PORT=5050
export DEV_AUTH_BYPASS=true
export NODE_ENV=development
# Use nohup to ensure persistence
pkill -9 -f "server/index.ts" || echo "Fresh start"
nohup npm run dev > /tmp/halogate-handshake.log 2>&1 &
echo $! > /tmp/halogate-handshake.pid
echo "Server launching on port 5050..."
