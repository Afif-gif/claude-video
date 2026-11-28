// Cake Pops RM5 — The Party Snacks. 9:16 story/reel, 15 s @ 120 bpm (30 beats).
// Pure function of time: window.seek(t) paints frame t. Plan: docs/shotlist.md.
import * as M from './lib/motion.js';

const { W, H, FORMAT, E, prog, lerp, clamp, springU, springKeys, SPRING, wobble, ring, font, layout, glyph, text, fill, rrect, hash01, bump, kf } = M;

// Poster palette
const C = {
  bg: '#3A1F16', bg2: '#4A2A1E', disc: '#5A3020', cream: '#FDF0DC', chip: '#F6E2C4',
  yellow: '#FFC93C', ink: '#3A1F16', pink: '#FF7EB0', brownTxt: '#7A4A30',
};
const DISPLAY = 'Display', UI = 'UI', SCRIPT = 'Script';
const S = FORMAT.safe; // x 72..1008, y 250..1490

const HITS = [
  [0, 'choc pop drops', 'thud', { pitch: 120, to: 60 }],
  [0.02, 'choc pop boing', 'boing', { pitch: 'C5', to: 'G5' }],
  [0.5, 'white pop drops', 'pop', { pitch: 'A5' }],
  [1, 'dotted pop drops', 'pop', { pitch: 'D6' }],
  [2, 'bubble pops', 'pop', { pitch: 'F5', to: 'C6' }],
  [2.1, 'typing', 'type', { n: 9, len: 0.9 }],
  [3.5, 'pleading emoji', 'blip', { pitch: 'C6' }],
  [4.6, 'to headline', 'whoosh', { len: 0.5, from: 500, to: 2600 }],
  [5, 'THE FIRST TREAT', 'thud'],
  [7, 'TO', 'click'],
  [8, 'VANISH + poof', 'impact'],
  [8.05, 'poof', 'whoosh', { len: 0.3, from: 3000, to: 800 }],
  [9, 'AT', 'click'],
  [10, 'EVERY PARTY', 'impact'],
  [10.1, 'party emojis', 'coins'],
  [11.5, 'pop comes back', 'boing', { pitch: 'G5', to: 'C6' }],
  [12, 'RM5 badge stamp', 'thud', { pitch: 140, to: 50 }],
  [12.05, 'RM5 cash', 'coins'],
  [13.5, 'subhead', 'tick'],
  [14.5, 'all smiles', 'blip', { pitch: 'E6' }],
  [15.6, 'wipe to cream', 'whoosh', { len: 0.5, from: 700, to: 3000 }],
  [16, 'cream lands', 'sub', { len: 0.4 }],
  [16.5, 'chip halal', 'pop', { pitch: 'C6' }],
  [17.5, 'chip no mess', 'pop', { pitch: 'E6' }],
  [18.5, 'chip party box', 'pop', { pitch: 'G6' }],
  [20.6, 'to end card', 'whoosh', { len: 0.45, from: 2600, to: 600 }],
  [21, 'logo lands', 'impact'],
  [22, 'whatsapp button', 'pop', { pitch: 'C6', to: 'G6' }],
  [23, 'min order', 'tick'],
  [24, 'button tap', 'click'],
  [24.02, 'ding', 'bell', { pitch: 'G6' }],
  [26, 'button tap 2', 'click'],
  [26.02, 'ding 2', 'bell', { pitch: 'C7' }],
];

// ------------------------------------------------------------------ emoji (cached bitmaps)
const EMO = {};
const EMOJI_CODES = ['1f97a', '1f4a8', '1f389', '1f973', '1f36d', '2728', '1f382', '1f60b', '2705', '1f37d', '1f381', '2764', '1f4f2', '1f446'];
function emo(ctx, ch, x, y, size, rot = 0, a = 1) {
  const img = EMO[ch.codePointAt(0).toString(16)]; if (!img || size < 2 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
  ctx.drawImage(img, -size / 2, -size / 2, size, size); ctx.restore();
}

// ------------------------------------------------------------------ cake pop
// kind: 0 white zigzag, 1 choc sprinkles, 2 choc dots. (x,y) = ball centre, r radius.
const SPR = [[-0.45, -0.55, 0.6, C.pink], [-0.05, -0.75, 1.9, C.yellow], [0.35, -0.5, -0.5, C.cream], [0.6, -0.15, 1.4, C.yellow],
  [-0.65, 0.1, 0.9, C.yellow], [-0.3, 0.35, -0.6, C.pink], [0.1, 0.05, 1.2, C.cream], [0.45, 0.4, -0.9, C.pink], [-0.05, 0.7, 0.2, C.yellow], [0.25, 0.75, 1.7, C.cream], [-0.25, -0.2, 2.4, C.pink]];
const DOTS = [[-0.3, -0.45], [0.05, -0.65], [0.4, -0.15], [-0.55, 0.05], [-0.1, 0.1], [0.25, 0.3], [-0.35, 0.45], [0.05, 0.55], [0.55, 0.45]];
function pop(ctx, x, y, r, kind, { stick = 1.5, rot = 0, sq = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  // stick
  const sw = r * 0.16;
  const sg = ctx.createLinearGradient(-sw / 2, 0, sw / 2, 0); sg.addColorStop(0, '#E9DCC8'); sg.addColorStop(0.5, '#FFFFFF'); sg.addColorStop(1, '#D9CAB2');
  ctx.fillStyle = sg; rrect(ctx, -sw / 2, r * 0.5, sw, r * stick + r * 0.5, sw / 2); ctx.fill();
  ctx.scale(1 + sq, 1 - sq);
  // ball
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.05);
  if (kind === 0) { g.addColorStop(0, '#FFFBF0'); g.addColorStop(0.6, '#F3DFB8'); g.addColorStop(1, '#C9A06A'); }
  else { g.addColorStop(0, kind === 1 ? '#8A4A2A' : '#93512E'); g.addColorStop(0.55, '#5E2F1A'); g.addColorStop(1, '#3A1A0E'); }
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, M.TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, M.TAU); ctx.clip();
  if (kind === 0) {
    ctx.strokeStyle = '#4A2414'; ctx.lineWidth = r * 0.12; ctx.lineJoin = 'miter'; ctx.beginPath();
    const pts = [[-1.1, -0.15], [-0.75, 0.2], [-0.55, -0.35], [-0.2, 0.35], [0.05, -0.25], [0.4, 0.4], [0.65, -0.1], [1.1, 0.2]];
    pts.forEach(([a, b], i) => (i ? ctx.lineTo(a * r, b * r) : ctx.moveTo(a * r, b * r))); ctx.stroke();
  } else if (kind === 1) {
    ctx.lineCap = 'round'; ctx.lineWidth = r * 0.07;
    SPR.forEach(([a, b, ang, col]) => { ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(a * r - Math.cos(ang) * r * 0.08, b * r - Math.sin(ang) * r * 0.08); ctx.lineTo(a * r + Math.cos(ang) * r * 0.08, b * r + Math.sin(ang) * r * 0.08); ctx.stroke(); });
  } else {
    ctx.fillStyle = C.yellow; DOTS.forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a * r, b * r, r * 0.065, 0, M.TAU); ctx.fill(); });
  }
  ctx.restore();
  // highlight
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.ellipse(-r * 0.38, -r * 0.45, r * 0.3, r * 0.18, -0.5, 0, M.TAU); ctx.fill();
  ctx.restore();
}

// Sprinkle confetti, seeded. Falls continuously; density d.
function confetti(ctx, u, d = 1, cols = [C.yellow, C.pink, C.cream]) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 9;
  for (let i = 0; i < 26 * d; i++) {
    const sp = 120 + hash01(i, 2) * 160, x0 = hash01(i, 3) * W;
    const y = ((hash01(i, 4) * (H + 200) + u * 0.5 * sp) % (H + 200)) - 100;
    const x = x0 + Math.sin(u * 0.8 + i) * 30, a = u * (1 + hash01(i, 5) * 2) + i;
    ctx.strokeStyle = cols[i % cols.length]; ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 11, y - Math.sin(a) * 11); ctx.lineTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11); ctx.stroke();
  }
  ctx.restore();
}

// Burst of emoji from a point at beat u0.
function emojiBurst(ctx, u, u0, x, y, list, { n = 8, dist = 380, size = 90, seed = 7 } = {}) {
  const p = prog(u, u0, u0 + 3.2); if (p <= 0 || p >= 1) return;
  for (let i = 0; i < n; i++) {
    const ang = (i % 2 ? 0 : Math.PI) + (i % 2 ? -1 : 1) * (0.15 + hash01(i, seed) * 0.9), dd = dist * (0.6 + hash01(i, seed + 1) * 0.6);
    const k = E.outExpo(clamp(p * 2.2));
    const px = x + Math.cos(ang) * dd * k, py = y + Math.sin(ang) * dd * k + p * p * 520;
    const s = size * (0.7 + hash01(i, seed + 2) * 0.6) * E.outBack(clamp(p * 5)) * (1 - E.inCubic(prog(p, 0.7, 1)));
    emo(ctx, list[i % list.length], px, py, s, (hash01(i, seed + 3) - 0.5) * 0.8 + p * (hash01(i, 9) - 0.5) * 3);
  }
}

// ------------------------------------------------------------------ dark world (u 0..16)
const LINES = [
  { words: [['THE', 0], ['FIRST', 0], ['TREAT', 0]], u: 5 },
  { words: [['TO', 0], ['VANISH', 1], ['AT', 0]], u: 7, wu: [7, 8, 9] },
  { words: [['EVERY', 0], ['PARTY.', 0]], u: 10 },
];
function headline(ctx, u) {
  const size = 150, f = font(size, 400, DISPLAY), lh = 150, x0 = S.x;
  const exit = E.inBack(prog(u, 15.3, 15.9), 1.6);
  LINES.forEach((L, li) => {
    const base = 300 + size * 0.95 + li * lh - exit * 1400;
    let x = x0;
    const sp = layout(ctx, ' ', f).width * 0.9;
    L.words.forEach(([w, acc], wi) => {
      const lw = layout(ctx, w, f);
      const wu = L.wu ? L.wu[wi] : L.u + wi * 0.12;
      lw.glyphs.forEach((g, j) => {
        const k = springU(u, wu + j * 0.025, acc ? SPRING.wobbly : SPRING.bouncy);
        if (k <= 0.001) return;
        const dy = (1 - k) * (acc ? 0 : 220);
        const sc = acc ? k : 1;
        const rot = acc ? (1 - k) * 0.6 * (j % 2 ? 1 : -1) : 0;
        ctx.save(); ctx.globalAlpha = clamp(k * 3);
        glyph(ctx, g.ch, x + g.cx, base + dy, f, acc ? C.yellow : C.cream, sc, sc, rot);
        ctx.restore();
      });
      x += lw.width + sp;
    });
  });
}

function badge(ctx, u, x, y) {
  const k = springU(u, 12, SPRING.bouncy); if (k <= 0) return;
  const exit = E.inBack(prog(u, 15.3, 15.9), 1.6);
  const s = lerp(2.6, 1, k) * (1 - exit), r = 150;
  const spin = (1 - k) * -1.2 + Math.sin(u * 1.2) * 0.05 - 0.12;
  ctx.save(); ctx.translate(x, y); ctx.rotate(spin); ctx.scale(s, s); ctx.globalAlpha = clamp(k * 4);
  ctx.fillStyle = '#2A140D'; ctx.beginPath(); ctx.arc(6, 10, r, 0, M.TAU); ctx.fill();
  ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(0, 0, r, 0, M.TAU); ctx.fill();
  ctx.setLineDash([9, 9]); ctx.lineDashOffset = -u * 6; ctx.strokeStyle = 'rgba(58,31,22,0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, r - 14, 0, M.TAU); ctx.stroke(); ctx.setLineDash([]);
  text(ctx, 'RM5', 0, 18, font(128, 400, DISPLAY), C.ink, 'center');
  const kk = springU(u, 12.5, SPRING.snappy);
  ctx.save(); ctx.globalAlpha *= clamp(kk); ctx.translate(0, 70); ctx.rotate(-0.12); ctx.scale(kk, kk);
  text(ctx, 'per stick', 0, 0, font(46, 400, SCRIPT), C.ink, 'center'); ctx.restore();
  ctx.restore();
}

function bubble(ctx, u) {
  const k = springU(u, 2, SPRING.bouncy);
  const out = E.inBack(prog(u, 4.5, 4.95), 1.8);
  if (k <= 0 || out >= 1) return;
  const s = k * (1 - out);
  const x = 130, y = 380, w = 640, h = 250;
  ctx.save(); ctx.translate(x + 60, y + h); ctx.rotate(-0.06 + ring(u - 2, 1.4, 4) * 0.05); ctx.scale(s, s); ctx.translate(-(x + 60), -(y + h));
  ctx.fillStyle = C.cream; rrect(ctx, x, y, w, h, 46); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + w * 0.62, y + h - 4); ctx.lineTo(x + w * 0.74, y + h + 60); ctx.lineTo(x + w * 0.8, y + h - 4); ctx.fill();
  // typed script
  const full = '“Mummy, can I\nhave one more?”';
  const n = Math.floor(clamp((u - 2.1) / 1.8) * full.length);
  const shown = full.slice(0, n).split('\n');
  shown.forEach((ln, i) => text(ctx, ln, x + 48, y + 105 + i * 92, font(72, 400, SCRIPT), C.ink));
  ctx.restore();
  const ek = springU(u, 3.5, SPRING.wobbly);
  if (ek > 0) emo(ctx, '\u{1F97A}', x + w - 10, y + 20, 150 * ek * (1 - out), -0.2 + wobble(u - 3.5, 2, 3) * 0.2);
}

// cluster position: big & centred for the hook, then down/smaller under the headline
function cluster(u) {
  const [cx, cy, sc] = springKeys(u, [[0, [W / 2, 1060, 1.25]], [4.6, [W / 2, 1150, 0.9]], [12.8, [W / 2, 1230, 0.78]]], SPRING.gentle);
  return { cx, cy, sc };
}

function darkWorld(ctx, u) {
  fill(ctx, C.bg);
  const { cx, cy, sc } = cluster(u);
  // backing disc + dotted orbit
  const dk = springU(u, -0.3, SPRING.gentle);
  const exit = E.inBack(prog(u, 15.4, 15.95), 1.4);
  ctx.save(); ctx.translate(cx, cy + 30 * sc + exit * 1500);
  ctx.fillStyle = C.disc; ctx.beginPath(); ctx.arc(0, 0, 330 * sc * dk, 0, M.TAU); ctx.fill();
  ctx.rotate(u * 0.08); ctx.setLineDash([2, 22]); ctx.lineCap = 'round'; ctx.strokeStyle = C.yellow; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(0, 0, 385 * sc * dk, 0, M.TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  confetti(ctx, u, 0.8);

  // the three pops: drop in from above on beats 0, 0.5, 1 (the spring overshoot is the bounce)
  const P = [
    { kind: 0, dx: -235, dy: 70, r: 125, u0: 0.5, rot: -0.38 },
    { kind: 2, dx: 235, dy: 85, r: 120, u0: 1, rot: 0.3 },
    { kind: 1, dx: 0, dy: -40, r: 175, u0: 0, rot: 0 },
  ];
  ctx.save(); ctx.translate(0, exit * 1500);
  P.forEach((p, i) => {
    let k = springU(u, p.u0 - 0.35, SPRING.bouncy);
    if (k <= 0) return;
    let r = p.r * sc;
    const hop = Math.max(0, Math.sin((u - 6 - i * 0.33) * Math.PI)) ** 6 * 14 * (u > 5 ? 1 : 0); // idle bob on the beat
    let y = cy + p.dy * sc - (1 - k) * 1400 - hop;
    let x = cx + p.dx * sc;
    const sq = 0.12 * wobble(u - p.u0, 2.2, 5) + 0.05 * Math.max(0, Math.sin((u - 6 - i * 0.33) * Math.PI)) ** 6;
    // the white pop VANISHES on beat 8, comes back at 11.5
    if (p.kind === 0) {
      const v = prog(u, 8, 8.25), back = springU(u, 11.5, SPRING.bouncy);
      if (u >= 8 && u < 11.5) { if (v >= 1) return; r *= 1 - E.inBack(v, 2); }
      else if (u >= 11.5) { r *= back; if (back <= 0.01) return; }
    }
    pop(ctx, x, y, r, p.kind, { rot: p.rot, sq });
  });
  ctx.restore();
  // poof puff where the white pop was
  const pp = prog(u, 8, 9.4);
  if (pp > 0 && pp < 1) {
    const px = cx - 235 * sc, py = cy + 70 * sc;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * M.TAU + 0.3, d = 40 + E.outExpo(pp) * 170;
      ctx.fillStyle = `rgba(253,240,220,${0.85 * (1 - pp)})`;
      ctx.beginPath(); ctx.arc(px + Math.cos(a) * d, py + Math.sin(a) * d, 46 * (1 - pp * 0.6), 0, M.TAU); ctx.fill();
    }
    emo(ctx, '\u{1F4A8}', px + 40 + pp * 60, py - 40 - pp * 40, 160 * E.outBack(clamp(pp * 4)) * (1 - E.inCubic(prog(pp, 0.6, 1))));
  }
  bubble(ctx, u);
  headline(ctx, u);
  emojiBurst(ctx, u, 10, W / 2, 1120, ['\u{1F389}', '\u{1F973}', '\u{1F36D}', '✨', '\u{1F382}'], { n: 10, dist: 430, size: 110 });
  badge(ctx, u, 860, 1320);
  // subhead
  const sx = S.x, sy = 800;
  [['Soft, hand-dipped chocolate & butter', 13.5], ['cake pops. One bite, no mess,', 13.7]].forEach(([ln, uu], i) => {
    const k = E.outQuint(prog(u, uu, uu + 0.7)); if (k <= 0) return;
    const ex = E.inBack(prog(u, 15.3, 15.9), 1.6);
    ctx.save(); ctx.globalAlpha = k; text(ctx, ln, sx + (1 - k) * -60, sy + i * 56 - ex * 1400, font(44, 400, UI), C.cream); ctx.restore();
  });
  const sk = springU(u, 14.5, SPRING.bouncy);
  if (sk > 0) {
    const ex = E.inBack(prog(u, 15.3, 15.9), 1.6);
    ctx.save(); ctx.translate(sx, sy + 112 - ex * 1400); ctx.scale(sk, sk);
    text(ctx, 'all smiles.', 0, 0, font(44, 700, UI), C.yellow);
    ctx.restore();
    emo(ctx, '\u{1F60B}', sx + 248 * sk, sy + 96 - ex * 1400, 64 * sk, wobble(u - 14.5, 2, 3) * 0.3);
  }
}

// ------------------------------------------------------------------ cream world (u 16..)
const CHIPS = [
  ['✅', 'Halal-certified', 'ingredients', 16.5],
  ['\u{1F37D}️', 'No plates, no forks,', 'no mess', 17.5],
  ['\u{1F381}', 'Party-ready,', 'straight from the box', 18.5],
];
function features(ctx, u) {
  const out = E.inBack(prog(u, 20.5, 21), 1.5);
  // title
  const tk = springU(u, 16, SPRING.snappy);
  ctx.save(); ctx.globalAlpha = clamp(tk * 2);
  text(ctx, 'WHY PARENTS', S.x - out * 1100, 400 + (1 - tk) * 80, font(110, 400, DISPLAY), C.ink);
  text(ctx, 'LOVE THEM', S.x - out * 1100, 510 + (1 - tk) * 80, font(110, 400, DISPLAY), C.ink);
  ctx.restore();
  emo(ctx, '❤️', S.x + 560 - out * 1100, 470, 120 * springU(u, 16.3, SPRING.wobbly), 0.2 + wobble(u - 16.3, 2, 2) * 0.3);
  CHIPS.forEach(([e, a, b, uu], i) => {
    const k = springU(u, uu, SPRING.bouncy); if (k <= 0) return;
    const y = 600 + i * 230, x = S.x + (1 - k) * 1100 - out * 1100 * (1 + i * 0.15);
    ctx.fillStyle = C.chip; rrect(ctx, x, y, S.w, 200, 40); ctx.fill();
    emo(ctx, e, x + 100, y + 100, 110 * k, wobble(u - uu, 2.4, 4) * 0.4);
    text(ctx, a, x + 190, y + 88, font(50, 700, UI), C.ink);
    text(ctx, b, x + 190, y + 148, font(50, 700, UI), C.ink);
  });
}

function endCard(ctx, u) {
  const lk = springU(u, 21, SPRING.bouncy);
  if (lk <= 0) return;
  // logo
  ctx.save(); ctx.translate(W / 2, 500); ctx.scale(lerp(1.8, 1, lk), lerp(1.8, 1, lk)); ctx.globalAlpha = clamp(lk * 3);
  text(ctx, 'THE', -205, -60, font(76, 400, DISPLAY), C.ink, 'center');
  text(ctx, 'PARTY', 40, -60, font(150, 400, DISPLAY), C.ink, 'center');
  text(ctx, 'SNACKS.', 60, 80, font(150, 400, DISPLAY), C.ink, 'center');
  ctx.restore();
  // mini pops row
  [[0, -230, 21.4, -0.3], [1, 0, 21.2, 0], [2, 230, 21.6, 0.3]].forEach(([kind, dx, uu, rot], i) => {
    const k = springU(u, uu, SPRING.bouncy); if (k <= 0) return;
    const hop = Math.max(0, Math.sin((u - 22 - i * 0.33) * Math.PI)) ** 6 * 18;
    pop(ctx, W / 2 + dx, 760 - (1 - k) * 300 - hop, 72 * k, kind, { rot, stick: 0.9, sq: 0.1 * wobble(u - uu, 2.2, 5) });
  });
  // WhatsApp button, tapped on 24 and 26
  const bk = springU(u, 22, SPRING.bouncy);
  if (bk > 0) {
    const tap = 1 - 0.07 * (bump(u, 24.15, 0.35) + bump(u, 26.15, 0.35));
    const bw = 900, bh = 170, bx = W / 2 - bw / 2, by = 980;
    ctx.save(); ctx.translate(W / 2, by + bh / 2); ctx.scale(bk * tap, bk * tap); ctx.translate(-W / 2, -(by + bh / 2));
    ctx.fillStyle = '#C79A62'; rrect(ctx, bx, by + 14, bw, bh, bh / 2); ctx.fill();
    ctx.fillStyle = C.ink; rrect(ctx, bx, by, bw, bh, bh / 2); ctx.fill();
    emo(ctx, '\u{1F4F2}', bx + 100, by + bh / 2, 86);
    text(ctx, 'Order on WhatsApp', bx + 175, by + 106, font(60, 700, UI), C.cream);
    ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(bx + bw - 90, by + bh / 2, 62, 0, M.TAU); ctx.fill();
    const ax = bx + bw - 90 + Math.sin(u * Math.PI) * 6, ay = by + bh / 2;
    ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(ax - 24, ay); ctx.lineTo(ax + 22, ay); ctx.moveTo(ax + 4, ay - 20); ctx.lineTo(ax + 24, ay); ctx.lineTo(ax + 4, ay + 20); ctx.stroke();
    ctx.restore();
    // tap finger
    const fp = prog(u, 23.6, 24.2) - prog(u, 24.4, 24.9) + prog(u, 25.6, 26.2) - prog(u, 26.4, 26.9);
    if (fp > 0) emo(ctx, '\u{1F446}', bx + bw - 60, by + bh + 90 - E.outCubic(fp) * 60, 110, -0.25, clamp(fp * 2));
  }
  const mk = E.outQuint(prog(u, 23, 23.7));
  if (mk > 0) {
    ctx.save(); ctx.globalAlpha = mk;
    text(ctx, 'Min. order 10 sticks', W / 2, 1290 + (1 - mk) * 40, font(62, 700, UI), C.ink, 'center');
    text(ctx, 'Birthdays, kenduri & class parties', W / 2, 1365 + (1 - mk) * 40, font(42, 400, UI), C.brownTxt, 'center');
    ctx.restore();
    emo(ctx, '\u{1F382}', W / 2 + 370, 1262, 80 * springU(u, 23.3, SPRING.wobbly), 0.2);
  }
  // small RM5 sticker on the button corner
  const rk = springU(u, 22.5, SPRING.bouncy);
  if (rk > 0) {
    ctx.save(); ctx.translate(925, 650); ctx.rotate(0.18 + Math.sin(u * 1.3) * 0.05); ctx.scale(rk, rk);
    ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(0, 0, 82, 0, M.TAU); ctx.fill();
    text(ctx, 'RM5', 0, 14, font(68, 400, DISPLAY), C.ink, 'center');
    text(ctx, 'per stick', 0, 50, font(26, 400, SCRIPT), C.ink, 'center');
    ctx.restore();
  }
}

function creamWorld(ctx, u) {
  fill(ctx, C.cream);
  confetti(ctx, u, 0.5, [C.yellow, C.pink, '#C79A62']);
  if (u < 21) features(ctx, u);
  if (u >= 20.8) endCard(ctx, u);
}

M.film({
  fonts: [font(100, 400, DISPLAY), font(40, 400, UI), font(40, 700, UI), font(60, 400, SCRIPT)],
  hits: HITS,
  images: Object.fromEntries(EMOJI_CODES.map((c) => [c, `assets/emoji/${c}.svg`])),
  init(ctx, IMG) {
    for (const c of EMOJI_CODES) {
      if (!IMG[c]) continue;
      const cv = document.createElement('canvas'); cv.width = cv.height = 256;
      cv.getContext('2d').drawImage(IMG[c], 8, 8, 240, 240); EMO[c] = cv;
    }
  },
  draw(ctx, u) {
    if (u < 16) darkWorld(ctx, u);
    else creamWorld(ctx, u);
    // cream wipe: a rounded panel rises from below between 15.6 and 16
    const wp = E.inOutCubic(prog(u, 15.55, 16));
    if (wp > 0 && wp < 1) {
      ctx.fillStyle = C.cream; rrect(ctx, -40, H - wp * (H + 200), W + 80, H + 400, 120); ctx.fill();
    }
  },
});
