#!/bin/bash
# Auto-reinstall Claude CLI if missing

CLAUDE_PATH="./bin/claude"

if [ ! -f "$CLAUDE_PATH" ]; then
    echo "Claude CLI not found. Installing..."
    mkdir -p ./bin
    curl -fsSL https://claude.ai/install.sh | bash
    cp ~/.local/bin/claude "$CLAUDE_PATH"
    chmod +x "$CLAUDE_PATH"
    echo "Claude CLI installed at $CLAUDE_PATH"
else
    echo "Claude CLI ready at $CLAUDE_PATH"
fi
