"""python ci_check.py ep41   checks the finished video; exit 1 if it must not go online."""
import re, subprocess, sys
from pathlib import Path
import imageio_ffmpeg
ep = sys.argv[1]; f, up = Path(f"out/{ep}.mp4"), Path(f"upload/{ep}.mp4"); bad = []
e = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-hide_banner", "-i", str(f), "-af", "ebur128=peak=true", "-vf", "blackdetect=d=0.6:pix_th=0.03", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", e).groups(); dur = int(h) * 3600 + int(m) * 60 + float(s)
size = re.search(r"(\d{3,4}x\d{3,4})", e)[1]; lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]); black = e.count("black_start"); mb = up.stat().st_size / 1048576
if not 38 <= dur <= 62: bad.append("length must be 40 to 60 s")
if size != "1080x1920": bad.append("wrong size")
if not -16 <= lufs <= -12: bad.append("loudness off")
if black > 1: bad.append("black pictures")
if not 1 < mb < 9.9: bad.append("file size off")
print(f"{ep}: {dur:.1f} s, {size}, {lufs} LUFS, black {black}, {mb:.1f} MB ->", "; ".join(bad) or "all checks passed"); sys.exit(bool(bad))
