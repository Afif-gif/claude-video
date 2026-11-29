# Edit decision list for IMG_1118 (Talhah Cookies) — shared by video, subs and audio builders.
W, H, FPS = 720, 1280, 30

# segments: (name, src_in, src_out, speed)
SEGS = [
    ("hook", 4.15, 4.96, 0.45),   # cold-open teaser: crumbs falling, slow-mo, tight zoom
    ("intro", 0.00, 3.40, 1.0),   # original opening
    ("slomo", 3.40, 5.60, 0.45),  # the crumble drop — slow-mo + zoom in
    ("tour", 5.60, 21.40, 1.0),   # jars / flavour tour
]
END_HOLD = 1.4  # freeze on last frame for end card

def seg_bounds():
    out, t = [], 0.0
    for name, a, b, sp in SEGS:
        d = (b - a) / sp
        out.append((name, t, t + d, a, b, sp))
        t += d
    return out, t + END_HOLD

BOUNDS, TOTAL = seg_bounds()
B = {n: (s, e) for n, s, e, *_ in BOUNDS}

def src2out(t):
    for name, s, e, a, b, sp in BOUNDS[1:]:
        if a <= t <= b:
            return s + (t - a) / sp
    raise ValueError(t)

if __name__ == "__main__":
    for b in BOUNDS: print(b)
    print("TOTAL", TOTAL)
