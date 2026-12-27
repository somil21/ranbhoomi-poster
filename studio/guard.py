"""Looks at what a branch changed against main. Only episode files may change; finished episodes never. Writes parts= and final= for the workflow."""
import json, os, re, subprocess, sys
g = lambda *a: subprocess.run(["git", *a], capture_output=True, text=True, check=True).stdout
MAIN = os.environ.get("MAIN_REF", "origin/main"); base = g("merge-base", MAIN, "HEAD").strip()
OK = re.compile(r"studio/(episodes/ep\d{2,3}\.js|engine/era\.js|posts/new_[\w-]+\.json|posts/schedule_posts\.json|ready\.json|sheets/[\w.-]+)$")
rows = [l.split("\t") for l in g("diff", "--name-status", "--no-renames", base, "HEAD").splitlines()]
no = [r[-1] for r in rows if not OK.match(r[-1])]
if no: sys.exit("These files may not be changed here: " + ", ".join(no))
done = set(re.findall(r"studio/episodes/(ep\d+)\.js", g("ls-tree", "-r", "--name-only", MAIN)))
eps = [(r[0], re.search(r"(ep\d+)\.js", r[-1])[1]) for r in rows if "/episodes/" in r[-1]]
old = [e for s, e in eps if e in done]
if old: sys.exit("Finished episodes may not be changed: " + ", ".join(old))
parts = sorted({e for s, e in eps if s != "D"}, key=lambda e: int(e[2:])); last = max(int(e[2:]) for e in done)
if [int(p[2:]) for p in parts] != list(range(last + 1, last + 1 + len(parts))): sys.exit(f"Parts must follow ep{last} without gaps, found: {parts}")
if len(parts) > 6: sys.exit("At most 6 parts at a time.")
final = os.path.exists("studio/ready.json")
if final and sorted(json.load(open("studio/ready.json"))) != sorted(parts): sys.exit("ready.json must list exactly these parts: " + json.dumps(parts))
print("parts", parts, "final", final)
if os.environ.get("GITHUB_OUTPUT"): open(os.environ["GITHUB_OUTPUT"], "a").write(f"parts={json.dumps(parts)}\nfinal={str(final).lower()}\n")
