// Hand-drawn vector art library: puppet-style figures, horse, elephant, forts, landscape, effects.
// Everything is code, so there are no third-party images to licence.
export const W = 1080, H = 1920, GY = 1240, PI = Math.PI, TAU = PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ease = t => t * t * (3 - 2 * t);
export const eOut = t => 1 - (1 - t) ** 3;
export const eIn = t => t ** 3;
export const back = t => { const c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
export const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const INK = '#24140d';
const noise = x => { const i = Math.floor(x), f = ease(x - i); return lerp(rnd(i), rnd(i + 1), f); };

function shape(g, fill, fn, stroke = INK, lw = 3.5) {
  g.beginPath(); fn(g);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
}
const circ = (g, x, y, r, fill, stroke = INK, lw = 3) => shape(g, fill, c => c.arc(x, y, r, 0, TAU), stroke, lw);
export const at = (g, x, y, s, rot, fn, sx = 1) => { g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s * sx, s); fn(g); g.restore(); };
export function mix(c1, c2, t) {
  const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const a = p(c1), b = p(c2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join('');
}

/* ---------- backgrounds ---------- */
export const PAL = {
  night: ['#100d1c', '#2d2542', '#c9a878'], warm: ['#170c07', '#573018', '#ffcf87'], dusk: ['#1d0f1c', '#8a3f22', '#ffb057'],
  dawn: ['#1c1a30', '#b3683c', '#ffe0a0'], forest: ['#07110e', '#1f3d2d', '#b8d68a'], fire: ['#170604', '#7a2208', '#ff8a2e'],
  yellow: ['#2a1a06', '#a8741a', '#ffe08a'], palace: ['#160a14', '#5a2338', '#ffc97a'], blue: ['#060c18', '#1c3a5a', '#a9d4ee'], grey: ['#0d0e12', '#3c4048', '#d8d2c4'],
};
export function bg(g, pal, { gx = W / 2, gy = 900, r = 900, glow = .55, ground = true, gc } = {}) {
  const [a, b, c] = PAL[pal];
  g.fillStyle = a; g.fillRect(-200, -200, W + 400, H + 400);
  let q = g.createRadialGradient(gx, gy, 20, gx, gy, r * 1.25);
  q.addColorStop(0, b); q.addColorStop(1, a + '00'); g.fillStyle = q; g.fillRect(-200, -200, W + 400, H + 400);
  q = g.createRadialGradient(gx, gy, 0, gx, gy, r * .82); const al = Math.round(clamp(glow) * 255).toString(16).padStart(2, '0');
  q.addColorStop(0, c + al); for (let i = 1; i <= 8; i++) { const u = i / 8; q.addColorStop(u, c + Math.round(clamp(glow) * 255 * (1 - u) ** 2.2).toString(16).padStart(2, '0')); }
  g.fillStyle = q; g.fillRect(-200, -200, W + 400, H + 400);
  if (ground) floor(g, gc || mix(a, '#000000', .35), mix(b, c, .3));
}
export function floor(g, col = '#0c0705', line = '#6b4a2c', y = GY) {
  const q = g.createLinearGradient(0, y, 0, H); q.addColorStop(0, mix(col, line, .22)); q.addColorStop(.25, col); q.addColorStop(1, '#050303');
  g.fillStyle = q; g.fillRect(-300, y, W + 600, H - y + 300); g.fillStyle = line; g.globalAlpha *= .6; g.fillRect(-300, y - 1.5, W + 600, 3); g.globalAlpha /= .6;
}
export function stars(g, t, n = 34, maxY = 1050, col = '#ffe2a8') {
  for (let i = 0; i < n; i++) {
    const x = rnd(i) * W, y = 230 + rnd(i + 50) * (maxY - 230), a = .25 + .5 * Math.abs(Math.sin(t * .9 + i * 2.1));
    g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x, y, 1.4 + rnd(i + 9) * 2.4, 0, TAU); g.fill();
  } g.globalAlpha = 1;
}
export function embers(g, t, n = 40, { col = '#ffb35a', up = 120, y0 = GY + 60, h = 1000 } = {}) {
  for (let i = 0; i < n; i++) {
    const life = (t * (.12 + rnd(i) * .14) + rnd(i + 7)) % 1, y = y0 - life * h, x = rnd(i + 3) * W + Math.sin(t * 1.2 + i) * 34 + life * up * (rnd(i + 5) - .4);
    g.globalAlpha = Math.sin(life * PI) * .85; g.fillStyle = col; g.beginPath(); g.arc(x, y, 1.5 + rnd(i + 11) * 3.6, 0, TAU); g.fill();
  } g.globalAlpha = 1;
}
export function hills(g, seed, y, amp, col, off = 0, rough = 1) {
  shape(g, col, c => {
    c.moveTo(-60, H); for (let x = -60; x <= W + 60; x += 12) { const u = (x + off) / 210 + seed * 13; c.lineTo(x, y - amp * (noise(u) * .7 + noise(u * 2.7) * .25 * rough + noise(u * 7) * .07 * rough)); }
    c.lineTo(W + 60, H);
  }, null);
}
export function sunMoon(g, x, y, r, col, rays, t = 0) {
  const q = g.createRadialGradient(x, y, r * .4, x, y, r * 3.4); q.addColorStop(0, col + 'aa'); q.addColorStop(1, col + '00');
  g.fillStyle = q; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  if (rays) { g.fillStyle = col; g.globalAlpha = .5; for (let i = 0; i < 16; i++) at(g, x, y, 1, i / 16 * TAU + t * .12, c => { c.beginPath(); c.moveTo(r * 1.15, -r * .12); c.lineTo(r * (1.55 + .1 * Math.sin(t * 2 + i)), 0); c.lineTo(r * 1.15, r * .12); c.fill(); }); g.globalAlpha = 1; }
  circ(g, x, y, r, col, null);
}
export function vignette(g) {
  let q = g.createRadialGradient(W / 2, 900, 520, W / 2, 940, 1250); q.addColorStop(0, '#00000000'); q.addColorStop(1, '#000000c8'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  q = g.createLinearGradient(0, 0, 0, 420); q.addColorStop(0, '#000000b0'); q.addColorStop(1, '#00000000'); g.fillStyle = q; g.fillRect(0, 0, W, 420);
}

/* ---------- plants, water, props ---------- */
export function tree(g, x, y, s, t = 0, col = '#24402a', seed = 1) {
  at(g, x, y, s, 0, () => {
    shape(g, '#3b2415', c => { c.moveTo(-16, 0); c.quadraticCurveTo(-6, -90, -26, -190); c.lineTo(20, -190); c.quadraticCurveTo(8, -90, 20, 0); });
    for (let i = 0; i < 9; i++) { const a = rnd(seed + i) * TAU, r = 30 + rnd(seed + i + 20) * 72; circ(g, Math.cos(a) * r + Math.sin(t + i) * 3, -260 + Math.sin(a) * r * .75, 48 + rnd(seed + i + 40) * 28, mix(col, '#0a140c', rnd(seed + i + 60) * .5), INK, 2.5); }
    g.fillStyle = '#ffffff14'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(-70 + rnd(i + seed) * 150, -330 + rnd(i + seed + 9) * 140, 6, 0, TAU); g.fill(); }
  });
}
export function grass(g, t, y = GY, n = 60, col = '#3f4a22', seed = 0) {
  g.strokeStyle = col; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = rnd(seed + i) * (W + 80) - 40, h = 18 + rnd(seed + i + 5) * 34, b = Math.sin(t * 1.6 + x * .02) * 8; g.beginPath(); g.moveTo(x, y + 6); g.quadraticCurveTo(x, y - h * .5, x + b + (rnd(i) - .5) * 20, y - h); g.stroke(); }
}
export function water(g, x, y, w, h, t, col = '#27597a') {
  const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, col); q.addColorStop(1, mix(col, '#02060c', .8)); g.fillStyle = q; g.fillRect(x, y, w, h);
  g.strokeStyle = '#bfe6f5'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const yy = y + 10 + rnd(i) * (h - 14), xx = x + ((rnd(i + 30) * w + t * 70) % w), l = 20 + rnd(i + 60) * 60; g.globalAlpha = .16 + .3 * rnd(i + 3); g.beginPath(); g.moveTo(xx, yy); g.lineTo(Math.min(x + w, xx + l), yy); g.stroke(); } g.globalAlpha = 1;
}
export function tent(g, x, y, s, c1 = '#7a1f2b', c2 = '#e0b45a') {
  at(g, x, y, s, 0, () => {
    shape(g, c1, c => { c.moveTo(-150, 0); c.lineTo(-130, -130); c.lineTo(130, -130); c.lineTo(150, 0); c.closePath(); });
    for (let i = -2; i <= 2; i++) shape(g, i % 2 ? c1 : mix(c1, c2, .35), c => { c.moveTo(i * 52 - 26, -130); c.lineTo(i * 58 - 29, 0); c.lineTo(i * 58 + 29, 0); c.lineTo(i * 52 + 26, -130); c.closePath(); }, INK, 2);
    shape(g, '#160b08', c => { c.moveTo(-28, 0); c.quadraticCurveTo(-20, -90, 0, -112); c.quadraticCurveTo(20, -90, 28, 0); });
    shape(g, c2, c => { c.moveTo(-150, -126); c.quadraticCurveTo(-30, -160, 0, -250); c.quadraticCurveTo(30, -160, 150, -126); c.closePath(); });
    for (let i = -5; i <= 5; i++) shape(g, i % 2 ? c1 : c2, c => { c.arc(i * 27, -127, 13, 0, PI); }, INK, 2);
    shape(g, '#c93d2a', c => { c.moveTo(0, -250); c.lineTo(0, -292); c.lineTo(38, -280); c.lineTo(0, -268); }, INK, 2.5);
  });
}
export function flag(g, x, y, s, t, side = 'mewar', h = 420) {
  if (side === 'maratha') { at(g, x, y, s, 0, () => { g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -h); g.stroke(); g.strokeStyle = '#b98a45'; g.lineWidth = 7; g.stroke(); const wv = i => Math.sin(t * 5 + i * .6) * i * 1.5; shape(g, '#f07a12', c => { c.moveTo(0, -h); for (let i = 0; i <= 13; i++) c.lineTo(i * 15, -h + wv(i) + i * 3); c.lineTo(95, -h + 66 + wv(7)); for (let i = 13; i >= 0; i--) c.lineTo(i * 15, -h + 136 + wv(i) - i * 2); c.closePath(); }); circ(g, 0, -h - 6, 9, '#ffcf5a'); }); return; }
  at(g, x, y, s, 0, () => {
    g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -h); g.stroke(); g.strokeStyle = '#b98a45'; g.lineWidth = 7; g.stroke();
    const c1 = side === 'mewar' ? '#d2521e' : '#1f6b4b', c2 = side === 'mewar' ? '#ffcf5a' : '#e9c96a';
    shape(g, c1, c => { c.moveTo(0, -h); for (let i = 0; i <= 12; i++) c.lineTo(i * 15, -h + Math.sin(t * 5 + i * .6) * i * 1.4 + i * 2); for (let i = 12; i >= 0; i--) c.lineTo(i * 15, -h + 112 + Math.sin(t * 5 + i * .6) * i * 1.4 - i * 2); c.closePath(); });
    const yy = -h + 58 + Math.sin(t * 5 + 3) * 7; if (side === 'mewar') { sunMoonFlat(g, 76, yy, 20, c2); } else { shape(g, c2, c => { c.moveTo(76, yy - 28); c.lineTo(102, yy); c.lineTo(76, yy + 28); c.lineTo(50, yy); c.closePath(); }, INK, 2); circ(g, 76, yy, 9, c1, INK, 2); }
    circ(g, 0, -h - 6, 9, '#ffcf5a');
  });
}
function sunMoonFlat(g, x, y, r, col) { for (let i = 0; i < 12; i++) at(g, x, y, 1, i / 12 * TAU, c => shape(c, col, k => { k.moveTo(r, -5); k.lineTo(r * 1.65, 0); k.lineTo(r, 5); }, null)); circ(g, x, y, r, col, INK, 2); circ(g, x - 7, y - 3, 2.4, INK, null); circ(g, x + 7, y - 3, 2.4, INK, null); g.strokeStyle = INK; g.lineWidth = 2; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(x + k * 3, y - 9); g.lineTo(x + k * 11, y - 9); g.stroke(); g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, y + 5); g.quadraticCurveTo(x + k * 6, y + 9, x + k * 12, y + 3); g.stroke(); g.lineWidth = 2; } g.beginPath(); g.moveTo(x - 3, y + 12); g.lineTo(x + 3, y + 12); g.stroke(); }

/* ---------- architecture ---------- */
function merlons(g, x, y, w, col, n) { for (let i = 0; i < n; i++) { const m = w / n; shape(g, col, c => { c.moveTo(x + i * m + 2, y); c.lineTo(x + i * m + 2, y - 18); c.quadraticCurveTo(x + (i + .5) * m, y - 40, x + (i + 1) * m - 2, y - 18); c.lineTo(x + (i + 1) * m - 2, y); }, INK, 2); } }
export function chhatri(g, x, y, s, col = '#d9a14e', dome = '#c9762e') {
  at(g, x, y, s, 0, () => { for (const i of [-34, -12, 12, 34]) shape(g, col, c => c.rect(i - 4, -58, 8, 58), INK, 2); shape(g, col, c => c.rect(-48, -8, 96, 10)); shape(g, dome, c => { c.moveTo(-52, -58); c.quadraticCurveTo(-48, -118, 0, -128); c.quadraticCurveTo(48, -118, 52, -58); c.closePath(); }); shape(g, col, c => c.rect(-56, -64, 112, 10)); circ(g, 0, -136, 7, '#ffd76a', INK, 2); });
}
export function fort(g, x, y, s, { col = '#b07a3c', lit = 0, tower = false, burn = 0, t = 0, gate = 0 } = {}) {
  at(g, x, y, s, 0, () => {
    const d = mix(col, '#1a0d07', .38), w = lit ? '#ffcf6a' : '#2a160c';
    shape(g, d, c => c.rect(-210, -430, 420, 260)); merlons(g, -210, -430, 420, d, 12);
    for (let i = -3; i <= 3; i++) { shape(g, w, c => { c.moveTo(i * 54 - 13, -290); c.lineTo(i * 54 - 13, -330); c.quadraticCurveTo(i * 54, -362, i * 54 + 13, -330); c.lineTo(i * 54 + 13, -290); c.closePath(); }, INK, 2); }
    chhatri(g, -150, -446, .9, col); chhatri(g, 0, -446, 1.25, col); chhatri(g, 150, -446, .9, col);
    if (tower) { for (let i = 0; i < 7; i++) { const ww = 62 - i * 2.5; shape(g, mix(col, '#ffd9a0', .18), c => c.rect(300 - ww / 2, -250 - i * 62, ww, 60)); shape(g, col, c => c.rect(300 - ww / 2 - 8, -254 - i * 62, ww + 16, 10), INK, 2); shape(g, w, c => c.rect(292, -238 - i * 62, 16, 28), INK, 1.5); } chhatri(g, 300, -632, .62, col); }
    shape(g, col, c => c.rect(-430, -210, 860, 210)); merlons(g, -430, -210, 860, col, 24);
    g.strokeStyle = d; g.lineWidth = 2; g.globalAlpha *= .6; for (let r = 1; r < 6; r++) { g.beginPath(); g.moveTo(-430, -210 + r * 35); g.lineTo(430, -210 + r * 35); g.stroke(); for (let k = 0; k < 14; k++) { const xx = -430 + k * 64 + (r % 2) * 32; g.beginPath(); g.moveTo(xx, -210 + r * 35); g.lineTo(xx, -175 + r * 35); g.stroke(); } } g.globalAlpha /= .6;
    for (const xx of [-430, -205, 205, 430]) { shape(g, mix(col, '#ffd9a0', .12), c => { c.moveTo(xx - 56, 0); c.lineTo(xx - 44, -262); c.lineTo(xx + 44, -262); c.lineTo(xx + 56, 0); c.closePath(); }); merlons(g, xx - 48, -262, 96, mix(col, '#ffd9a0', .12), 4); shape(g, '#2a160c', c => c.rect(xx - 4, -200, 8, 34), null); }
    shape(g, d, c => c.rect(-92, -286, 184, 286)); merlons(g, -92, -286, 184, d, 5);
    shape(g, burn ? '#ff9a3a' : '#120805', c => { c.moveTo(-58, 0); c.lineTo(-58, -130); c.quadraticCurveTo(-50, -190, 0, -214); c.quadraticCurveTo(50, -190, 58, -130); c.lineTo(58, 0); });
    if (gate < 1) for (const k of [-1, 1]) { g.save(); g.scale(k, 1); shape(g, '#5b3216', c => { c.moveTo(58, 0); c.lineTo(58, -130); c.quadraticCurveTo(50, -190, lerp(0, 50, gate), -214 + gate * 40); c.lineTo(lerp(0, 50, gate), 0); }); for (let i = 0; i < 5; i++) circ(g, lerp(28, 54, gate), -22 - i * 28, 4, '#d9a14e', null); g.restore(); }
    if (burn) { fire(g, -330, -215, 1.2 * burn, t); fire(g, -110, -440, 1.5 * burn, t + 1); fire(g, 90, -440, 1.8 * burn, t + 2); fire(g, 330, -215, 1.3 * burn, t + 3); }
  });
}
export function wallLine(g, pts, col, th = 60) { // long winding hill wall
  shape(g, col, c => { pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); [...pts].reverse().forEach(([x, y]) => c.lineTo(x, y + th)); c.closePath(); }, INK, 3);
  for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 22)); for (let k = 0; k < n; k++) { const u = (k + .5) / n; shape(g, col, c => c.rect(lerp(x1, x2, u) - 7, lerp(y1, y2, u) - 15, 14, 17), INK, 2); } }
  for (const [x, y] of pts) { shape(g, mix(col, '#ffd9a0', .15), c => { c.moveTo(x - 26, y + th + 14); c.lineTo(x - 22, y - 26); c.quadraticCurveTo(x, y - 40, x + 22, y - 26); c.lineTo(x + 26, y + th + 14); c.closePath(); }); }
}
export function hall(g, t, c1 = '#6b2436', c2 = '#e0a94e') { // palace interior with scalloped arches
  for (const [x, w] of [[W / 2, 420], [80, 280], [W - 80, 280]]) {
    shape(g, mix(c1, '#0b0508', .55), c => { c.moveTo(x - w / 2, GY); c.lineTo(x - w / 2, 760); for (let i = 0; i <= 8; i++) { const a = PI - i / 8 * PI; c.quadraticCurveTo(x + Math.cos(a + .2) * w * .53, 760 - Math.sin(a + .2) * 215, x + Math.cos(a) * w / 2, 760 - Math.sin(a) * 200); } c.lineTo(x + w / 2, GY); }, c2, 6);
  }
  for (const x of [270, W - 270]) { shape(g, c1, c => c.rect(x - 30, 600, 60, GY - 600)); shape(g, c2, c => c.rect(x - 42, GY - 46, 84, 46)); shape(g, c2, c => c.rect(x - 42, 600, 84, 26)); g.strokeStyle = c2; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(x - 30, 660 + i * 62); g.lineTo(x + 30, 700 + i * 62); g.stroke(); } }
  shape(g, mix(c1, c2, .15), c => c.rect(-20, 520, W + 40, 84)); for (let i = 0; i < 28; i++) shape(g, i % 2 ? c2 : '#3f7f78', c => { c.moveTo(i * 40, 562 - 22); c.lineTo(i * 40 + 18, 562); c.lineTo(i * 40, 562 + 22); c.lineTo(i * 40 - 18, 562); c.closePath(); }, INK, 2);
  for (const x of [W / 2 - 250, W / 2 + 250]) lamp(g, x, 604, t);
}
export function lamp(g, x, y, t, len = 90) { g.strokeStyle = '#d9a14e'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + len); g.stroke(); const q = g.createRadialGradient(x, y + len + 12, 0, x, y + len + 12, 120); q.addColorStop(0, '#ffcf6a99'); q.addColorStop(1, '#ffcf6a00'); g.fillStyle = q; g.fillRect(x - 120, y + len - 110, 240, 240); shape(g, '#d9a14e', c => { c.moveTo(x - 26, y + len); c.quadraticCurveTo(x, y + len + 38, x + 26, y + len); c.closePath(); }); fire(g, x, y + len + 2, .16, t); }
export function throne(g, x, y, s, c1 = '#b3242f') {
  at(g, x, y, s, 0, () => { shape(g, '#e0a94e', c => { c.moveTo(-120, -150); c.lineTo(-120, -330); c.quadraticCurveTo(-90, -430, 0, -470); c.quadraticCurveTo(90, -430, 120, -330); c.lineTo(120, -150); c.closePath(); }); shape(g, c1, c => { c.moveTo(-94, -150); c.lineTo(-94, -320); c.quadraticCurveTo(-70, -400, 0, -430); c.quadraticCurveTo(70, -400, 94, -320); c.lineTo(94, -150); c.closePath(); }); for (let i = 0; i < 9; i++) circ(g, Math.cos(PI + i / 8 * PI) * 108, -330 + Math.sin(PI + i / 8 * PI) * 108, 7, i % 2 ? '#3f9f8c' : '#c93d2a', INK, 2); shape(g, '#e0a94e', c => c.rect(-150, -160, 300, 34)); shape(g, c1, c => c.rect(-140, -126, 280, 60)); for (const i of [-130, 130]) shape(g, '#e0a94e', c => { c.moveTo(i - 18, -66); c.lineTo(i + 18, -66); c.lineTo(i + 8, 0); c.lineTo(i - 8, 0); c.closePath(); }); });
}

/* ---------- people ---------- */
function limb(g, x, y, a, l1, b, l2, w1, w2, c1, c2) {
  const x1 = x + Math.sin(a) * l1, y1 = y + Math.cos(a) * l1, x2 = x1 + Math.sin(b) * l2, y2 = y1 + Math.cos(b) * l2;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const ln = (xa, ya, xb, yb, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(xa, ya); g.lineTo(xb, yb); g.stroke(); };
  ln(x, y, x1, y1, w1 + 6, INK); ln(x1, y1, x2, y2, w2 + 6, INK); ln(x, y, x1, y1, w1, c1); ln(x1, y1, x2, y2, w2, c2);
  return [x2, y2];
}
export const WPN = {
  sword(g) { shape(g, '#e9edf0', c => { c.moveTo(8, -5); c.quadraticCurveTo(90, -16, 168, -52); c.quadraticCurveTo(100, 14, 8, 8); c.closePath(); }, INK, 3); shape(g, '#e0a94e', c => c.rect(-26, -5, 34, 11), INK, 2.5); shape(g, '#e0a94e', c => c.rect(4, -19, 9, 38), INK, 2.5); circ(g, -29, 0, 9, '#e0a94e', INK, 2.5); },
  spear(g) { g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.moveTo(-170, 0); g.lineTo(250, 0); g.stroke(); g.strokeStyle = '#8a5a2c'; g.lineWidth = 7; g.stroke(); shape(g, '#eef2f4', c => { c.moveTo(246, -5); c.lineTo(268, -19); c.lineTo(338, 0); c.lineTo(268, 19); c.lineTo(246, 5); c.closePath(); }); shape(g, '#c93d2a', c => { c.moveTo(246, -9); c.lineTo(212, -17); c.lineTo(222, 0); c.lineTo(210, 18); c.lineTo(246, 9); c.closePath(); }, INK, 2.5); circ(g, 250, 0, 9, '#e0a94e', INK, 2.5); },
  bow(g, pull = 0) { g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 15; const p = c => { c.beginPath(); c.moveTo(-32, -118); c.quadraticCurveTo(26, -70, 12, 0); c.quadraticCurveTo(26, 70, -32, 118); c.stroke(); }; p(g); g.strokeStyle = '#a8662c'; g.lineWidth = 9; p(g); g.strokeStyle = '#f3e6c8'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-32, -118); g.lineTo(-32 - pull * 70, 0); g.lineTo(-32, 118); g.stroke(); if (pull >= 0) { g.save(); g.translate(-32 - pull * 70, 0); arrow(g); g.restore(); } },
  musket(g) { shape(g, '#5b3216', c => { c.moveTo(-90, 26); c.lineTo(-84, -6); c.lineTo(60, -8); c.lineTo(60, 8); c.lineTo(-30, 10); c.closePath(); }); shape(g, '#9aa3a8', c => c.rect(20, -13, 230, 11)); shape(g, '#e0a94e', c => c.rect(120, -15, 12, 20), INK, 2); shape(g, '#e0a94e', c => c.rect(200, -15, 12, 20), INK, 2); },
  scroll(g) { shape(g, '#f0dfb4', c => c.rect(-8, -58, 62, 116)); shape(g, '#c93d2a', c => c.rect(-16, -68, 78, 14)); shape(g, '#c93d2a', c => c.rect(-16, 54, 78, 14)); g.strokeStyle = '#7b5a32'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(2, -36 + i * 18); g.lineTo(44 - (i % 2) * 10, -36 + i * 18); g.stroke(); } },
  staff(g) { g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.moveTo(-190, 0); g.lineTo(150, 0); g.stroke(); g.strokeStyle = '#8a5a2c'; g.lineWidth = 8; g.stroke(); },
  torch(g, t = 0) { shape(g, '#6b4322', c => { c.moveTo(-50, -7); c.lineTo(70, -12); c.lineTo(70, 12); c.lineTo(-50, 7); c.closePath(); }); at(g, 78, 0, 1, PI / 2, c => fire(c, 0, 10, .42, t)); },
  bag(g) { shape(g, '#c98a34', c => { c.moveTo(-12, 0); c.quadraticCurveTo(-70, 80, 0, 96); c.quadraticCurveTo(70, 80, 12, 0); c.closePath(); }); shape(g, '#c93d2a', c => c.rect(-16, -4, 32, 13)); },
  stick(g) { g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.moveTo(-10, 0); g.lineTo(76, 0); g.stroke(); g.strokeStyle = '#d9a14e'; g.lineWidth = 7; g.stroke(); circ(g, 80, 0, 12, '#7a1f2b'); },
};
export function arrow(g, l = 128) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(l, 0); g.stroke(); g.strokeStyle = '#d8b27a'; g.lineWidth = 3; g.stroke(); shape(g, '#eef2f4', c => { c.moveTo(l - 2, -8); c.lineTo(l + 24, 0); c.lineTo(l - 2, 8); c.closePath(); }, INK, 2); shape(g, '#c93d2a', c => { c.moveTo(0, 0); c.lineTo(-14, -10); c.lineTo(16, -8); c.lineTo(24, 0); c.lineTo(16, 8); c.lineTo(-14, 10); c.closePath(); }, INK, 1.5); }

export const HEADS = {}, SIDES = {}; // filled by engine/era.js
function head(g, o, t) {
  const sk = o.skin;
  if (o.head === 'helmet') shape(g, '#7f8a90', c => { c.moveTo(-36, -8); c.lineTo(-44, 52); c.lineTo(-8, 60); c.lineTo(-2, -4); c.closePath(); });
  shape(g, sk, c => { c.moveTo(8, -46); c.bezierCurveTo(28, -44, 33, -28, 34, -18); c.lineTo(50, 4); c.quadraticCurveTo(46, 12, 35, 11); c.lineTo(38, 19); c.lineTo(33, 24); c.quadraticCurveTo(36, 40, 22, 44); c.quadraticCurveTo(0, 48, -14, 32); c.lineTo(-22, 40); c.bezierCurveTo(-42, 10, -44, -40, 8, -46); });
  shape(g, '#fff8e6', c => { c.moveTo(4, -8); c.quadraticCurveTo(18, -21, 32, -9); c.quadraticCurveTo(18, 1, 4, -8); }, INK, 2.5); circ(g, 20, -9.5, 5, INK, null);
  if (o.sad) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(4, -20); g.lineTo(30, -27); g.stroke(); } else { g.strokeStyle = o.white ? '#e8e2d4' : INK; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(2, -23); g.quadraticCurveTo(18, -32, 33, -20); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(34, 24); g.lineTo(22, 23); g.stroke();
  const hc = o.white ? '#e8e2d4' : '#1c100b';
  if (o.beard === 'full') shape(g, hc, c => { c.moveTo(-16, 2); c.quadraticCurveTo(-4, 20, 20, 20); c.lineTo(37, 26); c.quadraticCurveTo(40, 60, 16, 70); c.quadraticCurveTo(-12, 58, -20, 26); c.closePath(); }, INK, 2);
  if (o.beard === 'point') { shape(g, hc, c => { c.moveTo(-15, -12); c.lineTo(-7, -12); c.quadraticCurveTo(-6, 18, 12, 28); c.lineTo(30, 27); c.quadraticCurveTo(38, 46, 27, 72); c.quadraticCurveTo(4, 56, -10, 36); c.quadraticCurveTo(-16, 20, -15, -12); c.closePath(); }, INK, 2); }
  if (o.beard === 'side') shape(g, hc, c => { c.moveTo(-15, -14); c.lineTo(-6, -14); c.quadraticCurveTo(-4, 16, 8, 30); c.quadraticCurveTo(-10, 30, -16, 14); c.closePath(); }, null);
  if (o.beard !== 'none' && !o.woman) { const up = o.beard === 'droop' ? 12 : -15; shape(g, hc, c => { c.moveTo(39, 12); c.quadraticCurveTo(18, 6, 4, 16 + up); c.quadraticCurveTo(-2, 10 + up, -6, up + 4); c.quadraticCurveTo(-2, 26 + up * .3, 16, 22); c.quadraticCurveTo(32, 22, 39, 12); }, null); }
  circ(g, -10, 4, 8, sk, INK, 2.5); if (!o.uni) circ(g, -10, 15, 5, '#ffd76a', INK, 2);
  const hcol = o.headCol || '#c93d2a';
  if (o.head === 'pagdi') {
    shape(g, hcol, c => { c.moveTo(38, -24); c.quadraticCurveTo(46, -62, 6, -76); c.quadraticCurveTo(-50, -84, -56, -40); c.quadraticCurveTo(-54, -16, -34, -12); c.quadraticCurveTo(0, -36, 38, -24); });
    g.strokeStyle = mix(hcol, '#ffe0a0', .55); g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-50 + i * 6, -28 - i * 11); g.quadraticCurveTo(-6, -50 - i * 9, 37 - i * 6, -34 - i * 10); g.stroke(); }
    shape(g, '#ffd76a', c => { c.moveTo(37, -25); c.quadraticCurveTo(0, -38, -34, -13); c.lineTo(-38, -22); c.quadraticCurveTo(0, -48, 40, -34); c.closePath(); }, INK, 2);
    if (o.royal) { circ(g, 28, -46, 9, '#3f9f8c'); shape(g, '#fff3d0', c => { c.moveTo(26, -54); c.quadraticCurveTo(20, -100, -12 + Math.sin(t * 3) * 5, -122); c.quadraticCurveTo(34, -112, 32, -54); c.closePath(); }); }
    shape(g, hcol, c => { c.moveTo(-46, -28); c.quadraticCurveTo(-72, 8, -58 + Math.sin(t * 3) * 6, 58); c.lineTo(-40 + Math.sin(t * 3) * 6, 56); c.quadraticCurveTo(-50, 10, -32, -14); c.closePath(); });
  } else if (o.head === 'jire') { // Maratha royal jiretop
    shape(g, hcol, c => { c.moveTo(38, -22); c.quadraticCurveTo(44, -62, 6, -78); c.quadraticCurveTo(-34, -118, -66, -98); c.quadraticCurveTo(-60, -84, -50, -74); c.quadraticCurveTo(-60, -40, -36, -8); c.quadraticCurveTo(0, -36, 38, -22); });
    g.strokeStyle = mix(hcol, '#ffe0a0', .6); g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-46 + i * 3, -28 - i * 14); g.quadraticCurveTo(-4, -48 - i * 10, 36 - i * 7, -34 - i * 11); g.stroke(); }
    shape(g, '#ffd76a', c => { c.moveTo(38, -22); c.quadraticCurveTo(0, -37, -36, -8); c.lineTo(-41, -20); c.quadraticCurveTo(0, -50, 41, -33); c.closePath(); }, INK, 2);
    g.strokeStyle = '#fff6e0'; g.lineWidth = 5; g.lineCap = 'round'; g.setLineDash([1, 8]); g.beginPath(); g.moveTo(-62, -96); g.quadraticCurveTo(-76 + Math.sin(t * 3) * 4, -60, -62 + Math.sin(t * 3) * 6, -26); g.stroke(); g.setLineDash([]);
    circ(g, 26, -46, 9, '#e0364a'); shape(g, '#fff3d0', c => { c.moveTo(24, -54); c.quadraticCurveTo(22, -104, -8 + Math.sin(t * 3) * 5, -130); c.quadraticCurveTo(36, -116, 31, -54); c.closePath(); });
  } else if (o.head === 'mavla') {
    shape(g, hcol, c => { c.moveTo(40, -20); c.quadraticCurveTo(50, -44, 26, -56); c.quadraticCurveTo(0, -80, -30, -62); c.quadraticCurveTo(-60, -44, -40, -8); c.quadraticCurveTo(0, -34, 40, -20); }); g.strokeStyle = mix(hcol, '#ffe0a0', .5); g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-42 + i * 6, -22 - i * 12); g.quadraticCurveTo(0, -48 - i * 8, 42 - i * 10, -32 - i * 9); g.stroke(); }
  } else if (o.head === 'monk') {
    shape(g, hcol, c => { c.moveTo(30, -38); c.quadraticCurveTo(0, -74, -40, -44); c.quadraticCurveTo(-60, 0, -52, 60); c.lineTo(-14, 56); c.quadraticCurveTo(-26, 10, -18, -14); c.quadraticCurveTo(4, -36, 30, -38); }); g.fillStyle = '#e8c98a'; g.fillRect(16, -36, 14, 3); g.fillRect(16, -31, 14, 3);
  } else if (o.head === 'mughal') {
    shape(g, hcol, c => { c.moveTo(38, -22); c.quadraticCurveTo(52, -48, 24, -62); c.quadraticCurveTo(-6, -92, -38, -62); c.quadraticCurveTo(-54, -40, -34, -14); c.quadraticCurveTo(2, -34, 38, -22); });
    g.strokeStyle = mix(hcol, '#3a2412', .45); g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-40 + i * 14, -20 - i * 12); g.quadraticCurveTo(4 + i * 4, -52 - i * 6, 42 - i * 10, -40 - i * 10); g.stroke(); }
    shape(g, o.band || '#c93d2a', c => { c.moveTo(-14, -78); c.quadraticCurveTo(-2, -50, 36, -26); c.lineTo(42, -36); c.quadraticCurveTo(12, -56, 2, -82); c.closePath(); }, INK, 2);
    if (o.royal) { circ(g, 22, -58, 8, '#e0364a'); shape(g, '#1c1c22', c => { c.moveTo(20, -64); c.quadraticCurveTo(22, -116, -14 + Math.sin(t * 3) * 4, -132); c.quadraticCurveTo(36, -124, 28, -64); c.closePath(); }); }
  } else if (o.head === 'helmet') {
    shape(g, '#aab4b9', c => { c.moveTo(40, -20); c.quadraticCurveTo(38, -66, 0, -86); c.quadraticCurveTo(-42, -66, -44, -14); c.quadraticCurveTo(-2, -32, 40, -20); }); shape(g, '#e0a94e', c => { c.moveTo(41, -18); c.quadraticCurveTo(0, -30, -45, -12); c.lineTo(-45, -24); c.quadraticCurveTo(0, -42, 41, -30); c.closePath(); }, INK, 2); shape(g, '#aab4b9', c => { c.moveTo(-3, -84); c.lineTo(0, -122); c.lineTo(4, -84); }, INK, 2.5); shape(g, hcol, c => { c.moveTo(0, -118); c.quadraticCurveTo(-34, -120, -46 + Math.sin(t * 4) * 5, -92); c.quadraticCurveTo(-20, -104, 0, -102); c.closePath(); }, INK, 2);
  } else if (o.head === 'bhil') {
    shape(g, '#1c100b', c => { c.moveTo(34, -26); c.quadraticCurveTo(30, -60, -4, -58); c.quadraticCurveTo(-46, -54, -44, -8); c.lineTo(-30, 22); c.quadraticCurveTo(-26, -20, 34, -26); }); shape(g, hcol, c => { c.moveTo(35, -24); c.quadraticCurveTo(0, -42, -42, -18); c.lineTo(-42, -32); c.quadraticCurveTo(0, -56, 35, -38); c.closePath(); }, INK, 2.5); shape(g, '#3f9f8c', c => { c.moveTo(-26, -40); c.quadraticCurveTo(-50, -82, -34, -112); c.quadraticCurveTo(-18, -78, -16, -44); c.closePath(); }, INK, 2.5); circ(g, -33, -92, 6, '#ffd76a', INK, 1.5);
  } else if (o.head === 'veil') {
    shape(g, hcol, c => { c.moveTo(30, -40); c.quadraticCurveTo(0, -72, -38, -44); c.quadraticCurveTo(-66, 20, -62, 130); c.lineTo(-10, 120); c.quadraticCurveTo(-30, 40, -20, -10); c.quadraticCurveTo(0, -36, 30, -40); }); circ(g, 30, -30, 5, '#ffd76a', INK, 1.5);
  } else if (HEADS[o.head]) { HEADS[o.head](g, o, t, hcol);
  } else if (o.head === 'bare') shape(g, hc, c => { c.moveTo(32, -26); c.quadraticCurveTo(26, -58, -6, -56); c.quadraticCurveTo(-46, -50, -44, -4); c.lineTo(-24, 34); c.quadraticCurveTo(-24, -16, 32, -26); });
}
// Preset characters
const RAJ = { skin: '#c98f5c' }, MUG = { skin: '#d9a878' };
export const WHO = {
  pratap: { ...RAJ, coat: '#c8611c', trim: '#ffd76a', sash: '#7a1f2b', pants: '#f0dfb4', head: 'pagdi', headCol: '#b3242f', beard: 'side', royal: true, armour: true },
  pratapYoung: { ...RAJ, coat: '#d9893a', trim: '#ffd76a', sash: '#7a1f2b', pants: '#f0dfb4', head: 'pagdi', headCol: '#c93d2a', beard: 'up' },
  jhala: { ...RAJ, coat: '#8a5a1e', trim: '#ffd76a', sash: '#3f6f5f', pants: '#e4cf9c', head: 'pagdi', headCol: '#d9a13a', beard: 'full', armour: true },
  amar: { ...RAJ, coat: '#a8362a', trim: '#ffd76a', sash: '#2f6f6a', pants: '#f0dfb4', head: 'pagdi', headCol: '#e08a2a', beard: 'up', armour: true },
  shakti: { ...RAJ, coat: '#5a6a3a', trim: '#e9c96a', sash: '#c93d2a', pants: '#e4cf9c', head: 'pagdi', headCol: '#4f8a78', beard: 'side' },
  jaimal: { ...RAJ, coat: '#7a4a24', trim: '#e9c96a', sash: '#c93d2a', pants: '#e4cf9c', head: 'pagdi', headCol: '#a8362a', beard: 'full', white: true, armour: true },
  patta: { ...RAJ, coat: '#d2721e', trim: '#ffd76a', sash: '#7a1f2b', pants: '#e4cf9c', head: 'pagdi', headCol: '#e0a02a', beard: 'none', armour: true },
  bhama: { ...RAJ, coat: '#f0e3c0', trim: '#c93d2a', sash: '#c8611c', pants: '#f0dfb4', head: 'pagdi', headCol: '#e0b040', beard: 'up', white: true, long: true },
  rajput: { ...RAJ, coat: '#b5581f', trim: '#ffd76a', sash: '#7a1f2b', pants: '#e4cf9c', head: 'pagdi', headCol: '#d2721e', beard: 'side' },
  bhil: { skin: '#8a5530', coat: '#8a5530', trim: '#c93d2a', sash: '#c93d2a', pants: '#8a5530', head: 'bhil', headCol: '#c93d2a', beard: 'up', bare: true },
  akbar: { ...MUG, coat: '#e9d8a6', trim: '#c93d2a', sash: '#1f6b4b', pants: '#b3445a', head: 'mughal', headCol: '#f0e3c0', band: '#c93d2a', beard: 'droop', royal: true, long: true },
  mansingh: { ...RAJ, coat: '#2f5f7a', trim: '#e9c96a', sash: '#c98a34', pants: '#e4cf9c', head: 'mughal', headCol: '#e0b040', band: '#2f5f7a', beard: 'up', royal: true, armour: true },
  hakim: { ...MUG, coat: '#3a6a4a', trim: '#ffd76a', sash: '#c8611c', pants: '#d8c08a', head: 'helmet', headCol: '#d2721e', beard: 'full', armour: true },
  shahbaz: { ...MUG, coat: '#4a4a7a', trim: '#e9c96a', sash: '#c93d2a', pants: '#d8c08a', head: 'mughal', headCol: '#dfe4d0', band: '#4a4a7a', beard: 'full', royal: true, long: true },
  sultan: { ...MUG, coat: '#5a3a6a', trim: '#e9c96a', sash: '#c98a34', pants: '#d8c08a', head: 'helmet', headCol: '#1f6b4b', beard: 'full', armour: true },
  rahim: { ...MUG, coat: '#5a8a8a', trim: '#f0dfb4', sash: '#c98a34', pants: '#f0dfb4', head: 'mughal', headCol: '#f0e3c0', band: '#5a8a8a', beard: 'full', long: true },
  mughal: { ...MUG, coat: '#2f6a50', trim: '#e9c96a', sash: '#c98a34', pants: '#d8c08a', head: 'helmet', headCol: '#1f6b4b', beard: 'droop' },
  courtier: { ...MUG, coat: '#7a5a8a', trim: '#e9c96a', sash: '#c93d2a', pants: '#f0dfb4', head: 'mughal', headCol: '#e0c890', band: '#7a5a8a', beard: 'full', long: true },
  todar: { ...RAJ, coat: '#a86a2a', trim: '#f0dfb4', sash: '#3f6f5f', pants: '#f0dfb4', head: 'mughal', headCol: '#c8611c', band: '#ffd76a', beard: 'up', white: true, long: true },
  bhagwant: { ...RAJ, coat: '#8a2f4a', trim: '#e9c96a', sash: '#e0b040', pants: '#f0dfb4', head: 'pagdi', headCol: '#e0c040', beard: 'side', long: true },
  shivaji: { ...RAJ, coat: '#f0dcae', trim: '#e0702a', sash: '#c8431c', pants: '#c8611c', head: 'jire', headCol: '#e0651c', beard: 'point' },
  sambhaji: { ...RAJ, coat: '#a32a22', trim: '#ffd76a', sash: '#e0862a', pants: '#f0dfb4', head: 'jire', headCol: '#d9481c', beard: 'point', armour: true },
  shambhuKid: { ...RAJ, coat: '#d9893a', trim: '#ffd76a', sash: '#7a1f2b', pants: '#f0dfb4', head: 'jire', headCol: '#c93d2a', beard: 'none' },
  tanaji: { ...RAJ, skin: '#b57a48', coat: '#c8761c', trim: '#ffd76a', sash: '#7a1f2b', pants: '#e4cf9c', head: 'mavla', headCol: '#b3242f', beard: 'up', armour: true },
  suryaji: { ...RAJ, skin: '#b57a48', coat: '#7a5a2a', trim: '#ffd76a', sash: '#c93d2a', pants: '#e4cf9c', head: 'mavla', headCol: '#d9893a', beard: 'up' },
  baji: { ...RAJ, coat: '#e8d3a0', trim: '#c93d2a', sash: '#c8611c', pants: '#d8c08a', head: 'mavla', headCol: '#c8431c', beard: 'full', armour: true },
  murar: { ...RAJ, coat: '#9a4a1c', trim: '#ffd76a', sash: '#2f6f6a', pants: '#e4cf9c', head: 'mavla', headCol: '#e0a02a', beard: 'side', armour: true },
  hambir: { ...RAJ, coat: '#6a4a24', trim: '#ffd76a', sash: '#c93d2a', pants: '#e4cf9c', head: 'mavla', headCol: '#d9621c', beard: 'full', white: true, armour: true },
  senapati: { ...RAJ, coat: '#8a3a2a', trim: '#ffd76a', sash: '#e0a02a', pants: '#e4cf9c', head: 'mavla', headCol: '#e08a2a', beard: 'side', armour: true },
  moro: { ...RAJ, coat: '#f0e3c0', trim: '#c93d2a', sash: '#3f6f5f', pants: '#f0dfb4', head: 'mavla', headCol: '#c93d2a', beard: 'up' },
  kavi: { ...RAJ, coat: '#e6d2a4', trim: '#7a1f2b', sash: '#7a1f2b', pants: '#f0dfb4', head: 'mavla', headCol: '#8a2f4a', beard: 'up', long: true },
  maval: { ...RAJ, skin: '#b57a48', coat: '#d8c090', trim: '#c93d2a', sash: '#c8431c', pants: '#c8a870', head: 'mavla', headCol: '#c8431c', beard: 'up' },
  pandit: { ...RAJ, coat: '#f0b04a', trim: '#c93d2a', sash: '#c93d2a', pants: '#f0e3c0', head: 'bare', beard: 'full', white: true, long: true },
  sadhu: { ...RAJ, coat: '#d9702a', trim: '#e8c98a', sash: '#a8461c', pants: '#d9702a', head: 'monk', headCol: '#d9702a', beard: 'point', long: true },
  jijabai: { ...RAJ, coat: '#7a2f5a', trim: '#ffd76a', sash: '#ffd76a', pants: '#7a2f5a', head: 'veil', headCol: '#a84a7a', beard: 'none', woman: true, long: true },
  tarabai: { ...RAJ, coat: '#1f6f62', trim: '#ffd76a', sash: '#c93d2a', pants: '#f0dfb4', head: 'veil', headCol: '#e0862a', beard: 'none', woman: true, armour: true },
  aurangzeb: { ...MUG, coat: '#e8e6d8', trim: '#1f6b4b', sash: '#1f6b4b', pants: '#c9c4ae', head: 'mughal', headCol: '#f4f0e0', band: '#1f6b4b', beard: 'full', white: true, royal: true, long: true },
  afzal: { ...MUG, coat: '#2a4a6a', trim: '#e9c96a', sash: '#c98a34', pants: '#d8c08a', head: 'mughal', headCol: '#b8c8d0', band: '#2a4a6a', beard: 'full', royal: true, long: true },
  shaista: { ...MUG, coat: '#6a3a7a', trim: '#e9c96a', sash: '#e0b040', pants: '#d8c08a', head: 'mughal', headCol: '#e8dcc0', band: '#6a3a7a', beard: 'full', long: true },
  jaisingh: { ...RAJ, coat: '#8a5a7a', trim: '#e9c96a', sash: '#e0b040', pants: '#e4cf9c', head: 'mughal', headCol: '#e8b8a0', band: '#8a2f4a', beard: 'side', white: true, royal: true, armour: true },
  diler: { ...MUG, coat: '#4a5a3a', trim: '#e9c96a', sash: '#c93d2a', pants: '#d8c08a', head: 'helmet', headCol: '#c93d2a', beard: 'full', armour: true },
  udaybhan: { ...RAJ, coat: '#3a3a5a', trim: '#e9c96a', sash: '#c98a34', pants: '#d8c08a', head: 'helmet', headCol: '#e0b040', beard: 'full', armour: true },
  siddi: { skin: '#7a4a2c', coat: '#2f6f7a', trim: '#e9c96a', sash: '#e0b040', pants: '#e4cf9c', head: 'mughal', headCol: '#e8dcc0', band: '#2f6f7a', beard: 'full', armour: true },
  bijapuri: { ...MUG, coat: '#2f5a7a', trim: '#e9c96a', sash: '#c98a34', pants: '#d8c08a', head: 'helmet', headCol: '#2f5a7a', beard: 'droop' },
  lady: { ...MUG, coat: '#a83a5a', trim: '#ffd76a', sash: '#ffd76a', pants: '#a83a5a', head: 'veil', headCol: '#d9748a', beard: 'none', woman: true, long: true },
  lady2: { ...MUG, coat: '#3f7f78', trim: '#ffd76a', sash: '#ffd76a', pants: '#3f7f78', head: 'veil', headCol: '#7fc0b0', beard: 'none', woman: true, long: true },
};
/* fig: x,y = feet. o: dir, walk (phase), aF/aB = [upper, lower] arm angles (0 down, + forward), wF/wB = weapon in front/back hand, waF = weapon angle (0 forward, -PI/2 up) */
export function fig(g, who, x, y, s = 1, o = {}, t = 0) {
  const c0 = { ...WHO[who], ...o }, dir = o.dir ?? 1, wk = o.walk, br = Math.sin(t * 2.2 + x) * 2;
  at(g, x, y, s, (o.tilt || 0) * dir, () => {
    const bob = wk != null ? -Math.abs(Math.sin(wk)) * 8 : 0; g.translate(0, bob);
    const coat = c0.coat, d = mix(coat, '#160a06', .35);
    const aB = o.aB || (wk != null ? [Math.sin(wk) * .5, Math.sin(wk) * .5 + .3] : [-.12, .25]), aF = o.aF || (wk != null ? [-Math.sin(wk) * .5, -Math.sin(wk) * .5 + .35] : [.1, .4]);
    const drawArm = (sx, a, w, wa, front) => {
      const col = c0.bare ? c0.skin : front ? coat : d;
      const hx0 = sx + Math.sin(a[0]) * 64, hy0 = -302 + br + Math.cos(a[0]) * 64, hx = hx0 + Math.sin(a[1]) * 60, hy = hy0 + Math.cos(a[1]) * 60;
      if (w && w !== 'shield') { g.save(); g.translate(hx, hy); g.rotate(wa ?? -PI / 2 + .2); w === 'bow' ? WPN.bow(g, o.pull ?? 0) : w === 'torch' ? WPN.torch(g, t) : WPN[w](g); g.restore(); }
      limb(g, sx, -302 + br, a[0], 64, a[1], 60, 24, 19, col, c0.bare ? c0.skin : front ? coat : d);
      circ(g, hx, hy, 12, c0.skin); if (!c0.bare && !c0.uni) { g.strokeStyle = '#ffd76a'; g.lineWidth = 6; g.beginPath(); const u = .78; const bx = lerp(hx0, hx, u), by = lerp(hy0, hy, u), n = a[1]; g.moveTo(bx - Math.cos(n) * 11, by + Math.sin(n) * 11); g.lineTo(bx + Math.cos(n) * 11, by - Math.sin(n) * 11); g.stroke(); }
      if (w === 'shield') { circ(g, hx + 4, hy, 52, '#5b2a18'); circ(g, hx + 4, hy, 40, null, '#e0a94e', 4); for (let i = 0; i < 4; i++) circ(g, hx + 4 + Math.cos(i * PI / 2 + .78) * 20, hy + Math.sin(i * PI / 2 + .78) * 20, 6, '#ffd76a', INK, 2); }
    };
    if (o.cape) shape(g, o.cape, c => { const w = Math.sin(t * 4) * 14; c.moveTo(20, -324); c.lineTo(-34, -320); c.quadraticCurveTo(-90 - w, -200, -110 - w * 1.6, -70); c.lineTo(-20, -90); c.closePath(); });
    drawArm(-8, aB, o.wB, o.waB, false);
    // legs
    if (o.ride) { limb(g, 2, -200, 1.05, 82, .12, 86, 34, 24, c0.pants, c0.pants); at(g, 82, -76, 1, 0, () => shape(g, '#5b2a18', c => { c.moveTo(-14, -8); c.lineTo(14, -8); c.quadraticCurveTo(40, 2, 46, -8); c.quadraticCurveTo(44, 14, 16, 14); c.lineTo(-14, 14); c.closePath(); })); }
    else if (o.sit) { limb(g, 0, -200, 1.45, 88, .06, 96, 36, 26, c0.pants, c0.pants); at(g, 92, -96, 1, 0, () => shape(g, '#5b2a18', c => { c.moveTo(-14, -6); c.lineTo(14, -6); c.quadraticCurveTo(40, 4, 44, -6); c.quadraticCurveTo(42, 14, 16, 14); c.lineTo(-14, 14); c.closePath(); })); }
    else if (o.kneel) { limb(g, 6, -200 + 90, 1.4, 86, -.05, 94, 34, 24, c0.pants, c0.pants); limb(g, -6, -110, .1, 88, -1.45, 84, 34, 24, c0.pants, c0.pants); }
    else for (const [k, off] of [[-1, PI], [1, 0]]) {
      const p = wk != null ? wk + off : 0, a = wk != null ? Math.sin(p) * .5 : k * .1 + (o.stance || 0) * k, kn = wk != null ? Math.max(0, Math.cos(p)) * .75 : 0;
      const [fx, fy] = limb(g, k * 10, -200, a, 92, a - kn, 92, 33, 23, k < 0 ? mix(c0.pants, '#160a06', .3) : c0.pants, k < 0 ? mix(c0.pants, '#160a06', .3) : c0.pants);
      at(g, fx, fy, 1, -(a - kn) * .5, () => shape(g, '#5b2a18', c => { c.moveTo(-14, -8); c.lineTo(14, -8); c.quadraticCurveTo(38, 2, 46, -10); c.quadraticCurveTo(44, 14, 16, 14); c.lineTo(-14, 14); c.closePath(); }, INK, 3));
    }
    const ky = o.kneel ? 90 : 0; g.translate(0, ky);
    // skirt
    if (c0.uni) { const hem = o.ride || o.sit ? -178 : o.kneel ? -168 : -158; shape(g, coat, c => { c.moveTo(-33, -214); c.lineTo(33, -214); c.lineTo(42, hem); c.quadraticCurveTo(0, hem + 10, -42, hem); c.closePath(); }); }
    else if (!c0.bare) {
      const hem = o.ride || o.sit ? -168 : o.kneel ? -150 : c0.long ? -46 : -112, sw = wk != null ? Math.sin(wk) * 14 : Math.sin(t * 1.7) * 4, fl = c0.long ? 74 : 62;
      shape(g, coat, c => { c.moveTo(-33, -214); c.lineTo(33, -214); c.quadraticCurveTo(46, (hem - 214) / 2, fl + sw, hem); c.quadraticCurveTo(0, hem + 16, -fl + sw, hem); c.quadraticCurveTo(-46, (hem - 214) / 2, -33, -214); });
      g.strokeStyle = d; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 12, -205); g.quadraticCurveTo(i * 18, (hem - 205) / 2, i * 27 + sw, hem + 2); g.stroke(); }
      g.strokeStyle = c0.trim; g.lineWidth = 9; g.beginPath(); g.moveTo(-fl + sw + 3, hem - 6); g.quadraticCurveTo(0, hem + 9, fl + sw - 3, hem - 6); g.stroke();
    } else shape(g, '#c93d2a', c => { c.moveTo(-32, -214); c.lineTo(32, -214); c.lineTo(38, -146); c.lineTo(-38, -146); c.closePath(); });
    // torso
    shape(g, c0.bare ? c0.skin : coat, c => { c.moveTo(-40, -316 + br); c.quadraticCurveTo(0, -334 + br, 38, -316 + br); c.quadraticCurveTo(44, -260, 33, -206); c.lineTo(-33, -206); c.quadraticCurveTo(-46, -260, -40, -316 + br); });
    if (c0.armour) { shape(g, '#8d979c', c => { c.moveTo(-32, -312 + br); c.quadraticCurveTo(2, -324 + br, 33, -308 + br); c.lineTo(31, -226); c.lineTo(-31, -226); c.closePath(); }); g.strokeStyle = '#59636a'; g.lineWidth = 2.5; for (let r = 0; r < 5; r++) for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-25 + i * 13 + (r % 2) * 5, -298 + r * 16 + br, 7, .2, PI - .2); g.stroke(); } shape(g, '#e0a94e', c => { c.arc(2, -270, 15, 0, TAU); }, INK, 2.5); circ(g, 2, -270, 6, '#c93d2a', INK, 2); }
    else if (c0.uni) { if (c0.cross) { g.strokeStyle = '#f4efe0'; g.lineWidth = 11; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 30, -314 + br); g.lineTo(-k * 28, -222); g.stroke(); } } for (let i = 0; i < 4; i++) circ(g, 8, -300 + i * 22 + br, 4.5, c0.trim, INK, 1.5); }
    else if (!c0.bare) { g.strokeStyle = c0.trim; g.lineWidth = 7; g.beginPath(); g.moveTo(26, -316 + br); g.quadraticCurveTo(6, -270, -24, -222); g.stroke(); }
    else { g.strokeStyle = '#ffd76a'; g.lineWidth = 5; g.beginPath(); g.arc(4, -318, 24, .2, PI - .2); g.stroke(); g.strokeStyle = '#c93d2a'; g.lineWidth = 9; g.beginPath(); g.moveTo(28, -310); g.lineTo(-30, -212); g.stroke(); }
    if (!c0.bare && !c0.woman && !c0.uni) { g.strokeStyle = '#fff3d0'; g.lineWidth = 4; g.setLineDash([1, 9]); g.lineCap = 'round'; g.beginPath(); g.arc(8, -322 + br, 26, .1, PI - .5); g.stroke(); g.setLineDash([]); }
    shape(g, c0.sash, c => { c.moveTo(-35, -222); c.quadraticCurveTo(0, -212, 35, -222); c.lineTo(35, -198); c.quadraticCurveTo(0, -188, -35, -198); c.closePath(); }); if (!c0.uni) shape(g, c0.sash, c => { c.moveTo(20, -200); c.lineTo(34, -200); c.lineTo(42 + Math.sin(t * 3) * 4, -138); c.lineTo(20 + Math.sin(t * 3) * 4, -140); c.closePath(); }, INK, 2.5);
    shape(g, c0.skin, c => { c.moveTo(-14, -314 + br); c.lineTo(-13, -346); c.lineTo(15, -346); c.lineTo(17, -314 + br); c.closePath(); }, INK, 2.5);
    at(g, 0, -376 + br, 1, o.nod || 0, () => head(g, c0, t));
    g.translate(0, 0); drawArm(10, aF, o.wF, o.waF, true);
  }, dir);
}

/* ---------- animals ---------- */
export function horse(g, x, y, s, o = {}, t = 0, rider) {
  const { dir = 1, run = 0, spd = 2.1, rear = 0, col = '#6f87a6', mane = '#26324a', cloth = '#a8242f', mask = false, fall = 0, limp = 0, still = 0 } = o, ph = (o.ph || 0) + t * spd * TAU;
  at(g, x, y, s, 0, () => {
    const bob = run ? Math.sin(ph) * 14 : 0; g.translate(0, bob - (run ? 10 : 0) + fall * 128); if (rear) { g.translate(-100, 0); g.rotate(-rear * .72); g.translate(100, 0); } else g.rotate((run ? Math.sin(ph + .9) * .05 : 0) + fall * .04);
    const dk = mix(col, '#0c0a10', .38), leg = (hx, hy, off, hind, c) => {
      let a, k; if (fall) { a = hind ? .9 : 1.1; k = hind ? 1.9 : 2.3; } else if (run) { a = Math.sin(ph + off) * .85 + (hind ? 0 : .1); k = (hind ? .25 : .05) + Math.max(0, Math.cos(ph + off)) * 1.15; if (limp && hind && off < .2) { a = .25; k = 1.5; } }
      else if (rear && !hind) { const rc = o.reach || 0; a = lerp(1.25, 1.35, rc) + Math.sin(t * 9 + off) * .16 * (1 - rc) - (off > 3.3 ? .22 : 0) * rc; k = lerp(1.75, .12, rc); } else { a = hind ? -.05 : .04; k = hind ? .1 : 0; if (rear && hind) { a = .3; k = -.3; } if (!hind && off > .55 && !still && !rear) { const u = Math.max(0, Math.sin(t * 2.4)); a += u * .5; k += u * 1.1; } }
      const [fx, fy] = limb(g, hx, hy, a, 80, a - k, 76, 30, 17, c, c); at(g, fx, fy, 1, -(a - k), () => shape(g, '#1c120d', q => { q.moveTo(-10, -6); q.lineTo(10, -6); q.lineTo(17, 12); q.lineTo(-11, 12); q.closePath(); }, INK, 2)); g.strokeStyle = '#ffd76a'; g.lineWidth = 5; const bx = fx - Math.sin(a - k) * 18, by = fy - Math.cos(a - k) * 18; g.beginPath(); g.moveTo(bx - 9, by); g.lineTo(bx + 9, by); g.stroke();
    };
    leg(-108, -178, .55, 1, dk); leg(78, -168, 3.6, 0, dk);
    const tw = Math.sin(t * (run ? 9 : 2.4)) * 16; shape(g, mane, c => { c.moveTo(-134, -236); c.bezierCurveTo(-190 - run * 30, -262 + tw * .4, -214 - run * 46, -190 + tw - run * 40, -196 - run * 70, -84 + tw - run * 80); c.bezierCurveTo(-176 - run * 30, -130 - run * 40, -168, -170, -138, -200); c.closePath(); });
    shape(g, col, c => { c.moveTo(-135, -235); c.bezierCurveTo(-110, -274, -60, -258, -20, -246); c.bezierCurveTo(20, -240, 45, -250, 75, -276); c.bezierCurveTo(100, -322, 128, -366, 163, -388); c.lineTo(186, -376); c.bezierCurveTo(206, -360, 232, -312, 250, -286); c.bezierCurveTo(258, -264, 240, -250, 220, -258); c.bezierCurveTo(204, -266, 190, -286, 176, -292); c.bezierCurveTo(166, -270, 152, -225, 130, -182); c.bezierCurveTo(112, -140, 60, -126, 10, -130); c.bezierCurveTo(-40, -134, -70, -138, -95, -146); c.bezierCurveTo(-138, -160, -154, -200, -135, -235); });
    shape(g, col, c => { c.moveTo(160, -384); c.lineTo(160, -418); c.lineTo(182, -382); }); circ(g, 200, -338, 6, INK, null); circ(g, 241, -276, 4, INK, null); g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(244, -260); g.lineTo(224, -270); g.stroke();
    shape(g, mane, c => { c.moveTo(172, -396); for (let i = 0; i <= 6; i++) { const u = i / 6, px = lerp(166, 66, u), py = lerp(-388, -268, u ** .8); c.quadraticCurveTo(px - 34 - run * 14, py - 22 + Math.sin(t * 8 + i) * 6 * (run + .3), px - 12, py + 12); } c.quadraticCurveTo(120, -330, 172, -396); });
    leg(-88, -172, 0, 1, col); leg(98, -170, 3.05, 0, col);
    shape(g, cloth, c => { c.moveTo(-104, -258); c.quadraticCurveTo(-30, -240, 58, -262); c.quadraticCurveTo(72, -210, 60, -150); c.quadraticCurveTo(-20, -128, -100, -150); c.closePath(); }); g.strokeStyle = '#ffd76a'; g.lineWidth = 8; g.beginPath(); g.moveTo(54, -160); g.quadraticCurveTo(-20, -139, -93, -160); g.stroke(); for (let i = 0; i < 6; i++) circ(g, -84 + i * 26, -182 + Math.abs(i - 2.5) * -2, 6, i % 2 ? '#ffd76a' : '#3f9f8c', INK, 2);
    g.strokeStyle = '#ffd76a'; g.lineWidth = 6; g.beginPath(); g.moveTo(176, -388); g.lineTo(186, -296); g.moveTo(216, -330); g.lineTo(196, -282); g.moveTo(186, -300); g.quadraticCurveTo(110, -260, 40, -300); g.stroke(); g.beginPath(); g.moveTo(126, -186); g.quadraticCurveTo(90, -170, 60, -200); g.stroke(); circ(g, 128, -188, 9, '#c93d2a', INK, 2);
    if (mask) { shape(g, '#9aa3a8', c => { c.moveTo(176, -384); c.lineTo(206, -352); c.lineTo(250, -288); c.quadraticCurveTo(286, -240 + Math.sin(t * 6) * 8, 262, -196); c.lineTo(246, -200); c.quadraticCurveTo(258, -240, 226, -268); c.lineTo(188, -330); c.closePath(); }); circ(g, 200, -338, 6, INK, null); }
    shape(g, '#7a4a1e', c => { c.moveTo(-60, -258); c.quadraticCurveTo(-52, -286, -40, -262); c.quadraticCurveTo(-10, -252, 22, -266); c.quadraticCurveTo(34, -290, 40, -262); c.quadraticCurveTo(-10, -232, -60, -258); });
    if (rider) { g.save(); g.translate(-14, -260 + 190); rider(g); g.restore(); }
  }, dir);
}
export function rider(who, o = {}) { return { who, o }; }
export function mounted(g, who, x, y, s, h = {}, r = {}, t = 0) { horse(g, x, y, s, h, t, q => fig(q, who, 0, 0, .98, { ride: true, tilt: h.rear ? .3 : h.run ? .08 : 0, ...r }, t)); }
export function elephant(g, x, y, s, o = {}, t = 0, riders) {
  const { dir = 1, walk = 0, spd = .9, col = '#6d6a72', cloth = '#8a1f2f', trunk = 0, tusk = false, rear = 0, howdah = true } = o, ph = t * spd * TAU;
  at(g, x, y, s, 0, () => {
    g.translate(0, walk ? Math.sin(ph * 2) * 5 : 0); if (rear) { g.translate(-160, 0); g.rotate(-rear * .3); g.translate(160, 0); }
    const dk = mix(col, '#0c0a10', .35), leg = (hx, off, c) => { const a = walk ? Math.sin(ph + off) * .3 : 0, k = walk ? Math.max(0, Math.cos(ph + off)) * .4 : 0; const [fx, fy] = limb(g, hx, -210, a, 104, a - k, 88, 76, 66, c, c); for (let i = 0; i < 3; i++) shape(g, '#e8dcc0', q => q.arc(fx + 14 + i * 14 - 6, fy + 24, 8, PI, TAU), INK, 2); };
    leg(-150, 0, dk); leg(90, PI, dk);
    shape(g, col, c => { c.moveTo(-225, -250); c.bezierCurveTo(-250, -420, -120, -500, 0, -490); c.bezierCurveTo(90, -484, 120, -470, 150, -440); c.lineTo(170, -230); c.bezierCurveTo(90, -160, -120, -150, -200, -190); c.quadraticCurveTo(-225, -210, -225, -250); });
    g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(-226, -330); g.quadraticCurveTo(-262, -250, -246 + Math.sin(t * 2) * 12, -180); g.stroke();
    leg(-120, PI, col); leg(122, 0, col);
    shape(g, cloth, c => { c.moveTo(-170, -474); c.quadraticCurveTo(-40, -510, 96, -480); c.lineTo(104, -250); c.quadraticCurveTo(-30, -216, -172, -258); c.closePath(); }); g.strokeStyle = '#ffd76a'; g.lineWidth = 10; g.beginPath(); g.moveTo(96, -262); g.quadraticCurveTo(-30, -230, -164, -270); g.stroke(); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) shape(g, (i + r) % 2 ? '#ffd76a' : '#3f9f8c', c => { const xx = -140 + i * 42, yy = -430 + r * 56; c.moveTo(xx, yy - 14); c.lineTo(xx + 11, yy); c.lineTo(xx, yy + 14); c.lineTo(xx - 11, yy); c.closePath(); }, INK, 2);
    // trunk
    const pts = []; let px = 285, py = -385, a = .25; for (let i = 0; i <= 14; i++) { pts.push([px, py, 34 - i * 1.7]); a += lerp(-.03, .22, trunk) + Math.sin(t * 2 + i * .3) * .02; px += Math.sin(a) * 25; py += Math.cos(a) * 25; }
    g.lineCap = 'round'; for (const pass of [0, 1]) for (let i = 0; i < 14; i++) { g.strokeStyle = pass ? col : INK; g.lineWidth = pts[i][2] * 1.75 + (pass ? 0 : 7); g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke(); }
    g.strokeStyle = dk; g.lineWidth = 2.5; for (let i = 2; i < 14; i += 1.0) { const q = pts[Math.floor(i)]; g.beginPath(); g.arc(q[0], q[1], q[2] * .7, .1, 1.3); g.stroke(); }
    if (tusk) { const q = pts[13]; at(g, q[0], q[1], 1.05, -.35 + trunk * -1.2, () => WPN.sword(g)); }
    shape(g, col, c => { c.moveTo(140, -470); c.bezierCurveTo(190, -540, 280, -520, 306, -440); c.bezierCurveTo(326, -390, 310, -330, 262, -318); c.bezierCurveTo(200, -300, 140, -330, 140, -470); });
    shape(g, '#f5ead0', c => { c.moveTo(262, -338); c.quadraticCurveTo(300, -258, 384, -286); c.quadraticCurveTo(310, -232, 238, -322); c.closePath(); }); circ(g, 284, -420, 7, INK, null); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(284, -424, 14, PI + .3, TAU - .3); g.stroke();
    shape(g, cloth, c => { c.moveTo(196, -522); c.quadraticCurveTo(270, -524, 304, -446); c.lineTo(290, -452); c.quadraticCurveTo(262, -470, 236, -452); c.closePath(); }); circ(g, 268, -486, 9, '#ffd76a', INK, 2);
    const ef = Math.sin(t * 2.6) * 12; shape(g, mix(col, '#c98f8a', .18), c => { c.moveTo(196, -478); c.bezierCurveTo(130 - ef, -510, 74 - ef, -430, 92 - ef, -350); c.bezierCurveTo(100 - ef, -290, 150 - ef, -276, 176, -330); c.quadraticCurveTo(206, -390, 196, -478); });
    if (howdah) { shape(g, '#c98a34', c => { c.moveTo(-134, -492); c.lineTo(-150, -580); c.lineTo(50, -580); c.lineTo(38, -492); c.closePath(); }); for (let i = 0; i < 5; i++) shape(g, '#7a1f2b', c => { c.moveTo(-124 + i * 34, -502); c.lineTo(-128 + i * 35, -566); c.lineTo(-102 + i * 35, -566); c.lineTo(-100 + i * 34, -502); c.closePath(); }, INK, 2); }
    if (riders) riders(g);
  }, dir);
}

/* ---------- crowds (cached sprites keep this fast) ---------- */
const cache = new Map();
function sprite(key, w, h, fn) { let c = cache.get(key); if (!c) { c = new OffscreenCanvas(w, h); fn(c.getContext('2d')); cache.set(key, c); } return c; }
const HC = ['#5a3a24', '#7a5a3a', '#3a2c28', '#8a7a6a', '#a89a88', '#4a2a1c'];
export function troop(g, kind, side, x, y, s, t, i = 0, dir = 1, dim = 0) {
  const N = 10, f = ((Math.floor((t * (kind === 'horse' ? 2 : 1.3) + rnd(i)) * N) % N) + N) % N, v = i % 6, key = [kind, side, f, v, dim].join();
  const wpn = SIDES[side]?.wpn || (side === 'bhil') ? SIDES[side]?.wpn || 'bow' : ['spear', 'sword', 'spear'][v % 3], who = { bhil: 'bhil', mewar: 'rajput', maratha: 'maval', bijapur: 'bijapuri' }[side] || SIDES[side]?.who || 'mughal';
  const big = kind === 'horse', cw = big ? 480 : 330, ch = big ? 520 : 440, S = .62;
  const c = sprite(key, cw, ch, q => {
    q.translate(cw / 2 - (big ? 10 : 20), ch - 24); const tt = f / N, o = wpn === 'spear' ? { wF: 'spear', waF: kind === 'horse' ? -.35 : -1.35, aF: [.5, 1.4] } : wpn === 'sword' ? { wF: 'sword', waF: -1.0, aF: [1.5, 2.2] } : wpn === 'musket' || wpn === 'rifle' ? { wF: wpn, waF: -1.1, aF: [.5, 1.5], aB: [.7, 1.9] } : { wF: 'bow', waF: 0, aF: [1.5, 1.6], aB: [1.2, 1.7], pull: 0 };
    if (big) mounted(q, who, 0, 0, S, { run: 1, spd: 1, col: HC[v], mane: '#1a100c', cloth: side === 'mewar' ? '#a8362a' : side === 'maratha' ? '#d9621c' : side === 'bijapur' ? '#2a4a6a' : SIDES[side]?.cloth || '#1f5a44' }, o, tt); else if (kind === 'stand') fig(q, who, 0, 0, S * 1.05, { ...o }, tt * 2); else fig(q, who, 0, 0, S * 1.05, { walk: tt * TAU, ...o }, tt);
    if (dim) { q.globalCompositeOperation = 'source-atop'; q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = `rgba(20,10,8,${dim})`; q.fillRect(0, 0, cw, ch); }
  });
  g.save(); g.translate(x, y); g.scale(s * dir / S, s / S); g.drawImage(c, -cw / 2 + (big ? 10 : 20), -ch + 24); g.restore();
}
export function army(g, kind, side, x, y, n, rows, s, t, { dir = 1, gap = 120, dy = 34, vx = 0, dim = .5 } = {}) {
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const id = r * 31 + i * 7, xx = x + dir * (vx * t) + (i - (n - 1) / 2) * gap + (r % 2) * gap * .5 + (rnd(id) - .5) * 24, yy = y + (r - rows + 1) * dy; if (xx < -320 || xx > W + 320) continue; troop(g, kind, side, xx, yy, s * (1 - (rows - 1 - r) * .07), t, id, dir, Math.round((rows - 1 - r) / Math.max(1, rows - 1) * dim * 10) / 10); }
}

/* ---------- effects ---------- */
export function fire(g, x, y, s, t) {
  for (const [c, k, w] of [['#c9320e', 1, 1], ['#ff8a1e', .74, .74], ['#ffd45a', .45, .48]]) shape(g, c, q => {
    q.moveTo(x - 62 * s * w, y); for (let i = 0; i <= 6; i++) { const u = i / 6, px = x + (u - .5) * 124 * s * w, h = (Math.sin(u * PI) * 150 + (i % 2 ? 60 : 0) * Math.sin(u * PI)) * s * k * (.8 + .35 * noise(t * 7 + i * 3.1 + x)); q.quadraticCurveTo(px - 10 * s, y - h * .5, px + Math.sin(t * 8 + i) * 7 * s, y - h); } q.quadraticCurveTo(x + 66 * s * w, y - 20 * s, x + 62 * s * w, y); q.closePath();
  }, null);
}
export function smoke(g, x, y, s, t, col = '#2a2422', n = 14) { for (let i = 0; i < n; i++) { const l = (t * .16 + i / n) % 1; g.globalAlpha = Math.sin(l * PI) * .4; g.fillStyle = col; g.beginPath(); g.arc(x + Math.sin(i * 2.3 + t * .5) * 60 * s * l + l * 120 * s, y - l * 560 * s, (34 + l * 110) * s, 0, TAU); g.fill(); } g.globalAlpha = 1; }
export function dust(g, t, { y = GY, n = 26, col = '#b98a4e', x0 = 0, x1 = W, a = .34, v = -160 } = {}) { for (let i = 0; i < n; i++) { const l = (t * (.5 + rnd(i) * .5) + rnd(i + 4)) % 1, x = x0 + rnd(i + 8) * (x1 - x0) + v * l; g.globalAlpha = Math.sin(l * PI) * a; g.fillStyle = col; g.beginPath(); g.arc(x, y + 8 - l * 60 * rnd(i + 2), 16 + l * 62, 0, TAU); g.fill(); } g.globalAlpha = 1; }
export function sparks(g, x, y, u, s = 1, col = '#ffe7a0') { if (u <= 0 || u >= 1) return; const f = 1 - u; g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(x, y, 0, x, y, 200 * s * (0.4 + u)); q.addColorStop(0, `rgba(255,236,180,${f * .9})`); q.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = q; g.fillRect(x - 280 * s, y - 280 * s, 560 * s, 560 * s); g.strokeStyle = col; g.lineCap = 'round'; for (let i = 0; i < 18; i++) { const a = rnd(i) * TAU, r = eOut(u) * (90 + rnd(i + 5) * 190) * s; g.globalAlpha = f; g.lineWidth = 5 * f * s + 1; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r + u * u * 90); g.lineTo(x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72 + u * u * 60); g.stroke(); } g.restore(); }
export function volley(g, u, x0, y0, x1, y1, n = 24, arc = 520, spread = 260) { for (let i = 0; i < n; i++) { const v = clamp(u * 1.5 - rnd(i) * .5), sx = x0 + (rnd(i + 3) - .5) * spread, ex = x1 + (rnd(i + 6) - .5) * spread * 1.4; if (v <= 0 || v >= 1) continue; const f = q => [lerp(sx, ex, q), lerp(y0, y1, q) - Math.sin(q * PI) * (arc + rnd(i + 9) * 120)], [x, y] = f(v), [a, b] = f(Math.min(1, v + .01)); at(g, x, y, .8, Math.atan2(b - y, a - x), c => arrow(c)); } }
export function rain(g, t, a = .3) { g.strokeStyle = '#bcd6e6'; g.lineWidth = 2.5; g.globalAlpha = a; for (let i = 0; i < 110; i++) { const y = (rnd(i) * 2200 + t * (1500 + rnd(i + 3) * 500)) % 2200 - 150, x = rnd(i + 7) * 1300 - y * .12; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 9, y + 60); g.stroke(); } g.globalAlpha = 1; }
export function flash(g, a, col = '#fff2cf') { if (a <= 0) return; g.globalAlpha = clamp(a); g.fillStyle = col; g.fillRect(-300, -300, W + 600, H + 600); g.globalAlpha = 1; }
export function speed(g, t, col = '#ffe7b0', a = .25) { g.strokeStyle = col; g.lineWidth = 4; for (let i = 0; i < 22; i++) { const y = 460 + rnd(i) * 800, l = 120 + rnd(i + 3) * 260, x = W + 300 - ((t * (1700 + rnd(i + 6) * 900) + rnd(i + 9) * 1800) % 1900); g.globalAlpha = a * rnd(i + 12); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); } g.globalAlpha = 1; }
export const shake = (t, u, amp = 16) => u > 0 && u < 1 ? [Math.sin(t * 71) * amp * (1 - u), Math.cos(t * 83) * amp * (1 - u)] : [0, 0];
export function cam(g, zoom, fx, fy, dx = 0, dy = 0) { g.translate(W / 2 + dx, 900 + dy); g.scale(zoom, zoom); g.translate(-fx, -fy); }
export function big(g, txt, x, y, size, col, a = 1, sub) { g.save(); g.globalAlpha = clamp(a); g.textAlign = 'center'; g.font = `700 ${size}px "Palatino Linotype", Georgia, serif`; g.letterSpacing = size * .03 + 'px'; g.shadowColor = '#000'; g.shadowBlur = 26; g.fillStyle = col; g.fillText(txt, x, y); if (sub) { g.font = `700 ${size * .3}px "Palatino Linotype", Georgia, serif`; g.letterSpacing = '6px'; g.fillStyle = '#f0e3c0'; g.fillText(sub, x, y + size * .42); } g.restore(); }
export function label(g, txt, x, y, a = 1, size = 34, col = '#ffd76a') { g.save(); g.globalAlpha = clamp(a); g.textAlign = 'center'; g.font = `700 ${size}px "Palatino Linotype", Georgia, serif`; g.letterSpacing = '3px'; const w = g.measureText(txt).width + 44; g.fillStyle = '#0d0705d9'; g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x - w / 2, y - size, w, size * 1.5, 10); g.fill(); g.stroke(); g.fillStyle = col; g.fillText(txt, x, y + size * .1); g.restore(); }

/* ---------- map of Mewar (positions from real lat/lon) ---------- */
export const PLACE = { Chittorgarh: [24.89, 74.64], Udaipur: [24.58, 73.71], Gogunda: [24.76, 73.53], Haldighati: [24.89, 73.70], Kumbhalgarh: [25.15, 73.58], Dewair: [25.44, 73.86], Chavand: [24.10, 73.80], Mandalgarh: [25.2, 75.1], Ajmer: [26.45, 74.64] };
Object.assign(PLACE, { Surat: [21.17, 72.83], Burhanpur: [21.2, 76.0], Nashik: [19.99, 73.79], Salher: [20.72, 73.94], Pune: [18.62, 73.9], Rajgad: [18.2, 73.6], Raigad: [18.2, 73.44], Pratapgad: [17.93, 73.58], Wai: [17.8, 73.95], Panhala: [16.62, 74.35], Vishalgad: [17.05, 73.6], Janjira: [18.3, 72.96], Sangameshwar: [17.18, 73.5], Ramsej: [20.11, 73.77], Aurangabad: [19.88, 75.34], Ahmadnagar: [19.09, 74.74], Tulapur: [18.67, 74.1], Purandar: [18.1, 74.1], Kalyan: [19.24, 73.13], Bijapur: [16.83, 75.71], Agra: [27.18, 78.02], Jinji: [12.25, 79.4], Banaras: [25.3, 82.97], Golconda: [17.38, 78.4] });
const REG = { mewar: [73.1, 2.3, 23.75, 2.95], deccan: [72.35, 4.4, 16.1, 5.7], india: [71, 13.5, 11, 18.5], north: [73, 18, 21, 11.5], ganga: [76.5, 9, 24.2, 5.6], kashmir: [73, 6, 32, 4.6], east: [87, 6.5, 21.5, 5.5] }; let reg = REG.mewar;
export const mp = n => { const [la, lo] = Array.isArray(n) ? n : PLACE[n]; return [130 + (lo - reg[0]) / reg[1] * 820, 1190 - (la - reg[2]) / reg[3] * 640]; };
export function map(g, t, { show = {}, routes = [], held = [], ctrl = null, region = 'mewar' } = {}) {
  reg = REG[region];
  shape(g, '#d9b87a', c => { c.moveTo(60, 510); for (let i = 0; i <= 24; i++) c.lineTo(60 + i * 40, 505 + rnd(i) * 16); for (let i = 0; i <= 18; i++) c.lineTo(1020 + rnd(i + 30) * 12, 510 + i * 40); for (let i = 24; i >= 0; i--) c.lineTo(60 + i * 40, 1232 + rnd(i + 60) * 14); for (let i = 18; i >= 0; i--) c.lineTo(56 + rnd(i + 90) * 12, 510 + i * 40); }, '#5b3a1c', 6);
  if (region === 'deccan' || region === 'india') { g.save(); g.fillStyle = '#7fa9b0'; g.beginPath(); g.moveTo(64, 514); const cst = region === 'deccan' ? [[21.9, 72.7], [20.5, 72.75], [19.2, 72.8], [18.3, 72.99], [17.2, 73.25], [15.7, 73.55]] : [[29.6, 71], [23.4, 71], [22.4, 72.3], [20, 72.7], [17, 73.2], [14, 74.4], [10.2, 76.2]]; cst.forEach((c, i) => { const [x, y] = mp(c); g.lineTo(clamp(x, 64, 1010), clamp(y, 514, 1228)); }); g.lineTo(64, 1228); g.closePath(); g.fill(); g.strokeStyle = '#4a7078'; g.lineWidth = 4; g.stroke(); if (region === 'india') { g.beginPath(); [[21.6, 88], [21.6, 87], [19.5, 85], [16.5, 82], [15.5, 80.3], [13, 80.4], [10.2, 79.9]].forEach(c => { const [x, y] = mp(c); g.lineTo(clamp(x, 64, 1014), clamp(y, 514, 1228)); }); g.lineTo(1014, 1228); g.closePath(); g.fill(); g.stroke(); } g.restore(); }
  g.save(); if (region !== 'mewar' && region !== 'deccan') g.globalAlpha = 0; else g.globalAlpha = .28; g.strokeStyle = '#7a5226'; g.lineWidth = 4; for (let i = 0; i < 46; i++) { const u = i / 46, bx = lerp(170, 420, u ** .8) + (rnd(i) - .5) * 150, by = lerp(1170, 600, u) + (rnd(i + 5) - .5) * 40; g.beginPath(); g.moveTo(bx - 20, by + 12); g.lineTo(bx, by - 16); g.lineTo(bx + 20, by + 12); g.stroke(); } g.restore();
  if (ctrl) { const [x, y] = mp(ctrl.at || 'Udaipur'); g.save(); g.globalAlpha = .5; g.fillStyle = ctrl.col; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = (90 + 250 * ctrl.u) * (1 + .13 * Math.sin(a * 3 + 1) + .07 * Math.sin(a * 7)); g.lineTo(clamp(x + (ctrl.at ? 0 : 90) + Math.cos(a) * r * (ctrl.sx || 1.15), 75, 1005), clamp(y - (ctrl.at ? 0 : 90) + Math.sin(a) * r, 525, 1225)); } g.fill(); g.restore(); }
  for (const r of routes) { const p = r.pts.map(mp), u = clamp(r.u); if (u <= 0) continue; let L = 0; const sg = p.slice(1).map((q, i) => { const l = Math.hypot(q[0] - p[i][0], q[1] - p[i][1]); L += l; return l; }); let rem = L * u, hx = p[0][0], hy = p[0][1], an = 0; g.beginPath(); g.moveTo(hx, hy); for (let i = 0; i < sg.length && rem > 0; i++) { const v = Math.min(1, rem / sg[i]); an = Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]); hx = lerp(p[i][0], p[i + 1][0], v); hy = lerp(p[i][1], p[i + 1][1], v); g.lineTo(hx, hy); rem -= sg[i]; } g.lineCap = 'round'; g.strokeStyle = '#2a140a'; g.lineWidth = 15; g.stroke(); g.strokeStyle = r.col; g.lineWidth = 9; g.setLineDash([26, 16]); g.stroke(); g.setLineDash([]); at(g, hx, hy, 1, an, c => shape(c, r.col, k => { k.moveTo(34, 0); k.lineTo(-10, -22); k.lineTo(-2, 0); k.lineTo(-10, 22); k.closePath(); })); }
  for (const [n, a] of Object.entries(show)) { if (a <= 0) continue; const [x, y] = mp(n), h = held.includes(n), s = back(clamp(a)); circ(g, x, y, 15 * s, h ? '#1f6b4b' : '#c8431c', '#2a140a', 4); circ(g, x, y, 5 * s, '#ffe7a0', null); g.save(); g.globalAlpha = clamp(a); g.font = '700 31px "Palatino Linotype", Georgia, serif'; g.textAlign = 'left'; g.lineWidth = 7; g.strokeStyle = '#ecd29a'; const w = g.measureText(n).width, lx = x + 24 + w > 1000 ? x - w - 24 : x + 24; g.strokeText(n, lx, y + 10); g.fillStyle = '#2a140a'; g.fillText(n, lx, y + 10); g.restore(); }
}
export { circ, shape, noise };
