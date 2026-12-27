"""One command for the whole pipeline.
   python reels.py build ep01 [ep02 ...|all]   voice -> animation -> music/sfx -> out/epNN.mp4 + cover
   python reels.py sheet ep01                  quick contact sheet (build/ep01/sheet.jpg), no video
   python reels.py check                       size, length, loudness of every finished reel
"""
import json, os, re, subprocess, sys
from pathlib import Path
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "audio"))
sys.stdout.reconfigure(encoding="utf-8")
FF = imageio_ffmpeg.get_ffmpeg_exe()
ENV = {**os.environ, "FFMPEG": FF}


def node(*a): subprocess.run(["node", *map(str, a)], cwd=ROOT, env=ENV, check=True)
def eps(a): return sorted(p.stem for p in (ROOT / "episodes").glob("ep*.js")) if a in ([], ["all"]) else a


def script(ep):
    (ROOT / "build" / ep).mkdir(parents=True, exist_ok=True)
    node("engine/script.mjs", ep)
    import voice
    voice.build(ep)


def build(ep):
    import mix
    script(ep)
    node("engine/render.mjs", ep, "video")
    mix.mix(ep)
    (ROOT / "out").mkdir(exist_ok=True)
    mix.mux(ep, ROOT / "out" / f"{ep}.mp4")
    subprocess.run([FF, "-y", "-loglevel", "error", "-ss", "1.6", "-i", str(ROOT / "out" / f"{ep}.mp4"), "-frames:v", "1", "-q:v", "2", str(ROOT / "out" / f"{ep}_cover.jpg")], check=True)
    print(f"{ep}: done -> out/{ep}.mp4")


def check():
    for p in sorted((ROOT / "out").glob("ep*.mp4")):
        e = subprocess.run([FF, "-hide_banner", "-i", str(p), "-af", "ebur128=peak=true", "-vf", "blackdetect=d=0.6:pix_th=0.03", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
        dur = re.search(r"Duration: ([\d:.]+)", e)[1]; size = re.search(r"(\d{3,4}x\d{3,4})", e)[1]; lu = re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]; pk = re.findall(r"Peak:\s+(-?[\d.]+)", e)[-1]
        print(f"{p.name}  {dur}  {size}  {p.stat().st_size / 1e6:.1f} MB  {lu} LUFS  peak {pk} dB  black:{e.count('black_start')}")


if __name__ == "__main__":
    cmd, *a = sys.argv[1:] or ["help"]
    if cmd == "build": [build(e) for e in eps(a)]
    elif cmd == "script": [script(e) for e in eps(a)]
    elif cmd == "sheet":
        for e in eps(a): script(e); node("engine/render.mjs", e, "sheet", "per=2&cols=6")
    elif cmd == "check": check()
    else: print(__doc__)
