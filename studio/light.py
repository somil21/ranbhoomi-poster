"""light.py ep01 [ep02 ...]: makes upload/epNN.mp4, a copy under 9.5 MB (two passes) for browser upload."""
import subprocess, sys, re, os, imageio_ffmpeg
F = imageio_ffmpeg.get_ffmpeg_exe()
for e in sys.argv[1:]:
    src, dst, log = f"out/{e}.mp4", f"upload/{e}.mp4", f"build/{e}/pass"
    h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", subprocess.run([F, "-i", src], capture_output=True, text=True).stderr).groups()
    dur = int(h) * 3600 + int(m) * 60 + float(s)
    kb = int(9.2 * 8388.608 / dur - 135)
    base = [F, "-y", "-loglevel", "error", "-i", src, "-c:v", "libx264", "-preset", "medium", "-threads", "4", "-b:v", f"{kb}k", "-passlogfile", log, "-pix_fmt", "yuv420p"]
    subprocess.run(base + ["-pass", "1", "-an", "-f", "null", os.devnull], check=True)
    subprocess.run(base + ["-pass", "2", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", dst], check=True)
    mb = os.path.getsize(dst) / 1048576; assert mb < 9.9, mb
    print(e, f"{dur:.1f}s {kb}k {mb:.2f} MB")
