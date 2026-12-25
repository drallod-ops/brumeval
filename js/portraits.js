'use strict';
/* ==========================================================================
   Portraits de dialogue, façon planche de manhwa : gros plan, visage anguleux,
   ombres découpées, mèches en lames, hachures, lumière colorée.
   Repère de sortie : 400 × 470. Repère du dessin : visage centré en (0,0),
   de trois quarts vers la droite, lumière venant de la droite.
   ========================================================================== */
const NOIR = '#0e0b10', MAUVE = '#33233f';

/* humeur : [inclinaison sourcils, ouverture yeux, courbe bouche, ouverture bouche] */
const HUMEURS = {
  neutre: [.35, .86, 0, 0], dur: [.95, .74, -.25, 0], colere: [1.35, .84, -.6, .7], sourire: [.1, .78, .85, 0], rire: [-.2, .1, 1, .9],
  surpris: [-.6, 1.25, -.1, .6], triste: [-.7, .66, -.55, 0], clos: [.1, .05, .05, 0], ruse: [.7, .6, .95, .22], cri: [1.3, 1.1, -.3, 1]
};

/* f : visage · cx : coiffure · sc : forme des sourcils · tr : traits particuliers */
const PORTRAITS = {
  yun:      { nom: 'Yun', f: 'fin', peau: '#f3d6bd', iris: '#7a2a22', chev: '#1a171f', refl: '#77748a', cx: 'heros', habit: '#26222c', col: '#ece7e2', trim: '#c8232a', echarpe: '#c8232a' },
  encrier:  { nom: 'L’Encrier', special: 'encrier' },
  ho:       { nom: 'Maître Ho', f: 'vieux', peau: '#e3bd9b', iris: '#4a3a30', chev: '#c9cbd6', refl: '#ffffff', cx: 'toupet', habit: '#7d7a80', col: '#ded6c8', trim: '#3a3640', barbe: 'longue', rides: 1, sc: 1.15 },
  gyu:      { nom: 'Gyu', f: 'fin', peau: '#e0ac80', iris: '#b0641c', chev: '#4a2c1c', refl: '#b07a4a', cx: 'hirsute', habit: '#8a6a45', col: '#c9b08a', trim: '#cf6a1a', bandeau: '#cf6a1a', sc: .95, doux: 1.12, sale: 1 },
  hyeun:    { nom: 'Frère Hye-un', f: 'large', peau: '#cf9a6c', iris: '#3b2414', chev: '#241712', cx: 'chauve', habit: '#b9822e', col: '#7a4512', trim: '#4c2810', perles: '#5a2214', sc: 1.4, K: 1.16, balafre: 'front' },
  soha:     { nom: 'Tang So-ha', f: 'femme', peau: '#f7dccb', iris: '#3f9a5c', chev: '#1b1420', refl: '#7f6f92', cx: 'epingles', habit: '#1e5e48', col: '#e8dfc4', trim: '#c9a227', levres: '#b01c26', fem: 1, fard: '#a3202c', motif: 'feuille', motifC: '#55b08a' },
  ryeon:    { nom: 'Baek Ryeon', f: 'femme', peau: '#fbe9e2', iris: '#4aa3dc', chev: '#c3cee2', refl: '#ffffff', cx: 'long', habit: '#cfdcec', col: '#ffffff', trim: '#3f7fb0', levres: '#b8606e', fem: 1, fard: '#5b7fb8', motif: 'givre', motifC: '#7fa9cf', bijou: 'givre' },
  namgung:  { nom: 'Namgung Jin', f: 'fin', peau: '#f6ddc8', iris: '#3a66b8', chev: '#1c1a26', refl: '#7d82a4', cx: 'couronne', habit: '#e4e9f2', col: '#2b4c8c', trim: '#93aace', couronne: '#c4ced9', gemme: '#2f5fb8', motif: 'nuage', motifC: '#8fa8cf' },
  capitaine:{ nom: 'Lame sans visage', f: 'fin', peau: '#cfae96', iris: '#d3222a', chev: '#17141b', refl: '#5d5a70', cx: 'sauvage', habit: '#2b2732', col: '#7c1a20', trim: '#b3242a', masque: '#2c1a22', brulure: 1 },
  sanglier: { nom: 'Go le Sanglier', f: 'large', peau: '#bd8052', iris: '#6a3c12', chev: '#1d1312', refl: '#6d5048', cx: 'toupet', habit: '#6b3f28', col: '#43291b', trim: '#d2ac74', barbe: 'fournie', balafre: 'oeil', sc: 1.75, K: 1.2, fourrure: '#3d2a22', rides: .5 },
  abbe:     { nom: 'L’Abbé Gongmyeong', f: 'vieux', peau: '#dcb08a', iris: '#3b2a1c', chev: '#e6e6ec', refl: '#ffffff', cx: 'chauve', habit: '#d09a35', col: '#9b231c', trim: '#9b231c', perles: '#75431a', rides: 1, sc: 1.8, longsSourcils: 1, barbe: 'courte' },
  matriarche:{ nom: 'La Matriarche Tang', f: 'femme', peau: '#e8c8b2', iris: '#5c8a3a', chev: '#8d8a98', refl: '#e8e8f2', cx: 'epingles', habit: '#33472c', col: '#c2a636', trim: '#c2a636', rides: .8, levres: '#7c1f2c', fem: 1, fard: '#4f3a5c', motif: 'feuille', motifC: '#8fa04a' },
  cheonma:  { nom: 'Hyeol, le Démon Céleste', f: 'dur', peau: '#ecceb8', iris: '#ff2a2a', chev: '#15101a', refl: '#7a4358', cx: 'demon', habit: '#1c141b', col: '#a01822', trim: '#c9a227', sc: 1.25, K: 1.08, motif: 'flamme', motifC: '#b3222a', lueur: 1 },
  ju:       { nom: 'Ju Cheon-hak', f: 'vieux', peau: '#f1dac8', iris: '#9aa6b4', chev: '#dcdfe8', refl: '#ffffff', cx: 'couronne', habit: '#f1eee8', col: '#cfc5ab', trim: '#c9a227', barbe: 'fine', rides: .55, couronne: '#d2ab33', gemme: '#c8232a', motif: 'nuage', motifC: '#c9b980' },
  garde:    { nom: 'Garde', f: 'dur', peau: '#cfa27c', iris: '#2d2420', chev: '#1f1916', refl: '#5a5058', cx: 'casque', habit: '#53636e', col: '#2b3740', trim: '#b23a2a' },
  aubergiste:{ nom: 'L’aubergiste', f: 'femme', peau: '#e2b48c', iris: '#6a3f22', chev: '#2f1e1a', refl: '#8a6656', cx: 'toupet', habit: '#83402a', col: '#e2cfa8', trim: '#d9a441', levres: '#a03a34', fem: 1, fard: '#9b4a3a', motif: 'fleur', motifC: '#d9a441' },
  bourreau: { nom: 'Le juge de l’Alliance', f: 'dur', peau: '#dcb898', iris: '#4c5468', chev: '#25222c', refl: '#7a7a8e', cx: 'couronne', habit: '#dedbd6', col: '#626874', trim: '#626874', barbe: 'courte', couronne: '#9aa3ad', gemme: '#3a3f48', sc: 1.25, motif: 'cercle', motifC: '#a9a7a2' }
};

/* Contours du visage, de la tempe gauche à la tempe droite en passant par le menton */
const VISAGES = {
  fin:   [[-74, -70], [-77, -14], [-71, 28], [-58, 62], [-26, 100], [4, 121], [24, 119], [50, 88], [67, 46], [72, 12], [65, -12], [70, -40], [64, -80]],
  femme: [[-71, -70], [-74, -12], [-67, 28], [-53, 58], [-20, 98], [9, 117], [22, 115], [47, 82], [64, 42], [70, 10], [63, -12], [68, -40], [62, -80]],
  dur:   [[-77, -70], [-80, -12], [-76, 34], [-65, 74], [-30, 112], [0, 129], [30, 127], [58, 94], [71, 48], [75, 12], [67, -12], [73, -40], [66, -80]],
  vieux: [[-73, -70], [-76, -12], [-66, 24], [-60, 60], [-30, 102], [0, 124], [26, 121], [50, 90], [60, 52], [73, 16], [63, -8], [70, -40], [63, -80]],
  large: [[-82, -70], [-87, -8], [-86, 42], [-74, 84], [-36, 116], [0, 128], [34, 126], [64, 98], [76, 52], [79, 12], [72, -12], [76, -42], [70, -80]]
};

/* ------------------------------------------------------------ outils de plume */
/* Un tracé : [x,y] = droite, [cx,cy,x,y] = courbe. Les angles restent vifs. */
function trace(t, n = 9) {
  const P = [{ x: t[0][0], y: t[0][1] }];
  for (let i = 1; i < t.length; i++) { const q = t[i], a = P[P.length - 1]; if (q.length === 2) { const m = Math.max(1, Math.round(Math.hypot(q[0] - a.x, q[1] - a.y) / 14)); for (let k = 1; k <= m; k++) P.push({ x: lerp(a.x, q[0], k / m), y: lerp(a.y, q[1], k / m) }); } else for (let k = 1; k <= n; k++) { const u = k / n, v = 1 - u; P.push({ x: v * v * a.x + 2 * v * u * q[0] + u * u * q[2], y: v * v * a.y + 2 * v * u * q[1] + u * u * q[3] }); } }
  return P;
}
function aplat(g, t, c) { g.beginPath(); t.forEach((q, i) => q.length > 2 ? g.quadraticCurveTo(q[0], q[1], q[2], q[3]) : i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } }
const plume = (g, t, w, c = NOIR) => trait(g, trace(t), Array.isArray(w) ? w : [w * .4, w, w * .25], c);
/* Hachures : petits traits parallèles, de plus en plus courts */
function hachures(g, x, y, a, n, l, pas, c, w = 1.5) { const dx = Math.cos(a), dy = Math.sin(a); for (let i = 0; i < n; i++) { const k = l * (1 - .55 * i / n) * (i % 2 ? .82 : 1), px = x - dy * pas * i, py = y + dx * pas * i; trait(g, [{ x: px, y: py }, { x: px + dx * k * .5, y: py + dy * k * .5 }, { x: px + dx * k, y: py + dy * k }], [w, w * .8, .2], c); } }
/* Une mèche : une lame qui s'élargit, puis file en pointe. ton : { c, o (ombre), r (reflet) } */
function meche(g, x0, y0, cx, cy, x1, y1, w, ton, o = {}) {
  const N = 16, G = [], D = [], M = [], ox = o.s || 0;
  for (let i = 0; i <= N; i++) {
    const u = i / N, v = 1 - u, x = v * v * x0 + 2 * v * u * cx + u * u * x1, y = v * v * y0 + 2 * v * u * cy + u * u * y1, tx = 2 * v * (cx - x0) + 2 * u * (x1 - cx), ty = 2 * v * (cy - y0) + 2 * u * (y1 - cy), l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l, r = w * .5 * (u < .3 ? lerp(o.racine ?? .6, 1, u / .3) : Math.pow(1 - (u - .3) / .7, .78)), b = ox * Math.sin(u * TAU) * w * .4;
    M.push([x + nx * b, y + ny * b]); G.push([x + nx * (r + b), y + ny * (r + b)]); D.push([x - nx * (r - b), y - ny * (r - b)]);
  }
  const D2 = D.slice().reverse(); aplat(g, [...G, ...D2], ton.c);
  aplat(g, [...(o.inv ? D : G), ...M.slice().reverse()], ton.o);
  if (ton.r && o.reflet !== 0) { const k = o.reflet || 1, B = o.inv ? G : D; for (const [q, a, b2, e] of [[.32, .2, .62, 1], [.62, .3, .52, .7]]) { const T = []; for (let i = Math.round(a * N); i <= Math.round(b2 * N); i++) T.push({ x: lerp(M[i][0], B[i][0], q), y: lerp(M[i][1], B[i][1], q) }); if (T.length > 2) trait(g, T, [.3, w * .13 * e * k, .2], ton.r); } }
  const P = A => A.map(p => ({ x: p[0], y: p[1] })); trait(g, P(G.slice(o.d ?? 1)), [.8, o.l || 2.2, .5], NOIR); trait(g, P(D.slice(o.d ?? 1)), [.6, (o.l || 2.2) * .8, .5], NOIR);
}

/* ------------------------------------------------------------- le personnage */
/* Deux brouillons servent à tous les portraits : l'iPhone compte chaque toile créée */
const BROUILLON = [null, null];
function brouillon(i, w, h) { w = Math.ceil(w); h = Math.ceil(h); let b = BROUILLON[i]; if (!b || b.w < w || b.h < h) b = BROUILLON[i] = toile(Math.max(w, b ? b.w : 0), Math.max(h, b ? b.h : 0)); b.g.setTransform(1, 0, 0, 1, 0, 0); b.g.globalAlpha = 1; b.g.globalCompositeOperation = 'source-over'; b.g.clearRect(0, 0, b.w, b.h); return { c: b.c, g: b.g, w, h }; }
/* Lumière propre à chaque lieu : teinte des ombres, liseré de contre-jour */
const LUMIERES = {
  pavillon: { bas: '#8a2413', bord: '#ffb45a', f: 1.1 }, bambous: { bas: '#1d5a5c', bord: '#d6ffd8', f: 1 }, temple: { bas: '#7a3a1c', bord: '#ffe2a0', f: .9 }, jardin: { bas: '#4a2a86', bord: '#e6b8ff', f: 1.1 }, arene: { bas: '#2f5590', bord: '#ffffff', f: .85 },
  glace: { bas: '#1f5596', bord: '#dff6ff', f: 1.15 }, culte: { bas: '#6a0f1c', bord: '#ff7a4a', f: 1.25 }, blanc: { bas: '#5c5870', bord: '#ffffff', f: .7 }, prunier: { bas: '#7a2c58', bord: '#ffe0e0', f: .9 }
};
function dessinePortrait(g, id, humeur = 'neutre', o = {}) {
  const c = PORTRAITS[id]; if (!c) return; if (o.lieu) o = { ...o, amb: LUMIERES[o.lieu] };
  const m = g.getTransform(), k = Math.min(3, Math.max(.5, Math.hypot(m.a, m.b))), T = brouillon(0, 400 * k, 470 * k), q = T.g;
  q.setTransform(k * .94, 0, 0, k * .94, 198 * k, 222 * k); q.lineCap = q.lineJoin = 'round';
  if (c.special === 'encrier') peinsEncrier(q, humeur, o); else { const pente = peinsPersonnage(q, c, id, humeur, o); eclaire(T, k, c, o); if (o.eveil || c.lueur && /dur|colere|cri/.test(humeur)) lueurs(q, c, humeur, o, pente); }
  g.drawImage(T.c, 0, 0, 400 * k, 470 * k, 0, 0, 400, 470);
}

/* Lumière de scène : bas teinté, liseré de contre-jour, posés seulement sur le personnage */
function eclaire(T, k, c, o) {
  const g = T.g, w = T.w, h = T.h, A = o.amb || { bas: '#2f4f9a', bord: '#bcd4ff', f: 1 };
  const S = brouillon(1, w, h); S.g.drawImage(T.c, 0, 0); S.g.globalCompositeOperation = 'source-in'; S.g.fillStyle = A.bord; S.g.fillRect(0, 0, w, h); S.g.globalCompositeOperation = 'destination-out'; S.g.drawImage(T.c, -4.2 * k, 2.4 * k);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
  let d = g.createLinearGradient(0, h * .5, 0, h); d.addColorStop(0, rgba(A.bas, 0)); d.addColorStop(1, rgba(A.bas, .36 * A.f)); g.fillStyle = d; g.fillRect(0, 0, w, h);
  d = g.createLinearGradient(0, 0, w * .62, h * .2); d.addColorStop(0, rgba(A.bas, .34 * A.f)); d.addColorStop(1, rgba(A.bas, 0)); g.fillStyle = d; g.fillRect(0, 0, w, h);
  if (o.eveil) { d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(10,4,12,.25)'); d.addColorStop(.4, 'rgba(14,6,16,.72)'); d.addColorStop(1, 'rgba(30,6,14,.6)'); g.fillStyle = d; g.fillRect(0, 0, w, h); }
  g.globalAlpha = o.eveil ? 1 : .75; g.drawImage(S.c, 0, 0); g.restore();
}
/* Yeux qui brûlent */
function lueurs(g, c, humeur, o, pente) {
  g.save(); g.translate(0, 110); g.rotate(pente); g.translate(0, -110); g.globalCompositeOperation = 'lighter'; const col = o.eveil && !c.lueur ? '#ff3428' : c.iris;
  for (const [x, y, r] of [[-31, -7, 1], [41, -8, .86]]) { lavis(g, x, y, 46 * r, 30 * r, col, .55); lavis(g, x, y, 15 * r, 12 * r, '#ffd2b0', .9); if (o.eveil) { g.strokeStyle = '#ffe9dc'; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, 5.4 * r, .4, 5.6); g.stroke(); plume(g, [[x - 18 * r, y - 4], [x - 30 * r, y - 26, x - 24 * r, y - 44], [x - 38 * r, y - 58]], [2, 2.2, .3], '#ff9a3c'); } }
  g.restore();
}

function peinsPersonnage(g, c, id, humeur, o) {
  const [bi, oeil, bc, bo] = HUMEURS[humeur] || HUMEURS.neutre, R = hasard(graineTexte(id)), K = c.K || 1, fem = c.fem, vieux = c.f === 'vieux' || c.rides > .7;
  const P1 = c.peau, P2 = melange(melange(P1, '#a4695e', .42), '#7a5a78', .16), P3 = melange(P2, '#4b3352', .5), P4 = melange(P3, NOIR, .4), PL = melange(P1, '#ffffff', .62);
  const clairC = rgb(c.chev)[1] > 120, ton = { c: c.chev, o: melange(c.chev, clairC ? '#5a628c' : NOIR, clairC ? .5 : .55), r: c.refl }, tonF = { c: melange(c.chev, clairC ? '#4a5078' : NOIR, .5), o: melange(c.chev, NOIR, clairC ? .55 : .7), r: clairC ? c.chev : melange(c.chev, c.refl || NOIR, .35) };
  const M = (x0, y0, cx, cy, x1, y1, w, p) => meche(g, x0, y0, cx, cy, x1, y1, w, ton, p), MF = (x0, y0, cx, cy, x1, y1, w, p) => meche(g, x0, y0, cx, cy, x1, y1, w, tonF, p);
  const st = c.cx, tete = (o.pente ?? ({ dur: .045, colere: .07, cri: -.03, rire: -.085, sourire: -.045, ruse: .06, triste: .075, clos: .05, surpris: -.03 }[humeur] || 0)) + (fem ? .03 : 0), penche = () => { g.save(); g.translate(0, 110); g.rotate(tete); g.translate(0, -110); };

  /* ---------------- cheveux de derrière */
  penche();
  if (st === 'heros') { for (const [cx, cy, x, y, w] of [[-150, -190, -196, -96, 46], [-140, -150, -190, -20, 44], [-128, -120, -158, 44, 38], [-116, -160, -176, -150, 30]]) M(-58, -118, cx, cy, x, y, w, { s: .4 }); for (const s of [-1, 1]) MF(s * 58, -40, s * 92, 40, s * 70, 128, 34); }
  if (st === 'long' || st === 'couronne' || st === 'demon') {
    aplat(g, [[-70, -70], [-112, 20, -104, 150], [-96, 230, -112, 270], [104, 270], [96, 190, 96, 120], [104, 20, 62, -70]], tonF.c);
    for (let i = 0; i < 11; i++) { const x = -96 + i * 19; MF(x * .8, 0, x * 1.12 + R.entre(-10, 10), 130, x * 1.1 + R.entre(-16, 16), 250 + R() * 30, 34, { racine: .8 }); }
    if (st !== 'couronne') for (const [cx, cy, x, y, w] of [[-130, 60, -166, 176, 40], [-124, 10, -176, 96, 28], [110, 70, 156, 190, 34], [112, 20, 164, 110, 24]]) M(x < 0 ? -66 : 62, -34, cx, cy, x, y, w, { s: .5 });
  }
  if (st === 'sauvage' || st === 'hirsute') for (let i = 0; i < 15; i++) { const a = -3.5 + i * .3, l = R.entre(118, 160) * (st === 'sauvage' ? 1.08 : 1); MF(Math.cos(a) * 40, Math.sin(a) * 60 - 50, Math.cos(a - .15) * 104, Math.sin(a - .15) * 104 - 48, Math.cos(a + .08) * l, Math.sin(a + .08) * l * .96 - 40, 44); }
  if (st === 'epingles') { for (const [cx, cy, x, y, w] of [[-122, 60, -112, 190, 44], [-140, 40, -150, 150, 28], [104, 70, 98, 200, 36], [116, 40, 132, 146, 22]]) MF(x < 0 ? -60 : 58, -30, cx, cy, x, y, w, { s: .3 }); }

  g.restore();

  /* ---------------- corps */
  const H0 = c.habit, H1 = melange(H0, MAUVE, .36), H2 = melange(H0, '#150f1d', .66), HL = melange(H0, '#ffffff', rgb(H0)[1] > 180 ? .75 : .2), X = x => x * K;
  const corps = [[X(-44), 112], [X(-78), 146, X(-128), 158], [X(-176), 172, X(-206), 204], [X(-230), 270], [X(230), 270], [X(204), 196], [X(168), 166, X(124), 154], [X(70), 142, X(40), 110]];
  aplat(g, corps, H0); g.save(); g.clip();
  const plis = (c2, L) => L.forEach(t => aplat(g, t.map(p => p.length > 2 ? [X(p[0]), p[1], X(p[2]), p[3]] : [X(p[0]), p[1]]), c2));
  plis(H1, [[[-240, 180], [-186, 178], [-166, 196], [-186, 270], [-240, 270]], [[-126, 152], [-98, 150], [-116, 186], [-92, 270], [-136, 270], [-142, 200]], [[-78, 146], [-48, 122], [-40, 170], [-10, 270], [-66, 270]], [[52, 128], [84, 146], [66, 190], [40, 270], [10, 270]], [[108, 148], [134, 156], [150, 210], [128, 270], [84, 270], [116, 200]], [[186, 172], [240, 200], [240, 270], [176, 270], [200, 216]]]);
  plis(H2, [[[-240, 200], [-204, 192], [-214, 270], [-240, 270]], [[-116, 154], [-104, 152], [-126, 190], [-112, 270], [-128, 270], [-138, 198]], [[-62, 134], [-48, 122], [-44, 176], [-22, 270], [-46, 270]], [[62, 134], [76, 144], [56, 186], [34, 270], [18, 270]], [[122, 152], [132, 156], [144, 212], [116, 270], [96, 270], [124, 204]], [[204, 186], [216, 214], [196, 270], [184, 270]]]);
  plis(HL, [[[-190, 184], [-140, 154], [-128, 156], [-154, 186], [-172, 240], [-174, 206]], [[-96, 150], [-82, 146], [-96, 190], [-78, 262], [-108, 190]], [[86, 146], [106, 148], [98, 178], [68, 250], [80, 186]], [[140, 158], [184, 172], [196, 212], [172, 262], [168, 206]]]);
  if (c.motif) { g.save(); motifs(g, c.motif, 0, -12, 176 * K, c.motifC, R); g.restore(); }
  for (const t of [[[-124, 152], [-142, 200], [-128, 270]], [[-104, 152], [-126, 190], [-104, 262]], [[-190, 184], [-168, 198], [-188, 270]], [[-60, 134], [-46, 180], [-16, 262]], [[74, 144], [56, 190], [30, 262]], [[130, 156], [148, 212], [122, 270]], [[110, 150], [118, 198], [96, 262]], [[190, 176], [204, 214], [186, 270]]]) plume(g, t.map(p => [X(p[0]), p[1]]), [.5, 3.8, .5]);
  hachures(g, X(-150), 206, 1.75, 5, 30, 6, H2, 1.8); hachures(g, X(160), 196, 1.8, 5, 34, 6, H2, 1.8); g.restore();
  plume(g, [[X(-44), 112], [X(-78), 146, X(-128), 158], [X(-176), 172, X(-206), 204], [X(-230), 270]], [2.4, 5.4, 4]); plume(g, [[X(40), 110], [X(70), 142, X(124), 154], [X(168), 166, X(204), 196], [X(230), 270]], [2, 4.6, 3.4]);

  /* cou et gorge */
  const cw = (fem ? 33 : c.f === 'large' ? 50 : 41);
  aplat(g, [[-cw - 6, 46], [-cw, 110], [-cw - 34, 146], [-16, 262], [cw + 26, 146], [cw - 6, 108], [cw - 4, 60]], P1);
  aplat(g, [[-cw - 6, 46], [-cw, 110], [-cw - 34, 146], [-40, 206], [-22, 150], [-6, 128], [18, 140], [cw - 8, 112], [cw - 4, 60]], P2);
  aplat(g, [[-cw - 6, 52], [-cw + 2, 100], [-10, 126], [20, 134], [cw - 6, 108], [cw - 4, 70]], P3);
  aplat(g, [[-cw - 6, 60], [-cw + 1, 84], [-16, 116], [cw - 10, 122], [cw - 4, 84]], P4);
  plume(g, [[-cw - 5, 60], [-cw + 1, 108], [-cw - 32, 146]], [2.4, 3.4, 1]); plume(g, [[cw - 5, 76], [cw - 5, 110], [cw + 24, 146]], [2, 3, 1]);
  if (!fem) { plume(g, [[-cw + 10, 112], [-24, 150], [-14, 172]], [.4, 2.6, .4], P4); plume(g, [[cw - 14, 116], [16, 150], [6, 172]], [.4, 2.2, .4], P4); plume(g, [[-4, 132], [2, 142], [-1, 152]], [.4, 1.8, .4], P4); hachures(g, -cw + 6, 118, .9, 4, 16, 5, P4, 1.4); }
  plume(g, [[-cw - 20, 152], [-34, 158, -12, 174]], [.4, 2.4, .4], P4); plume(g, [[cw + 14, 150], [22, 158, 2, 172]], [.4, 2.2, .4], P4);

  /* cols croisés */
  const bande = (a, b, d, w, cc) => { const L = trace([a, b.concat(d)], 14), G = [], D = []; L.forEach((p, i) => { const a2 = L[Math.max(0, i - 1)], b2 = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b2.x - a2.x, b2.y - a2.y) || 1, nx = -(b2.y - a2.y) / l * w / 2, ny = (b2.x - a2.x) / l * w / 2; G.push([p.x + nx, p.y + ny]); D.push([p.x - nx, p.y - ny]); }); const Mi = G.map((p, i) => [lerp(p[0], D[i][0], .42), lerp(p[1], D[i][1], .42)]); aplat(g, [...G, ...D.slice().reverse()], cc); aplat(g, [...G, ...Mi.slice().reverse()], melange(cc, MAUVE, .42)); const V = A => A.map(p => ({ x: p[0], y: p[1] })); trait(g, V(G), [2, 3.6, 3], NOIR); trait(g, V(D), [2, 3.6, 3], NOIR); };
  const BL = '#e9e6e6';
  bande([X(-44), 104], [X(-40), 160], [40, 280], 20, BL); bande([X(-62), 112], [X(-56), 176], [24, 300], 26, c.col);
  bande([X(42), 104], [X(28), 170], [-70, 300], 20, BL); bande([X(62), 114], [X(46), 188], [-52, 320], 30, c.col); if (c.trim !== c.col) bande([X(80), 124], [X(66), 200], [-22, 330], 9, c.trim);
  if (c.fourrure) { const f = { c: c.fourrure, o: melange(c.fourrure, NOIR, .5), r: melange(c.fourrure, '#c8a888', .45) }; for (let r = 0; r < 2; r++) for (let i = 0; i < 20; i++) { const u = i / 19, x = lerp(-226, 226, u), y = 156 + Math.abs(u - .5) * 74 - 26 * r + (Math.abs(x) < 60 ? 50 : 0); meche(g, x, y - 26, x + R.entre(-10, 10), y + 10, x + (u - .5) * 40 + R.entre(-14, 14), y + R.entre(40, 66), 38, f); } }
  if (c.perles) for (let i = 0; i <= 12; i++) { const u = .12 + i / 12 * (Math.PI - .24), x = Math.cos(u) * 118 * K, y = 138 + Math.sin(u) * 96, r = 17; g.fillStyle = NOIR; g.beginPath(); g.arc(x, y, r + 2.6, 0, TAU); g.fill(); g.fillStyle = c.perles; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = melange(c.perles, NOIR, .5); g.beginPath(); g.arc(x, y, r, .9, 3.6); g.fill(); g.fillStyle = melange(c.perles, '#ffe2c0', .75); g.beginPath(); g.ellipse(x + 5, y - 7, 4.6, 2.6, .6, 0, TAU); g.fill(); }
  if (c.echarpe) {
    const e1 = c.echarpe, e2 = melange(e1, MAUVE, .5), e3 = melange(e1, '#1a0610', .72), eL = melange(e1, '#ffb0a0', .45);
    aplat(g, [[-70, 120], [-130, 128, -178, 96], [-206, 84, -226, 112], [-190, 122, -204, 150], [-150, 176, -66, 168]], e2); aplat(g, [[-72, 146], [-130, 160, -204, 150], [-150, 176, -66, 168]], e3); plume(g, [[-70, 120], [-130, 128, -178, 96], [-206, 84, -226, 112], [-190, 122, -204, 150], [-150, 176, -66, 168]], [2, 4, 2]);
    aplat(g, [[-76, 92], [-40, 136, 14, 142], [58, 134, 72, 92], [98, 118, 82, 152], [40, 196, -30, 184], [-92, 168, -76, 92]], e1); aplat(g, [[-76, 92], [-40, 136, 14, 142], [58, 134, 72, 92], [78, 116, 60, 138], [10, 162, -44, 142], [-78, 124, -76, 92]], e3); aplat(g, [[-80, 134], [-50, 172, 4, 172], [58, 168, 84, 138], [70, 168, 30, 184], [-40, 194, -80, 134]], e2); aplat(g, [[-58, 138], [-20, 162, 24, 160], [-16, 170, -52, 150]], eL);
    plume(g, [[-76, 92], [-40, 136, 14, 142], [58, 134, 72, 92]], [2, 4, 2]); plume(g, [[-76, 92], [-92, 168, -30, 184], [40, 196, 82, 152], [98, 118, 72, 92]], [2, 4.6, 2]); plume(g, [[-70, 130], [-30, 168, 40, 162]], [.4, 3, .4]); plume(g, [[78, 122], [50, 154, 8, 158]], [.4, 2.6, .4]); hachures(g, -56, 160, .5, 4, 20, 5, e3);
    aplat(g, [[54, 168], [92, 210, 76, 270], [128, 270], [134, 196, 86, 148]], e1); aplat(g, [[54, 168], [92, 210, 76, 270], [98, 270], [104, 208, 70, 160]], e2); plume(g, [[54, 168], [92, 210, 76, 270]], [1, 4, 3]); plume(g, [[86, 148], [134, 196, 128, 270]], [1, 4, 3]);
  }

  penche();
  /* ---------------- oreille */
  if (!/casque|long|demon/.test(st)) { aplat(g, [[-72, -22], [-98, -44, -98, -8], [-94, 26, -70, 34]], P2); aplat(g, [[-74, -14], [-90, -28, -90, -4], [-86, 14, -74, 20]], P4); plume(g, [[-72, -22], [-98, -44, -98, -8], [-94, 26, -70, 34]], [2, 3.4, 1.6]); plume(g, [[-80, 2], [-88, 6, -80, 18]], [.4, 2, .4]); }

  /* ---------------- visage */
  const F = VISAGES[c.f]; if (st !== 'chauve') aplat(g, [[-76, -60], [-70, -118], [60, -118], [70, -66]], P3); aplat(g, F, P1); g.save(); g.clip();
  lavis(g, 30, 14, 62, 46, melange(P1, '#ff9a7a', .5), .4); lavis(g, 34, -56, 44, 26, PL, .5);
  /* pan d'ombre du côté gauche, taillé au couteau */
  aplat(g, [[-90, -90], [-44, -90], [-60, -40], [-50, -14], [-62, 10], [-46, 30], [-52, 52], [-30, 74], [-24, 96], [0, 112], [20, 108], [14, 134], [-90, 134]], P2);
  aplat(g, [[-90, -60], [-66, -50], [-70, 0], [-64, 34], [-52, 66], [-26, 98], [4, 120], [4, 134], [-90, 134]], P3);
  aplat(g, [[22, 134], [28, 104], [48, 82], [60, 48], [90, 40], [90, 134]], P2);
  /* ombre portée des cheveux */
  if (st !== 'chauve') aplat(g, /couronne|toupet|epingles|casque/.test(st) ? [[-90, -100], [-72, -10], [-58, -46], [-40, -62, 0, -64], [44, -64, 58, -46], [64, -24], [80, -20], [80, -100]] : [[-90, -100], [-72, -4], [-62, -30], [-50, 4], [-40, -44], [-26, -18], [-20, -50], [-6, -54], [0, -30], [10, -58], [32, -50], [42, -26], [50, -52], [62, -8], [80, -10], [80, -100]], P2);
  if (st !== 'chauve') aplat(g, [[-90, -100], [-66, -46], [-40, -66], [-10, -70], [30, -72], [80, -62], [80, -100]], P3);
  /* creux des joues, orbites */
  if (!fem) { aplat(g, [[-60, 26], [-34, 34], [-14, 62], [-24, 70], [-42, 52]], P2); if (c.f === 'vieux' || c.f === 'dur') aplat(g, [[-54, 36], [-34, 42], [-24, 74], [-40, 66]], P3); aplat(g, [[66, 26], [56, 36], [50, 60], [60, 56]], P2); }
  const orb = c.fard ? melange(P2, c.fard, .5) : P2; aplat(g, [[-62, -22], [-34, -34], [4, -20], [8, 0], [-8, 10], [-34, 13], [-58, 4]], orb); aplat(g, [[20, -20], [44, -32], [66, -20], [64, 2], [44, 11], [24, 6]], orb);
  if (!fem || vieux) { aplat(g, [[-52, 9], [-30, 15], [-8, 7], [-20, 21], [-40, 21]], P3); aplat(g, [[26, 8], [44, 13], [60, 5], [50, 19], [34, 18]], P3); }
  hachures(g, -73, 22, .5, 6, 20, 6, P4, 1.7); hachures(g, 47, 86, 2.7, 4, 12, -5, P4, 1.4);
  /* nez : arête éclairée, flanc sombre, dessous */
  g.save(); if (fem) { g.translate(20, 8); g.scale(.74, .9); g.translate(-20, -8); } aplat(g, [[4, -18], [14, -14], [18, 14], [8, 40], [2, 34], [10, 12]], fem ? melange(P1, P2, .6) : P2); aplat(g, [[17, -20], [24, -14], [33, 30], [28, 38], [22, 18]], PL); aplat(g, [[2, 42], [12, 36], [24, 44], [35, 38], [30, 52], [12, 54]], fem ? P2 : P3); g.restore();
  aplat(g, [[-54, 14], [-34, 24], [-40, 32], [-58, 24]], melange(P1, PL, .5));
  aplat(g, [[2, 92], [20, 88], [34, 91], [26, 97], [8, 98]], P2);
  if (c.sale) { g.globalAlpha = .5; aplat(g, [[-46, 34], [-22, 40], [-30, 50], [-44, 46]], P4); aplat(g, [[44, 40], [58, 34], [54, 46]], P4); g.globalAlpha = 1; }
  g.restore();
  const ct = trace(F); trait(g, ct, [2.4, 5, 2.4], NOIR);

  /* traits du nez */
  g.save(); if (fem) { g.translate(20, 8); g.scale(.74, .9); g.translate(-20, -8); }
  plume(g, [[3, 40], [-3, 46], [4, 52]], [.6, 2.6, .5]); plume(g, [[8, 51], [18, 50], [26, 54]], [.4, 2.8, .6]); plume(g, [[25, -6], [35, 30], [36, 40], [29, 48]], [.3, 2.2, .6], bo > .5 || !fem ? NOIR : P4); if (!fem) plume(g, [[3, -12], [8, 2]], [.3, 1.8, .3], P4); g.restore();

  /* ---------------- yeux */
  const yeux = (cx, cy, w, s) => {
    const op = clamp(oeil, .04, 1.3) * (c.doux || 1), Hh = (fem ? 13 : 9.2) * op, xi = cx - s * w / 2, xo = cx + s * w / 2, yi = cy + 4, yo = cy - 4 - bi * 1.6, p = (a, b) => [xi + s * w * a, b];
    if (op < .2) { const fl = bc > .5 ? -7 : 7; plume(g, [[xi, yi], [cx, cy + fl + 4, xo, yo + 5]], [1.6, 5, 2]); plume(g, [[xo, yo + 5], [xo + s * 9, yo + (bc > .5 ? 7 : 1)]], [2.6, 1.6, .3]); if (fem) plume(g, [p(.7, cy + 6), [xo + s * 4, yo + 13]], [2, 1.4, .2]); return; }
    const haut = [p(.3, cy - Hh), p(.72, cy - Hh * .86)], bas = [p(.74, cy + Hh * .5 + 2), p(.34, cy + Hh * .46 + 3)];
    g.save(); aplat(g, [[xi, yi], ...haut, [xo, yo], ...bas], '#ddd5de'); g.clip();
    const r = (fem ? 9.8 : 7.6) * (humeur === 'surpris' || humeur === 'cri' ? .82 : 1), ix = cx + 2.4 * (o.regardX ?? 1), iy = cy - Hh * .2; g.fillStyle = NOIR; g.beginPath(); g.ellipse(ix, iy, r * .92, r * 1.08, 0, 0, TAU); g.fill();
    const d = g.createLinearGradient(0, iy - r, 0, iy + r); d.addColorStop(0, melange(c.iris, NOIR, .7)); d.addColorStop(.55, c.iris); d.addColorStop(1, melange(c.iris, '#ffffff', .5)); g.fillStyle = d; g.beginPath(); g.ellipse(ix, iy, r * .72, r * .88, 0, 0, TAU); g.fill(); g.fillStyle = NOIR; g.beginPath(); g.ellipse(ix, iy, r * .3, r * .42, 0, 0, TAU); g.fill();
    aplat(g, [[xi, yi - 14], p(.3, cy - Hh - 9), p(.72, cy - Hh - 9), [xo + s * 6, yo - 9], [xo, yo + 2.4], p(.72, cy - Hh * .5), p(.3, cy - Hh * .56), [xi, yi]], 'rgba(48,26,58,.55)');
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix + r * .34, iy - r * .26, r * .22, r * .28, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(ix - r * .3, iy + r * .4, r * .12, 0, TAU); g.fill(); g.restore();
    /* paupière : un trait noir taillé, qui s'épaissit vers la tempe */
    const e = fem ? 5.4 : 4.6; aplat(g, [[xi - s * 3, yi + 2.4], p(.3, cy - Hh - 2), p(.72, cy - Hh * .9 - e), [xo + s * (fem ? 14 : 9), yo - (fem ? 7 : 4)], [xo + s * 1, yo + 2.4], p(.72, cy - Hh * .72 + .6), p(.3, cy - Hh + 1)], NOIR);
    if (fem) { plume(g, [[xo - s * 2, yo - 2], [xo + s * 11, yo - 14]], [2.6, 1.8, .2]); plume(g, [[xo - s * 9, yo - 5], [xo + s * 1, yo - 17]], [2.2, 1.5, .2]); }
    plume(g, [p(.28, cy + Hh * .5 + 4), p(.7, cy + Hh * .56 + 3), [xo, yo + 3]], [.4, 2, 1.6], fem ? P4 : NOIR); plume(g, [p(.08, yi - Hh - 5), p(.42, cy - Hh - 8), p(1, yo - 8)], [.3, 1.8, .4], P4);
    if (!fem || vieux) { plume(g, [p(.2, cy + Hh * .5 + 11), p(.55, cy + Hh * .5 + 13), p(.85, cy + 8)], [.3, 1.7, .3], P4); if (bi > .6) hachures(g, cx - s * 4, cy + 17, 1.5, 4, 6, s * 4, P4, 1.2); }
  };
  yeux(-31, -4, fem ? 47 : 45, -1); yeux(42, -5, fem ? 38 : 36, 1);

  /* ---------------- sourcils en flamme */
  const cs = st === 'chauve' && !c.longsSourcils ? NOIR : clairC ? melange(c.chev, '#4c5070', .3) : NOIR, sq = (cx, w, s) => {
    const xi = cx - s * w / 2, y = -23 - (oeil > 1.05 ? 7 : 0) - (fem ? 3 : 0), e = (fem ? 5 : 10) * (c.sc || 1), yi = y + bi * 7.5, L = w * 1.16, p = (a, b) => [xi + s * L * a, b];
    const T = [p(-.1, yi + 3), p(.02, yi - e * .62), p(.16, yi - e * .98 - bi * 2), p(.44, y - e * 1.02 - bi * 1), p(.74, y - e * 1.1 - bi * 6), p(1.06, y - 3 - bi * 10 + (bi < 0 ? 5 : 0)), p(.86, y - 1 - bi * 5), p(.93, y + 3 - bi * 5), p(.66, y - 1 - bi * 3), p(.3, y + 1 + bi * 2)];
    if (fem) T.splice(6, 2); aplat(g, T, cs); if (clairC) { g.lineWidth = 1.4; g.strokeStyle = NOIR; g.stroke(); }
    if (!fem) { plume(g, [p(.5, y - e * .8), p(.72, y - e * 1.5 - bi * 5)], [3, 2, .2], cs); }
    if (c.longsSourcils) for (let i = 0; i < 4; i++) meche(g, ...p(.5 + i * .14, y - 6), ...p(1.15 + i * .06, y + 6 + i * 6), ...p(1.06 + i * .07, y + 62 + i * 14), 13, ton, { l: 1.6 });
  };
  sq(-31, 46, -1); sq(42, 36, 1);
  if (bi > .6) { plume(g, [[4, -40], [9, -28], [7, -18]], [.3, 2.4, .4], P4); plume(g, [[17, -40], [15, -28], [18, -20]], [.3, 2, .4], P4); if (bi > 1) hachures(g, 4, -50, 1.4, 3, 9, -6, P4, 1.4); }

  /* ---------------- bouche */
  const by = 74, lv = c.levres;
  if (bo > .1) {
    const h = 25 * bo + 5, gA = [-10 - bc * 4, by - bc * 5], dA = [46 + bc * 3, by - 3 - bc * 5], T = [gA, [16, by - 6 + bc * 7], dA, [40, by + h * .7], [24, by + h], [6, by + h * .92]];
    aplat(g, T, '#3b0f18'); g.save(); g.clip(); aplat(g, [[-20, by - 14], [60, by - 14], [56, by + 4 + bo * 4], [18, by + 6 + bo * 5 + bc * 5], [-16, by + 4 + bo * 4]], '#f4eef0'); aplat(g, [[-20, by - 14], [4, by - 14], [2, by + 12], [-20, by + 12]], 'rgba(60,40,80,.4)'); if (bo > .5) { aplat(g, [[2, by + h], [10, by + h * .62, 24, by + h * .6], [38, by + h * .7, 42, by + h]], '#a83a44'); if (humeur !== 'surpris') aplat(g, [[4, by + h + 4], [8, by + h - 6], [36, by + h - 7], [40, by + h + 4]], '#ded4da'); } for (const x of [6, 18, 30]) plume(g, [[x, by - 8], [x, by + 3 + bo * 4 + bc * 3]], [.8, 1, .3], 'rgba(60,40,70,.5)'); g.restore();
    if (lv) { aplat(g, [gA, [8, by - 11], [18, by - 8], [28, by - 12], dA, [17, by - 4 + bc * 7]], lv); aplat(g, [[6, by + h * .9], [24, by + h * .98], [40, by + h * .7], [32, by + h + 8], [12, by + h + 8]], lv); } trait(g, trace([...T, gA]), [2.6, 3, 2.6], NOIR); if (!fem) { plume(g, [[-14, by - 14 - bc * 3], [-22, by + 4], [-14, by + 20]], [.4, 2.6, .4], P4); plume(g, [[50, by - 14], [57, by + 2], [50, by + 18]], [.4, 2.2, .4], P4); }
  } else {
    const gA = [-10 - bc * 5, by - bc * 7], dA = [44 + bc * 4, by - 2 - bc * 7], mi = [18, by + 1 + bc * 4];
    if (lv) { aplat(g, [gA, [8, by - 9], [18, by - 6], [28, by - 10], dA, mi], lv); aplat(g, [[-4, by + 1], mi, [40, by - 1], [30, by + 12], [10, by + 13]], melange(lv, P1, .18)); aplat(g, [[14, by + 5], [30, by + 4], [26, by + 8], [16, by + 8]], melange(lv, '#ffffff', .6)); }
    else aplat(g, [[-2, by + 3], [18, by + 5 + bc * 3], [38, by + 2], [28, by + 9], [8, by + 10]], P2);
    trait(g, trace([gA, [8, by - 1 + bc * 2], mi, [30, by - 2 + bc * 2], dA]), [1.4, 3.6, 1.2], NOIR); if (!lv) plume(g, [[6, by + 13], [18, by + 15], [30, by + 12]], [.3, 2.2, .3], P4); if (Math.abs(bc) > .4) { plume(g, [[gA[0] - 4, gA[1] - 6], [gA[0] - 6, gA[1] + 4]], [.4, 2, .4], P4); plume(g, [[dA[0] + 3, dA[1] - 6], [dA[0] + 5, dA[1] + 3]], [.4, 2, .4], P4); }
  }

  /* ---------------- signes */
  if (c.rides) { g.save(); g.globalAlpha = c.rides; for (const t of [[[0, 48], [-18, 66], [-20, 88]], [[40, 46], [54, 62], [52, 82]], [[-34, -60], [-6, -57], [24, -62]], [[-26, -49], [0, -47], [34, -51]], [[-60, 8], [-68, 14]], [[-59, 2], [-69, 2]], [[-48, 24], [-30, 29], [-14, 21]], [[30, 22], [46, 26], [60, 16]]]) plume(g, t, [.3, 2.2, .3], P4); g.restore(); }
  if (c.balafre) { const t = c.balafre === 'oeil' ? [[-52, -58], [-34, -12], [-40, 46]] : [[14, -92], [34, -54], [58, -34]]; plume(g, t, [2, 8, 1.4], P4); plume(g, t.map(p => [p[0] + 1.6, p[1]]), [.6, 3.2, .4], melange(P1, '#d88a78', .5)); for (const u of [.3, .5, .7]) { const T = trace(t), p = T[Math.floor(u * T.length)]; plume(g, [[p.x - 8, p.y + 2], [p.x + 8, p.y - 2]], [.4, 1.8, .4], P4); } }
  if (c.brulure) { g.save(); aplat(g, F); g.clip(); aplat(g, [[-90, -30], [-60, -26], [-52, -8], [-64, 10], [-44, 26], [-58, 50], [-90, 60]], melange(P3, '#8a2f2c', .5)); for (let i = 0; i < 9; i++) plume(g, [[-78 + R() * 26, -26 + i * 9], [-70 + R() * 26, -20 + i * 9]], [.5, 2.4, .4], P4); g.restore(); }
  if (c.masque) { const mq = c.masque; aplat(g, [[-84, 14], [-40, 28], [6, 20], [32, 22], [80, 8], [68, 60], [46, 100], [16, 132], [-28, 114], [-66, 74]], mq); aplat(g, [[-84, 14], [-50, 26], [-34, 60], [-8, 128], [-28, 114], [-66, 74]], melange(mq, NOIR, .6)); aplat(g, [[24, 24], [44, 20], [38, 60], [22, 100], [28, 56]], melange(mq, '#c890a0', .3)); for (const t of [[[-80, 26], [-30, 48], [22, 38]], [[-72, 52], [-26, 72], [20, 58]], [[-56, 84], [-20, 94], [18, 78]], [[70, 24], [48, 40], [30, 40]], [[62, 56], [42, 64], [26, 60]]]) plume(g, t, [.5, 3, .4]); trait(g, trace([[-84, 14], [-40, 28], [6, 20], [32, 22], [80, 8], [68, 60], [46, 100], [16, 132], [-28, 114], [-66, 74], [-84, 14]]), [3, 4.6, 3], NOIR); }

  /* ---------------- barbe */
  if (c.barbe === 'fournie') {
    aplat(g, [[-88, -20], [-76, 20], [-52, 44], [-28, 50], [-8, 62], [18, 58], [44, 62], [56, 46], [70, 20], [80, -16], [88, 40], [72, 110], [20, 150], [-40, 132], [-84, 80]], ton.o); aplat(g, [[-6, 66], [18, 62], [42, 66], [36, 90], [4, 92]], P3); aplat(g, [[2, 78], [18, 74], [34, 77], [28, 88], [8, 89]], '#6a2a28'); plume(g, [[-2, 77], [18, 74], [38, 76]], [1.4, 3.8, 1.2]);
    for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, j = i >> 1; M(s * 74 + (s > 0 ? -4 : 0), -8 + j * 18, s * (110 + j * 4), 10 + j * 22, s * (150 - j * 12) + 4, -2 + j * 38, 34, { racine: .2 }); }
    for (let i = 0; i < 13; i++) { const u = i / 12, x = lerp(-66, 64, u), e = Math.sin(u * Math.PI); M(x, 56 + e * 38, x * .92 + R.entre(-8, 8), 118 + e * 14, x * .74 + 8 + R.entre(-10, 10), 146 + e * 40 + R() * 14, 32, { racine: .15 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) M(18 - s * 5, 58 + i * 2, 18 + s * 36, 52 + i * 6, 18 + s * (72 - i * 12), 80 + i * 12, 18, { racine: .5 });
  } else if (c.barbe) {
    const lg = c.barbe === 'longue' ? 176 : c.barbe === 'fine' ? 132 : 46, n = c.barbe === 'courte' ? 7 : 11;
    if (c.barbe !== 'fine') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) M(s * 66 + (s > 0 ? -4 : 2), 20 + i * 18, s * (72 - i * 7), 60 + i * 20, s * (56 - i * 10) + 8, 92 + i * 14 + lg * .25, 19, { l: 1.6, racine: .1 });
    for (let i = 0; i < n; i++) { const u = (i * 5 % n) / (n - 1), x = lerp(-22, 50, u), e = Math.sin(u * Math.PI); M(lerp(x, 16, .25), 90 + e * 9, lerp(x, 16, .1) + R.entre(-7, 7), 120 + lg * .4, lerp(x, 14, .7) + R.entre(-9, 9), 108 + lg * (.62 + .38 * e), c.barbe === 'fine' ? 16 : 25, { s: .3, l: 1.8, racine: .12 }); }
    for (const s of [-1, 1]) { M(20 + s * 3, 58, 20 + s * 30, 58, 18 + s * 38, 78 + lg * .24, 13, { racine: .9, l: 1.7 }); M(20 + s * 2, 60, 20 + s * 22, 63, 18 + s * 30, 72 + lg * .14, 9, { l: 1.4 }); }
  }

  /* ---------------- cheveux de devant */
  const calotte = (h = 0) => { aplat(g, [[-80, 12], [-104, -40, -90, -96], [-66, -150 - h, 2, -153 - h], [70, -150 - h, 86, -92], [94, -50, 74, -14], [70, -56], [44, -78], [0, -84], [-42, -74], [-66, -46], [-72, 8]], ton.c); trait(g, trace([[-80, 12], [-104, -40, -90, -96], [-66, -150 - h, 2, -153 - h], [70, -150 - h, 86, -92], [94, -50, 74, -14]]), [2.6, 5, 2.4], NOIR); };
  /* reflet du crâne : éclats taillés, en dents de scie */
  const eclat = (L, k = 1) => { for (const [x, y, x2, y2, w] of L) plume(g, [[x, y], [(x + x2) / 2 + 2, (y + y2) / 2 - 2], [x2, y2]], [.3, w * k, .3], c.refl); };
  const E0 = [[-52, -132, -62, -98, 5], [-40, -138, -46, -108, 7], [-28, -142, -30, -112, 5], [-14, -143, -12, -118, 8], [2, -143, 4, -114, 5], [18, -141, 22, -110, 7], [34, -137, 40, -112, 5], [50, -128, 58, -100, 6]];
  if (st === 'heros') {
    calotte(); aplat(g, [[-80, -112], [-78, -150, -44, -152], [-30, -140], [-52, -98]], ton.c); aplat(g, [[-86, -118], [-66, -152], [-50, -146], [-68, -106]], c.trim); plume(g, [[-86, -118], [-66, -152], [-50, -146], [-68, -106], [-86, -118]], [2, 3, 2]); eclat(E0);
    for (const q of [[-10, -140, -74, -90, -76, 18, 34], [-6, -142, -58, -84, -44, -22, 34], [0, -142, -26, -86, -20, -8, 32], [6, -142, 4, -84, 14, -36, 26], [12, -142, 46, -90, 34, -18, 32], [18, -140, 72, -92, 70, 6, 30], [22, -138, 92, -80, 92, 46, 24], [-26, -132, -98, -60, -92, 52, 28]]) M(...q, { s: .25 });
  } else if (st === 'long') {
    calotte(); eclat(E0);
    for (const q of [[4, -146, -78, -96, -72, 24, 40], [6, -146, -44, -100, -46, -30, 30], [10, -146, -8, -92, -14, -36, 26], [14, -146, 46, -100, 44, -30, 28], [16, -146, 84, -92, 74, 22, 36], [-60, -96, -112, 40, -84, 196, 40], [70, -90, 104, 40, 78, 180, 34], [-76, -40, -120, 70, -124, 160, 20], [80, -40, 114, 60, 120, 150, 18]]) M(...q, { s: .2 });
  } else if (st === 'demon') {
    calotte(6); eclat(E0);
    for (const q of [[8, -150, -92, -104, -84, 40, 44], [8, -150, -54, -92, -52, -4, 36], [10, -150, -18, -92, -28, 2, 28], [14, -150, 24, -96, 6, -24, 22], [16, -150, 60, -100, 52, -14, 34], [16, -150, 100, -96, 84, 34, 40], [-66, -100, -124, 30, -96, 190, 46], [74, -96, 122, 30, 92, 190, 42], [-80, -70, -150, 0, -146, 110, 24], [84, -70, 146, -10, 150, 100, 22]]) M(...q, { s: .3 });
  } else if (st === 'sauvage' || st === 'hirsute') {
    calotte(); eclat(E0); const n = 11; for (let j = 0; j < n; j++) { const i = (j * 5) % n, u = i / (n - 1), x = lerp(-88, 90, u), b = Math.abs(u - .5) * 2; M(lerp(-20, 26, u), -144, x * .96, -112, x * (st === 'sauvage' ? .98 : 1.02) + R.entre(-8, 8), -34 + b * b * 62 + R.entre(-10, 10), 38, { s: .3 }); }
    for (const [x, y, cx, cy, w] of [[-34, -206, -30, -170, 26], [10, -214, -4, -176, 28], [50, -200, 26, -172, 24], [-86, -186, -60, -166, 26], [92, -170, 66, -160, 24]]) M(cx * .6, -136, cx, cy, x, y, w);
    if (c.bandeau) { const b = c.bandeau; aplat(g, [[-92, -60], [-40, -94, 20, -92], [66, -90, 84, -66], [84, -42], [60, -68, 14, -68], [-46, -70, -88, -32]], b); aplat(g, [[-92, -60], [-70, -76], [-62, -50], [-88, -32]], melange(b, MAUVE, .55)); aplat(g, [[-10, -90], [40, -90], [44, -80], [-8, -80]], melange(b, '#ffffff', .4)); trait(g, trace([[-92, -60], [-40, -94, 20, -92], [66, -90, 84, -66]]), 3.4, NOIR); trait(g, trace([[-88, -32], [-46, -70, 14, -68], [60, -68, 84, -42]]), 3.4, NOIR); const tb = { c: b, o: melange(b, NOIR, .45), r: melange(b, '#ffffff', .4) }; meche(g, -84, -46, -140, -50, -176, 20, 24, tb, { s: .5 }); meche(g, -84, -42, -124, -10, -128, 70, 20, tb, { s: .5 }); for (const q of [[-20, -96, -50, -66, -42, -28, 20], [16, -98, 10, -70, 20, -34, 18], [44, -96, 60, -68, 54, -30, 18]]) M(...q); }
  } else if (st === 'epingles') {
    aplat(g, [[-70, -118], [-130, -150, -92, -190], [-30, -226, 26, -186], [58, -156, 20, -128]], ton.c); for (const q of [[-84, -130, -110, -196, -20, -204, 34], [-60, -124, -70, -190, 16, -184, 32], [10, -140, 40, -180, -50, -196, 30], [-40, -128, -20, -170, 34, -158, 26]]) M(...q, { racine: .9 }); trait(g, trace([[-70, -118], [-130, -150, -92, -190], [-30, -226, 26, -186], [58, -156, 20, -128]]), [2.4, 5, 2.4], NOIR);
    calotte(-6); eclat(E0.map(q => [q[0], q[1] + 6, q[2], q[3] + 6, q[4]])); for (const q of [[14, -146, -58, -112, -78, -4, 42], [14, -146, -40, -104, -58, -34, 28], [16, -146, 66, -110, 76, -8, 38], [16, -146, 48, -108, 58, -42, 24], [-70, -50, -98, 40, -80, 150, 24], [72, -50, 92, 30, 82, 132, 20], [-8, -122, -42, -60, -22, 18, 11]]) M(...q, { s: .3 });
    const ep = (x1, y1, x2, y2) => { trait(g, [{ x: x1, y: y1 }, { x: x2, y: y2 }], 8, NOIR); trait(g, [{ x: x1, y: y1 }, { x: x2, y: y2 }], 4.4, c.trim); trait(g, [{ x: x1, y: y1 - 1.4 }, { x: x2, y: y2 - 1.4 }], 1.4, melange(c.trim, '#ffffff', .6)); for (let i = 0; i < 5; i++) { const a = -2.6 + i * .6 + Math.atan2(y1 - y2, x1 - x2) + 1.4; aplat(g, [[x1, y1], [x1 + Math.cos(a - .25) * 14, y1 + Math.sin(a - .25) * 14], [x1 + Math.cos(a) * 24, y1 + Math.sin(a) * 24], [x1 + Math.cos(a + .25) * 14, y1 + Math.sin(a + .25) * 14]], c.trim); g.lineWidth = 2.2; g.strokeStyle = NOIR; g.stroke(); } g.fillStyle = c.levres || SANG; g.beginPath(); g.arc(x1, y1, 5.4, 0, TAU); g.fill(); g.stroke(); };
    ep(-150, -196, -30, -146); ep(-148, -150, -20, -160); ep(84, -200, 0, -150); for (let i = 0; i < 4; i++) { g.fillStyle = c.trim; g.strokeStyle = NOIR; g.lineWidth = 1.8; g.beginPath(); g.ellipse(-152 + i * 1.4, -124 + i * 15, 3.6, 6, 0, 0, TAU); g.fill(); g.stroke(); }
  } else if (st === 'couronne' || st === 'toupet') {
    const T0 = st === 'toupet' ? -8 : 0; aplat(g, [[-42, -140], [-66, -196, -8, -204], [50, -200, 30, -142]], ton.c); for (const q of [[-34, -138, -58, -180, -4, -204, 28], [22, -138, 44, -176, 0, -206, 30], [-8, -136, -14, -170, 6, -204, 28]]) M(...q, { racine: 1 });
    if (st === 'toupet') { for (const [x, y, cx, cy] of [[-54, -232, -26, -210], [-10, -246, -8, -216], [36, -230, 16, -212]]) M(-4, -184, cx, cy, x, y, 24); }
    calotte(T0); eclat(E0, 1.1); for (const q of [[2, -148, -72, -118, -80, -8, 44], [4, -148, -48, -112, -64, -40, 28], [8, -148, 74, -118, 78, -10, 42], [8, -148, 48, -112, 64, -42, 26], ...(st === 'couronne' ? [[-72, -46, -100, 50, -84, 178, 26], [74, -46, 98, 40, 84, 160, 22], [-4, -126, -36, -70, -24, 2, 11], [18, -128, 40, -80, 30, -28, 9]] : [[-74, -40, -98, 10, -92, 70, 15], [-2, -126, -30, -84, -30, -40, 9], [76, -44, 92, 0, 86, 50, 12]])]) M(...q, { s: .2 });
    if (c.couronne) { const q = c.couronne, q2 = melange(q, MAUVE, .55), q3 = melange(q, '#ffffff', .75); trait(g, trace([[-110, -178], [90, -190]]), 9, NOIR); trait(g, trace([[-110, -178], [90, -190]]), 4.6, q); for (const [x, y] of [[-112, -178], [92, -190]]) { aplat(g, [[x - 11, y], [x, y - 11], [x + 11, y], [x, y + 11]], q); g.lineWidth = 3; g.strokeStyle = NOIR; g.stroke(); }
      const Q = [[-50, -140], [-62, -186], [-44, -178], [-38, -214], [-20, -190], [-8, -240], [8, -190], [26, -216], [30, -180], [46, -188], [38, -142], [-6, -154, -50, -140]]; aplat(g, Q, q); aplat(g, [[-50, -140], [-62, -186], [-44, -178], [-38, -214], [-26, -198], [-30, -170], [-14, -148]], q2); aplat(g, [[-8, -236], [4, -190], [2, -160], [-8, -164]], q3); aplat(g, [[26, -210], [28, -178], [20, -152], [14, -170]], q3); g.save(); aplat(g, Q); g.clip(); plume(g, [[-52, -152], [-6, -166, 44, -154]], [2, 3, 2], q2); plume(g, [[-8, -230], [-8, -190]], [.4, 2.4, .4], q2); plume(g, [[-36, -206], [-30, -168]], [.4, 2, .4], q2); plume(g, [[24, -208], [20, -168]], [.4, 2, .4], q2); g.restore(); trait(g, trace([...Q, Q[0]]), 4, NOIR); g.fillStyle = c.gemme || SANG; g.beginPath(); g.ellipse(-6, -174, 8, 11, 0, 0, TAU); g.fill(); g.lineWidth = 3; g.strokeStyle = NOIR; g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-3, -179, 2.4, 3.4, .4, 0, TAU); g.fill(); }
    else { aplat(g, [[-36, -172], [-4, -182], [28, -174], [26, -160], [-4, -168], [-34, -158]], c.trim); trait(g, trace([[-36, -172], [-4, -182], [28, -174], [26, -160], [-4, -168], [-34, -158], [-36, -172]]), 3, NOIR); }
  } else if (st === 'chauve') {
    const T = [[-78, -10], [-98, -80, -66, -118], [-34, -150, 4, -150], [58, -148, 76, -104], [86, -64, 72, -20], [66, -60], [40, -70], [-40, -70], [-70, -50]]; aplat(g, T, P1); g.save(); aplat(g, T); g.clip(); aplat(g, [[-110, -160], [-40, -160], [-62, -110], [-54, -76], [-66, -40], [-110, 0]], P2); aplat(g, [[-110, -130], [-80, -116], [-78, -60], [-110, 0]], P3); lavis(g, 34, -100, 40, 26, '#ffffff', .55); aplat(g, [[20, -122], [44, -118], [56, -100], [40, -108]], '#fff8ee'); aplat(g, [[62, -110], [68, -96], [66, -90], [60, -100]], '#fff8ee'); g.restore(); trait(g, trace([[-78, -10], [-98, -80, -66, -118], [-34, -150, 4, -150], [58, -148, 76, -104], [86, -64, 72, -20]]), [3, 5.4, 2.6], NOIR);
    for (const [x, y] of [[-6, -116], [14, -117], [33, -112], [-2, -101], [16, -102], [34, -98]]) { g.fillStyle = P4; g.beginPath(); g.ellipse(x, y, 4.6, 3.4, 0, 0, TAU); g.fill(); } hachures(g, -80, -70, .3, 6, 18, 7, P4, 1.7); if (bi > .6) for (const t of [[[-40, -62], [-6, -56], [30, -64]], [[-30, -74], [-2, -69], [28, -76]]]) plume(g, t, [.3, 2.4, .3], P4);
  } else if (st === 'casque') {
    const a = '#56535c', a2 = melange(a, NOIR, .6), a3 = melange(a, '#ffffff', .5); for (const s of [-1, 1]) { aplat(g, [[s * 66, -60], [s * 100, -50], [s * 104, 40], [s * 76, 74], [s * 72, 10]], s < 0 ? a2 : a); trait(g, trace([[s * 66, -60], [s * 100, -50], [s * 104, 40], [s * 76, 74], [s * 72, 10], [s * 66, -60]]), 3.6, NOIR); for (const y of [-20, 6, 32]) plume(g, [[s * 74, y], [s * 100, y - 4]], [1, 2.4, 1]); }
    const T = [[-100, -48], [-108, -130, -40, -164], [2, -180, 46, -162], [106, -130, 100, -50], [60, -72, 6, -72], [-50, -72, -100, -48]]; aplat(g, T, a); aplat(g, [[-100, -48], [-108, -130, -40, -164], [-14, -172], [-54, -120], [-50, -70]], a2); aplat(g, [[24, -166], [46, -156], [64, -110], [56, -76], [44, -110]], a3); trait(g, trace([...T]), 4.6, NOIR); aplat(g, [[-104, -56], [0, -96, 104, -58], [100, -36], [0, -74, -100, -34]], c.trim); trait(g, trace([[-104, -56], [0, -96, 104, -58], [100, -36], [0, -74, -100, -34], [-104, -56]]), 3.4, NOIR); const tp = { c: c.trim, o: melange(c.trim, NOIR, .5), r: '#f2a08a' }; for (const q of [[0, -170, -60, -240, -130, -150, 34], [0, -170, -40, -250, -100, -200, 28], [4, -170, -90, -200, -150, -90, 28]]) meche(g, ...q, tp, { s: .4 });
  }
  if (c.bijou === 'givre') { const b = '#8fc8ee'; plume(g, [[-66, -70], [0, -96], [66, -72]], [2, 4.4, 2]); plume(g, [[-62, -70], [0, -95], [62, -72]], [1, 2.2, 1], '#eaf6ff'); for (const [x, y, r] of [[2, -92, 17], [-26, -86, 10], [30, -86, 10]]) { aplat(g, [[x, y - r * .5], [x + r * .42, y + r * .3], [x, y + r * 1.4], [x - r * .42, y + r * .3]], b); aplat(g, [[x, y - r * .5], [x + r * .42, y + r * .3], [x, y + r * 1.4]], '#f2fbff'); g.lineWidth = 2; g.strokeStyle = NOIR; aplat(g, [[x, y - r * .5], [x + r * .42, y + r * .3], [x, y + r * 1.4], [x - r * .42, y + r * .3]]); g.stroke(); } }
  if (id === 'cheonma') {
    const q = '#b98f22', q2 = '#4a2c18', q3 = '#ffe9a0'; for (const s of [-1, 1]) { const x = s * 46 + 4, H = [[x - s * 14, -126], [x + s * 26, -140, x + s * 50, -164], [x + s * 74, -190, x + s * 52, -224], [x + s * 50, -190, x + s * 24, -172], [x - s * 6, -154, x - s * 14, -126]]; aplat(g, H, q); aplat(g, [[x - s * 14, -126], [x + s * 14, -148, x + s * 36, -168], [x + s * 60, -192, x + s * 52, -224], [x + s * 50, -190, x + s * 24, -172], [x - s * 6, -154, x - s * 14, -126]], s < 0 ? q2 : q3); trait(g, trace([...H, H[0]]), [3, 4.4, 3], NOIR); for (let i = 0; i < 4; i++) plume(g, [[x + s * (i * 11), -146 - i * 9], [x + s * (14 + i * 12), -138 - i * 9]], [.6, 2.4, .6]); }
    plume(g, [[-74, -78], [-20, -92], [6, -62]], 8); plume(g, [[78, -78], [36, -92], [6, -62]], 8); plume(g, [[-72, -78], [-20, -91], [6, -63]], 3.6, q); plume(g, [[76, -78], [36, -91], [6, -63]], 3.6, q3); aplat(g, [[6, -88], [16, -70], [6, -44], [-4, -70]], '#d3202a'); aplat(g, [[6, -88], [16, -70], [6, -44]], '#ff8a7a'); trait(g, trace([[6, -88], [16, -70], [6, -44], [-4, -70], [6, -88]]), 2.8, NOIR);
  }
  g.restore(); return tete;
}

/* Broderies : ce qui distingue une école d'une autre */
function motifs(g, type, X, Y, L, c, R) {
  g.save(); g.fillStyle = g.strokeStyle = c; g.lineWidth = 2.2; g.globalAlpha = .85;
  const P = [[-L * .82, 168], [-L * .98, 232], [-L * .66, 214], [-L * .84, 284], [L * .84, 172], [L * .72, 230], [L * .98, 246], [L * .8, 292]];
  for (const [x, y] of P) {
    const px = X + x, py = Y + y, r = 11;
    if (type === 'nuage') { g.beginPath(); g.arc(px - 8, py, 7, Math.PI * .5, Math.PI * 1.6); g.arc(px + 1, py - 6, 8, Math.PI * 1.1, Math.PI * 1.95); g.arc(px + 11, py, 6, Math.PI * 1.4, Math.PI * .5); g.closePath(); g.stroke(); }
    else if (type === 'givre') { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .2; g.moveTo(px, py); g.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); g.moveTo(px + Math.cos(a) * r * .6 + Math.cos(a + 1) * 4, py + Math.sin(a) * r * .6 + Math.sin(a + 1) * 4); g.lineTo(px + Math.cos(a) * r * .6, py + Math.sin(a) * r * .6); g.lineTo(px + Math.cos(a) * r * .6 + Math.cos(a - 1) * 4, py + Math.sin(a) * r * .6 + Math.sin(a - 1) * 4); } g.stroke(); }
    else if (type === 'feuille') { for (const a of [-.9, .1, 1.1]) trait(g, courbe([{ x: px, y: py }, { x: px + Math.cos(a) * r * .7, y: py + Math.sin(a) * r * .5 }, { x: px + Math.cos(a) * r * 1.5, y: py + Math.sin(a) * r * 1.4 }], 4), [.5, 5, .4]); }
    else if (type === 'flamme') { trait(g, courbe([{ x: px - 7, y: py + 12 }, { x: px + 4, y: py }, { x: px - 3, y: py - 16 }], 5), [1, 8, .4]); trait(g, courbe([{ x: px + 7, y: py + 10 }, { x: px + 10, y: py + 1 }, { x: px + 7, y: py - 8 }], 5), [1, 5, .4]); }
    else if (type === 'fleur') fleur(g, px, py, 9, c, R() * TAU, '#f6f0e2');
    else if (type === 'cercle') { g.beginPath(); g.arc(px, py, 9, 0, TAU); g.moveTo(px + 4, py); g.arc(px, py, 4, 0, TAU); g.stroke(); }
  }
  g.restore();
}

/* L'Encrier : un esprit d'encre, fumée, dents et mauvaise foi */
function peinsEncrier(g, humeur, o) {
  const R = hasard(9), [bi, oeil, bc, bo] = HUMEURS[humeur] || HUMEURS.neutre, t = o.t || 0, ton = { c: '#17111a', o: '#07050a', r: '#6d4a6a' }, tr = { c: '#2a141c', o: '#0c060c', r: '#a83a44' };
  for (let j = 0; j < 19; j++) { const i = (j * 7) % 19, u = i / 18, x = lerp(-112, 116, u), b = Math.abs(u - .5) * 2, w = Math.sin(t * 2 + i) * 6, y = -220 + b * b * 190 + R.entre(-16, 34); meche(g, x * .7, 20 - (1 - b) * 40, x * 1.35 + (i % 2 ? 16 : -14), -60 + b * 30, x * (1.1 + b * .5) + (i % 2 ? -16 : 18) + w, y - b * 30, 74 - b * 22, i % 4 ? ton : tr, { l: 2.6, s: .35 * (1 - b) }); }
  for (const q of [[-30, 60, -150, 130, -120, 270, 90], [30, 60, 130, 150, 80, 280, 90], [0, 60, -20, 160, 20, 290, 110], [-50, 70, -200, 120, -210, 220, 44], [56, 70, 190, 110, 200, 230, 44]]) meche(g, ...q, ton, { l: 3, s: .5 });
  aplat(g, [[-92, -30], [-88, -104, 0, -108], [92, -104, 96, -26], [92, 40], [58, 92], [8, 118], [-46, 96], [-84, 44]], '#120d15'); aplat(g, [[20, -104], [92, -90, 94, -26], [90, 38], [58, 88], [70, 20], [60, -40]], '#33202f'); aplat(g, [[52, -76], [80, -56], [84, -20], [74, -40]], '#8d5a72'); hachures(g, -76, -40, .6, 8, 26, 8, '#4a3242', 2);
  for (const s of [-1, 1]) {
    const cx = 6 + s * 44, h = clamp(oeil, .14, 1.25), E = [[cx - s * 32, 4 + bi * 9], [cx - s * 4, -16 - h * 14 + bi * 3], [cx + s * 36, -28 - bi * 9], [cx + s * 26, -4 + h * 6], [cx, 6 + h * 6]]; g.save(); aplat(g, E, '#ffe7c4'); g.clip(); aplat(g, [[cx - 50, -60], [cx + 50, -60], [cx + s * 40, -24], [cx - s * 32, 0]], 'rgba(200,60,30,.55)'); g.fillStyle = '#d3202a'; g.beginPath(); g.arc(cx + 5, -8, 11, 0, TAU); g.fill(); g.fillStyle = NOIR; g.beginPath(); g.ellipse(cx + 5, -8, 3, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + 9, -13, 2.4, 0, TAU); g.fill(); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; lavis(g, cx, -8, 52, 34, '#c8281e', .45); g.restore();
    aplat(g, [[cx - s * 40, 2 + bi * 10], [cx - s * 4, -30 - h * 12 + bi * 4], [cx + s * 54, -52 - bi * 8], [cx + s * 34, -30 - bi * 8], [cx - s * 4, -18 - h * 14 + bi * 4]], NOIR);
  }
  const m = .42 + bo * .95 + Math.max(0, bc) * .3, B = [[-58, 40 - bc * 18], [6, 50 + bc * 14], [74, 34 - bc * 18], [54, 56 + 34 * m], [8, 62 + 44 * m], [-38, 58 + 34 * m]]; g.save(); aplat(g, B, '#6d1018'); g.clip(); aplat(g, [[-10, 110], [10, 70 + 20 * m, 40, 110]], '#c8323a');
  for (let i = 0; i < 9; i++) { const x = -60 + i * 16, u = Math.abs(i - 4) / 4, y = 46 + bc * (10 - u * 26); for (const [T, c] of [[[[x, y - 20], [x + 17, y - 20], [x + 8, y + 17]], '#fff0d8'], [[[x + 7, 130], [x + 25, 130], [x + 16, 54 + 26 * m - u * 6]], '#e8cdb0']]) { aplat(g, T, c); aplat(g, [T[0], [(T[0][0] + T[1][0]) / 2, T[0][1]], T[2]], 'rgba(90,40,60,.4)'); g.lineWidth = 1.8; g.strokeStyle = NOIR; aplat(g, T); g.stroke(); } } g.restore(); trait(g, trace([...B, B[0]]), 3.4, NOIR);
  g.fillStyle = '#120d15'; for (let i = 0; i < 14; i++) { const a = R() * TAU, d = R.entre(150, 200), r = R.entre(1.5, 6); aplat(g, [[Math.cos(a) * d - r, Math.sin(a) * d], [Math.cos(a) * d, Math.sin(a) * d - r * 1.8], [Math.cos(a) * d + r, Math.sin(a) * d], [Math.cos(a) * d, Math.sin(a) * d + r * 1.2]], '#120d15'); }
}
