'use strict';
/* ==========================================================================
   L'atelier : papier, pinceau, taches, montagnes, pins, bambous, pruniers
   Tout est dessiné par le code : aucune image externe.
   ========================================================================== */
const ENCRE = '#17120f', PAPIER = '#f6f0e2', SANG = '#cf2a27';

function toile(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round';
  return { c, g, w: c.width, h: c.height };
}

/* Grain de papier : une tuile de fibres, réutilisée partout */
let _grain = null;
function grain() {
  if (_grain) return _grain;
  const T = 256, { c, g } = toile(T, T), R = hasard(77);
  const im = g.createImageData(T, T);
  for (let i = 0; i < T * T; i++) { const v = R(); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v < .5 ? 0 : 255; im.data[i * 4 + 3] = Math.abs(v - .5) * 26; }
  g.putImageData(im, 0, 0);
  for (let i = 0; i < 90; i++) {
    const x = R() * T, y = R() * T, a = R() * TAU, l = R.entre(6, 26);
    g.strokeStyle = R() < .5 ? 'rgba(0,0,0,.055)' : 'rgba(255,255,255,.09)'; g.lineWidth = R.entre(.5, 1.2);
    for (const dx of [0, T, -T]) for (const dy of [0, T, -T]) {
      g.beginPath(); g.moveTo(x + dx, y + dy); g.quadraticCurveTo(x + dx + Math.cos(a) * l * .5 + 4, y + dy + Math.sin(a) * l * .5, x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l); g.stroke();
    }
  }
  return _grain = c;
}
function papier(g, w, h, haut, bas) {
  const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, haut); d.addColorStop(1, bas || haut);
  g.fillStyle = d; g.fillRect(0, 0, w, h);
  texture(g, w, h);
}
function texture(g, w, h, a = 1) { g.save(); g.globalAlpha = a; g.fillStyle = g.createPattern(grain(), 'repeat'); g.fillRect(0, 0, w, h); g.restore(); }

/* --------------------------------------------------------------------------
   Le coup de pinceau. Des poils parallèles qui se vident de leur encre :
   plein au départ, « blanc volant » à la fin.
   o : { w, color, seed, sec 0..1, alpha, a0, a1 (effilage début/fin), poils }
   -------------------------------------------------------------------------- */
function pinceau(g, pts, o) {
  const pas = o.pas || Math.max(2.5, o.w * .16);
  const P = reechantillonne(pts, pas), n = P.length;
  if (n < 2) return;
  const R = hasard(o.seed || 1), W = o.w, nb = o.poils || clamp(Math.round(W * .8), 7, 26);
  const sec = o.sec ?? .45, a0 = o.a0 ?? .06, a1 = o.a1 ?? .22, B = bruit((o.seed || 1) * 31 + 7);
  const N = new Array(n);
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    N[i] = { x: -(b.y - a.y) / l, y: (b.x - a.x) / l };
  }
  const L = (n - 1) * pas;
  const prof = t => {
    const e = a0 > 0 ? Math.min(1, .35 + .65 * Math.sqrt(clamp(t / a0, 0, 1))) : 1;
    const s = a1 > 0 ? Math.pow(clamp((1 - t) / a1, 0, 1), .62) : 1;
    return e * lerp(o.fin ?? .12, 1, s) * (1 + .13 * Math.sin(t * 5 + (o.seed || 1)));
  };
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = o.color || ENCRE;
  const base = g.globalAlpha * (o.alpha ?? 1);
  for (let b = 0; b < nb; b++) {
    const u = nb > 1 ? (b / (nb - 1)) * 2 - 1 : 0, bord = Math.abs(u);
    const endurance = 1 - sec * (R() * .55 + bord * .25), f = R.entre(.035, .075), ph = R() * 400, dec = R.entre(-.5, .5);
    g.globalAlpha = base * R.entre(.72, 1); g.lineWidth = Math.max(.6, W / nb * R.entre(1.5, 2.3));
    g.beginPath(); let leve = true;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), d = (u + dec / nb) * W * .5 * prof(t);
      const manque = t > endurance ? (t - endurance) / (1 - endurance + .001) : 0;
      const trou = B(ph + i * pas * f) < sec * (.08 + .5 * t * t + .5 * manque) + (t < .02 ? bord * .3 : 0);
      if (trou) { leve = true; continue; }
      const x = P[i].x + N[i].x * d, y = P[i].y + N[i].y * d;
      if (leve) { g.moveTo(x, y); leve = false; } g.lineTo(x + .01, y);
    }
    g.stroke();
  }
  g.restore();
  return L;
}

/* Trait net effilé : contours, membres, herbes. w peut varier : [départ, milieu, fin] */
function trait(g, pts, w, color) {
  const n = pts.length; if (n < 2) return;
  const larg = t => Array.isArray(w) ? (t < .5 ? lerp(w[0], w[1], t * 2) : lerp(w[1], w[2], t * 2 - 1)) : w;
  const G = [], D = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l, r = larg(i / (n - 1)) / 2;
    G.push(pts[i].x + nx * r, pts[i].y + ny * r); D.push(pts[i].x - nx * r, pts[i].y - ny * r);
  }
  if (color) g.fillStyle = color;
  g.beginPath(); g.moveTo(G[0], G[1]);
  for (let i = 1; i < n; i++) g.lineTo(G[i * 2], G[i * 2 + 1]);
  for (let i = n - 1; i >= 0; i--) g.lineTo(D[i * 2], D[i * 2 + 1]);
  g.closePath(); g.fill();
}

/* Éclaboussure : corps, gouttes et filets projetés dans une direction */
function tache(g, x, y, r, o = {}) {
  const R = hasard(o.seed || 1), dir = o.dir, col = o.color || ENCRE;
  g.save(); g.fillStyle = col; g.globalAlpha *= o.alpha ?? 1;
  const n = 14, p = [];
  for (let i = 0; i < n; i++) { const a = i / n * TAU, k = R.entre(.55, 1.12) * (dir === undefined ? 1 : 1 + .7 * Math.max(0, Math.cos(a - dir))); p.push({ x: x + Math.cos(a) * r * k, y: y + Math.sin(a) * r * k * (o.plat ?? 1) }); }
  const c = courbe(p, 5, true); g.beginPath(); c.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.fill();
  const m = o.gouttes ?? 12;
  for (let i = 0; i < m; i++) {
    const a = dir === undefined ? R() * TAU : dir + (R() + R() - 1) * 1.1, d = r * R.entre(1.1, o.portee || 3.4), s = r * R.entre(.05, .24) * (1.3 - d / r / 5);
    const gx = x + Math.cos(a) * d, gy = y + Math.sin(a) * d * (o.plat ?? 1);
    g.beginPath(); g.ellipse(gx, gy, Math.max(.4, s * R.entre(1, 2.4)), Math.max(.4, s), a, 0, TAU); g.fill();
    if (R() < .3) { g.beginPath(); g.lineWidth = s * .8; g.strokeStyle = col; g.moveTo(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8 * (o.plat ?? 1)); g.lineTo(gx, gy); g.stroke(); }
  }
  g.restore();
}

/* Lavis : halo doux, sans filtre flou (lent sur iPhone) */
function lavis(g, x, y, rx, ry, color, a) {
  g.save(); g.translate(x, y); g.scale(1, ry / rx);
  const d = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  d.addColorStop(0, rgba(color, a)); d.addColorStop(.45, rgba(color, a * .62)); d.addColorStop(.75, rgba(color, a * .2)); d.addColorStop(1, rgba(color, 0));
  g.fillStyle = d; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
}
function brume(g, w, y, h, color, a, seed) {
  const R = hasard(seed || 3), m = Math.round(w / 60) + 4;
  for (let i = 0; i < m; i++) lavis(g, (i + R()) / m * w * 1.2 - w * .1, y + R.entre(-.5, .5) * h, w * R.entre(.16, .38), h * R.entre(.35, .8), color, a * R.entre(.5, 1));
}

/* --------------------------------------------------------------------------
   Pics de pierre à la chinoise : flancs raides, sommets boisés, pieds dans la brume
   -------------------------------------------------------------------------- */
function pic(g, x, base, larg, haut, o) {
  const R = hasard(o.seed), n = 9, G = [], D = [];
  const tx = x + R.entre(-.12, .12) * larg, tete = R.entre(.2, .38);
  for (let i = 0; i <= n; i++) {
    const t = i / n, l = larg * .5 * lerp(1, tete, Math.pow(t, o.raide || .55)), y = base - haut * t;
    const mx = lerp(x, tx, t);
    G.push({ x: mx - l * (1 + R.entre(-.12, .12)), y: y + R.entre(-.02, .02) * haut });
    D.push({ x: mx + l * (1 + R.entre(-.12, .12)), y: y + R.entre(-.02, .02) * haut });
  }
  const l = larg * .5 * tete, T = [{ x: tx - l * .5, y: base - haut * 1.035 }, { x: tx + l * .1, y: base - haut * 1.07 }, { x: tx + l * .62, y: base - haut * 1.03 }];
  const contour = courbe([...G, ...T, ...D.reverse()], 4);
  const d = g.createLinearGradient(0, base - haut * 1.07, 0, base);
  const a = o.alpha ?? 1;
  d.addColorStop(0, rgba(o.color, .96 * a)); d.addColorStop(.5, rgba(o.color, .78 * a)); d.addColorStop(.8, rgba(o.color, .34 * a)); d.addColorStop(1, rgba(o.color, 0));
  g.save(); g.fillStyle = d; g.beginPath(); contour.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); g.fill();
  g.clip();
  /* Lumière d'un côté, rides de pierre de l'autre */
  if (o.lum) { const q = g.createLinearGradient(x - larg * .5, 0, x + larg * .3, 0); q.addColorStop(0, rgba(o.lum, .5 * a)); q.addColorStop(1, rgba(o.lum, 0)); g.fillStyle = q; g.fillRect(x - larg, base - haut * 1.1, larg * 2, haut * .85); }
  const ride = o.ride || melange(o.color, '#000000', .45), nb = Math.round((o.rides ?? 1) * larg / 5);
  for (let i = 0; i < nb; i++) {
    const u = R(), vx = tx + (u - .35) * larg * .8, vy = base - haut * R.entre(.25, 1.02), lg = haut * R.entre(.06, .24);
    g.globalAlpha = a * R.entre(.1, .42) * clamp((base - vy) / haut * 1.4, 0, 1);
    trait(g, courbe([{ x: vx, y: vy }, { x: vx + R.entre(-4, 6), y: vy + lg * .5 }, { x: vx + R.entre(-3, 9), y: vy + lg }], 4), [R.entre(.6, 2.2), R.entre(1.2, 3.4), .3], ride);
  }
  g.restore();
  if (o.pins) for (let i = 0; i < o.pins; i++) {
    const s = R.entre(.7, 1.25) * larg * .055;
    pinPetit(g, tx + (R() - .5) * l * 1.7, base - haut * R.entre(.985, 1.055), s, o.pinColor || ride, R);
  }
  return { x: tx, y: base - haut * 1.05 };
}
function pinPetit(g, x, y, s, color, R) {
  g.save(); g.strokeStyle = g.fillStyle = color; g.lineWidth = Math.max(.7, s * .22);
  const h = s * R.entre(2.4, 3.8), k = R.entre(-.3, .3);
  g.beginPath(); g.moveTo(x, y + s * .4); g.quadraticCurveTo(x + k * s, y - h * .5, x + k * s * 1.6, y - h); g.stroke();
  for (let i = 0; i < 4; i++) { const t = .42 + i * .2, w = s * (2.1 - i * .42), yy = y - h * t, xx = x + k * s * 1.6 * t; g.beginPath(); g.ellipse(xx + R.entre(-.3, .3) * s, yy, w, s * .34, R.entre(-.12, .12), 0, TAU); g.fill(); }
  g.restore();
}
/* Chaîne de montagnes lointaines */
function chaine(g, w, base, haut, o) {
  const B = bruit(o.seed), p = [{ x: -10, y: base + 40 }];
  for (let x = -10; x <= w + 10; x += 6) {
    const u = x / w * (o.freq || 3) + o.seed;
    const v = B(u) * .62 + B(u * 2.7 + 9) * .26 + B(u * 7 + 3) * .12;
    p.push({ x, y: base - haut * v });
  }
  p.push({ x: w + 10, y: base + 40 });
  const d = g.createLinearGradient(0, base - haut, 0, base + 10);
  d.addColorStop(0, rgba(o.color, o.alpha ?? .9)); d.addColorStop(1, rgba(o.color, 0));
  g.fillStyle = d; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.fill();
}

/* Pin tourmenté, premier plan */
function pin(g, x, y, s, o) {
  const R = hasard(o.seed), c = o.color || ENCRE, dir = o.dir || 1;
  const T = courbe([{ x, y }, { x: x + dir * s * .1, y: y - s * .3 }, { x: x - dir * s * .06, y: y - s * .55 }, { x: x + dir * s * .22, y: y - s * .86 }], 8);
  pinceau(g, T, { w: s * .115, color: c, seed: o.seed, sec: .3, a1: .7, fin: .25 });
  const br = [[.45, -1, .38], [.6, 1, .55], [.78, -1, .34], [.95, 1, .44]];
  for (const [t, d, l] of br) {
    const b = T[Math.floor(t * (T.length - 1))], e = { x: b.x + dir * d * s * l, y: b.y - s * R.entre(-.02, .1) };
    const C = courbe([b, { x: lerp(b.x, e.x, .5), y: lerp(b.y, e.y, .5) + s * .045 }, e], 6);
    trait(g, C, [s * .04, s * .028, s * .012], c);
    for (let i = 0; i < 4; i++) { const q = C[Math.floor(lerp(.35, 1, i / 3) * (C.length - 1))]; nuageAiguilles(g, q.x, q.y - s * .02, s * R.entre(.12, .19), c, R, o.feuille); }
  }
  const h = T[T.length - 1]; nuageAiguilles(g, h.x, h.y - s * .03, s * .2, c, R, o.feuille);
}
function nuageAiguilles(g, x, y, r, c, R, feuille) {
  g.save(); g.strokeStyle = feuille || c; g.lineWidth = Math.max(.7, r * .05);
  for (let k = 0; k < 5; k++) {
    const cx = x + (k - 2) * r * .42 + R.entre(-2, 2), cy = y - R() * r * .22 + Math.abs(k - 2) * r * .09;
    g.beginPath();
    for (let i = 0; i < 13; i++) { const a = -Math.PI * (.04 + .92 * i / 12) + R.entre(-.08, .08), l = r * R.entre(.36, .58); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l * .74); }
    g.stroke();
  }
  g.restore();
}

/* Bambou : chaumes segmentés, feuilles en coups de pinceau */
function bambou(g, x, bas, haut, o) {
  const R = hasard(o.seed), c = o.color || ENCRE, w = o.w || 7, pen = o.penche || 0, n = Math.max(3, Math.round((bas - haut) / (w * 9)));
  const px = t => x + pen * t * t;
  g.save(); g.globalAlpha *= o.alpha ?? 1;
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, y0 = lerp(bas, haut, t0) - 1, y1 = lerp(bas, haut, t1) + 1.5, ww = w * lerp(1, .55, t0);
    trait(g, courbe([{ x: px(t0), y: y0 }, { x: px((t0 + t1) / 2), y: (y0 + y1) / 2 }, { x: px(t1), y: y1 }], 3), [ww * 1.12, ww * .86, ww * 1.1], c);
    if (o.lum) { g.fillStyle = o.lum; g.globalAlpha *= .5; g.fillRect(px(t0) - ww * .28, y1 + 3, ww * .2, Math.max(0, y0 - y1 - 6)); g.globalAlpha /= .5; }
    g.fillStyle = melange(c, '#000000', .35); g.fillRect(px(t1) - ww * .62, y1 - 2, ww * 1.24, 1.6);
    if (i > 0 && R() < (o.feuilles ?? .7)) {
      const s = R.signe(), l = w * R.entre(3, 6), ex = px(t1) + s * l, ey = y1 - l * R.entre(.1, .5);
      trait(g, [{ x: px(t1), y: y1 }, { x: ex, y: ey }], [w * .22, w * .16, w * .08], c);
      feuillesBambou(g, ex, ey, w * R.entre(2.6, 4.4), R, o.feuille || c, s);
    }
  }
  g.restore();
}
function feuillesBambou(g, x, y, l, R, c, s = 1) {
  const n = R.int(3, 5);
  for (let i = 0; i < n; i++) {
    const a = (s > 0 ? .35 : Math.PI - .35) + R.entre(-.75, .95) * s, L = l * R.entre(.7, 1.15);
    trait(g, courbe([{ x, y }, { x: x + Math.cos(a) * L * .5, y: y + Math.sin(a) * L * .42 }, { x: x + Math.cos(a) * L, y: y + Math.sin(a) * L + L * .18 }], 4), [.5, l * .17, .2], c);
  }
}

/* Prunier : branches noueuses, fleurs à cinq pétales. Renvoie la position des fleurs. */
function prunier(g, x, y, s, o) {
  const R = hasard(o.seed), c = o.color || ENCRE, bouts = [];
  const br = (x, y, a, l, w, k) => {
    const p = [{ x, y }]; let cx = x, cy = y, ca = a;
    for (let i = 0; i < 4; i++) { ca += R.entre(-.42, .42); cx += Math.cos(ca) * l / 4; cy += Math.sin(ca) * l / 4; p.push({ x: cx, y: cy }); }
    if (w > 3.2) pinceau(g, courbe(p, 6), { w, color: c, seed: R.int(1, 9999), sec: .35, a0: .02, a1: .9, fin: .5 });
    else trait(g, courbe(p, 5), [w, w * .75, w * .4], c);
    if (k <= 1) for (const q of p.slice(1)) if (R() < .8) bouts.push({ x: q.x + R.entre(-3, 3), y: q.y + R.entre(-3, 3), r: s * R.entre(.016, .03) });
    if (k > 0) {
      const m = k > 2 ? 2 : R.int(2, 3);
      for (let i = 0; i < m; i++) { const q = p[R.int(2, 4)]; br(q.x, q.y, ca + R.signe() * R.entre(.35, 1), l * R.entre(.55, .8), w * .58, k - 1); }
    }
  };
  br(x, y, o.angle ?? -1.2, s * .42, s * .075, o.gen ?? 4);
  if (o.fleurs !== false) for (const b of bouts) fleur(g, b.x, b.y, b.r * (o.taille || 1), o.fleurColor || SANG, R() * TAU, o.coeur);
  return bouts;
}
function fleur(g, x, y, r, color, a = 0, coeur) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 5; i++) { const q = a + i / 5 * TAU, px = x + Math.cos(q) * r * .72, py = y + Math.sin(q) * r * .72; g.moveTo(px + r * .58, py); g.arc(px, py, r * .58, 0, TAU); }
  g.fill();
  g.fillStyle = coeur || '#ffe9b0'; g.beginPath(); g.arc(x, y, r * .26, 0, TAU); g.fill();
}

/* Herbes, rochers */
function herbe(g, x, y, s, c, R) {
  const n = R.int(4, 8);
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + R.entre(-.85, .85), l = s * R.entre(.6, 1.2); trait(g, courbe([{ x: x + R.entre(-.15, .15) * s, y }, { x: x + Math.cos(a) * l * .45, y: y - l * .6 }, { x: x + Math.cos(a) * l, y: y + Math.sin(a) * l * .9 }], 3), [s * .1, s * .07, .2], c); }
}
function rocher(g, x, y, s, o) {
  const R = hasard(o.seed), n = 9, p = [];
  for (let i = 0; i <= n; i++) { const a = Math.PI + i / n * Math.PI; p.push({ x: x + Math.cos(a) * s * R.entre(.82, 1.15), y: y + Math.sin(a) * s * R.entre(.55, .85) }); }
  const c = courbe(p, 4); g.save(); g.fillStyle = o.color || ENCRE; g.beginPath(); c.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.quadraticCurveTo(x, y + s * .16, p[0].x, p[0].y); g.fill(); g.clip();
  if (o.lum) { const d = g.createLinearGradient(x - s, y - s, x + s * .5, y); d.addColorStop(0, rgba(o.lum, .75)); d.addColorStop(.55, rgba(o.lum, 0)); g.fillStyle = d; g.fillRect(x - s * 1.3, y - s * 1.2, s * 2.6, s * 1.5); }
  for (let i = 0; i < 9; i++) { const vx = x + R.entre(-.5, .9) * s, vy = y - s * R.entre(.1, .75); g.globalAlpha = R.entre(.2, .6); trait(g, [{ x: vx, y: vy }, { x: vx + s * R.entre(.02, .12), y: vy + s * R.entre(.12, .35) }], [s * .05, s * .035, .2], melange(o.color || ENCRE, '#000000', .6)); }
  g.restore();
}

/* Toits à la coréenne : avant-toits relevés, faîtage, piliers */
function toit(g, x, y, w, h, o) {
  const c = o.color || ENCRE, r = w / 2, u = o.releve ?? .42;
  g.save(); g.fillStyle = c; g.beginPath();
  g.moveTo(x - r * 1.12, y - h * u); g.quadraticCurveTo(x - r * .86, y - h * .02, x - r * .56, y); g.lineTo(x + r * .56, y); g.quadraticCurveTo(x + r * .86, y - h * .02, x + r * 1.12, y - h * u);
  g.quadraticCurveTo(x + r * .72, y - h * .5, x + r * .5, y - h); g.lineTo(x - r * .5, y - h); g.quadraticCurveTo(x - r * .72, y - h * .5, x - r * 1.12, y - h * u); g.fill();
  g.save(); g.clip(); g.strokeStyle = o.tuile || rgba('#ffffff', .13); g.lineWidth = Math.max(.7, w * .006);
  const n = Math.round(w / (o.pasTuile || 9)); g.beginPath();
  for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1; g.moveTo(x + t * r * .5, y - h); g.quadraticCurveTo(x + t * r * .72, y - h * .45, x + t * r * 1.08, y + 2); } g.stroke(); g.restore();
  g.strokeStyle = o.faitage || c; g.lineWidth = Math.max(1.5, h * .1); g.beginPath(); g.moveTo(x - r * .56, y - h * 1.06); g.quadraticCurveTo(x, y - h * .96, x + r * .56, y - h * 1.06); g.stroke();
  g.restore();
}
function pavillon(g, x, y, w, o) {
  const c = o.color || ENCRE, m = o.mur || melange(c, '#ffffff', .12), et = o.etages || 1; let yy = y, ww = w;
  for (let e = 0; e < et; e++) {
    const hm = ww * .3, hr = ww * .26;
    g.fillStyle = m; g.fillRect(x - ww * .42, yy - hm, ww * .84, hm);
    g.fillStyle = o.lumiere || 'rgba(0,0,0,0)';
    const nb = o.baies || 5; for (let i = 0; i < nb; i++) g.fillRect(x - ww * .36 + i * ww * .72 / nb + ww * .02, yy - hm * .78, ww * .72 / nb - ww * .04, hm * .7);
    g.fillStyle = o.pilier || c; for (let i = 0; i <= nb; i++) g.fillRect(x - ww * .37 + i * ww * .72 / nb - ww * .012, yy - hm, ww * .026, hm);
    toit(g, x, yy - hm + 1, ww * 1.02, hr, o);
    yy -= hm + hr * .82; ww *= .74;
  }
  return yy;
}
/* Cercle d'encre (ensō) */
function enso(g, x, y, r, o) {
  const p = [], a0 = o.a ?? -1.9, n = 60; for (let i = 0; i <= n; i++) { const a = a0 + i / n * TAU * (o.tour ?? .94); p.push({ x: x + Math.cos(a) * r * (1 + .02 * Math.sin(a * 3)), y: y + Math.sin(a) * r * (o.plat ?? 1) }); }
  pinceau(g, p, { w: o.w || r * .14, color: o.color || ENCRE, seed: o.seed || 5, sec: o.sec ?? .7, a0: .02, a1: .3, alpha: o.alpha, poils: o.poils });
}
/* Sceau rouge */
function sceau(g, x, y, t, txt, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot ?? -.05); const R = hasard(o.seed || 4), c = o.color || SANG;
  g.fillStyle = c; const p = []; for (let i = 0; i < 24; i++) { const k = i / 24 * 4, s = Math.floor(k), f = k - s, q = [[-1 + 2 * f, -1], [1, -1 + 2 * f], [1 - 2 * f, 1], [-1, 1 - 2 * f]][s]; p.push([q[0] * t * .5 * R.entre(.95, 1.03), q[1] * t * .5 * R.entre(.95, 1.03)]); }
  g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill();
  g.fillStyle = o.texte || '#fff3e6'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const L = [...txt]; if (L.length === 1) { g.font = `${t * .82}px Pinceau`; g.fillText(txt, 0, t * .03); }
  else { const col = Math.ceil(L.length / 2); g.font = `${t * .46}px Pinceau`; L.forEach((ch, i) => { const cx = col > 1 ? (i < 2 ? .22 : -.22) : 0, cy = L.length === 2 ? (i ? .23 : -.21) : (i % 2 ? .23 : -.21); g.fillText(ch, cx * t, cy * t); }); }
  g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .5; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(R.entre(-.5, .5) * t, R.entre(-.5, .5) * t, t * R.entre(.005, .022), 0, TAU); g.fill(); }
  g.restore();
}
