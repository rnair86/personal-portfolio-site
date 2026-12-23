#!/usr/bin/env bash
# Point the container app at an image, verify it is live, and restore the previous image if not.
# Usage: deploy-image.sh IMAGE EXPECTED_VERSION
# Needs APP_NAME, RESOURCE_GROUP, SITE_URL and a signed-in Azure CLI.
set -euo pipefail

image=$1
expected=$2
here=$(dirname "$0")

# Azure pulls without GitHub credentials, so a private package must fail here, before any change.
if ! docker buildx imagetools inspect "$image" >/dev/null; then
  echo "::error::$image cannot be pulled without signing in. Make the GitHub package public, then re-run." >&2
  exit 1
fi

previous=$(az containerapp show -n "$APP_NAME" -g "$RESOURCE_GROUP" \
  --query "properties.template.containers[0].image" -o tsv)
echo "Current image: $previous"
echo "New image:     $image"

update() {
  az containerapp update -n "$APP_NAME" -g "$RESOURCE_GROUP" --image "$1" --output none
}

if update "$image" && bash "$here/wait-for-version.sh" "$SITE_URL" "$expected"; then
  exit 0
fi

echo "::error::Deploy of $image failed. Restoring $previous." >&2
# Pipeline images are tagged with their commit; older ones report no version.
previous_version=""
if [[ $previous =~ ^ghcr\.io/.+:([0-9a-f]{40})$ ]]; then
  previous_version=${BASH_REMATCH[1]}
fi
update "$previous"
if bash "$here/wait-for-version.sh" "$SITE_URL" "$previous_version"; then
  echo "Restored $previous"
else
  echo "::error::Restore of $previous could not be confirmed. Check the site now." >&2
fi
exit 1
