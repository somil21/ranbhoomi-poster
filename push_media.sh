#!/bin/bash
# Refreshes the media branch: videos from the last 8 days onward, always one commit, so the project stays small.
set -e
SRC=/c/Users/somil/Documents/mewar-reels/upload; REPO=https://somil21@github.com/somil21/ranbhoomi-poster.git
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
FROM=$(( ( $(date +%s) - $(date -d 2026-12-26 +%s) ) / 86400 - 8 ))
for f in "$SRC"/ep*.mp4; do n=$(basename "$f" .mp4); n=$((10#${n#ep})); if [ $n -ge $FROM ] && [ $n -ge 1 ]; then cp "$f" "$W/"; fi; done
ls "$W" | wc -l
cd "$W"; git init -q -b media; git add .
git -c user.name=somil21 -c user.email=somil21@users.noreply.github.com commit -q -m "Reels waiting to be posted" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
git push -q --force "$REPO" media
echo media pushed
