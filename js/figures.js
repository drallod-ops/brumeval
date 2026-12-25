'use strict';
/* ==========================================================================
   Personnages : squelette articulé, costumes, armes, rubans.
   Repère local : pieds en (0,0), regard vers +x, hauteur ≈ 62.
   ========================================================================== */

/* Costumes. Les ennemis sont en encre diluée, le héros en encre noire :
   il reste toujours la tache la plus sombre de l'écran. */
const COSTUMES = {
  yun:      { robe: '#2b2733', col: '#f4efe8', ceint: '#cf2a27', pant: '#231f2a', peau: '#f4dac2', chev: '#17131c', coiffe: 'queue', manche: 1, arme: 'encre', echarpe: '#d3262a' },
  hyeun:    { robe: '#b9832b', col: '#7a4a14', ceint: '#5c3210', pant: '#4a2f16', peau: '#e2b98d', chev: '#2a1c12', coiffe: 'chauve', manche: .7, arme: 'baton', carrure: 1.32, taille: 1.1, collier: '#5c2412' },
  soha:     { robe: '#1f5a45', col: '#e8dfc2', ceint: '#c9a227', pant: '#143b2e', peau: '#f6e2cf', chev: '#1a1216', coiffe: 'epingles', manche: 1.25, arme: 'aiguilles', femme: 1, carrure: .88 },
  ryeon:    { robe: '#dfeaf2', col: '#6fa6c8', ceint: '#3c6f98', pant: '#9fbdd0', peau: '#fbeee4', chev: '#f2f5f8', coiffe: 'long', manche: 1.2, arme: 'epee', femme: 1, carrure: .88 },
  gyu:      { robe: '#8a6f4b', col: '#5d4527', ceint: '#c46a1d', pant: '#5b4a36', peau: '#e7bd93', chev: '#33241a', coiffe: 'hirsute', manche: .6, arme: 'gourde', carrure: .92 },
  /* Adversaires */
  mannequin: { robe: '#c9a46a', col: '#8f6d3c', ceint: '#cf2a27', pant: '#b08a52', peau: '#e6cb97', chev: '#a98348', coiffe: 'chapeau', manche: .7, arme: 'aucune' },
  masque:   { robe: '#3a3540', col: '#23202a', ceint: '#8b1e22', pant: '#2a2730', peau: '#d8c3ac', chev: '#1c1a20', coiffe: 'capuche', manche: .6, arme: 'sabre', voile: '#1d1b22' },
  bandit:   { robe: '#7b5f42', col: '#4c3823', ceint: '#b8541c', pant: '#4e4031', peau: '#d9ac80', chev: '#2a1d14', coiffe: 'bandeau', manche: .5, arme: 'sabre' },
  archer:   { robe: '#6e6a48', col: '#3f3c25', ceint: '#a8842c', pant: '#4a4733', peau: '#dcb48b', chev: '#2a2016', coiffe: 'chapeau', manche: .6, arme: 'arc' },
  lancier:  { robe: '#5b6b74', col: '#2f3b43', ceint: '#b23a2a', pant: '#3a454c', peau: '#dcb893', chev: '#211c1a', coiffe: 'casque', manche: .6, arme: 'lance' },
  bouclier: { robe: '#6a5a55', col: '#3a2f2c', ceint: '#94702a', pant: '#443a36', peau: '#d6ad85', chev: '#211c1a', coiffe: 'casque', manche: .5, arme: 'bouclier', carrure: 1.18 },
  assassin: { robe: '#4b4668', col: '#2a2740', ceint: '#8f86c4', pant: '#312e48', peau: '#d8c6b4', chev: '#1c1a2a', coiffe: 'capuche', manche: .5, arme: 'dagues', voile: '#2a2740', carrure: .9 },
  brute:    { robe: '#7a4a35', col: '#3f2116', ceint: '#2a1a12', pant: '#4a3026', peau: '#cf9a6d', chev: '#20140e', coiffe: 'bandeau', manche: 0, arme: 'masse', carrure: 1.5, taille: 1.22, barbe: '#20140e' },
  tang:     { robe: '#4f6f3a', col: '#26381b', ceint: '#c9b03a', pant: '#33472a', peau: '#e3c29e', chev: '#1d1a14', coiffe: 'chignon', manche: 1, arme: 'fiole' },
  talisman: { robe: '#8b2f2a', col: '#e2c56a', ceint: '#2a1512', pant: '#4a1a18', peau: '#c9b8a4', chev: '#1a1210', coiffe: 'voile', manche: 1, arme: 'talisman', voile: '#e6cf83' },
  tambour:  { robe: '#93402c', col: '#e0b660', ceint: '#e0b660', pant: '#50241a', peau: '#dcb08a', chev: '#21140f', coiffe: 'chignon', manche: .6, arme: 'tambour', carrure: 1.12 },
  jiangshi: { robe: '#36495a', col: '#8a6b2c', ceint: '#8a6b2c', pant: '#26333f', peau: '#9db3a4', chev: '#151a1c', coiffe: 'mandarin', manche: 1.1, arme: 'mains', voile: '#e6cf83' },
  moine:    { robe: '#c58f3a', col: '#8a5a1c', ceint: '#6a3c14', pant: '#6a4a24', peau: '#dfb48a', chev: '#2a1c12', coiffe: 'chauve', manche: .7, arme: 'baton', collier: '#5c2412' },
  duelliste:{ robe: '#cfd8e0', col: '#3b567c', ceint: '#3b567c', pant: '#73879c', peau: '#f0d6bb', chev: '#1b1917', coiffe: 'chignon', manche: 1, arme: 'epee' },
  glace:    { robe: '#a9c6d8', col: '#4a7c9c', ceint: '#e8f2f8', pant: '#5f8aa4', peau: '#efe2d8', chev: '#dfe8ee', coiffe: 'capuche', manche: .8, arme: 'lance', voile: '#5f8aa4' },
  cultiste: { robe: '#3d1a22', col: '#a3202a', ceint: '#c9252c', pant: '#26141a', peau: '#cdb6a6', chev: '#120d10', coiffe: 'cornes', manche: .9, arme: 'sabre', voile: '#a3202a' },
  /* Boss */
  capitaine:{ robe: '#2a2630', col: '#8b1e22', ceint: '#c22a2a', pant: '#1f1c24', peau: '#d8c3ac', chev: '#15131a', coiffe: 'queue', manche: .8, arme: 'sabre', voile: '#8b1e22', carrure: 1.12, taille: 1.2, cape: '#8b1e22' },
  sanglier: { robe: '#6b3f28', col: '#d8b98a', ceint: '#2a1a12', pant: '#3f2a1c', peau: '#c98f60', chev: '#1c120c', coiffe: 'hirsute', manche: 0, arme: 'haches', carrure: 1.75, taille: 1.35, barbe: '#1c120c', fourrure: '#4a3120' },
  namgung:  { robe: '#e9eef4', col: '#2f4f86', ceint: '#2f4f86', pant: '#8fa2ba', peau: '#f6dfc8', chev: '#b4bac8', coiffe: 'couronne', manche: 1.2, arme: 'epee', taille: 1.18, cape: '#2f4f86' },
  cheonma:  { robe: '#241821', col: '#b01e26', ceint: '#c9a227', pant: '#120c10', peau: '#ecd2bd', chev: '#0e0a0c', coiffe: 'long', manche: 1.3, arme: 'noire', carrure: 1.2, taille: 1.32, cape: '#7d1219', cornes: '#c9a227' },
  ju:       { robe: '#fbf8f0', col: '#cbbf9f', ceint: '#c9a227', pant: '#e6dfcc', peau: '#f4dfc8', chev: '#e9e6de', coiffe: 'couronne', manche: 1.35, arme: 'epee', carrure: 1.1, taille: 1.28, cape: '#e8e0ca', barbe: '#efece4' },
  /* Compagnons et figurants */
  ho:       { robe: '#6e675c', col: '#e6dcc6', ceint: '#3a352e', pant: '#4a453d', peau: '#eccfb0', chev: '#e8e4da', coiffe: 'chignon', manche: 1.2, arme: 'mains', barbe: '#efece4', taille: .95 }
};

function pose0() { return { hx: 0, hy: -27, lean: .05, ax: 8, ay: 0, bx: -8, by: 0, mx: 12, my: 7, gx: -5, gy: 11, arme: .5, tete: 0, rot: 0, saut: 0, evas: 0, ech: 1 }; }
const CLES_POSE = Object.keys(pose0());

/* Chaque attitude écrit dans la pose cible. t : temps ; v : intensité 0..1 */
const ATTITUDES = {
  garde(p, t) { const s = Math.sin(t * 2.6); p.hx = 0; p.hy = -26 + s * .5; p.lean = .1; p.ax = 9; p.bx = -9; p.ay = p.by = 0; p.mx = 13; p.my = 8 + s * .6; p.gx = -4; p.gy = 11 + s * .4; p.arme = .62 + s * .03; p.tete = 0; p.evas = 0; },
  marche(p, t) { const c = t * 11, s = Math.sin(c), k = Math.cos(c); p.hy = -26.5 + Math.abs(k) * 1.6; p.lean = .2; p.ax = s * 11; p.ay = -Math.max(0, k) * 5; p.bx = -s * 11; p.by = -Math.max(0, -k) * 5; p.mx = 11 - s * 2; p.my = 8; p.gx = -3 + s * 5; p.gy = 10; p.arme = .8; p.evas = -4; },
  arme(p, t, v = 1) { p.hy = -23; p.lean = lerp(-.05, -.24, v); p.ax = 10; p.bx = -11; p.ay = p.by = 0; p.mx = lerp(6, -9, v); p.my = lerp(0, -13, v); p.gx = 9; p.gy = 3; p.arme = lerp(-1, -2.5, v); p.tete = .06; p.evas = 2; },
  frappe(p) { p.hx = 6; p.hy = -20; p.lean = .5; p.ax = 19; p.bx = -15; p.ay = p.by = 0; p.mx = 18; p.my = 6; p.gx = -13; p.gy = 2; p.arme = .3; p.tete = -.15; p.evas = -9; },
  estoc(p) { p.hx = 7; p.hy = -20; p.lean = .42; p.ax = 20; p.bx = -17; p.ay = p.by = 0; p.mx = 20; p.my = 1; p.gx = -14; p.gy = -2; p.arme = 0; p.tete = -.1; p.evas = -11; },
  estocArme(p) { p.hy = -22; p.lean = -.08; p.ax = 9; p.bx = -13; p.ay = p.by = 0; p.mx = -6; p.my = 1; p.gx = 14; p.gy = -1; p.arme = -.05; p.evas = 1; },
  haut(p) { p.hy = -28; p.lean = -.14; p.ax = 9; p.bx = -9; p.ay = p.by = 0; p.mx = -2; p.my = -19; p.gx = 3; p.gy = -18; p.arme = -2.1; p.tete = .1; p.evas = 2; },
  bas(p) { p.hx = 4; p.hy = -18; p.lean = .72; p.ax = 15; p.bx = -13; p.ay = p.by = 0; p.mx = 17; p.my = 12; p.gx = 14; p.gy = 12; p.arme = .75; p.tete = -.3; p.evas = -8; },
  tir(p) { p.hy = -26; p.lean = -.06; p.ax = 10; p.bx = -9; p.ay = p.by = 0; p.mx = -5; p.my = -1; p.gx = 19; p.gy = -1; p.arme = 0; p.evas = 0; },
  lance(p) { p.hx = 3; p.hy = -25; p.lean = .3; p.ax = 14; p.bx = -10; p.ay = p.by = 0; p.mx = 19; p.my = -4; p.gx = -10; p.gy = 5; p.arme = -.2; p.evas = -4; },
  parade(p) { p.hx = -2; p.hy = -24; p.lean = -.06; p.ax = 9; p.bx = -12; p.ay = p.by = 0; p.mx = 12; p.my = -3; p.gx = 10; p.gy = -8; p.arme = -1.35; p.tete = -.05; p.evas = 3; },
  touche(p) { p.hx = -5; p.hy = -24; p.lean = -.5; p.ax = 7; p.bx = -13; p.ay = 0; p.by = 0; p.mx = 8; p.my = -8; p.gx = -14; p.gy = -5; p.arme = -.9; p.tete = -.35; p.evas = 6; },
  etourdi(p, t) { const s = Math.sin(t * 5); p.hx = s * 1.6; p.hy = -21; p.lean = .34 + s * .06; p.ax = 9; p.bx = -9; p.ay = p.by = 0; p.mx = 6; p.my = 16; p.gx = 1; p.gy = 16; p.arme = 1.3; p.tete = .5; p.evas = 0; },
  /* Le héros */
  affut(p, t) { const s = Math.sin(t * 9) * .35; p.hx = -3; p.hy = -17 + s; p.lean = .62; p.ax = 15; p.bx = -17; p.ay = p.by = 0; p.mx = -8; p.my = 11; p.gx = 1; p.gy = 12; p.arme = 2.75; p.tete = -.42; p.evas = -7; },
  elan(p) { p.hx = 4; p.hy = -21; p.lean = 1.05; p.ax = 20; p.ay = -5; p.bx = -24; p.by = -7; p.mx = -12; p.my = -3; p.gx = 14; p.gy = 4; p.arme = 2.9; p.tete = -.8; p.evas = -16; },
  fin(p) { p.hx = 3; p.hy = -15; p.lean = .5; p.ax = 19; p.bx = -22; p.ay = p.by = 0; p.mx = 17; p.my = -7; p.gx = -15; p.gy = 0; p.arme = -.42; p.tete = -.3; p.evas = -10; },
  rengaine(p) { p.hx = 0; p.hy = -27; p.lean = -.02; p.ax = 6; p.bx = -6; p.ay = p.by = 0; p.mx = 3; p.my = 15; p.gx = -5; p.gy = 14; p.arme = 2.9; p.tete = .16; p.evas = 0; },
  assis(p, t) { p.hx = 0; p.hy = -8 + Math.sin(t * 1.6) * .3; p.lean = 0; p.ax = 13; p.ay = -1; p.bx = -13; p.by = -1; p.mx = 9; p.my = 13; p.gx = -8; p.gy = 13; p.arme = 1.4; p.tete = .06; p.evas = 0; },
  jiang(p, t) { p.hy = -28; p.lean = 0; p.ax = 3; p.bx = -3; p.ay = p.by = 0; p.mx = 20; p.my = -1; p.gx = 19; p.gy = 1; p.arme = 0; p.tete = .05; p.evas = 0; },
  jiangArme(p) { p.hy = -20; p.lean = .1; p.ax = 4; p.bx = -4; p.ay = p.by = 0; p.mx = 17; p.my = -10; p.gx = 16; p.gy = -8; p.arme = -.4; p.tete = .05; p.evas = 0; },
  tambour(p, t) { const s = Math.sin(t * 9); p.hy = -26; p.lean = -.05; p.ax = 9; p.bx = -9; p.ay = p.by = 0; p.mx = 12; p.my = 2 + s * 7; p.gx = 11; p.gy = 2 - s * 7; p.arme = .2 + s * .5; p.evas = 0; },
  libre(p, t) { const s = Math.sin(t * 1.9); p.hx = 0; p.hy = -27.4 + s * .35; p.lean = 0; p.ax = 5; p.bx = -5; p.ay = p.by = 0; p.mx = 3; p.my = 18 + s * .3; p.gx = -4; p.gy = 17; p.arme = 1.35; p.tete = 0; p.evas = 0; }
};

function genou(ax, ay, bx, by, l1, l2, s) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .01; const m = l1 + l2 - .2;
  if (d > m) { dx *= m / d; dy *= m / d; bx = ax + dx; by = ay + dy; d = m; }
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), b = Math.atan2(dy, dx) + a * s;
  return { kx: ax + Math.cos(b) * l1, ky: ay + Math.sin(b) * l1, ex: bx, ey: by };
}
function os(g, ax, ay, bx, by, ra, rb) {
  const l = Math.hypot(bx - ax, by - ay) || .01, nx = -(by - ay) / l, ny = (bx - ax) / l, a = Math.atan2(ny, nx);
  g.moveTo(ax + nx * ra, ay + ny * ra); g.arc(ax, ay, ra, a, a + Math.PI); g.lineTo(bx - nx * rb, by - ny * rb); g.arc(bx, by, rb, a + Math.PI, a + TAU); g.closePath();
}

/* Dessine un personnage. o : { uni (silhouette d'une couleur), eclat 0..1, lumiere } */
function dessineFigure(g, s, p, o = {}) {
  const U = o.uni, C = U ? () => U : c => c, K = s.carrure || 1, trace = U ? U : '#0f0b11';
  const T = 19 * (s.femme ? .96 : 1), sl = Math.sin(p.lean), cl = Math.cos(p.lean);
  const hx = p.hx, hy = p.hy, nx = hx + sl * T, ny = hy - cl * T;
  g.save(); if (p.rot) { g.translate(0, -24); g.rotate(p.rot); g.translate(0, 24); }
  g.translate(0, -p.saut); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 1.15; g.strokeStyle = trace;
  const plein = (c, bord = true) => { g.fillStyle = C(c); g.fill(); if (bord && !U) g.stroke(); };
  /* Cape */
  if (s.cape) {
    const f = p.evas; g.beginPath(); g.moveTo(nx - 4 * K, ny + 1); g.quadraticCurveTo(hx - 13 * K + f * .7, hy - 2, hx - 15 * K + f * 1.5, -5);
    g.lineTo(hx - 9 * K + f * 1.5, -8); g.lineTo(hx - 3 + f, -4); g.quadraticCurveTo(hx + 1, hy, nx + 3, ny + 2); g.closePath(); plein(s.cape);
  }
  const cerne = (...q) => { if (U) return; g.beginPath(); for (const [a, b, c, d, r1, r2] of q) os(g, a, b, c, d, r1 + 1.15, r2 + 1.15); g.fillStyle = trace; g.fill(); };
  const pan = (P, c) => { if (U) return; g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = c; g.fill(); };
  const R1 = melange(s.robe, '#22183a', .42), R2 = melange(s.robe, '#0b0714', .68), RL = melange(s.robe, '#ffffff', .22);
  const jambe = (fx, fy, c, ep) => {
    const k = genou(hx + ep, hy + 1, fx, fy - 2, 14.5, 14, -1); cerne([hx + ep, hy + 1, k.kx, k.ky, 4.6 * K, 3.7 * K], [k.kx, k.ky, k.ex, k.ey, 3.7 * K, 2.5 * K]);
    g.beginPath(); os(g, hx + ep, hy + 1, k.kx, k.ky, 4.6 * K, 3.7 * K); g.fillStyle = C(c); g.fill();
    g.beginPath(); os(g, k.kx, k.ky, k.ex, k.ey, 3.7 * K, 2.5 * K); g.fill();
    if (!U) { g.lineWidth = 2.1 * K; g.strokeStyle = melange(c, '#0b0714', .5); g.beginPath(); g.moveTo(hx + ep - 1.8 * K, hy + 3); g.lineTo(k.kx - 1.7 * K, k.ky); g.lineTo(k.ex - 1.1 * K, k.ey - 1); g.stroke(); g.lineWidth = .9; g.strokeStyle = melange(c, '#ffffff', .25); g.beginPath(); g.moveTo(k.kx + 2 * K, k.ky + 2); g.lineTo(k.ex + 1.3 * K, k.ey - 4); g.stroke(); g.strokeStyle = trace; g.lineWidth = 1.15; }
    pan([[k.ex - 3.4, k.ey - 5], [k.ex + 3.2, k.ey - 5], [k.ex + 3.6, k.ey - 2], [k.ex - 3, k.ey - 2]], '#e4ddd4');
    g.beginPath(); g.moveTo(k.ex - 3.4, k.ey - 2.6); g.lineTo(k.ex + 3.2, k.ey - 2.4); g.lineTo(k.ex + 8.2, k.ey + 1.4); g.lineTo(k.ex + 7.4, k.ey + 3); g.lineTo(k.ex - 3.6, k.ey + 3); g.closePath(); g.fillStyle = C('#15101a'); g.fill();
  };
  const large = s.manche ?? .7;
  const bras = (mx, my, dx, avant) => {
    const sx = nx + dx, sy = ny + 3, k = genou(sx, sy, sx + mx, sy + my, 10.5, 10.5, avant ? 1 : 1); cerne([sx, sy, k.kx, k.ky, 3.7 * K, 3.2 * K]);
    g.beginPath(); os(g, sx, sy, k.kx, k.ky, 3.7 * K, 3.2 * K); g.fillStyle = C(large > 0 ? (avant ? s.robe : melange(s.robe, '#000000', .22)) : s.peau); g.fill();
    if (large > 0) {
      const l = Math.hypot(k.ex - k.kx, k.ey - k.ky) || 1, ux = (k.ex - k.kx) / l, uy = (k.ey - k.ky) / l, w = 2.8 + large * 3.4;
      g.beginPath(); g.moveTo(k.kx - uy * 3.1 * K, k.ky + ux * 3.1 * K); g.lineTo(k.ex - uy * w * .75 - ux * 1.5, k.ey + ux * w * .75 - uy * 1.5 + large * 2.6);
      g.lineTo(k.ex + uy * w * .55 - ux * 2, k.ey - ux * w * .55 - uy * 2); g.lineTo(k.kx + uy * 3.1 * K, k.ky - ux * 3.1 * K); g.closePath();
      g.fill(); if (!U) { g.lineWidth = 1.3; g.stroke(); pan([[k.kx - uy * .4, k.ky + ux * .4], [k.ex - uy * w * .2 - ux * 3, k.ey + ux * w * .2 - uy * 3], [k.ex - uy * w * .68 - ux * 1.6, k.ey + ux * w * .68 - uy * 1.6 + large * 2.4], [k.kx - uy * 2.6 * K, k.ky + ux * 2.6 * K]], avant ? R1 : R2); g.lineWidth = 1.15; }
    } else { cerne([k.kx, k.ky, k.ex, k.ey, 3.3 * K, 2.6 * K]); g.fillStyle = C(s.peau); g.beginPath(); os(g, k.kx, k.ky, k.ex, k.ey, 3.3 * K, 2.6 * K); g.fill(); pan([[sx - 2 * K, sy + 1], [k.kx - 1.4 * K, k.ky + 2.6 * K], [k.ex, k.ey + 2.2 * K], [k.kx, k.ky + .4]], melange(s.peau, '#4b2a4a', .42)); pan([[k.ex - 5, k.ey - 2.6 * K], [k.ex - 1.6, k.ey - 2.6 * K], [k.ex - 1.6, k.ey + 2.6 * K], [k.ex - 5, k.ey + 2.6 * K]], '#241a26'); }
    if (!U) { g.beginPath(); g.arc(k.ex, k.ey, 3.4, 0, TAU); g.fillStyle = trace; g.fill(); } g.beginPath(); g.arc(k.ex, k.ey, 2.5, 0, TAU); g.fillStyle = C(s.peau); g.fill();
    return k;
  };
  const deux = s.arme === 'baton' || s.arme === 'lance' || s.arme === 'masse' || s.arme === 'glaive';
  /* Bras arrière */
  let mg; if (!deux) mg = bras(p.gx, p.gy, -2.5 * K, false);
  if (!deux && mg) armeSecondaire(g, s, mg.ex, mg.ey, p, C, U);
  jambe(p.bx, p.by, melange(s.pant, '#000000', .2), -2.2 * K); jambe(p.ax, p.ay, s.pant, 2.2 * K);
  /* Torse */
  g.beginPath(); g.moveTo(nx - 5.6 * K, ny + 2.4); g.quadraticCurveTo(nx, ny - 1.4, nx + 5.4 * K, ny + 2.4);
  g.quadraticCurveTo(lerp(nx, hx, .5) + 6.6 * K, lerp(ny, hy, .5), hx + (s.femme ? 4.1 : 5.4) * K, hy); g.lineTo(hx - (s.femme ? 4.1 : 5.4) * K, hy);
  g.quadraticCurveTo(lerp(nx, hx, .5) - 6.8 * K, lerp(ny, hy, .5), nx - 5.6 * K, ny + 2.4); if (!U) { g.lineWidth = 3; g.stroke(); g.lineWidth = 1.15; } plein(s.robe, false);
  pan([[nx - 5.4 * K, ny + 2.4], [nx - 1.4 * K, ny + 1], [lerp(nx, hx, .4) - 3.4 * K, lerp(ny, hy, .4)], [hx - 1.6 * K, hy], [hx - 5.2 * K, hy], [lerp(nx, hx, .5) - 6 * K, lerp(ny, hy, .5)]], R1);
  /* Pans de la robe */
  const f = p.evas, pli = s.arme === 'mains' && !s.barbe ? 3 : 0;
  g.beginPath(); g.moveTo(hx - 5.2 * K, hy - 3); g.lineTo(hx + 5.2 * K, hy - 3);
  const ex = Math.max(p.ax * .42, 4) + 6 * K, ix = Math.min(p.bx * .42, -4) - 5 * K, yb = Math.min(-7, hy * .3) + pli;
  g.quadraticCurveTo(hx + 7.5 * K, hy + 6, hx * .6 + ex + f * .4, yb - 1); g.lineTo(hx * .6 + ex * .45 + f * .55, yb + 2.6); g.lineTo(hx * .6 + 1 + f * .6, yb - 2.8); g.lineTo(hx * .6 + ix * .4 + f * .9, yb + 3.2);
  g.lineTo(hx * .6 + ix + f * 1.25, yb + .5); g.quadraticCurveTo(hx - 8 * K + f * .3, hy + 5, hx - 5.2 * K, hy - 3); g.closePath(); plein(s.robe, false);
  if (!U) {
    g.lineWidth = 1.5; g.stroke(); const bx = hx * .6;
    /* Pans d'ombre taillés, arête de lumière, col croisé */
    pan([[hx - 5 * K, hy - 2], [hx - 1.4, hy - 1], [bx + ix * .5 + f * .8, yb - 1.6], [bx + ix * .7 + f, yb + 1.4], [bx + ix + f * 1.2, yb - .4], [hx - 6.4 * K + f * .3, hy + 6]], R1);
    pan([[hx - 3.4 * K, hy], [hx - 1.6 * K, hy], [bx + ix * .42 + f * .8, yb + 1.6], [bx + ix * .7 + f, yb - .4]], R2); pan([[hx + 2.2, hy], [hx + 3.6, hy], [bx + ex * .56 + f * .5, yb + .6], [bx + ex * .24 + f * .56, yb - .8]], R1);
    pan([[hx + 4.4 * K, hy], [hx + 6 * K, hy + 5], [bx + ex * .9 + f * .4, yb - 2], [bx + ex * .74 + f * .44, yb - 1]], RL);
    g.lineCap = 'butt'; for (const [w, c] of [[4, trace], [2.4, s.col]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(nx + 3.4, ny + .4); g.lineTo(lerp(nx, hx, .62) - 2, lerp(ny, hy, .62)); g.stroke(); g.beginPath(); g.moveTo(nx - 2.8, ny + .2); g.lineTo(lerp(nx, hx, .72) + 3.4, lerp(ny, hy, .72)); g.stroke(); } g.lineCap = 'round'; g.strokeStyle = trace; g.lineWidth = 1.15;
  }
  if (s.fourrure) for (const [e, c] of [[1.3, trace], [0, s.fourrure]]) { if (U && e) continue; g.beginPath(); for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(nx - 9 * K, nx + 8 * K, u), y = ny + 1 - Math.sin(u * Math.PI) * 4; g.moveTo(x - 3.4 - e, y - 2 - e); g.lineTo(x + 3.4 + e, y - 2 - e); g.lineTo(x + (u - .5) * 8, y + 8 + e * 2); g.closePath(); } g.fillStyle = C(c); g.fill(); }
  /* Ceinture */
  cerne([hx - 5 * K, hy - 3.4, hx + 5 * K, hy - 3.4, 1.9, 1.9]); g.beginPath(); os(g, hx - 5 * K, hy - 3.4, hx + 5 * K, hy - 3.4, 2, 2); g.fillStyle = C(s.ceint); g.fill(); pan([[hx - 6 * K, hy - 3.6], [hx, hy - 3], [hx, hy - 1.5], [hx - 6 * K, hy - 1.6]], melange(s.ceint, '#1a0a1a', .5));
  if (s.collier) { g.fillStyle = C(s.collier); for (let i = 0; i < 9; i++) { const u = i / 8 * Math.PI, x = nx + Math.cos(u) * 6 * K, y = ny + 2 + Math.sin(u) * 10; g.beginPath(); g.arc(x, y, 1.5, 0, TAU); g.fill(); } }
  if (s.arme === 'tambour') { g.beginPath(); g.ellipse(hx + 11, hy - 5, 5, 9, .1, 0, TAU); g.fillStyle = C('#b0432e'); g.fill(); if (!U) g.stroke(); g.beginPath(); g.ellipse(hx + 13.5, hy - 5, 3.2, 8, .1, 0, TAU); g.fillStyle = C('#efdcb6'); g.fill(); }
  /* Tête */
  tete(g, s, nx + sl * 2.6, ny - 8, p.lean * .55 + p.tete, C, U, o);
  /* Bras avant et arme */
  if (deux) { const k = bras(p.gx * .4 + 9, p.gy * .4 + 5, -1, false); }
  const md = bras(p.mx, p.my, 2.2 * K, true);
  if (s.arme !== 'aucune') arme(g, s, md.ex, md.ey, p.arme, C, U, o);
  g.restore();
}

function tete(g, s, x, y, a, C, U, o) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(1.17, 1.17); const c = s.coiffe, noir = '#0f0b11', poly = (P, k) => { g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); if (k) { g.fillStyle = k; g.fill(); } }, trait2 = w => { if (!U) { g.lineWidth = w; g.strokeStyle = noir; g.stroke(); } }, clairC = rgb(s.chev)[1] > 120, HL = melange(s.chev, clairC ? '#ffffff' : '#8f8cab', clairC ? .7 : .34);
  if (c === 'long' || c === 'hirsute') { g.beginPath(); g.moveTo(-1, -7.5); g.quadraticCurveTo(-10.5, -6, -9, 4); g.lineTo(-10.5, c === 'long' ? 15 : 7); g.lineTo(-5.5, c === 'long' ? 13 : 5); g.lineTo(-2, 6); g.closePath(); trait2(1.6); g.fillStyle = C(melange(s.chev, '#1a1430', .3)); g.fill(); }
  /* Visage : menton en avant */
  poly([[-4.8, -5], [-4.7, 1.2], [-3, 4.8], [.6, 7.5], [3, 7.3], [5, 4], [5.9, .8], [5.2, -1.2], [5.8, -5]]); trait2(1.9); g.fillStyle = C(s.peau); g.fill();
  if (!U) { const o1 = melange(s.peau, '#54304e', .4), o2 = melange(s.peau, '#2c1a36', .62); poly([[-4.8, -5], [-1.6, -5], [-2.6, 0], [-1.2, 3.6], [1.2, 7.4], [.4, 7.4], [-3, 4.8], [-4.7, 1.2]], o1); poly([[-4.8, -5], [5.8, -5], [5.6, -3.4], [3, -2.6], [1, -3.2], [-3, -2.2], [-4.7, -1]], o2); poly([[3, -.6], [4.1, 2.2], [2.9, 2.6]], o1); }
  if (s.barbe) { g.beginPath(); g.moveTo(-2.6, 2.6); g.quadraticCurveTo(1, 5, 5.6, 2.4); g.lineTo(5.4, 9); g.lineTo(3, 15 * (s.fourrure ? .75 : 1)); g.lineTo(-1.4, 8.6); g.closePath(); trait2(1.6); g.fillStyle = C(s.barbe); g.fill(); if (!U) poly([[-2.4, 3], [.6, 4.6], [1.4, 8], [2.6, 14 * (s.fourrure ? .75 : 1)], [-1.2, 8.4]], melange(s.barbe, '#1a1430', .4)); }
  if (s.voile && c !== 'voile' && c !== 'mandarin' && c !== 'cornes') { g.beginPath(); g.moveTo(-4.6, .6); g.lineTo(6.2, .2); g.lineTo(5, 5.4); g.lineTo(.6, 8.4); g.lineTo(-4, 4.6); g.closePath(); trait2(1.4); g.fillStyle = C(s.voile); g.fill(); if (!U) poly([[-4.6, .6], [-1, .6], [.4, 8], [-4, 4.6]], melange(s.voile, '#0b0714', .5)); }
  /* Regard */
  if (!U) {
    poly([[-1.5, -.9], [1.5, -.7], [1.1, .5], [-1.1, .4]], '#efe7ea'); poly([[3.7, -.6], [5.6, -.8], [5.2, .5], [3.9, .5]], '#efe7ea'); g.fillStyle = o.regard || noir; g.beginPath(); g.arc(.5, -.2, .75, 0, TAU); g.arc(4.9, -.2, .7, 0, TAU); g.fill();
    poly([[-2.2, -1.5], [1.9, -.7], [1.6, -.1], [-1.4, -.7]], noir); poly([[3.4, -.6], [6.1, -1.4], [5.7, -.5], [3.7, -.1]], noir); if (c !== 'chauve' || !s.femme) { poly([[-2.6, -3.4], [2, -1.9], [1.9, -1.2], [-2, -2.3]], clairC ? '#5a5e78' : noir); poly([[3.3, -1.8], [6.2, -3.4], [5.9, -2.2], [3.5, -1.1]], clairC ? '#5a5e78' : noir); }
    if (!s.voile && !s.barbe) { g.strokeStyle = s.femme ? '#a02430' : noir; g.lineWidth = s.femme ? 1.1 : .7; g.beginPath(); g.moveTo(1.5, 4.7); g.lineTo(4, 4.5); g.stroke(); } if (o.regard) lavis(g, 3, 0, 7, 4, o.regard, .8);
  }
  g.fillStyle = C(s.chev);
  const calotte = () => { poly([[6.3, -2.6], [6.6, -6], [3.4, -9.4], [-1.4, -9.8], [-6, -8], [-8, -3.6], [-7.2, 1.4], [-5, 4.4], [-4.8, 0], [-3.4, -1.4], [-3, 1.2], [-1.2, -3.2], [.4, -1.8], [1.6, -4], [3.4, -2.2], [4, -4.2]]); trait2(1.7); g.fillStyle = C(s.chev); g.fill(); if (!U) { g.strokeStyle = HL; g.lineWidth = .8; g.beginPath(); g.moveTo(-5.4, -6); g.lineTo(-6, -2.6); g.moveTo(-3, -7.8); g.lineTo(-3.8, -4.6); g.moveTo(-.4, -8.4); g.lineTo(-.6, -5.4); g.moveTo(2.4, -8); g.lineTo(3, -5.4); g.stroke(); g.fillStyle = s.chev; } };
  if (c === 'queue') { calotte(); g.beginPath(); g.arc(-5.6, -8, 2.9, 0, TAU); g.fill(); g.beginPath(); g.moveTo(4.6, -4); g.lineTo(6.4, 1.6); g.lineTo(3, -2.6); g.fill(); }
  else if (c === 'chignon') { calotte(); g.beginPath(); g.arc(-2.4, -10.6, 3.1, 0, TAU); g.fill(); g.fillStyle = C(s.ceint); g.fillRect(-4.6, -9.4, 4.6, 1.4); }
  else if (c === 'epingles') { calotte(); g.beginPath(); g.arc(-4.6, -8.2, 4.2, 0, TAU); g.arc(-7.4, -3.6, 3.4, 0, TAU); g.fill(); g.strokeStyle = C(s.ceint); g.lineWidth = 1.2; g.beginPath(); g.moveTo(-10, -13); g.lineTo(1, -6.6); g.moveTo(-12, -7.4); g.lineTo(0, -9); g.stroke(); }
  else if (c === 'long') { calotte(); g.beginPath(); g.moveTo(5.4, -4); g.lineTo(6.6, 5.6); g.lineTo(3.2, -2.4); g.fill(); }
  else if (c === 'hirsute') { calotte(); g.beginPath(); for (let i = 0; i < 7; i++) { const q = -2.9 + i * .42; g.moveTo(Math.cos(q - .2) * 7, Math.sin(q - .2) * 7 - 1); g.lineTo(Math.cos(q) * 13, Math.sin(q) * 12 - 1); g.lineTo(Math.cos(q + .2) * 7, Math.sin(q + .2) * 7 - 1); } g.fill(); }
  else if (c === 'chauve') { g.beginPath(); g.moveTo(5.8, -2.6); g.quadraticCurveTo(5.4, -8.6, -.6, -8.4); g.quadraticCurveTo(-7.6, -7.8, -6.4, .8); g.quadraticCurveTo(-5.6, 3.6, -4, 3); g.lineTo(-3, -2.6); g.closePath(); g.fillStyle = C(melange(s.peau, '#5a3a20', .14)); g.fill(); if (!U) { g.lineWidth = .8; g.strokeStyle = rgba('#17120f', .8); g.stroke(); g.fillStyle = '#6a4020'; for (const q of [-.5, 1.6, 3.6]) { g.beginPath(); g.arc(q, -6.8, .6, 0, TAU); g.fill(); } } }
  else if (c === 'bandeau') { calotte(); g.beginPath(); g.moveTo(-6.8, -3.6); g.lineTo(6, -5); g.lineTo(6, -2.8); g.lineTo(-6.6, -1.2); g.closePath(); g.fillStyle = C(s.ceint); g.fill(); g.beginPath(); g.moveTo(-6, -3); g.lineTo(-13, -1); g.lineTo(-12, 2); g.lineTo(-6, -1.4); g.fill(); }
  else if (c === 'capuche') { g.beginPath(); g.moveTo(6.4, -3); g.quadraticCurveTo(4, -10.6, -2.6, -9.6); g.quadraticCurveTo(-9.8, -8, -8.6, 3); g.lineTo(-5.4, 7.6); g.lineTo(-3.4, 3); g.quadraticCurveTo(-3.8, -2, .4, -3.4); g.closePath(); g.fillStyle = C(melange(s.robe, '#000000', .2)); g.fill(); }
  else if (c === 'chapeau') { calotte(); g.beginPath(); g.moveTo(-17, -1.6); g.quadraticCurveTo(-6, -7, -.6, -14); g.quadraticCurveTo(5, -7.4, 16.5, -2.4); g.quadraticCurveTo(0, .8, -17, -1.6); g.fillStyle = C('#c8a566'); g.fill(); if (!U) { g.lineWidth = .9; g.strokeStyle = '#3a2814'; g.stroke(); g.lineWidth = .5; g.beginPath(); for (let i = -3; i <= 3; i++) { g.moveTo(-.6, -13.4); g.lineTo(i * 5, -1.6); } g.stroke(); } }
  else if (c === 'casque') { g.beginPath(); g.moveTo(7.2, -2.6); g.quadraticCurveTo(5.4, -9.6, -.8, -9.6); g.quadraticCurveTo(-8, -9, -8, .4); g.lineTo(-7.4, 4.4); g.lineTo(-3.6, 2.6); g.lineTo(-3, -2.4); g.closePath(); g.fillStyle = C('#4d4a49'); g.fill(); if (!U) { g.lineWidth = .8; g.stroke(); } g.fillStyle = C(s.ceint); g.beginPath(); g.moveTo(-2.4, -9.4); g.quadraticCurveTo(-7, -18, -13, -14); g.quadraticCurveTo(-7, -13, -.4, -9.4); g.fill(); }
  else if (c === 'voile') { g.beginPath(); g.moveTo(6.6, -3.6); g.quadraticCurveTo(4, -10.6, -2.6, -9.6); g.quadraticCurveTo(-9.4, -8, -8.4, 5); g.lineTo(-3, 3); g.lineTo(-1, -3.6); g.closePath(); g.fillStyle = C(melange(s.robe, '#000000', .3)); g.fill(); g.fillStyle = C(s.voile); g.fillRect(.2, -4.8, 5.4, 12); if (!U) { g.fillStyle = SANG; g.fillRect(2.1, -3, 1.4, 7.6); } }
  else if (c === 'mandarin') { g.beginPath(); g.ellipse(0, -6.4, 9.6, 2.4, -.05, 0, TAU); g.rect(-5, -11, 10, 5); g.fillStyle = C('#1d2730'); g.fill(); g.beginPath(); g.arc(0, -12, 1.8, 0, TAU); g.fillStyle = C(SANG); g.fill(); g.fillStyle = C(s.voile); g.fillRect(1.8, -4.6, 4.6, 11.4); if (!U) { g.fillStyle = SANG; g.fillRect(3.5, -3, 1.2, 7); } }
  else if (c === 'cornes') { calotte(); g.beginPath(); g.moveTo(-4.8, -2.4); g.quadraticCurveTo(-4.6, 4, .4, 7); g.lineTo(4.8, 4.4); g.quadraticCurveTo(6.6, .6, 5.8, -3.6); g.closePath(); g.fillStyle = C(s.voile); g.fill(); if (!U) { g.fillStyle = '#ffe9b0'; g.beginPath(); g.moveTo(1, -1.4); g.lineTo(5.2, -.4); g.lineTo(2, .8); g.fill(); } g.fillStyle = C('#e8dcc4'); g.beginPath(); g.moveTo(3.6, -5.4); g.quadraticCurveTo(7, -9, 5.6, -13.4); g.quadraticCurveTo(3, -10, 1, -6.6); g.moveTo(-1, -7); g.quadraticCurveTo(0, -11, -3, -14.4); g.quadraticCurveTo(-4.4, -10, -4, -7); g.fill(); }
  else if (c === 'couronne') { calotte(); g.beginPath(); g.arc(-2, -11, 2.9, 0, TAU); g.fill(); g.fillStyle = C(s.arme === 'epee' && s.barbe ? '#c9a227' : '#cfd8e0'); g.beginPath(); g.moveTo(-6, -8); g.lineTo(-5.4, -13); g.lineTo(-2, -10.6); g.lineTo(1.4, -13); g.lineTo(2, -8.4); g.closePath(); g.fill(); g.fillStyle = C(s.chev); g.beginPath(); g.moveTo(-6.6, -2); g.lineTo(-9, 12); g.lineTo(-5, 10); g.lineTo(-4, 2); g.fill(); }
  if (s.cornes) { g.fillStyle = C(s.cornes); g.beginPath(); for (const [x, m] of [[-4, -1], [3, .55]]) { g.moveTo(x - m * 1.6, -7); g.quadraticCurveTo(x + m * 6, -11, x + m * 3.4, -19); g.quadraticCurveTo(x + m * 9.6, -12.6, x + m * 3.4, -5.8); g.closePath(); g.moveTo(x + m * 5, -11); g.lineTo(x + m * 10.4, -14.6); g.lineTo(x + m * 6.4, -9); g.closePath(); } g.fill(); if (!U) { g.lineWidth = .7; g.stroke(); } }
  g.restore();
}

function arme(g, s, x, y, a, C, U, o) {
  g.save(); g.translate(x, y); g.rotate(a); const w = s.arme, k = '#17120f'; g.strokeStyle = U || k; g.lineWidth = .9;
  const bois = () => C('#6b4423');
  if (w === 'epee' || w === 'encre' || w === 'noire') {
    const L = w === 'noire' ? 46 : 37, l = w === 'noire' ? 3 : 1.75;
    g.fillStyle = C(w === 'encre' ? '#6e1318' : '#3b2417'); g.fillRect(-7, -1.2, 8, 2.4);
    g.beginPath(); g.moveTo(3, -l); g.lineTo(L - 6, -l * .9); g.lineTo(L, 0); g.lineTo(L - 6, l * .9); g.lineTo(3, l); g.closePath();
    g.fillStyle = C(w === 'epee' ? '#f2f4f6' : '#0f0b0a'); g.fill(); if (!U) g.stroke();
    if (!U) { g.strokeStyle = w === 'epee' ? '#8d99a6' : w === 'noire' ? '#e23a34' : '#f6f0e2'; g.lineWidth = w === 'epee' ? .6 : .8; g.beginPath(); g.moveTo(4, w === 'epee' ? 0 : -l * .55); g.lineTo(L - 4, w === 'epee' ? 0 : -l * .3); g.stroke(); }
    g.fillStyle = C(w === 'noire' ? '#c9a227' : '#b08a35'); g.beginPath(); g.ellipse(2, 0, 1.6, 3.9, 0, 0, TAU); g.fill();
  } else if (w === 'sabre') {
    g.fillStyle = C('#3b2417'); g.fillRect(-7, -1.3, 9, 2.6); g.beginPath(); g.moveTo(2, 1.4); g.quadraticCurveTo(20, 4, 34, -5.5); g.quadraticCurveTo(24, -4.4, 2, -1.7); g.closePath(); g.fillStyle = C('#dfe3e6'); g.fill(); if (!U) g.stroke(); g.fillStyle = C('#8a6a2a'); g.fillRect(1, -3.4, 2, 6.8);
  } else if (w === 'lance') {
    g.fillStyle = bois(); g.fillRect(-26, -1.2, 70, 2.4); g.beginPath(); g.moveTo(44, -3); g.lineTo(58, 0); g.lineTo(44, 3); g.closePath(); g.fillStyle = C('#e6eaee'); g.fill(); if (!U) g.stroke(); g.fillStyle = C(s.ceint); g.beginPath(); g.moveTo(44, 0); g.lineTo(37, 7); g.lineTo(41, 0); g.lineTo(36, -5); g.closePath(); g.fill();
  } else if (w === 'glaive') {
    g.fillStyle = bois(); g.fillRect(-26, -1.4, 62, 2.8); g.beginPath(); g.moveTo(34, 2); g.quadraticCurveTo(50, 8, 62, -8); g.quadraticCurveTo(48, -4, 34, -3); g.closePath(); g.fillStyle = C('#dfe3e6'); g.fill(); if (!U) g.stroke();
  } else if (w === 'baton') {
    g.fillStyle = C('#5a3517'); g.fillRect(-32, -1.7, 68, 3.4); g.fillStyle = C('#c9a227'); g.fillRect(-32, -2.1, 5, 4.2); g.fillRect(31, -2.1, 5, 4.2);
  } else if (w === 'masse') {
    g.fillStyle = bois(); g.fillRect(-14, -1.6, 44, 3.2); g.beginPath(); g.rect(28, -9, 15, 18); g.fillStyle = C('#4b4644'); g.fill(); if (!U) { g.stroke(); g.fillStyle = '#7b7471'; g.fillRect(30, -7, 3, 14); }
  } else if (w === 'haches') {
    g.fillStyle = bois(); g.fillRect(-8, -1.6, 30, 3.2); g.beginPath(); g.moveTo(15, -2); g.quadraticCurveTo(18, -12, 27, -11); g.quadraticCurveTo(23, 0, 27, 9); g.quadraticCurveTo(18, 9, 15, 2); g.closePath(); g.fillStyle = C('#d5dade'); g.fill(); if (!U) g.stroke();
  } else if (w === 'dagues') {
    g.fillStyle = C('#2a2430'); g.fillRect(-4, -1.1, 6, 2.2); g.beginPath(); g.moveTo(2, -1.6); g.lineTo(18, 0); g.lineTo(2, 1.6); g.closePath(); g.fillStyle = C('#e3e6ee'); g.fill(); if (!U) g.stroke();
  } else if (w === 'bouclier') {
    g.fillStyle = C('#3b2417'); g.fillRect(-5, -1.2, 7, 2.4); g.beginPath(); g.moveTo(2, -1.8); g.lineTo(23, 0); g.lineTo(2, 1.8); g.closePath(); g.fillStyle = C('#dfe3e6'); g.fill(); if (!U) g.stroke();
  } else if (w === 'aiguilles') {
    g.strokeStyle = C('#e8eef0'); g.lineWidth = 1; g.beginPath(); for (const q of [-.34, -.1, .14, .38]) { g.moveTo(0, 0); g.lineTo(Math.cos(q) * 15, Math.sin(q) * 15); } g.stroke();
  } else if (w === 'fiole') {
    g.beginPath(); g.arc(4, 0, 4, 0, TAU); g.rect(6, -1.4, 5, 2.8); g.fillStyle = C('#8fbf3a'); g.fill(); if (!U) g.stroke();
  } else if (w === 'talisman') {
    g.fillStyle = C('#e6cf83'); g.fillRect(1, -3.4, 13, 6.8); if (!U) { g.strokeRect(1, -3.4, 13, 6.8); g.fillStyle = SANG; g.fillRect(4, -1, 7, 2); }
  } else if (w === 'tambour') {
    g.fillStyle = C('#e8d3a0'); g.fillRect(-2, -1, 16, 2); g.beginPath(); g.arc(14, 0, 2.4, 0, TAU); g.fill();
  } else if (w === 'gourde') {
    g.beginPath(); g.arc(4, 6, 5, 0, TAU); g.arc(4, -1, 3.2, 0, TAU); g.fillStyle = C('#b5702a'); g.fill(); if (!U) g.stroke();
  } else if (w === 'mains' && s.coiffe === 'mandarin') {
    g.strokeStyle = C('#2a3430'); g.lineWidth = 1; g.beginPath(); for (const q of [-.4, 0, .4]) { g.moveTo(1, 0); g.lineTo(1 + Math.cos(q) * 6, Math.sin(q) * 6); } g.stroke();
  }
  g.restore();
}
function armeSecondaire(g, s, x, y, p, C, U) {
  const w = s.arme; g.save(); g.translate(x, y); g.strokeStyle = U || '#17120f'; g.lineWidth = .9;
  if (w === 'arc') { g.lineWidth = 2; g.strokeStyle = C('#5a3517'); g.beginPath(); g.arc(-13, 0, 21, -1.05, 1.05); g.stroke(); g.lineWidth = .6; g.strokeStyle = C('#efe6d2'); const cx = p.gx > 12 ? -20 : -2.6; g.beginPath(); g.moveTo(-2.6, -18.2); g.lineTo(cx, 0); g.lineTo(-2.6, 18.2); g.stroke(); if (cx < -10) { g.lineWidth = 1.2; g.strokeStyle = C('#3b2417'); g.beginPath(); g.moveTo(cx, 0); g.lineTo(11, 0); g.stroke(); } }
  else if (w === 'dagues') { g.rotate(p.arme + 1.2); arme(g, { arme: 'dagues' }, 0, 0, 0, C, U, {}); }
  else if (w === 'haches') { g.rotate(p.arme * .7 + .5); arme(g, { arme: 'haches' }, 0, 0, 0, C, U, {}); }
  g.restore();
}
/* Le bouclier se dessine par-dessus : toujours face à la menace */
function dessineBouclier(g, x, y, r, a, uni) {
  g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, r * .42, r, 0, 0, TAU); g.fillStyle = uni || '#7d3b28'; g.fill(); if (!uni) { g.lineWidth = 1.4; g.strokeStyle = '#17120f'; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#c9a227'; g.beginPath(); g.ellipse(0, 0, r * .3, r * .74, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(0, 0, r * .1, r * .22, 0, 0, TAU); g.fillStyle = '#c9a227'; g.fill(); } g.restore();
}

/* --------------------------------------------------------------------------
   Rubans : écharpe, cheveux, pans de ceinture (chaînes de points)
   -------------------------------------------------------------------------- */
function ruban(n, l, w, color, attache) { return { n, l, w, color, attache, p: null }; }
function rubansDe(nom) {
  const s = COSTUMES[nom], r = [];
  if (s.echarpe) r.push(ruban(9, 6.4, 5.4, s.echarpe, 'cou'), ruban(7, 5.4, 4, melange(s.echarpe, '#000000', .18), 'cou'));
  if (s.coiffe === 'queue') r.push(ruban(5, 4.6, 4.4, s.chev, 'nuque'));
  if (s.coiffe === 'long') r.push(ruban(6, 5, 6, s.chev, 'nuque'));
  if (s.arme !== 'mains' && !s.fourrure) r.push(ruban(4, 4.4, 2.6, s.ceint, 'taille'));
  return r;
}
function animeRubans(a, dt, vent) {
  if (!a.rubans) return; const E = a.ech || 1, d = a.dir, p = a.pose, s = COSTUMES[a.costume], T = 19, sl = Math.sin(p.lean), cl = Math.cos(p.lean);
  for (const r of a.rubans) {
    let lx, ly;
    if (r.attache === 'cou') { lx = p.hx + sl * T - 4; ly = p.hy - cl * T - .5; }
    else if (r.attache === 'nuque') { lx = p.hx + sl * (T + 8) - 6; ly = p.hy - cl * (T + 8) - 6; }
    else { lx = p.hx - 5 * (s.carrure || 1); ly = p.hy - 3; }
    const ax = a.x + lx * d * E, ay = a.y - (a.z || 0) + (ly - p.saut) * E;
    if (!r.p) { r.p = []; for (let i = 0; i < r.n; i++) r.p.push({ x: ax - d * i * r.l * E * .6, y: ay + i * r.l * E * .6, ox: ax, oy: ay }); r.p.forEach(q => { q.ox = q.x; q.oy = q.y; }); }
    const P = r.p, f = Math.pow(.88, dt * 60), g2 = (r.attache === 'cou' ? 90 : 240) * dt * dt;
    P[0].x = ax; P[0].y = ay;
    for (let i = 1; i < P.length; i++) {
      const q = P[i], vx = clamp((q.x - q.ox) * f, -26, 26), vy = clamp((q.y - q.oy) * f, -26, 26); q.ox = q.x; q.oy = q.y;
      const w = vent ? Math.sin(vent.t * 3.1 + i * .7 + a.x * .02) : 0;
      q.x += vx + ((vent ? vent.x : 0) - d * (r.attache === 'cou' ? 120 : 24) + w * 90) * dt * dt; q.y += vy + g2 + w * 40 * dt * dt;
    }
    for (let k = 0; k < 3; k++) for (let i = 1; i < P.length; i++) {
      const u = P[i - 1], v = P[i]; let dx = v.x - u.x, dy = v.y - u.y; const l = Math.hypot(dx, dy) || .01, e = (l - r.l * E) / l;
      if (i === 1) { v.x -= dx * e; v.y -= dy * e; } else { u.x += dx * e * .5; u.y += dy * e * .5; v.x -= dx * e * .5; v.y -= dy * e * .5; }
    }
    P[0].x = ax; P[0].y = ay;
  }
}
function dessineRubans(g, a, uni) {
  if (!a.rubans) return; const E = a.ech || 1;
  for (const r of a.rubans) if (r.p) { const P = courbe(r.p, 3), w = r.w * E; if (!uni) trait(g, P, [w * .75 + 2.2 * E, w + 2.2 * E, w * .3 + 1.6 * E], '#0f0b11'); trait(g, P, [w * .75, w, w * .3], uni || r.color); if (!uni) trait(g, P.map(q => ({ x: q.x, y: q.y + w * .22 })), [w * .3, w * .42, .3], melange(r.color, '#140a1e', .5)); }
}
function poseVers(p, cible, k) { for (const c of CLES_POSE) p[c] += (cible[c] - p[c]) * k; }
