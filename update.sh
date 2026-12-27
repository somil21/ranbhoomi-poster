#!/bin/bash
# Run after new episodes are made: refreshes captions (main branch) and videos (media branch).
set -e
cd "$(dirname "$0")"
# Since 28 Dec 2026 episodes are made online (studio/, workflow "Make episodes"). The PC no longer has the newest parts, so running this would remove them.
if [ "$1" != force ]; then echo "Not needed any more: new episodes go online by themselves. Nothing changed."; exit 0; fi
git pull -q --rebase origin main
python - <<'P'
import json, os
S = "C:/Users/somil/Documents/mewar-reels/"
E = json.load(open(S + "posts/schedule_posts.json", encoding="utf-8"))["episodes"]
out = {str(int(k[2:])): dict(video=f"https://raw.githubusercontent.com/somil21/ranbhoomi-poster/media/{k}.mp4", caption=v["instagram"],
                            yt_title=v["youtube_title"], yt_description=v["youtube_description"], fb_text=v["facebook"])
       for k, v in E.items() if os.path.exists(S + f"upload/{k}.mp4")}
json.dump(out, open("posts.json", "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)
print(len(out), "parts, last:", max(map(int, out)))
P
bash push_media.sh          # videos first, so a caption never points to a missing video
git add posts.json
git diff --cached --quiet || git commit -q -m "Add new parts" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
git push -q origin main
echo "poster updated"
