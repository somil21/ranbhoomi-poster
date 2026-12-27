"""python posts/add_posts.py posts/new_YYYY-MM-DD.json
Adds text for ep30 onward to schedule_posts.json. Input: {"ep30": {"yt": title, "body": 2-3 short lines, "next": "...", "tags": "#A #B ..."}}.
Series, part number and the AI note are filled in here. Refuses text over the platform limits. (make_posts.py only rebuilds Parts 1-29: do not run it again.)"""
import json, re, subprocess, sys
from pathlib import Path
P = Path(__file__).resolve().parent; f = P / "schedule_posts.json"
d = json.loads(f.read_text("utf-8")); new = json.loads(Path(sys.argv[1]).read_text("utf-8"))
NOTE = "Animation aur awaaz AI ki madad se banaye gaye hain."
for ep, x in new.items():
    assert int(ep[2:]) >= 30, ep
    m = json.loads(subprocess.run(["node", "--input-type=module", "-e", f"const m=(await import('./episodes/{ep}.js')).default;console.log(JSON.stringify([m.series,m.n,m.of]))"], cwd=P.parent, capture_output=True, text=True, check=True, encoding="utf-8").stdout)
    series, n, of = m[0].title(), m[1], m[2]
    body = f"{x['body']}\n\nBhaag {n}/{of}." + (f" Kal: {x['next']}. Follow karein." if x.get("next") else "")
    tags = f"{x['tags']} #IndianHistory #RanbhoomiGatha"
    assert len(x["yt"]) <= 100 and "<" not in x["yt"], (ep, "title", len(x["yt"]))
    assert tags.count("#") <= 13, (ep, "too many hashtags")
    assert not re.search("[\u2013\u2014]", x["yt"] + body), (ep, "no long dashes")
    d["episodes"][ep] = {"series": series, "part": n, "of": of, "instagram": f"{body}\n\n{NOTE}\n.\n{tags} #ReelsIndia #HistoryReels", "facebook": f"{body}\n\n{NOTE}\n\n{tags}",
        "youtube_title": x["yt"], "youtube_description": f"{body}\n\n{NOTE}\n\n{tags} #Shorts", "story": f"NAYA BHAAG AA GAYA! {series}, Bhaag {n}. Poora reel profile par."}
    assert len(d["episodes"][ep]["instagram"]) < 2200
f.write_text(json.dumps(d, ensure_ascii=False, indent=1), "utf-8"); print("added", ", ".join(new), "| total", len(d["episodes"]))
