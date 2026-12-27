"""python batch.py voice|sheet|make ep30 ep31 ...   one at a time, safe for this 8 GB PC.
voice = narration only; sheet = picture preview; make = checks, final video, upload copy (< 10 MB). Skips nothing: rerun only what changed."""
import subprocess, sys, time
P = sys.executable
mode, *eps = sys.argv[1:]
subprocess.run(["node", "verify_ep.mjs", *eps], check=True)
bad = []
for e in eps:
    t = time.time()
    steps = {"voice": [[P, "reels.py", "script", e]], "sheet": [[P, "reels.py", "sheet", e]], "make": [[P, "reels.py", "build", e], [P, "light.py", e]]}[mode]
    ok = all(subprocess.run(s).returncode == 0 for s in steps)
    print(e, mode, "ok" if ok else "FAILED", f"{time.time() - t:.0f}s", flush=True)
    if not ok: bad.append(e)
print("ALL DONE" if not bad else f"FAILED: {bad}", flush=True); sys.exit(bool(bad))
