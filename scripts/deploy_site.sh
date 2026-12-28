#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env
  set +a
fi

PROJECT="${CF_PAGES_PROJECT:-tamak}"

echo "==> hugo build"
hugo -s consturct/code --minify

if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then
  echo "==> no CLOUDFLARE_API_TOKEN; checking wrangler session"
  WHOAMI="$(npx wrangler whoami 2>&1 || true)"
  if echo "$WHOAMI" | grep -qi "not authenticated"; then
    echo "Not logged in. Run one of:" >&2
    echo "  npx wrangler login" >&2
    echo "  or put CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID in .env" >&2
    exit 1
  fi
fi

echo "==> deploy to Cloudflare Pages project: $PROJECT"
CLOUDFLARE_ACCOUNT_ID="${CLOUDFLARE_ACCOUNT_ID:-0145e6cfbe8e0730f0a2a2b244813e59}" \
  npx wrangler pages deploy consturct/code/public \
    --project-name "$PROJECT" \
    --branch "${CF_PAGES_BRANCH:-master}" \
    --commit-dirty=true
