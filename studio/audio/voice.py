"""Hindi narration. Reads build/<ep>/script.json, writes build/<ep>/voice.wav + timing.json (which drives the animation)."""
import hashlib, json, sys, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 24000
LEAD, GAP, TAIL, END = 0.30, 0.26, 0.42, 1.75   # seconds: scene lead-in, between lines, scene tail, end card
_k = None


def tts(text, voice, speed):
    global _k
    f = ROOT / "build" / "voice_cache" / (hashlib.sha1(f"{voice}|{speed}|{text}".encode()).hexdigest()[:16] + ".npy")
    if f.exists():
        return np.load(f)
    if _k is None:
        from kokoro_onnx import Kokoro
        _k = Kokoro(str(ROOT / "models/kokoro-v1.0.int8.onnx"), str(ROOT / "models/voices-v1.0.bin"))
    a, sr = _k.create(text, voice=voice, speed=speed, lang="hi")
    assert sr == SR
    a = np.asarray(a, dtype=np.float32).reshape(-1)
    env = np.convolve(np.abs(a), np.ones(480) / 480, "same")          # trim silence
    on = np.where(env > max(0.006, env.max() * 0.03))[0]
    a = a[max(0, on[0] - 600): on[-1] + 1800]
    a *= 0.12 / (np.sqrt(np.mean(a[np.abs(a) > 0.01] ** 2)) + 1e-9)   # even loudness between lines
    f.parent.mkdir(parents=True, exist_ok=True)
    np.save(f, a)
    return a


def build(ep):
    cfg = json.loads((ROOT / "config.json").read_text("utf-8"))["voice"]
    d = ROOT / "build" / ep
    s = json.loads((d / "script.json").read_text("utf-8"))
    out, scenes, T = [], [], 0.0
    for i, sc in enumerate(s["scenes"]):
        t, lines = LEAD, []
        buf = [np.zeros(int(LEAD * SR), np.float32)]
        for j, l in enumerate(sc["lines"]):
            a = tts(l["v"], cfg["name"], cfg["speed"])
            lines.append({"c": l["c"], "start": round(t, 3), "end": round(t + len(a) / SR, 3)})
            t += len(a) / SR
            g = GAP if j < len(sc["lines"]) - 1 else TAIL + sc.get("hold", 0) + (END if i == len(s["scenes"]) - 1 else 0)
            buf += [a, np.zeros(int(g * SR), np.float32)]
            t += g
        x = np.concatenate(buf)
        dur = len(x) / SR
        scenes.append({"start": round(T, 4), "dur": round(dur, 4), "mood": sc["mood"], "sfx": sc["sfx"], "lines": lines})
        out.append(x)
        T += dur
    x = np.clip(np.concatenate(out), -1, 1)
    with wave.open(str(d / "voice.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
    (d / "timing.json").write_text(json.dumps({"total": round(T, 3), "scenes": scenes}, ensure_ascii=False, indent=1), "utf-8")
    print(f"{ep}: voice {T:.1f}s, {len(scenes)} scenes")


if __name__ == "__main__":
    for e in sys.argv[1:]:
        build(e)
