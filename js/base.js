'use strict';
/* ==========================================================================
   LAME D'ENCRE — socle : maths, hasard, courbes
   ========================================================================== */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const doux = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const sortie = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const entree = t => Math.pow(clamp(t, 0, 1), 3);
const rebond = t => { t = clamp(t, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const angleDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const echap = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* Hasard reproductible (mulberry32) : le défi du jour doit être le même du matin au soir */
function hasard(graine) {
  let a = graine >>> 0;
  const f = () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  f.entre = (x, y) => x + (y - x) * f();
  f.int = (x, y) => x + Math.floor(f() * (y - x + 1));
  f.choix = t => t[Math.floor(f() * t.length)];
  f.signe = () => f() < .5 ? -1 : 1;
  f.melange = t => { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  f.poids = (t, p) => { let s = 0; for (const x of t) s += p(x); let r = f() * s; for (const x of t) { r -= p(x); if (r <= 0) return x; } return t[t.length - 1]; };
  return f;
}
const alea = hasard((Date.now() ^ (Math.random() * 1e9)) >>> 0);
function graineTexte(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

/* Bruit 1D lissé */
function bruit(graine) {
  const r = hasard(graine), t = Float32Array.from({ length: 512 }, () => r());
  return x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(t[i & 511], t[(i + 1) & 511], u); };
}

/* Couleurs */
function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgba(hex, a) { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; }
function melange(h1, h2, t) {
  const a = rgb(h1), b = rgb(h2);
  return '#' + [0, 1, 2].map(i => Math.round(lerp(a[i], b[i], t)).toString(16).padStart(2, '0')).join('');
}

/* Rééchantillonne une ligne à pas régulier ; renvoie aussi la longueur totale */
function reechantillonne(pts, pas) {
  if (pts.length < 2) return pts.slice();
  const out = [{ x: pts[0].x, y: pts[0].y }];
  let reste = pas;
  for (let i = 1; i < pts.length; i++) {
    let ax = pts[i - 1].x, ay = pts[i - 1].y;
    const bx = pts[i].x, by = pts[i].y;
    let d = Math.hypot(bx - ax, by - ay);
    while (d >= reste && d > 0) {
      const k = reste / d; ax += (bx - ax) * k; ay += (by - ay) * k;
      out.push({ x: ax, y: ay }); d = Math.hypot(bx - ax, by - ay); reste = pas;
    }
    reste -= d;
  }
  const f = pts[pts.length - 1], l = out[out.length - 1];
  if (Math.hypot(f.x - l.x, f.y - l.y) > pas * .3) out.push({ x: f.x, y: f.y });
  return out;
}
/* Lissage de Chaikin : arrondit le trait du doigt sans le trahir */
function lisse(pts, n = 2) {
  for (let k = 0; k < n && pts.length > 2; k++) {
    const o = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      o.push({ x: a.x * .75 + b.x * .25, y: a.y * .75 + b.y * .25 }, { x: a.x * .25 + b.x * .75, y: a.y * .25 + b.y * .75 });
    }
    o.push(pts[pts.length - 1]); pts = o;
  }
  return pts;
}
function longueur(pts) { let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); return l; }
/* Courbe de Catmull-Rom passant par des points clés */
function courbe(cles, n = 10, ferme = false) {
  const o = [], m = cles.length;
  const g = i => ferme ? cles[(i + m) % m] : cles[clamp(i, 0, m - 1)];
  for (let i = 0; i < (ferme ? m : m - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      o.push({
        x: .5 * (2 * p1.x + (p2.x - p0.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (3 * p1.x - p0.x - 3 * p2.x + p3.x) * t3),
        y: .5 * (2 * p1.y + (p2.y - p0.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (3 * p1.y - p0.y - 3 * p2.y + p3.y) * t3)
      });
    }
  }
  o.push(ferme ? { ...o[0] } : { ...cles[m - 1] });
  return o;
}
/* Distance d'un point à un segment */
function distSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  const t = l ? clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1) : 0;
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}
/* Point dans un polygone */
function dansPoly(x, y, p) {
  let ok = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i].y > y) !== (p[j].y > y) && x < (p[j].x - p[i].x) * (y - p[i].y) / (p[j].y - p[i].y) + p[i].x) ok = !ok;
  }
  return ok;
}
