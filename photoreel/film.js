// Cake Pops photo reel — The Party Snacks. 9:16, 20 s @ 120 bpm (40 beats).
// Real photos only, moved with a camera; type, emoji and sound on the beat grid.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, rrect, hash01, bump, shake } = M;

const C = { dark: '#1E0F09', cream: '#FDF0DC', yellow: '#FFC93C', ink: '#2A140D', chip: 'rgba(253,240,220,0.94)' };
const DISPLAY = 'Display', UI = 'UI', SCRIPT = 'Script';

const HITS = [
  [0, 'open', 'sub', { len: 0.8 }],
  [1, 'ONE BITE', 'thud'],
  [3, "AND IT'S", 'click'],
  [4, 'GONE', 'impact'],
  [5.6, 'whip to half', 'whoosh', { len: 0.45, from: 600, to: 2800 }],
  [7, 'SOFT', 'thud', { pitch: 110, to: 60 }],
  [7.5, 'INSIDE', 'pop', { pitch: 'C6' }],
  [8.5, 'subline', 'tick'],
  [9, 'drool emoji', 'boing', { pitch: 'E5', to: 'A5' }],
  [12, 'THE DROP', 'riser', { len: 2 }],
  [12.01, 'drop hit', 'impact'],
  [13, 'THE FIRST TREAT', 'thud'],
  [14, 'TO VANISH', 'thud', { pitch: 140, to: 50 }],
  [14.05, 'vanish sweep', 'whoosh', { len: 0.3, from: 3000, to: 700 }],
  [15, 'AT EVERY PARTY', 'impact'],
  [15.2, 'fire', 'pop', { pitch: 'G5' }],
  [19.6, 'whip to milk', 'whoosh', { len: 0.45, from: 2800, to: 600 }],
  [21, 'chip halal', 'pop', { pitch: 'C6' }],
  [22.5, 'chip no mess', 'pop', { pitch: 'E6' }],
  [24, 'chip party box', 'pop', { pitch: 'G6' }],
  [27.6, 'whip to flatlay', 'whoosh', { len: 0.45, from: 600, to: 2800 }],
  [29, 'RM5 stamp', 'thud', { pitch: 140, to: 50 }],
  [29.05, 'cash', 'coins'],
  [31, 'min order', 'tick'],
  [31.5, '100', 'blip', { pitch: 'E6' }],
  [33.6, 'to end', 'whoosh', { len: 0.5, from: 2600, to: 500 }],
  [34, 'logo', 'impact'],
  [35, 'button', 'pop', { pitch: 'C6', to: 'G6' }],
  [36, 'parties', 'tick'],
  [37, 'tap', 'click'], [37.02, 'ding', 'bell', { pitch: 'G6' }],
  [38.5, 'tap 2', 'click'], [38.52, 'ding 2', 'bell', { pitch: 'C7' }],
];

// ------------------------------------------------------------------ emoji
const EMO = {};
const EMOJI_CODES = ['1f924', '1f525', '2705', '1f37d', '1f381', '1f4af', '1f4f2', '1f446', '1f382', '1f60d', '2728', '1f95b'];
function emo(ctx, ch, x, y, size, rot = 0, a = 1) {
  const img = EMO[ch.codePointAt(0).toString(16)]; if (!img || size < 2 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
  ctx.drawImage(img, -size / 2, -size / 2, size, size); ctx.restore();
}

// ------------------------------------------------------------------ photo camera
// Draw img covering the frame, focal point (fx,fy) in image fractions held at frame centre,
// zoom >= 1, extra pixel offset ox (for whips), rotation rot.
function photo(ctx, img, { fx = 0.5, fy = 0.5, zoom = 1, ox = 0, oy = 0, rot = 0, dim = 0 } = {}) {
  if (!img) return;
  const base = Math.max(W / img.width, H / img.height), s = base * zoom;
  const w = img.width * s, h = img.height * s;
  // clamp so the frame never shows past the photo edge
  let x = W / 2 - fx * w, y = H / 2 - fy * h;
  x = clamp(x, W - w, 0); y = clamp(y, H - h, 0);
  ctx.save(); ctx.translate(ox, oy);
  if (rot) { ctx.translate(W / 2, H / 2); ctx.rotate(rot); ctx.translate(-W / 2, -H / 2); }
  ctx.drawImage(img, x, y, w, h);
  if (dim > 0) { ctx.fillStyle = `rgba(20,10,6,${dim})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  ctx.restore();
}
const logZ = (a, b, p) => a * (b / a) ** p;

// Big display line, per-glyph spring rise, left aligned. Returns its width.
function line(ctx, str, x, base, size, color, u0, { cfg = SPRING.bouncy, out = 0, stagger = 0.025, shadow = true } = {}) {
  const f = font(size, 400, DISPLAY), L = layout(ctx, str, f);
  L.glyphs.forEach((g, j) => {
    const k = springU(curU, u0 + j * stagger, cfg);
    if (k <= 0.001) return;
    ctx.save(); ctx.globalAlpha = clamp(k * 3) * (1 - out);
    if (shadow) { ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 6; }
    glyph(ctx, g.ch, x + g.cx, base + (1 - k) * size * 0.9 - out * 60, f, color, 1, 1);
    ctx.restore();
  });
  return L.width;
}
let curU = 0;

function chip(ctx, x, y, e, str, k, u, u0) {
  if (k <= 0) return;
  const f = font(46, 700, UI); ctx.font = f;
  const w = ctx.measureText(str).width + 170, h = 104;
  ctx.save(); ctx.translate(x + (1 - k) * -700, y);
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = C.chip; rrect(ctx, 0, 0, w, h, h / 2); ctx.fill(); ctx.shadowColor = 'transparent';
  emo(ctx, e, 62, h / 2, 70 * k, wobble(u - u0, 2.4, 4) * 0.4);
  text(ctx, str, 115, h / 2 + 16, f, C.ink);
  ctx.restore();
}

function badge(ctx, u, u0, x, y, r = 150) {
  const k = springU(u, u0, SPRING.bouncy); if (k <= 0) return;
  const s = lerp(2.6, 1, k);
  ctx.save(); ctx.translate(x, y); ctx.rotate((1 - k) * -1.2 - 0.12 + Math.sin(u * 1.2) * 0.05); ctx.scale(s, s); ctx.globalAlpha = clamp(k * 4);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12;
  ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(0, 0, r, 0, M.TAU); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.setLineDash([9, 9]); ctx.lineDashOffset = -u * 6; ctx.strokeStyle = 'rgba(42,20,13,0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, r - 14, 0, M.TAU); ctx.stroke(); ctx.setLineDash([]);
  text(ctx, 'RM5', 0, r * 0.12, font(r * 0.85, 400, DISPLAY), C.ink, 'center');
  const kk = springU(u, u0 + 0.5, SPRING.snappy);
  ctx.save(); ctx.globalAlpha *= clamp(kk); ctx.translate(0, r * 0.47); ctx.rotate(-0.12); ctx.scale(kk, kk);
  text(ctx, 'per stick', 0, 0, font(r * 0.31, 400, SCRIPT), C.ink, 'center'); ctx.restore();
  ctx.restore();
}

// cocoa dust drifting (burst shot): seeded specks, kicked outward on the drop
function cocoa(ctx, u, u0) {
  const p = u - u0; if (p < 0) return;
  for (let i = 0; i < 70; i++) {
    const a = hash01(i, 11) * M.TAU, sp = 200 + hash01(i, 12) * 700;
    const kick = 1 - Math.exp(-p * 1.6);
    const x = W / 2 + Math.cos(a) * sp * kick + Math.sin(p * 0.7 + i) * 20;
    const y = 820 + Math.sin(a) * sp * kick * 0.8 + p * p * 6 + p * 18;
    const r = 2 + hash01(i, 13) * 7;
    ctx.fillStyle = `rgba(${150 + hash01(i, 14) * 60},${90 + hash01(i, 15) * 40},55,${0.8 * Math.exp(-p * 0.12)})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, M.TAU); ctx.fill();
  }
}

// vignette + film grain feel without randomness: a soft edge darkening
function vignette(ctx, a = 0.55) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function scrim(ctx, y0, y1, a = 0.6, up = false) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(up ? 1 : 0, 'rgba(15,7,4,0)'); g.addColorStop(up ? 0 : 1, `rgba(15,7,4,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
}

// ------------------------------------------------------------------ shots
// whip(u, at): -1..0 outgoing offset, 0..1 incoming. Both shots on screen during the pan.
const whipP = (u, at, len = 0.5) => E.inOutCubic(prog(u, at - len / 2, at + len / 2));

function shotSpot(ctx, u, IMG, ox = 0) {
  const p = prog(u, 0, 6);
  photo(ctx, IMG.spot, { fx: 0.52, fy: 0.55, zoom: logZ(1.0, 1.35, E.inOutSine(p)), ox });
  ctx.save(); ctx.translate(ox, 0);
  // light flicker on the beam
  ctx.fillStyle = `rgba(255,230,190,${0.04 + 0.04 * bump(u % 2, 0.1, 0.4)})`; ctx.fillRect(0, 0, W, H);
  vignette(ctx, 0.5);
  line(ctx, 'ONE BITE.', 80, 470, 190, C.cream, 1);
  line(ctx, "AND IT'S", 80, 650, 150, C.cream, 3, { cfg: SPRING.snappy });
  const k = springU(u, 4, SPRING.wobbly);
  if (k > 0) {
    ctx.save(); ctx.translate(80, 860); ctx.scale(lerp(1.6, 1, k), lerp(1.6, 1, k)); ctx.globalAlpha = clamp(k * 3);
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30;
    text(ctx, 'GONE.', 0, 0, font(220, 400, DISPLAY), C.yellow); ctx.restore();
  }
  ctx.restore();
}

function shotHalf(ctx, u, IMG, ox = 0) {
  const p = prog(u, 5.6, 12.4);
  photo(ctx, IMG.half, { fx: lerp(0.5, 0.58, E.inOutSine(p)), fy: 0.45, zoom: logZ(1.1, 1.38, E.inOutSine(p)), ox });
  ctx.save(); ctx.translate(ox, 0);
  vignette(ctx, 0.35);
  line(ctx, 'SOFT', 80, 450, 200, C.ink, 7, { shadow: false });
  line(ctx, 'INSIDE.', 80, 640, 200, C.ink, 7.5, { shadow: false });
  const k = E.outQuint(prog(u, 8.5, 9.2));
  if (k > 0) { ctx.save(); ctx.globalAlpha = k; text(ctx, 'Moist chocolate cake,', 86 - (1 - k) * 40, 735, font(48, 700, UI), C.ink); text(ctx, 'hand-dipped in real chocolate.', 86 - (1 - k) * 40, 797, font(48, 400, UI), C.ink); ctx.restore(); }
  const ek = springU(u, 9, SPRING.wobbly);
  if (ek > 0) emo(ctx, '\u{1F924}', 770, 380, 170 * ek, -0.15 + wobble(u - 9, 2, 3) * 0.3);
  ctx.restore();
}

function shotBurst(ctx, u, IMG, ox = 0) {
  const p = prog(u, 12, 20);
  const slam = E.outExpo(prog(u, 12, 12.6));
  ctx.save();
  if (u >= 12 && u < 13.5) shake(ctx, u, 12, 26);
  photo(ctx, IMG.burst, { fx: 0.5, fy: 0.46, zoom: lerp(1.7, 1, slam) * logZ(1, 1.12, p), ox });
  ctx.restore();
  ctx.save(); ctx.translate(ox, 0);
  cocoa(ctx, u, 12);
  scrim(ctx, 1050, 1560, 0.85);
  line(ctx, 'THE FIRST TREAT', 72, 1230, 140, C.cream, 13, { stagger: 0.02 });
  // VANISH: letters arrive scattered like the cocoa and snap into place
  const f = font(140, 400, DISPLAY);
  const wTo = line(ctx, 'TO ', 72, 1365, 140, C.cream, 14);
  layout(ctx, 'VANISH', f).glyphs.forEach((g, j) => {
    const k = springU(u, 14 + j * 0.04, SPRING.wobbly); if (k <= 0.001) return;
    const sx = (hash01(j, 21) - 0.5) * 900, sy = (hash01(j, 22) - 0.5) * 700;
    ctx.save(); ctx.globalAlpha = clamp(k * 2); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30;
    glyph(ctx, g.ch, 72 + wTo + g.cx + (1 - k) * sx, 1365 + (1 - k) * sy, f, C.yellow, 1, 1, (1 - k) * (hash01(j, 23) - 0.5) * 3);
    ctx.restore();
  });
  line(ctx, 'AT EVERY PARTY.', 72, 1500, 140, C.cream, 15, { stagger: 0.02 });
  const fk = springU(u, 15.2, SPRING.wobbly);
  if (fk > 0) emo(ctx, '\u{1F525}', 960, 1060, 140 * fk, 0.15 + wobble(u - 15.2, 2, 2.5) * 0.3);
  ctx.restore();
  // the one structural flash: a brief warm bloom on the drop
  const fl = 1 - prog(u, 12, 12.5);
  if (u >= 12 && fl > 0) { ctx.fillStyle = `rgba(255,214,160,${0.55 * fl * fl})`; ctx.fillRect(0, 0, W, H); }
}

function shotMilk(ctx, u, IMG, ox = 0) {
  const p = prog(u, 19.6, 28.4);
  photo(ctx, IMG.milk, { fx: lerp(0.3, 0.72, E.inOutSine(p)), fy: 0.5, zoom: 1.35, ox });
  ctx.save(); ctx.translate(ox, 0);
  scrim(ctx, 200, 900, 0.65, true);
  const tk = springU(u, 20.3, SPRING.snappy);
  ctx.save(); ctx.globalAlpha = clamp(tk * 2); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24;
  text(ctx, 'WHY PARENTS LOVE THEM', 72, 330 + (1 - tk) * 50, font(96, 400, DISPLAY), C.cream); ctx.restore();
  [['✅', 'Halal-certified ingredients', 21], ['\u{1F37D}', 'No plates, no forks, no mess', 22.5], ['\u{1F381}', 'Party-ready, straight from the box', 24]]
    .forEach(([e, s, u0], i) => chip(ctx, 72, 400 + i * 130, e, s, springU(u, u0, SPRING.bouncy), u, u0));
  ctx.restore();
}

function shotFlat(ctx, u, IMG, ox = 0) {
  const p = prog(u, 27.6, 34.4);
  photo(ctx, IMG.flatlay, { fx: 0.5, fy: 0.48, zoom: logZ(1.45, 1.05, E.outCubic(p)), rot: lerp(0.06, 0, E.outCubic(p)), ox });
  ctx.save(); ctx.translate(ox, 0);
  vignette(ctx, 0.45);
  badge(ctx, u, 29, 640, 640, 175);
  const mk = springU(u, 31, SPRING.snappy);
  if (mk > 0) {
    ctx.save(); ctx.translate(72 + (1 - mk) * -600, 1250);
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 24;
    ctx.fillStyle = C.chip; rrect(ctx, 0, 0, 720, 190, 40); ctx.fill(); ctx.shadowColor = 'transparent';
    text(ctx, 'Min. order 10 sticks', 40, 84, font(58, 700, UI), C.ink);
    text(ctx, 'Mix chocolate & butter flavours', 40, 145, font(38, 400, UI), '#7A4A30');
    ctx.restore();
    emo(ctx, '\u{1F4AF}', 790, 1250, 130 * springU(u, 31.5, SPRING.wobbly), 0.2);
  }
  ctx.restore();
}

function endCard(ctx, u, IMG, ox = 0) {
  if (IMG.endBg) ctx.drawImage(IMG.endBg, ox, 0, W, H);
  ctx.save(); ctx.translate(ox, 0);
  const lk = springU(u, 34, SPRING.bouncy);
  if (lk > 0) {
    ctx.save(); ctx.translate(W / 2, 560); ctx.scale(lerp(1.8, 1, lk), lerp(1.8, 1, lk)); ctx.globalAlpha = clamp(lk * 3);
    text(ctx, 'THE', -205, -60, font(76, 400, DISPLAY), C.cream, 'center');
    text(ctx, 'PARTY', 40, -60, font(150, 400, DISPLAY), C.cream, 'center');
    text(ctx, 'SNACKS.', 60, 80, font(150, 400, DISPLAY), C.cream, 'center');
    ctx.restore();
    const sk = E.outQuint(prog(u, 34.6, 35.3));
    ctx.save(); ctx.globalAlpha = sk; text(ctx, 'Cake pops · Chocolate & Butter', W / 2, 760 + (1 - sk) * 30, font(42, 400, UI), C.yellow, 'center'); ctx.restore();
  }
  const bk = springU(u, 35, SPRING.bouncy);
  if (bk > 0) {
    const tap = 1 - 0.07 * (bump(u, 37.15, 0.35) + bump(u, 38.65, 0.35));
    const bw = 900, bh = 170, bx = W / 2 - bw / 2, by = 930;
    ctx.save(); ctx.translate(W / 2, by + bh / 2); ctx.scale(bk * tap, bk * tap); ctx.translate(-W / 2, -(by + bh / 2));
    ctx.fillStyle = '#C79A62'; rrect(ctx, bx, by + 14, bw, bh, bh / 2); ctx.fill();
    ctx.fillStyle = C.cream; rrect(ctx, bx, by, bw, bh, bh / 2); ctx.fill();
    emo(ctx, '\u{1F4F2}', bx + 100, by + bh / 2, 86);
    text(ctx, 'Order on WhatsApp', bx + 175, by + 106, font(60, 700, UI), C.ink);
    ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(bx + bw - 90, by + bh / 2, 62, 0, M.TAU); ctx.fill();
    const ax = bx + bw - 90 + Math.sin(u * Math.PI) * 6, ay = by + bh / 2;
    ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(ax - 24, ay); ctx.lineTo(ax + 22, ay); ctx.moveTo(ax + 4, ay - 20); ctx.lineTo(ax + 24, ay); ctx.lineTo(ax + 4, ay + 20); ctx.stroke();
    ctx.restore();
    const fp = prog(u, 36.6, 37.2) - prog(u, 37.4, 37.9) + prog(u, 38.1, 38.7) - prog(u, 38.9, 39.4);
    if (fp > 0) emo(ctx, '\u{1F446}', bx + bw - 60, by + bh + 90 - E.outCubic(fp) * 60, 110, -0.25, clamp(fp * 2));
  }
  const mk = E.outQuint(prog(u, 36, 36.7));
  if (mk > 0) {
    ctx.save(); ctx.globalAlpha = mk;
    text(ctx, 'RM5 per stick · Min. 10 sticks', W / 2, 1240 + (1 - mk) * 40, font(52, 700, UI), C.cream, 'center');
    text(ctx, 'Birthdays, kenduri & class parties', W / 2, 1310 + (1 - mk) * 40, font(42, 400, UI), C.cream, 'center');
    ctx.restore();
    emo(ctx, '\u{1F382}', W / 2 + 380, 1300, 80 * springU(u, 36.3, SPRING.wobbly), 0.2);
  }
  ctx.restore();
}

const SHOTS = [
  [0, shotSpot], [5.6, shotHalf], [12, shotBurst], [19.6, shotMilk], [27.6, shotFlat], [33.6, endCard],
];
const WHIP = { 5.6: 1, 19.6: -1, 27.6: 1, 33.6: -1 }; // direction per whip; 12 is a hard cut on the drop

M.film({
  fonts: [font(100, 400, DISPLAY), font(40, 400, UI), font(40, 700, UI), font(60, 400, SCRIPT)],
  images: { spot: 'assets/photos/spot.webp', half: 'assets/photos/half.webp', burst: 'assets/photos/burst.webp', milk: 'assets/photos/milk.webp', flatlay: 'assets/photos/flatlay.webp',
    ...Object.fromEntries(EMOJI_CODES.map((c) => [c, `assets/emoji/${c}.svg`])) },
  hits: HITS,
  init(ctx, IMG) {
    for (const c of EMOJI_CODES) {
      if (!IMG[c]) continue;
      const cv = document.createElement('canvas'); cv.width = cv.height = 256;
      cv.getContext('2d').drawImage(IMG[c], 8, 8, 240, 240); EMO[c] = cv;
    }
    // end card background: the flat lay, blurred and darkened once
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    c.filter = 'blur(22px)'; photo(c, IMG.flatlay, { zoom: 1.15 }); c.filter = 'none';
    c.fillStyle = 'rgba(30,15,9,0.62)'; c.fillRect(0, 0, W, H);
    IMG.endBg = cv;
  },
  draw(ctx, u, t, IMG) {
    curU = u;
    fill(ctx, C.dark);
    let i = 0; while (i + 1 < SHOTS.length && u >= SHOTS[i + 1][0] - 0.25) i++;
    const [at, shot] = SHOTS[i];
    const dir = WHIP[at];
    if (dir && u < at + 0.25 && i > 0) {
      const p = whipP(u, at);
      SHOTS[i - 1][1](ctx, u, IMG, -dir * p * W);
      shot(ctx, u, IMG, dir * (1 - p) * W);
    } else if (!dir && u < at) {
      SHOTS[i - 1][1](ctx, u, IMG);
    } else shot(ctx, u, IMG);
  },
});
