import sys, random
from plan import W, H, B, TOTAL, src2out

PREVIEW = "--preview" in sys.argv
OUT = sys.argv[1]

def ts(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

GOLD = "&H006DC4F2&"   # #F2C46D
CREAM = "&H00DCF0FD&"
HDR = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,DM Sans 9pt,44,&H00FFFFFF,&H00FFFFFF,&H00101010,&H96000000,-1,0,0,0,100,100,0,0,1,3.2,1.5,2,60,60,175,1
Style: Big,Anton,104,&H00FFFFFF,&H00FFFFFF,&H00000000,&H78000000,0,0,0,0,100,100,1,0,1,0,4,5,40,40,0,1
Style: Script,Kaushan Script,58,{GOLD},{GOLD},&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,0,3,5,40,40,0,1
Style: Tag,DM Sans 9pt,24,&H00FFFFFF,&H00FFFFFF,&H00000000,&H50000000,-1,0,0,0,100,100,6,0,1,0,2,7,0,0,0,1
Style: Shape,DM Sans 9pt,20,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev = []
def add(t0, t1, style, text, layer=1):
    ev.append(f"Dialogue: {layer},{ts(t0)},{ts(t1)},{style},,0,0,0,,{text}")

def rect(x, y, w, h):
    return f"m {x} {y} l {x+w} {y} {x+w} {y+h} {x} {y+h}"

def flash(t, dur=0.22, a0="00"):
    add(t, t + dur, "Shape", f"{{\\pos(0,0)\\1c&HFFFFFF&\\1a&H{a0}&\\fad(0,{int(dur*1000)})\\p1}}{rect(0,0,W,H)}", layer=9)

def shade_top(t0, t1, h=620, alpha="50", fi=150, fo=200):
    # soft dark gradient-ish band behind top titles (blurred rect)
    add(t0, t1, "Shape", f"{{\\pos(0,0)\\1c&H000000&\\1a&H{alpha}&\\blur60\\fad({fi},{fo})\\p1}}{rect(-100,-100,W+200,h)}", layer=0)

def pop(t0, t1, style, text, x, y, d=0, extra=""):
    # scale-pop in with overshoot, fade out
    a = int(d * 1000)
    add(t0, t1, style,
        f"{{\\an5\\pos({x},{y})\\alpha&HFF&\\fscx130\\fscy130\\blur6{extra}"
        f"\\t({a},{a+1},\\alpha&H00&)\\t({a},{a+180},0.6,\\fscx96\\fscy96\\blur0)\\t({a+180},{a+300},\\fscx100\\fscy100)"
        f"\\fad(0,180)}}{text}")

# ---------------- HOOK (cold open on the crumble drop) ----------------
h0, h1 = B["hook"]
flash(0.0, 0.35)
shade_top(0, h1 + 0.05, h=700, alpha="40", fi=0)
add(0.05, h1, "Script", f"{{\\an5\\pos(360,250)\\fad(250,150)\\t(0,1800,\\fsp3)}}Talhah Cookies")
pop(0.12, h1, "Big", "MENU KUIH RAYA", 360, 355, extra="\\fs96")
pop(0.42, h1, "Big", "YANG DITUNGGU-TUNGGU", 360, 455, extra="\\fs72")
pop(0.72, h1, "Big", f"{{\\1c{GOLD}}}2027", 360, 575, extra="\\fs130")
flash(h1, 0.16, "30")

# ---------------- INTRO ----------------
i0, i1 = B["intro"]
add(i0 + 0.15, i1 - 0.2, "Tag", f"{{\\pos(44,96)\\fad(300,300)\\1a&H20&}}TALHAH COOKIES  ·  KOLEKSI RAYA")

# ---------------- SLOW-MO crumble drop ----------------
s0, s1 = B["slomo"]
flash(s0, 0.18, "60")
bar = 96
# cinematic letterbox slides in / out
add(s0, s1, "Shape", f"{{\\pos(0,0)\\1c&H000000&\\move(0,{-bar},0,0,0,350)\\t({int((s1-s0)*1000)-350},{int((s1-s0)*1000)},\\fscy0)\\p1}}{rect(0,0,W,bar)}", layer=8)
add(s0, s1, "Shape", f"{{\\pos(0,{H-bar})\\1c&H000000&\\move(0,{H},0,{H-bar},0,350)\\fad(0,300)\\p1}}{rect(0,0,W,bar)}", layer=8)
add(s0 + 0.3, s1 - 0.3, "Tag", f"{{\\pos(44,{bar+34})\\fad(250,250)\\1c{GOLD}}}●  SLOW MOTION  ·  0.45×")
shade_top(s0 + 0.5, s1 - 0.1, h=560, alpha="70")
add(s0 + 0.7, s1 - 0.2, "Script", f"{{\\an5\\pos(360,300)\\fad(400,300)}}sentuhan terakhir")
pop(s0 + 1.0, s1 - 0.2, "Big", "TABURAN CRUMBLE", 360, 395, extra="\\fs86")
# twinkles around the board while the crumbs land
random.seed(7)
for k in range(14):
    t = s0 + 1.4 + random.random() * 3.0
    x, y = random.randint(130, 600), random.randint(560, 1000)
    sz = random.choice([10, 14, 18])
    star = f"m 0 {-sz} b 2 -2 2 -2 {sz} 0 b 2 2 2 2 0 {sz} b -2 2 -2 2 {-sz} 0 b -2 -2 -2 -2 0 {-sz}"
    add(t, t + 0.9, "Shape", f"{{\\an7\\pos({x},{y})\\1c{CREAM}\\blur1.2\\alpha&HFF&\\t(0,250,\\alpha&H10&)\\t(250,900,\\alpha&HFF&\\frz90)\\p1}}{star}", layer=7)
flash(s1, 0.14, "70")

# ---------------- TOUR: flavour roll ----------------
FLAV = [  # (src in, src out, name) — names per official Raya 2027 poster
    (11.8, 12.5, "KOROVA SABLÉ"),
    (12.5, 13.2, "ESPRESSO HAZEL CREAM CROWN"),
    (13.2, 14.0, "GOLDEN BLOOM ANANAS"),
    (14.0, 15.0, "MIDNIGHT ALMOND BERRY"),
    (15.05, 16.55, "STRAWBERRY MATCHA DREAM"),
    (16.6, 17.4, "BELGIAN CHOCOLATE TRIO"),
    (17.4, 18.0, "ROYALE CHOCO POPS"),
    (18.0, 19.7, "RASPBERRY CHEESECAKE CRUMBLE"),
]
for n, (a, b, name) in enumerate(FLAV, 1):
    t0, t1 = src2out(a), src2out(b)
    ms = int((t1 - t0) * 1000)
    # gold accent bar wipes in, then counter + name slide up
    add(t0, t1, "Shape", f"{{\\pos(44,212)\\1c{GOLD}\\fscx0\\t(0,220,0.5,\\fscx100)\\fad(0,150)\\p1}}{rect(0,0,6,74)}", layer=3)
    add(t0, t1, "Tag", f"{{\\move(64,214,64,206,0,220)\\fad(160,150)\\1c{GOLD}\\fs22}}{n:02d} / 08")
    add(t0 + 0.06, t1, "Tag", f"{{\\move(64,252,64,240,0,240)\\fad(180,150)\\fs36\\fsp2\\bord0\\shad2}}{name}")
# early tour breathing-room tag
add(src2out(6.2), src2out(9.6), "Tag", f"{{\\pos(44,96)\\fad(300,300)\\1a&H20&}}8 PERISA  ·  ALL-BUTTER")

# ---------------- SUBTITLES (bottom) ----------------
SUBS = [
    (0.00, 1.25, "Tak apa, nanti aku cuba."),
    (9.84, 10.50, "Okay."),
    (11.06, 12.50, "Okay, okay."),
    (13.30, 14.40, "Kita share video, kan?"),
    (14.80, 16.55, "Aku tak tahu nak cakap apa."),
    (16.60, 18.10, "Nak share semua, kan?"),
    (19.40, 20.30, f"{{\\1c{GOLD}}}Mestilah!"),
]
for a, b, txt in ([] if True else SUBS):  # background voices removed -> no dialogue subs
    t0, t1 = src2out(a), src2out(b)
    add(t0, t1, "Sub", f"{{\\fad(90,110)\\move(360,{H-170},360,{H-175},0,140)\\an2}}{txt}")

# ---------------- END CARD (logo overlaid by ffmpeg: see LOGO_* in plan) ----------------
t_end0 = src2out(20.25)
add(t_end0, TOTAL, "Shape", f"{{\\pos(0,0)\\1c&H0B0A08&\\1a&HFF&\\t(0,600,\\1a&H48&)\\p1}}{rect(0,0,W,H)}", layer=5)
add(t_end0 + 0.7, TOTAL, "Shape", f"{{\\pos(260,790)\\1c{GOLD}\\fscx0\\t(0,450,0.5,\\fscx100)\\p1}}{rect(0,0,200,3)}", layer=6)
add(t_end0 + 0.8, TOTAL, "Script", f"{{\\an5\\pos(360,860)\\fad(400,0)}}Pilih semua. Mestilah.", layer=6)
add(t_end0 + 1.1, TOTAL, "Tag", f"{{\\an5\\pos(360,945)\\fad(400,0)\\fs24\\1c{GOLD}}}PRE-ORDER SEKARANG  ·  RAYA 2027", layer=6)

if PREVIEW:
    add(0, TOTAL, "Tag", "{\\an9\\pos(690,40)\\fs20\\1a&H70&\\fsp4}PREVIEW", layer=10)

open(OUT, "w").write(HDR + "\n".join(ev) + "\n")
print("events", len(ev))
