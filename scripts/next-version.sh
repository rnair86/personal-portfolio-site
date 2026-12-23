#!/usr/bin/env bash
# Print the next vX.Y.Z from the commit messages since the last one.
# Prints nothing when HEAD is already part of a release. Needs full git history and tags.
set -euo pipefail

last=$(git tag --list 'v*.*.*' --sort=-v:refname | head -n 1)
if [[ -z $last ]]; then
  echo "v1.0.0"
  exit 0
fi
if git merge-base --is-ancestor HEAD "$last"; then
  exit 0
fi

IFS=. read -r major minor patch <<<"${last#v}"
log=$(git log --format='%s%n%b' "$last..HEAD")

if grep -qE '^[a-z]+(\([^)]*\))?!:|^BREAKING[ -]CHANGE:' <<<"$log"; then
  echo "v$((major + 1)).0.0"
elif grep -qE '^feat(\([^)]*\))?:' <<<"$log"; then
  echo "v${major}.$((minor + 1)).0"
else
  echo "v${major}.${minor}.$((patch + 1))"
fi
