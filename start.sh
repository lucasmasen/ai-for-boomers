#!/bin/bash
# Start the AI for Boomers site locally
cd "$(dirname "$0")"
PORT=8080
URL="http://localhost:$PORT"

if lsof -i :"$PORT" >/dev/null 2>&1; then
  echo "✓ Server already running at $URL"
  open "$URL" 2>/dev/null
  exit 0
fi

echo "Starting server at $URL"
echo "Keep this window open while you browse. Press Ctrl+C to stop."
open "$URL" 2>/dev/null &
python3 -m http.server "$PORT"
