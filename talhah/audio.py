"""Synthesised music bed + SFX, mixed with the original dialogue (retimed to the edit)."""
import sys, subprocess, numpy as np, wave
from plan import B, TOTAL, BOUNDS, src2out

SR = 48000
SRC, OUT = sys.argv[1], sys.argv[2]
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(3)

def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=None, d=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4))
    if d: e *= np.exp(-t / d)
    if r: e *= np.clip((n / SR - t) / r, 0, 1)
    return e
def lp(x, k):  # cheap one-pole lowpass, k in 0..1 (array or scalar)
    y = np.empty_like(x); acc = 0.0; k = np.broadcast_to(k, x.shape)
    for i in range(len(x)): acc += k[i] * (x[i] - acc); y[i] = acc
    return y
def put(buf, t, x, g=1.0):
    i = int(t * SR); j = min(len(buf), i + len(x)); buf[i:j] += g * x[: j - i]
def note(m): return 440 * 2 ** ((m - 69) / 12)

# ---------------------------------------------------------------- SFX
def boom(d=1.6):
    t = tt(d); f = 55 * np.exp(-t * 2.2) + 32
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, d=0.55)
    x += 0.5 * lp(rng.standard_normal(len(t)), 0.05) * env(len(t), 0.001, d=0.08)
    return np.tanh(1.6 * x)
def whoosh(d=0.6, up=True):
    n = int(d * SR); s = np.linspace(0, 1, n); k = (0.02 + 0.25 * (s if up else 1 - s))
    x = lp(rng.standard_normal(n), k) * np.sin(np.pi * s) ** 1.5
    return x / (np.abs(x).max() + 1e-9)
def riser(d=1.6):
    n = int(d * SR); s = np.linspace(0, 1, n)
    x = lp(rng.standard_normal(n), 0.01 + 0.3 * s ** 2) * s ** 2
    f = 200 + 900 * s ** 2; x += 0.25 * np.sin(2 * np.pi * np.cumsum(f) / SR) * s ** 2
    return x / np.abs(x).max()
def shimmer(d=3.5):
    out = np.zeros(int(d * SR))
    for _ in range(70):
        f = rng.uniform(2500, 7000); t0 = rng.uniform(0, d - 0.4); dd = rng.uniform(0.15, 0.4)
        t = tt(dd); put(out, t0, np.sin(2 * np.pi * f * t) * env(len(t), 0.003, d=dd / 4), rng.uniform(0.2, 0.6))
    return out / np.abs(out).max() * np.minimum(1, np.linspace(0, 3, len(out)))
def tick(f=2200):
    t = tt(0.09); return np.sin(2 * np.pi * f * t) * env(len(t), 0.001, d=0.018) + 0.3 * rng.standard_normal(len(t)) * env(len(t), 0.0005, d=0.004)
def pop(f=900):
    t = tt(0.14); fr = f * (1 + 1.2 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(len(t), 0.001, d=0.035)
def chime():
    t = tt(2.5); x = sum(a * np.sin(2 * np.pi * note(m) * h * t) * np.exp(-t * (1.2 + h)) for m, a in [(84, 1), (91, .6), (88, .5)] for h in (1, 2.01))
    return x * env(len(t), 0.002) / 3

sfx = np.zeros(N)
h0, h1 = B["hook"]; s0, s1 = B["slomo"]; i0, i1 = B["intro"]
put(sfx, 0.0, boom(), 0.9)
put(sfx, 0.12, pop(700), 0.35); put(sfx, 0.42, pop(800), 0.35); put(sfx, 0.72, pop(950), 0.45)
put(sfx, h1 - 1.0, riser(1.0), 0.35)
put(sfx, h1 - 0.25, whoosh(0.5), 0.6)
put(sfx, s0 - 0.35, whoosh(0.7, up=False), 0.6)
put(sfx, s0 + 0.0, boom(2.4), 0.55)          # time-slows hit
put(sfx, s0 + 0.9, shimmer(3.6), 0.22)      # crumbs sparkle
put(sfx, s1 - 1.2, riser(1.2), 0.3)
put(sfx, s1 - 0.15, whoosh(0.45), 0.55)
put(sfx, s1, boom(1.2), 0.45)               # back to real time
for a in [11.8, 12.85, 14.0, 15.05, 16.7, 17.9]:
    put(sfx, src2out(a), tick(2400), 0.25); put(sfx, src2out(a) + 0.05, pop(1300), 0.18)
te = src2out(20.25)
put(sfx, te - 0.2, whoosh(0.6), 0.45); put(sfx, te + 0.25, boom(1.5), 0.4); put(sfx, te + 0.6, chime(), 0.35)

# ---------------------------------------------------------------- MUSIC (warm keys + soft beat, 92 bpm)
bpm = 92; beat = 60 / bpm
mus = np.zeros(N)
prog = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]]  # Fmaj7 Em7 Dm7 Cmaj7
def keys(chord, d):
    t = tt(d); x = 0
    for m in chord:
        f = note(m); x = x + (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3)) * (1 + 0.003 * np.sin(2 * np.pi * 5 * t))
    return x * env(len(t), 0.01, d=2.2, r=0.15) / len(chord)
def kick():
    t = tt(0.35); f = 120 * np.exp(-t * 30) + 45
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.001, d=0.12)
def hat():
    t = tt(0.06); return lp(rng.standard_normal(len(t)), 0.9) * env(len(t), 0.0005, d=0.012) * 0.6
bar = 4 * beat; t = 0.0; ci = 0
while t < TOTAL:
    ch = prog[ci % 4]
    put(mus, t, keys(ch, bar * 1.05), 0.55)
    put(mus, t, keys([ch[0] - 12], bar), 0.5)  # bass
    for b in range(4):
        tb = t + b * beat
        if b in (0, 2): put(mus, tb, kick(), 0.5)
        put(mus, tb + beat / 2, hat(), 0.25)
    t += bar; ci += 1
mus += 0.004 * lp(rng.standard_normal(N), 0.3)  # vinyl air
# arrangement: music sits under hook lightly, drops out into slow-mo (filtered), slams back after
gm = np.ones(N); tax = np.arange(N) / SR
gm *= np.interp(tax, [0, h1, h1 + 0.3, s0, s0 + 0.3, s1 - 0.3, s1, TOTAL - 1.2, TOTAL],
                     [0.35, 0.45, 0.8, 0.8, 0.12, 0.12, 0.85, 0.8, 0.0])
mus = mus * gm

# ---------------------------------------------------------------- DIALOGUE (original audio, retimed: only real-time segments)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
orig = np.frombuffer(raw, np.float32).astype(np.float64)
dia = np.zeros(N)
for name, o0, o1, a, b, sp in BOUNDS:
    if sp != 1.0: continue
    seg = orig[int(a * SR):int(b * SR)].copy(); f = int(0.04 * SR)
    seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    put(dia, o0, seg)
dia *= 1.6 / (np.abs(dia).max() + 1e-9) * 0.5
# duck music under dialogue
envd = np.convolve(np.abs(dia), np.ones(SR // 10) / (SR // 10), "same")
duck = 1 - 0.45 * np.clip(envd / (envd.max() * 0.25 + 1e-9), 0, 1)
# client supplied song replaces the synth bed: export SFX stem only, song is mixed in ffmpeg (see mix_song)
mix = 0.8 * sfx if len(sys.argv) > 3 and sys.argv[3] == '--sfx-only' else 0.55 * mus + 0.8 * sfx
mix = np.tanh(mix * 1.1) * 0.9
mix = mix[: int(TOTAL * SR)]
st = (np.stack([mix, mix], 1) * 32767).astype(np.int16)
with wave.open(OUT, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
print("wrote", OUT, len(mix) / SR)
