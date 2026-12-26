#!/bin/bash
# Refreshes the media branch: videos from the last 8 days onward, always one commit, so the project stays small.
# .media keeps what is already online, so only new videos are uploaded.
set -e
cd "$(dirname "$0")"
SRC=/c/Users/somil/Documents/mewar-reels/upload; REPO=https://somil21@github.com/somil21/ranbhoomi-poster.git
BRANCH=${BRANCH:-media}; EXTRA=$1     # both only for testing
if [ -d .media ] && [ "$(du -sm .media | cut -f1)" -gt 1500 ]; then rm -rf .media; fi
[ -d .media ] || git init -q --bare .media
export GIT_DIR=$PWD/.media
OLD=$(git ls-remote "$REPO" refs/heads/media | cut -f1)
[ -n "$OLD" ]
if ! git cat-file -e "$OLD^{commit}" 2>/dev/null; then git fetch -q --depth 1 "$REPO" media; fi   # slow, only the first time
git update-ref refs/heads/online "$OLD"
FROM=$(( ( $(date +%s) - $(date -d 2026-12-26 +%s) ) / 86400 - 8 ))
rm -f .media/index
for f in "$SRC"/ep*.mp4 $EXTRA; do
  n=$(basename "$f" .mp4); k=$((10#${n#ep}))
  if [ $k -ge $FROM ] && [ $k -ge 1 ]; then git update-index --add --cacheinfo "100644,$(git hash-object -w --no-filters "$f"),$n.mp4"; fi
done
TREE=$(git write-tree)
echo "$(git ls-files | wc -l) videos"
if [ "$TREE" = "$(git rev-parse "$OLD^{tree}")" ]; then echo "videos already online"; exit 0; fi
C=$(git -c user.name=somil21 -c user.email=somil21@users.noreply.github.com commit-tree "$TREE" -m "Reels waiting to be posted" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>")
git push -q --force "$REPO" "$C:refs/heads/$BRANCH"
[ "$BRANCH" = media ] && git update-ref refs/heads/online "$C"
echo "media pushed"
