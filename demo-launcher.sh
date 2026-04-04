#!/bin/bash
export $(cat .env | grep -v '^#' | xargs)
export SKIP_STARTUP_SEEDS=true
export SKIP_BLOCKING_INIT=true
export PORT=5006
export DEV_AUTH_BYPASS=true
export NODE_ENV=development
nohup npm run dev > /tmp/halogate-demo.log 2>&1 &
echo $! > /tmp/halogate-demo.pid
