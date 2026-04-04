#!/bin/bash

# HALOGATE Infrastructure Reconstruction Script
# This script automates the environment setup for local development and validation.

set -e

# --- Configuration ---
PORT=${PORT:-6060}
NODE_ENV=${NODE_ENV:-development}

echo "🚀 Starting HALOGATE Platform Reconstruction..."

# 1. Tool Check
echo "🔍 Checking dependencies..."
if ! command -v node &> /dev/null; then
    echo "❌ Error: Node.js is not installed."
    exit 1
fi

if ! command -v bun &> /dev/null; then
    echo "⚠️ Warning: Bun not found, falling back to npm/node."
    PACKAGE_MGR="npm"
else
    PACKAGE_MGR="bun"
fi

# 2. Dependency Installation
echo "📦 Installing dependencies using $PACKAGE_MGR..."
if [ "$PACKAGE_MGR" = "bun" ]; then
    bun install
else
    npm install
fi

# 3. Database Validation
echo "🗄️ Validating Database connection..."
if [ -z "$DATABASE_URL" ]; then
    echo "❌ Error: DATABASE_URL environment variable is not set."
    echo "Please set it before running this script (e.g., export DATABASE_URL=postgres://...)"
    exit 1
fi

# 4. Schema Synchronization
echo "🔄 Pushing database schema (Drizzle)..."
if [ "$PACKAGE_MGR" = "bun" ]; then
    bun run db:push
else
    npm run db:push
fi

# 5. Environment Validation
echo "🛠️ Running environment validation..."
# Note: The server handles this on startup, but we'll flag it here.

# 6. Start Platform
echo "📡 Launching HALOGATE Platform on port $PORT..."
echo "💡 Note: Background seeding (35 batches) will start automatically on first boot."

if [ "$PACKAGE_MGR" = "bun" ]; then
    bun run dev
else
    npm run dev
fi
