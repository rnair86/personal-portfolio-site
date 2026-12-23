#!/usr/bin/env bash
# Run a built image and require the page and the health route to answer.
# Usage: smoke-test.sh IMAGE EXPECTED_VERSION
set -euo pipefail

image=$1
expected=$2
port=${SMOKE_PORT:-3000}
here=$(dirname "$0")

container=$(docker run -d -p "127.0.0.1:${port}:3000" "$image")
trap 'docker logs "$container"; docker rm -f "$container" >/dev/null' EXIT

TIMEOUT_SECONDS=60 INTERVAL_SECONDS=2 bash "$here/wait-for-version.sh" "http://127.0.0.1:${port}" "$expected"
curl --fail --silent --show-error --max-time 30 --output /dev/null "http://127.0.0.1:${port}/"
echo "Smoke test passed for $image"
