#!/bin/sh
# Ask Leo friction log: every question learners asked, newest last, no identities (15 Dec 2026).
# Usage: scripts/leo-friction.sh [YYYY-MM-DD prefix, default all]
cd "$(dirname "$0")/../leo" || exit 1
unset CLOUDFLARE_API_TOKEN
P="q:${1:-}"
npx -y wrangler kv key list --binding LEO --remote --prefix "$P" 2>/dev/null \
 | python3 -c "import json,sys;[print(k['name']) for k in json.load(sys.stdin)]" \
 | while read -r k; do npx -y wrangler kv key get --binding LEO --remote "$k" 2>/dev/null; echo; done
