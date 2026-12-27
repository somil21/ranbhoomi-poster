"""Original score + sound effects, synthesised from scratch (nothing sampled, so no copyright claims), mixed under the voice."""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
R = np.random.default_rng(7)
D2 = 73.42                                   # tonic Sa = D


def tt(d): return np.arange(int(d * SR)) / SR
def noise(d): return R.standard_normal(int(d * SR))
def band(x, lo, hi):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR)
    f *= (1 / (1 + (lo / np.maximum(q, 1e-3)) ** 6)) * (1 / (1 + (q / hi) ** 6)); return np.fft.irfft(f, len(x))
def add(buf, x, t, g=1.0):
    i = int(t * SR)
    if i < 0: x, i = x[-i:], 0
    n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n] * g
def norm(x): return x / (np.abs(x).max() + 1e-9)


# ---- instruments ----
def drum(f0=120, f1=52, d=.55, slap=.25):
    t = tt(d); ph = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 26)) / SR
    x = np.sin(ph) * np.exp(-t * 7) + .3 * np.sin(ph * 1.59) * np.exp(-t * 16); return norm(x + slap * band(noise(d), 700, 4200) * np.exp(-t * 60))
def tick(d=.12): t = tt(d); return norm(band(noise(d), 1500, 6500) * np.exp(-t * 55) + .6 * np.sin(2 * np.pi * 420 * t) * np.exp(-t * 45))
def pluck(f, d=3.2):                          # tanpura-like buzz
    t = tt(d); x = sum(np.sin(2 * np.pi * f * k * t * (1 + .00012 * k * k)) * np.exp(-t * (.7 + .16 * k)) * (1 / k ** .75) * (1 + .6 * np.sin(k * 1.7)) for k in range(1, 15))
    return norm(x * np.minimum(1, t / .012))
def lead(f, d, kind="flute"):
    t = tt(d); v = 1 + .007 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .4); ph = 2 * np.pi * np.cumsum(f * v * (1 - .05 * np.exp(-t * 14))) / SR
    if kind == "flute": x = np.sin(ph) + .28 * np.sin(2 * ph) + .08 * np.sin(3 * ph) + .035 * band(noise(d), 900, 5000)[:len(t)]
    else: x = sum(np.sin(k * ph) / k ** .8 * np.exp(-((k * f - 1300) / 1500) ** 2) for k in range(1, 12))
    e = np.minimum(1, t / .09) * np.minimum(1, (d - t) / .16); return norm(x) * e
def pad(f, d): t = tt(d); return norm(sum(np.sin(2 * np.pi * f * m * t + p) * a for m, p, a in [(1, 0, 1), (1.003, 1, .8), (1.5, 2, .5), (2, .5, .35), (2.004, 1.5, .3)]) * (.8 + .2 * np.sin(2 * np.pi * .13 * t)))


# ---- sound effects ----
def fx(name):
    if name == "boom": t = tt(1.8); return norm(np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-t * 9)) / SR) * np.exp(-t * 2.6) + .35 * band(noise(1.8), 40, 700) * np.exp(-t * 5))
    if name == "clash":
        t = tt(1.1); x = sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * (4 + i * 1.1)) for i, f in enumerate([1870, 2730, 3910, 5230, 6470, 8120])); return norm(x + 1.6 * band(noise(1.1), 2500, 9000) * np.exp(-t * 42))
    if name == "whoosh": t = tt(.6); return norm(band(noise(.6), 300, 2600) * np.sin(np.pi * t / .6) ** 2)
    if name == "arrows":
        b = np.zeros(int(1.8 * SR))
        for i in range(16):
            d = .28 + R.random() * .2; t = tt(d); add(b, band(noise(d), 1400, 6000) * np.sin(np.pi * t / d) ** 2, R.random() * 1.2, .5 + R.random() * .5)
        return norm(b)
    if name == "hooves":
        b = np.zeros(int(2.6 * SR)); h = norm(np.sin(2 * np.pi * 95 * tt(.09)) * np.exp(-tt(.09) * 42) + .4 * band(noise(.09), 500, 2500) * np.exp(-tt(.09) * 80))
        for k in range(6):
            for o, g in [(0, .8), (.09, .6), (.2, 1)]: add(b, h, k * .42 + o, g * (.8 + R.random() * .3))
        return norm(b)
    if name == "shot": t = tt(1.3); return norm(band(noise(1.3), 120, 6500) * (np.exp(-t * 34) + .16 * np.exp(-t * 4.2)))
    if name == "fire":
        d = 4; x = band(noise(d), 90, 900) * .35
        for _ in range(110): add(x, band(noise(.02), 1500, 8000), R.random() * (d - .1), .5 + R.random())
        return norm(x * np.minimum(1, tt(d) / .4) * np.minimum(1, (d - tt(d)) / .8))
    if name == "trumpet":
        d = 1.35; t = tt(d); f = 330 + 260 * np.sin(np.pi * np.minimum(1, t / 1.0)) + 18 * np.sin(2 * np.pi * 31 * t); ph = 2 * np.pi * np.cumsum(f) / SR; return norm((sum(np.sin(k * ph) / k ** .6 for k in range(1, 9)) + .5 * band(noise(d), 800, 3500)) * np.sin(np.pi * t / d) ** .6)
    if name == "neigh":
        d = 1.25; t = tt(d); f = 1150 - 520 * t / d + 130 * np.sin(2 * np.pi * 13 * t) * np.minimum(1, t / .2); ph = 2 * np.pi * np.cumsum(f) / SR; return norm((sum(np.sin(k * ph) / k for k in range(1, 6)) + .25 * band(noise(d), 1000, 4000)) * np.minimum(1, t / .05) * np.exp(-t * 1.7))
    if name == "crowd": d = 2.8; t = tt(d); return norm(band(noise(d), 250, 1500) * (.6 + .4 * np.sin(2 * np.pi * 3.1 * t + np.sin(7 * t))) * np.sin(np.pi * t / d) ** .8)
    if name == "splash": t = tt(1.2); return norm(band(noise(1.2), 350, 5200) * np.exp(-t * 4.5) * np.minimum(1, t / .02))
    if name == "wind": d = 4; t = tt(d); return norm(band(noise(d), 160, 850) * (.6 + .4 * np.sin(2 * np.pi * .4 * t)) * np.sin(np.pi * t / d))
    if name == "heart":
        b = np.zeros(int(2.4 * SR)); h = drum(70, 42, .3, 0)
        for k in range(3): add(b, h, k * .8, 1); add(b, h, k * .8 + .22, .65)
        return norm(b)
    if name == "bell": t = tt(2.6); return norm(sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (1 + i * .7)) / (i + 1) for i, f in enumerate([523, 1046, 1410, 2093, 2794])))
    if name == "nagada":
        b = np.zeros(int(2.2 * SR)); x = drum(150, 62, .6, .4)
        for k, g in [(0, 1), (.42, .6), (.62, .6), (.84, 1), (1.05, .5), (1.26, 1), (1.36, .7), (1.46, 1)]: add(b, x, k, g)
        return norm(b)
    raise KeyError(name)


FXG = {"boom": .8, "clash": .34, "whoosh": .32, "arrows": .4, "hooves": .5, "shot": .55, "fire": .26, "trumpet": .34, "neigh": .24, "crowd": .26, "splash": .4, "wind": .22, "heart": .7, "bell": .22, "nagada": .6}

# Phrases in scale degrees (semitones from Sa); minor-ish raga colour for tension/grief, major pentatonic for triumph
PHR = {"tense": [(0, 2), (1, 1), (0, 1), (-4, 2), (-5, 2)], "sad": [(7, 2), (8, 1), (7, 1), (3, 2), (1, 1), (0, 3)], "calm": [(7, 2), (9, 1), (7, 1), (4, 2), (2, 1), (0, 3)], "triumph": [(0, 1), (4, 1), (7, 1), (12, 2), (9, 1), (7, 2)], "battle": [(0, 1), (0, .5), (1, .5), (0, 1), (-2, 1), (0, 1)]}
PAT = {  # 16 steps: big drum, mid drum, tick
    "battle": ("X..x..X.x.X..x.x", "..x.x..xx..x.xxx", "x.xxx.xxx.xxx.xx"), "tense": ("X.......x.......", "......x.......x.", "...x.......x...."),
    "triumph": ("X...x.X.X...x.X.", "..x...x...x..xxx", "x.x.x.x.x.x.x.x."), "calm": ("................", "................", "................"), "sad": ("................", "................", "................")}


def music(scenes, total):
    m = np.zeros(int((total + 1) * SR)); step = 60 / 112 / 4 * 1.0
    m += pad(D2, total + 1)[:len(m)] * .10
    pl = {f: pluck(f) for f in (D2 * 1.5, D2 * 2, D2)}
    for k in range(int(total / 2.6) + 1):
        for i, f in enumerate((D2 * 1.5, D2 * 2, D2 * 2, D2)): add(m, pl[f], k * 2.6 + i * .55, .10)
    big_, mid, tk = drum(120, 50, .7, .2), drum(210, 105, .35, .35), tick()
    n = 0
    while n * step < total:
        t = n * step; sc = next((s for s in scenes if t < s["start"] + s["dur"]), scenes[-1]); p = PAT[sc["mood"]]; g = .55 if sc["mood"] == "tense" else 1
        for tr, x, v in ((p[0], big_, .42), (p[1], mid, .17), (p[2], tk, .05)):
            c = tr[n % 16]
            if c != ".": add(m, x, t, v * g * (1 if c == "X" else .66))
        n += 1
    for sc in scenes:
        t, end = sc["start"] + .2, sc["start"] + sc["dur"] - .3; k = 0; ph = PHR[sc["mood"]]; bt = {"battle": .54, "triumph": .54, "tense": .8, "sad": .72, "calm": .66}[sc["mood"]]; kind = "reed" if sc["mood"] in ("battle", "triumph") else "flute"
        while t < end:
            st, b = ph[k % len(ph)]; d = min(b * bt, end - t)
            if d > .15: add(m, lead(D2 * 4 * 2 ** (st / 12), d * 1.04, kind), t, {"battle": .045, "triumph": .06, "tense": .05, "sad": .075, "calm": .065}[sc["mood"]])
            t += b * bt; k += 1
    return m[:int(total * SR)]


def mix(ep):
    d = ROOT / "build" / ep; tm = json.loads((d / "timing.json").read_text("utf-8")); total = tm["total"]
    with wave.open(str(d / "voice.wav")) as w: v = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float64) / 32768; vs = w.getframerate()
    n = int(total * SR); voice = np.interp(np.arange(n) / SR, np.arange(len(v)) / vs, v)
    mus = music(tm["scenes"], total); mus = np.pad(mus, (0, n - len(mus))) if len(mus) < n else mus[:n]
    w = int(.18 * SR); c = np.cumsum(np.pad(np.abs(voice), (w, 0))); env = (c[w:] - c[:-w]) / w; duck = 1 - .5 * np.clip(env / .03, 0, 1)
    sfx = np.zeros(n + SR * 5); lib = {}
    for sc in tm["scenes"]:
        for e in sc["sfx"]:                       # [name, lineIndex|null, offset, gain?]
            t = sc["start"] + (sc["lines"][e[1]]["start"] if e[1] is not None else 0) + e[2]
            if e[0] not in lib: lib[e[0]] = fx(e[0])
            add(sfx, lib[e[0]], t, FXG[e[0]] * (e[3] if len(e) > 3 else 1))
    sfx = sfx[:n] * (1 - .28 * np.clip(env / .03, 0, 1))
    x = voice * 2.5 + mus * duck * .72 + sfx * .62
    f = int(.9 * SR); x[-f:] *= np.linspace(1, 0, f) ** 1.2; x = np.tanh(x * .8) / np.tanh(.95); x = np.clip(x, -1, 1)
    with wave.open(str(d / "audio.wav"), "wb") as w2: w2.setnchannels(1); w2.setsampwidth(2); w2.setframerate(SR); w2.writeframes((x * 32000).astype("<i2").tobytes())


def mux(ep, out):
    d = ROOT / "build" / ep
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-i", str(d / "video.mp4"), "-i", str(d / "audio.wav"), "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "44100", "-ac", "2", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", str(out)], check=True)


if __name__ == "__main__":
    for e in sys.argv[1:]: mix(e)
