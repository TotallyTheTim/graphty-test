#!/usr/bin/env bash
# Starts the Graphty review page in a Codespace and prints the address to open (the forwarded port plus the
# session token, which `visual-review serve` only prints for localhost).
set -u
log=/tmp/visual-review.log
PORT=4800 nohup pnpm exec visual-review serve > "$log" 2>&1 &
for _ in $(seq 1 60); do
    token=$(grep -o '#token=[^ ]*' "$log" | head -1)
    [ -n "$token" ] && break
    sleep 1
done
if [ -z "${token:-}" ]; then
    echo "The review page did not start, see $log" >&2
    exit 0
fi
if [ -n "${CODESPACE_NAME:-}" ]; then
    url="https://${CODESPACE_NAME}-4800.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}/${token}"
else
    url="http://localhost:4800/${token}"
fi
echo "$url" > /tmp/visual-review-url
echo
echo "Visual review is running. Open: $url"
echo "(Print it again with: cat /tmp/visual-review-url)"
