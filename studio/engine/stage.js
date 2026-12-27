// Puts one frame of an episode on the canvas: scene art + title + captions + series badge + transitions.
import { W, H, seg, ease, eOut, clamp, vignette, lerp } from './art.js';
const CREAM = '#f6e8c8', TEAL = '#79d2c2', GOLD = '#ffd76a';
const SERIF = '"Palatino Linotype", Georgia, serif';

function parts(txt) { return txt.split('*').map((s, i) => ({ s, hot: i % 2 === 1 })).filter(p => p.s); }
function title(g, txt, t, d) {
  const a = ease(seg(t, .05, .45)) * (1 - ease(seg(t, d - .25, d))); if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  let size = 62; const set = () => { g.font = `700 ${size}px ${SERIF}`; g.letterSpacing = '5px'; }; set();
  const ps = parts(txt), width = () => ps.reduce((n, p) => n + g.measureText(p.s).width, 0); while (width() > 900 && size > 34) { size -= 2; set(); }
  let x = (W - width()) / 2; const y = 372 + (1 - eOut(seg(t, .05, .5))) * 26;
  g.shadowColor = '#000'; g.shadowBlur = 18; for (const p of ps) { g.fillStyle = p.hot ? TEAL : CREAM; g.fillText(p.s, x, y); x += g.measureText(p.s).width; }
  g.shadowBlur = 0; g.fillStyle = GOLD; const w = 210 * eOut(seg(t, .2, .8)); g.fillRect(W / 2 - w / 2, y + 26, w, 3); g.restore();
}
function badge(g, ep) {
  g.save(); g.globalAlpha = .92; g.font = `700 27px ${SERIF}`; g.letterSpacing = '5px'; g.textAlign = 'center'; const s = `${ep.series || 'MEWAR GATHA'}  ·  BHAAG ${ep.n} / ${ep.of}`; const w = g.measureText(s).width + 50;
  g.fillStyle = '#0d0705b8'; g.strokeStyle = '#ffd76a88'; g.lineWidth = 2; g.beginPath(); g.roundRect((W - w) / 2, 240, w, 50, 25); g.fill(); g.stroke(); g.fillStyle = GOLD; g.fillText(s, W / 2 + 2, 274); g.restore();
}
function caption(g, ln, t) {
  const a = seg(t, ln.start - .08, ln.start + .08) * (1 - seg(t, ln.end + .07, ln.end + .17)); if (a <= 0) return;
  g.save(); g.font = '800 56px "Segoe UI", sans-serif'; g.textAlign = 'left'; g.lineJoin = 'round'; g.globalAlpha = a;
  const words = ln.c.split(' '), tot = words.reduce((n, w) => n + w.length + 1, 0), sp = g.measureText(' ').width * 1.5; let cum = 0; const ws = words.map(w => { const o = { w, wd: g.measureText(w).width, a: lerp(ln.start, ln.end, cum / tot) }; cum += w.length + 1; o.b = lerp(ln.start, ln.end, cum / tot); return o; });
  const rows = [[]]; let x = 0; for (const o of ws) { if (x + o.wd > 850 && rows.at(-1).length) { rows.push([]); x = 0; } rows.at(-1).push(o); x += o.wd + sp; }
  let y = 1398; for (const r of rows) {
    const rw = r.reduce((n, o) => n + o.wd, 0) + sp * (r.length - 1); let xx = (W - rw) / 2;
    for (const o of r) { const on = t >= o.a - .04 && t < o.b, past = t >= o.b; g.save(); if (on) { g.translate(xx + o.wd / 2, y); g.scale(1.07, 1.07); g.translate(-xx - o.wd / 2, -y); } g.strokeStyle = '#0b0503'; g.lineWidth = 13; g.strokeText(o.w, xx, y); g.fillStyle = on ? GOLD : past ? '#ffffff' : '#ffffffb8'; g.fillText(o.w, xx, y); g.restore(); xx += o.wd + sp; } y += 74;
  } g.restore();
}
function endCard(g, ep, t, d) {
  const u = eOut(seg(t, d - 1.5, d - 1.1)); if (u <= 0) return; g.save(); g.globalAlpha = u; g.fillStyle = '#080403d9'; g.fillRect(0, 0, W, H);
  g.textAlign = 'center'; g.fillStyle = CREAM; g.font = `700 44px ${SERIF}`; g.letterSpacing = '6px'; g.fillText(ep.next ? (ep.nextHead || 'AGLA BHAAG') : 'RANBHOOMI GATHA', W / 2, 820);
  g.fillStyle = TEAL; let s = 88; const nt = (ep.next || ep.fin || 'JAI MEWAR').toUpperCase(); do { g.font = `700 ${s}px ${SERIF}`; s -= 2; } while (g.measureText(nt).width > 900); g.fillText(nt, W / 2, 940);
  g.fillStyle = GOLD; g.fillRect(W / 2 - 110, 980, 220, 4); g.font = '800 48px "Segoe UI", sans-serif'; g.letterSpacing = '1px'; g.fillText(ep.next ? 'Follow karein, kahaani baaki hai' : 'Poori series profile par dekhein', W / 2, 1070); g.restore();
}
export function drawFrame(g, ep, tm, T) {
  let i = tm.scenes.findIndex(s => T < s.start + s.dur); if (i < 0) i = tm.scenes.length - 1;
  const sc = ep.scenes[i], m = tm.scenes[i], t = T - m.start, d = m.dur, L = m.lines.map(l => l.start);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.shadowBlur = 0; g.letterSpacing = '0px'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.save(); sc.draw(g, t, d, L); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  vignette(g); badge(g, ep); title(g, sc.title, t, d);
  for (const l of m.lines) { caption(g, l, t); }
  if (i === ep.scenes.length - 1) endCard(g, ep, t, d);
  const f = Math.max(i ? 1 - seg(t, 0, .22) : 0, i === ep.scenes.length - 1 ? 0 : seg(t, d - .16, d)); if (f > 0) { g.globalAlpha = clamp(f); g.fillStyle = '#050302'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
}
