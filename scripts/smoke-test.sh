#!/usr/bin/env bash
# Run a built image and require the page, a stylesheet, the chat route and the health route to answer.
# Usage: smoke-test.sh IMAGE EXPECTED_VERSION
set -euo pipefail

image=$1
expected=$2
port=${SMOKE_PORT:-3000}
here=$(dirname "$0")

# The placeholder key lets the chat route reach input validation; nothing is sent to OpenRouter.
container=$(docker run -d -e OPENROUTER_API_KEY=smoke-test -p "127.0.0.1:${port}:3000" "$image")
trap 'docker logs "$container"; docker rm -f "$container" >/dev/null' EXIT

TIMEOUT_SECONDS=60 INTERVAL_SECONDS=2 bash "$here/wait-for-version.sh" "http://127.0.0.1:${port}" "$expected"
base="http://127.0.0.1:${port}"
page=$(curl --fail --silent --show-error --max-time 30 "$base/")
stylesheet=$(grep -oE '/_next/static/[^"]+\.css' <<<"$page" | head -n 1)
curl --fail --silent --show-error --max-time 30 --output /dev/null "$base$stylesheet"

# A route left out of the build would not answer 400 to an empty conversation.
status=$(curl --silent --max-time 30 --output /dev/null --write-out '%{http_code}' \
  --header 'Content-Type: application/json' --data '{"messages":[]}' "$base/api/chat")
if [[ $status != 400 ]]; then
  echo "Chat route answered $status instead of 400" >&2
  exit 1
fi
echo "Smoke test passed for $image"
