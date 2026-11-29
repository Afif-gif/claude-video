import subprocess, sys
from plan import SEGS, W, H, FPS, END_HOLD

SRC, OUT = sys.argv[1], sys.argv[2]
SS = 2  # supersample factor for smooth zooms

def smooth(p):  # smoothstep on expression p (already clipped 0..1)
    return f"(({p})*({p})*(3-2*({p})))"

def clip01(e):
    return f"min(max({e},0),1)"

# zoom programs per segment: (z_expr(t), focus x frac, focus y frac)
ZOOM = {
    "hook": (f"1.75+0.12*{smooth(clip01('t/1.8'))}", 0.60, 0.60),
    "intro": (f"1.0+0.06*{smooth(clip01('t/3.4'))}", 0.5, 0.55),
    # slow push from wide to the board as crumbs land
    "slomo": (f"1.0+0.62*{smooth(clip01('(t-0.2)/2.6'))}", 0.57, 0.70),
    "tour": ("1.0", 0.5, 0.5),
}

GRADE = ",".join([
    # lighting: lift exposure a touch, protect highlights, deepen blacks
    "eq=contrast=1.08:brightness=0.02:saturation=1.12:gamma=1.03",
    "curves=master='0/0.015 0.18/0.15 0.5/0.52 0.82/0.86 1/0.97'",
    # warm, golden premium look: warm mids/highs, slightly teal shadows
    "colorbalance=rs=-0.02:gs=0.0:bs=0.03:rm=0.035:gm=0.005:bm=-0.03:rh=0.03:gh=0.01:bh=-0.04",
    "unsharp=5:5:0.45:5:5:0.0",
    "vignette=angle=PI/5.2:mode=forward",
    "noise=alls=3:allf=t",
])

parts, labels = [], []
for i, (name, a, b, sp) in enumerate(SEGS):
    z, fx, fy = ZOOM[name]
    chain = f"[0:v]trim=start={a}:end={b},setpts=PTS-STARTPTS"
    if sp != 1.0:
        chain += f",setpts=PTS/{sp},minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1"
    chain += f",fps={FPS}"
    if z != "1.0":
        zz = z.replace("t", f"(in/{FPS})")
        chain += (f",scale={W*SS}:{H*SS}:flags=bicubic"
                  f",zoompan=z='{zz}':x='iw*{fx}-iw/zoom/2':y='ih*{fy}-ih/zoom/2':d=1:s={W}x{H}:fps={FPS}")
    if name == "tour":
        chain += f",tpad=stop_mode=clone:stop_duration={END_HOLD}"
    chain += f",setsar=1,format=yuv420p[v{i}]"
    parts.append(chain)
    labels.append(f"[v{i}]")

fc = ";".join(parts) + f";{''.join(labels)}concat=n={len(SEGS)}:v=1:a=0,{GRADE}[vg]"
cmd = ["ffmpeg", "-v", "error", "-y", "-i", SRC, "-filter_complex", fc, "-map", "[vg]",
       "-c:v", "libx264", "-preset", "fast", "-crf", "14", "-pix_fmt", "yuv420p", OUT]
subprocess.run(cmd, check=True)
