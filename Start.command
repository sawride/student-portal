#!/bin/zsh
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
set -e
[[ -d mock-server/node_modules/express ]] || npm ci --prefix mock-server
[[ -x react-app/node_modules/.bin/vite ]] || npm ci --prefix react-app
node mock-server/server.js &
api=$!
trap 'kill "$api" 2>/dev/null || true' EXIT
npm run dev --prefix react-app -- --strictPort --open
