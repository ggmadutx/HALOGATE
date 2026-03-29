#!/bin/bash
#
# Start Halogate with ClamAV Support
#
# This script starts the Halogate application with ClamAV available via nix-shell.
# It automatically sets up ClamAV if not already configured.
#

set -e

echo "🚀 Starting Halogate with ClamAV Support"
echo "========================================"
echo ""

# Check if ClamAV setup has been run
if [ ! -f /tmp/clamav/clamd.conf ]; then
    echo "📋 First-time setup detected. Running ClamAV setup..."
    echo ""

    # Run setup with nix-shell to have ClamAV available
    nix-shell -p clamav --run "./scripts/setup-clamav.sh"
else
    echo "✅ ClamAV already configured"

    # Check if daemon is running
    if ! pgrep -x "clamd" > /dev/null; then
        echo "🚀 Starting ClamAV daemon..."
        nix-shell -p clamav --run "clamd --config-file=/tmp/clamav/clamd.conf" &
        sleep 3
        echo "✅ ClamAV daemon started"
    else
        echo "✅ ClamAV daemon already running"
    fi
fi

echo ""
echo "🎯 Starting Halogate application..."
echo ""

# Always ensure Replit Vite plugins are available (Nix aggressively prunes node_modules)
echo "📦 Ensuring Replit Vite plugins are available..."
mkdir -p node_modules/@replit/vite-plugin-runtime-error-modal
mkdir -p node_modules/@replit/vite-plugin-cartographer
mkdir -p node_modules/@replit/vite-plugin-dev-banner
tar -xzf scripts/replit-vite-plugin-runtime-error-modal-0.0.4.tgz -C node_modules/@replit/vite-plugin-runtime-error-modal --strip-components=1 2>/dev/null || true
tar -xzf scripts/replit-vite-plugin-cartographer-0.4.7.tgz -C node_modules/@replit/vite-plugin-cartographer --strip-components=1 2>/dev/null || true
tar -xzf scripts/replit-vite-plugin-dev-banner-0.1.2.tgz -C node_modules/@replit/vite-plugin-dev-banner --strip-components=1 2>/dev/null || true
echo "✅ Replit Vite plugins ready"

# Ensure tsx binary is linked (Nix/npm can sometimes prune .bin symlinks)
if [ ! -f "node_modules/.bin/tsx" ] && [ -f "node_modules/tsx/dist/cli.mjs" ]; then
  ln -sf ../tsx/dist/cli.mjs node_modules/.bin/tsx
  echo "✅ Restored tsx binary link"
fi

# Start the application using node_modules path directly
# Optimize Node.js memory settings for large applications with many database tables
NODE_ENV=development node --max-old-space-size=4096 --optimize-for-size node_modules/.bin/tsx server/index.ts
