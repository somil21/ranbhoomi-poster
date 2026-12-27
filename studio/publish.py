"""Puts finished parts online: videos to the media branch first, then texts and episode files to main. Run by the workflow: publish.py <folder with epNN.mp4> ep41 ep42 ..."""
import datetime as D, json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path
folder, parts = Path(sys.argv[1]).resolve(), sys.argv[2:]; ROOT = Path(__file__).resolve().parent.parent; os.chdir(ROOT)
MEDIA, MAIN = os.environ.get("MEDIA_BRANCH", "media"), os.environ.get("MAIN_BRANCH", "main")
ME = ["-c", "user.name=poster", "-c", "user.email=poster@users.noreply.github.com"]
def g(*a, env=None, cwd=ROOT): return subprocess.run(["git", *a], capture_output=True, text=True, check=True, cwd=cwd, env={**os.environ, **(env or {})}).stdout.strip()
def raw(n): return f"https://raw.githubusercontent.com/somil21/ranbhoomi-poster/{MEDIA}/{n}.mp4"
# 1. videos. The branch is always one single commit, and videos older than 8 days are dropped, so the project stays small.
g("fetch", "-q", "--depth", "1", "--filter=blob:none", "origin", f"+refs/heads/{MEDIA}:refs/remotes/origin/{MEDIA}")
old = g("rev-parse", f"origin/{MEDIA}"); ix = {"GIT_INDEX_FILE": tempfile.mktemp()}
g("read-tree", old, env=ix); first = (D.date.today() - D.date(2026, 12, 26)).days - 8
for name in g("ls-files", env=ix).splitlines():
    m = re.fullmatch(r"ep(\d+)\.mp4", name)
    if m and int(m[1]) < first: g("update-index", "--force-remove", name, env=ix)
for e in parts: g("update-index", "--add", "--cacheinfo", f"100644,{g('hash-object', '-w', '--no-filters', str(folder / (e + '.mp4')))},{e}.mp4", env=ix)
names = g("ls-files", env=ix).splitlines(); tree = g("write-tree", "--missing-ok", env=ix)
c = g(*ME, "commit-tree", tree, "-m", "Reels waiting to be posted"); g("push", "-q", f"--force-with-lease=refs/heads/{MEDIA}:{old}", "origin", f"{c}:refs/heads/{MEDIA}")
print(len(names), "videos online")
# 2. texts and episode files
E = json.load(open("studio/posts/schedule_posts.json", encoding="utf-8"))["episodes"]
for n in range(5):
    wt = tempfile.mkdtemp(); shutil.rmtree(wt); g("fetch", "-q", "origin", f"+refs/heads/{MAIN}:refs/remotes/origin/{MAIN}"); g("worktree", "add", "-q", "--detach", wt, f"origin/{MAIN}"); W = Path(wt)
    for e in parts: shutil.copy(f"studio/episodes/{e}.js", W / "studio/episodes")
    shutil.copy("studio/engine/era.js", W / "studio/engine")
    for f in Path("studio/posts").glob("new_*.json"): shutil.copy(f, W / "studio/posts")
    def merge(path, add):
        d = json.load(open(W / path, encoding="utf-8")); add(d); (W / path).write_text(json.dumps(d, ensure_ascii=False, indent=1), "utf-8", newline="\n")
    merge("studio/posts/schedule_posts.json", lambda d: d["episodes"].update({e: E[e] for e in parts}))
    merge("posts.json", lambda d: d.update({str(int(e[2:])): dict(video=raw(e), caption=E[e]["instagram"], yt_title=E[e]["youtube_title"], yt_description=E[e]["youtube_description"], fb_text=E[e]["facebook"]) for e in parts}))
    g("add", "-A", "studio/episodes", "studio/engine/era.js", "studio/posts", "posts.json", cwd=wt); g(*ME, "commit", "-q", "-m", f"Add {parts[0]} to {parts[-1]}", cwd=wt)
    ok = subprocess.run(["git", "push", "-q", "origin", f"HEAD:refs/heads/{MAIN}"], cwd=wt).returncode == 0; g("worktree", "remove", "--force", wt)
    if ok: print("texts online for", ", ".join(parts)); break
else: sys.exit("Could not save the texts. The videos are online; run this again.")
