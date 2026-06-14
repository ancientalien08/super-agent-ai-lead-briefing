#!/bin/zsh
cd "$(dirname "$0")"

export PATH="/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"

echo "Starting Super Agent AI demo server..."
echo ""
echo "When ready, open:"
echo "  http://127.0.0.1:4173/cc-agent-ai-briefing-panel.html"
echo "  http://127.0.0.1:4173/sales-agent-ai-briefing-app.html"
echo ""

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js was not found. Please install Node.js or run from a Terminal where node is available."
  echo ""
  read "?Press Enter to close..."
  exit 1
fi

node outputs/elevenlabs-tts-proxy.mjs

echo ""
echo "Demo server stopped."
read "?Press Enter to close..."
