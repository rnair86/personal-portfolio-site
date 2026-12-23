#!/usr/bin/env bash
# Wait until /api/health reports a given build.
# Usage: wait-for-version.sh BASE_URL EXPECTED_VERSION
# An empty EXPECTED_VERSION means a release from before the health route reported one.
set -euo pipefail

url="$1/api/health"
expected=$2
deadline=$((SECONDS + ${TIMEOUT_SECONDS:-300}))
body=""

while ((SECONDS < deadline)); do
  body=$(curl --fail --silent --max-time 15 "$url" || true)
  if jq -e --arg v "$expected" '.ok == true and (.version // "") == $v' <<<"$body" >/dev/null 2>&1; then
    echo "Healthy: $body"
    exit 0
  fi
  sleep "${INTERVAL_SECONDS:-5}"
done

echo "Timed out waiting for version '$expected' at $url. Last answer: ${body:-none}" >&2
exit 1
