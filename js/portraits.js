'use strict';
/* ==========================================================================
   Portraits de dialogue, encrés façon manhwa. Repère : 400 × 470,
   centre du visage en (200,190). Vue de trois quarts, regard vers la droite.
   ========================================================================== */
const NOIR = '#14100e';

const VISAGES = {
  jeune:  [[-44, -34], [-45, 4], [-37, 32], [-17, 58], [5, 74], [16, 72], [33, 42], [42, 14], [39, -6], [42, -26], [34, -60]],
  femme:  [[-42, -34], [-43, 4], [-35, 30], [-15, 54], [7, 69], [15, 67], [31, 38], [40, 12], [37, -6], [40, -26], [33, -60]],
  dur:    [[-46, -34], [-48, 6], [-42, 38], [-19, 66], [4, 79], [21, 77], [38, 47], [45, 16], [41, -6], [45, -26], [35, -60]],
  vieux:  [[-43, -34], [-45, 6], [-33, 36], [-16, 62], [6, 76], [18, 73], [31, 42], [42, 16], [38, -4], [42, -26], [34, -60]],
  large:  [[-50, -34], [-55, 8], [-51, 44], [-26, 72], [4, 81], [28, 77], [46, 48], [50, 14], [44, -8], [47, -28], [36, -60]]
};
/* humeur : [inclinaison sourcils, ouverture yeux, courbe bouche, ouverture bouche] */
const HUMEURS = {
  neutre: [.32, .8, 0, 0], dur: [.8, .68, -.3, 0], colere: [1.25, .82, -.6, .6], sourire: [.05, .74, .8, 0], rire: [-.25, .12, 1, .85],
  surpris: [-.6, 1.2, -.1, .6], triste: [-.7, .62, -.55, 0], clos: [.1, .05, .1, 0], ruse: [.62, .56, .75, 0], cri: [1.2, 1.08, -.3, 1]
};

const PORTRAITS = {
  yun:      { nom: 'Yun', v: 'jeune', peau: '#f7e3cf', omb: '#d9a78c', iris: '#5a2320', chev: '#17110f', refl: '#4d3a38', style: 'heros', habit: '#1d1715', col: '#f6f0e2', trim: '#cf2a27', echarpe: '#d3262a' },
  encrier:  { nom: 'L’Encrier', special: 'encrier' },
  ho:       { nom: 'Maître Ho', v: 'vieux', peau: '#efd2b4', omb: '#c4987a', iris: '#3a302a', chev: '#e9e5db', refl: '#bdb6a8', style: 'chignon', habit: '#6e675c', col: '#efe7d4', trim: '#3a352e', barbe: 'longue', rides: 1, sourcil: 1.3 },
  gyu:      { nom: 'Gyu', v: 'femme', peau: '#ecc7a0', omb: '#bd8763', iris: '#8a4d18', chev: '#3a271b', refl: '#7a5738', style: 'hirsute', habit: '#8a6f4b', col: '#c9b48a', trim: '#c46a1d', trace: '#a8734f', sourcil: 1.25, femme: 1, fard: .22 },
  hyeun:    { nom: 'Frère Hye-un', v: 'large', peau: '#e4b98e', omb: '#b27f56', iris: '#3b2414', chev: '#3a281c', style: 'chauve', habit: '#c08a34', col: '#8a5518', trim: '#5c3210', perles: '#5c2412', sourcil: 1.35, carrure: 1.25 },
  soha:     { nom: 'Tang So-ha', v: 'femme', peau: '#fae6d6', omb: '#dcab98', iris: '#2f6b45', chev: '#1a1216', refl: '#4f3f4a', style: 'epingles', habit: '#1f5a45', col: '#efe6c9', trim: '#c9a227', levres: '#b8323a', femme: 1, fard: .2, motif: 'feuille', motifC: '#2f7a5f' },
  ryeon:    { nom: 'Baek Ryeon', v: 'femme', peau: '#fdf0e8', omb: '#d9bfc4', iris: '#3f87b5', chev: '#eef2f7', refl: '#b9c8d8', style: 'long', habit: '#dbe7f0', col: '#ffffff', trim: '#4a83ab', levres: '#c67a83', femme: 1, contourChev: '#6d8196', fard: .16, motif: 'givre', motifC: '#8fb6cf' },
  namgung:  { nom: 'Namgung Jin', v: 'jeune', peau: '#f8e4d0', omb: '#d6a88e', iris: '#2c4a86', chev: '#17141a', refl: '#45455c', style: 'couronne', habit: '#eaf0f6', col: '#2f4f86', trim: '#9fb4cf', couronne: '#d3dce4', gemme: '#2f4f86', motif: 'nuage', motifC: '#a9bdd6' },
  capitaine:{ nom: 'Lame sans visage', v: 'jeune', peau: '#dcc3aa', omb: '#a98468', iris: '#a01e22', chev: '#15131a', refl: '#3d3a48', style: 'heros', habit: '#2a2630', col: '#8b1e22', trim: '#c22a2a', masque: '#2a1216' },
  sanglier: { nom: 'Go le Sanglier', v: 'large', peau: '#cf9563', omb: '#95603a', iris: '#5a3512', chev: '#1c120c', refl: '#4d3526', style: 'hirsute', habit: '#6b3f28', col: '#4a3120', trim: '#d8b98a', barbe: 'fournie', balafre: 1, sourcil: 1.7, carrure: 1.35, fourrure: '#4a3120' },
  abbe:     { nom: 'L’Abbé Gongmyeong', v: 'vieux', peau: '#e8c39c', omb: '#b98a64', iris: '#3b2a1c', chev: '#f1eee6', style: 'chauve', habit: '#d9a53f', col: '#a3271f', trim: '#a3271f', perles: '#7a4a1c', rides: 1, sourcil: 2.4, sourcilsLongs: 1, barbe: 'courte' },
  matriarche:{ nom: 'La Matriarche Tang', v: 'vieux', peau: '#efd6bf', omb: '#c09a84', iris: '#37542c', chev: '#cfcac6', refl: '#99918f', style: 'epingles', habit: '#33452a', col: '#c9b03a', trim: '#c9b03a', rides: 1, levres: '#8f3138', femme: 1 },
  cheonma:  { nom: 'Hyeol, le Démon Céleste', v: 'dur', peau: '#f1d8c4', omb: '#b98d7e', iris: '#d5202a', chev: '#0f0b0d', refl: '#4a2329', style: 'long', habit: '#191216', col: '#b01e26', trim: '#c9a227', sourcil: 1.25, carrure: 1.12, motif: 'flamme', motifC: '#7d1a20' },
  ju:       { nom: 'Ju Cheon-hak', v: 'vieux', peau: '#f7e4d2', omb: '#d3b09a', iris: '#8a8f96', chev: '#f3f0e8', refl: '#cdc7ba', style: 'couronne', habit: '#fdfaf3', col: '#e3d9bf', trim: '#c9a227', barbe: 'fine', rides: .5, couronne: '#d2ab33', contourChev: '#8d8574', motif: 'nuage', motifC: '#dccf9f' },
  garde:    { nom: 'Garde', v: 'dur', peau: '#ddb68f', omb: '#a97f5c', iris: '#2d2420', chev: '#1f1916', refl: '#4a403a', style: 'casque', habit: '#5b6b74', col: '#2f3b43', trim: '#b23a2a' },
  aubergiste:{ nom: 'L’aubergiste', v: 'large', peau: '#ecc39a', omb: '#bb8860', iris: '#40281a', chev: '#2a1d16', refl: '#5b4535', style: 'chignon', habit: '#7f3f2a', col: '#e9d8b4', trim: '#d9a441', levres: '#a8483c', femme: 1, carrure: 1.1, fard: .3, motif: 'fleur', motifC: '#d9a441' },
  bourreau: { nom: 'Le juge de l’Alliance', v: 'dur', peau: '#e8c8a8', omb: '#b48e70', iris: '#2b2b33', chev: '#26232a', refl: '#55525e', style: 'couronne', habit: '#e8e6df', col: '#6f747d', trim: '#6f747d', barbe: 'courte', couronne: '#9aa3ad', gemme: '#3a3f48', sourcil: 1.2, motif: 'cercle', motifC: '#c3c1b8' }
};

function dessinePortrait(g, id, humeur = 'neutre', o = {}) {
  const c = PORTRAITS[id]; if (!c) return;
  if (c.special === 'encrier') return portraitEncrier(g, humeur, o);
  const h = HUMEURS[humeur] || HUMEURS.neutre, [bi, oeil, bc, bo] = h, X = 200, Y = 190, K = c.carrure || 1, R = hasard(graineTexte(id)), cont = c.contourChev || NOIR;
  g.save(); g.lineCap = g.lineJoin = 'round';
  const pt = (x, y) => ({ x: X + x, y: Y + y });
  const forme = (t, fill, w) => { const q = courbe(t.map(p => pt(p[0], p[1])), 8, true); g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = NOIR; g.stroke(); } };
  const poly = (t, fill, w, cs = NOIR) => { g.beginPath(); t.forEach((p, i) => p.length > 2 ? g.quadraticCurveTo(X + p[0], Y + p[1], X + p[2], Y + p[3]) : i ? g.lineTo(X + p[0], Y + p[1]) : g.moveTo(X + p[0], Y + p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = cs; g.stroke(); } };
  const ligne = (t, w, col = NOIR) => trait(g, courbe(t.map(p => pt(p[0], p[1])), 8), w, col);
  const meche = (a, b, d, w, col) => ligne([a, b, d], [w, w * .82, .8], col);

  const F = VISAGES[c.v], fem = c.femme, st = c.style;
  /* ---- cheveux arrière ---- */
  if (st === 'long' || st === 'couronne') {
    const bas = st === 'long' ? 250 : 175;
    poly([[-58, -50], [-82, 40, -74, bas], [-60, bas - 26], [-48, bas + 8], [-36, bas - 30], [30, bas - 40], [44, bas - 12], [54, bas - 46], [66, bas - 20], [70, 60, 52, -50]], c.chev, 2.4, cont);
    for (let i = 0; i < 9; i++) { const x = -68 + i * 15; ligne([[x + 6, 10], [x, 90], [x + R.entre(-4, 4), bas - 45]], [.6, 1.8, .4], c.refl); }
  }
  if (st === 'heros') { /* queue de cheval au vent */
    for (const [a, b, d, w] of [[[-34, -78], [-112, -92], [-150, -18], 30], [[-38, -70], [-104, -62], [-128, 44], 26], [[-40, -72], [-124, -112], [-176, -70], 20]]) meche(a, b, d, w, c.chev);
    ligne([[-52, -84], [-108, -84], [-142, -26]], [.5, 2.2, .4], c.refl); ligne([[-52, -72], [-98, -58], [-120, 20]], [.5, 2, .4], c.refl);
  }
  if (st === 'hirsute') for (let i = 0; i < 17; i++) { const a = -2.95 + i * .19, r = 74 * (c.v === 'large' ? 1.12 : 1); meche([Math.cos(a) * 34, Math.sin(a) * 40 - 24], [Math.cos(a - .1) * r * .8, Math.sin(a - .1) * r * .86 - 26], [Math.cos(a + R.entre(-.2, .2)) * r * R.entre(1.15, 1.5), Math.sin(a) * r * R.entre(1.1, 1.4) - 24], 26, c.chev); }
  if (st === 'hirsute') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) meche([s * 40, -10 + i * 14], [s * (62 + i * 4), 20 + i * 14], [s * (60 + R() * 22), 62 + i * 18], 20, c.chev);

  /* ---- corps ---- */
  const L = 118 * K;
  poly([[-26 * K, 70], [-44 * K, 96, -L * .8, 112], [-L * 1.06, 122, -L * 1.16, 180], [-L * 1.22, 240, -L * 1.2, 330], [L * 1.18, 330], [L * 1.2, 230, L * 1.1, 174], [L * 1.0, 120, L * .76, 112], [42 * K, 96, 25 * K, 70]], c.habit, 3.4);
  const plis = melange(c.habit, NOIR, .4), clair = melange(c.habit, '#ffffff', .26);
  g.save(); g.clip();
  poly([[L * .3, 80], [L * .62, 150, L * .44, 230], [L * .3, 290, L * .4, 340], [L * 1.4, 340], [L * 1.4, 80]], melange(c.habit, NOIR, .3));
  poly([[-L * 1.3, 330], [-L * .92, 250, -L * .86, 176], [-L * .9, 240, -L * .74, 330]], melange(c.habit, NOIR, .3));
  for (const t of [[[-L * .62, 120], [-L * .8, 190], [-L * .74, 320]], [[-L * .4, 140], [-L * .58, 220], [-L * .46, 330]], [[-L * .84, 150], [-L * .94, 200], [-L * .96, 280]], [[L * .66, 122], [L * .8, 190], [L * .74, 320]], [[L * .86, 140], [L * .98, 200], [L * .98, 290]], [[L * .4, 190], [L * .54, 240], [L * .44, 330]], [[-L * .2, 236], [-L * .32, 280], [-L * .24, 330]]]) ligne(t, [.5, 5.4, .5], plis);
  for (const t of [[[-L * .58, 112], [-L * .96, 134], [-L * 1.08, 230]], [[-L * .5, 128], [-L * .66, 190], [-L * .62, 260]]]) ligne(t, [.5, 3.4, .5], clair);
  if (c.motif) motifs(g, c.motif, X, Y, L, c.motifC || clair, R);
  g.restore();
  /* cou */
  poly([[-25 * K, 30], [-27 * K, 66, -40 * K, 98], [2, 160], [36 * K, 98], [24 * K, 66, 23 * K, 34]], c.peau, 2.4);
  poly([[-25 * K, 32], [-12, 72, 10, 80], [23 * K, 56], [30 * K, 98], [16, 118], [2, 92, -27 * K, 58]], c.omb);
  poly([[-24 * K, 38], [-8, 76, 12, 82], [22 * K, 62], [20, 84], [-6, 84, -24 * K, 38]], melange(c.omb, NOIR, .3));
  if (!fem) { ligne([[-14 * K, 74], [-6, 104], [-2, 128]], [.4, 2, .4], melange(c.omb, NOIR, .2)); ligne([[24 * K, 78], [14, 106], [6, 126]], [.4, 2, .4], melange(c.omb, NOIR, .3)); }
  /* col croisé : le pan gauche passe dessous et s'arrête au croisement */
  const bande = (t, w, cc) => { ligne(t, [w * .8, w, w], NOIR); ligne(t, [w * .8 - 3.6, w - 3.6, w - 3.6], cc); ligne(t.map(q => [q[0] - w * .22, q[1] + w * .05]), [.4, 1.5, .4], melange(cc, NOIR, .26)); };
  const J = d => [[-36 * K - d * .9, 66 + d * .5], [-22 * K - d * .4, 104 + d], [6, 156 + d]], V = d => [[36 * K + d * .9, 66 + d * .5], [20 * K + d * .5, 108 + d], [-34, 190 + d], [-104, 300 + d]];
  bande(J(0), 15, '#f6f0e2'); bande(J(15), 23, c.col); bande(V(0), 15, '#f6f0e2'); bande(V(15), 24, c.col); if (c.trim !== c.col) bande(V(32), 9, c.trim);
  if (c.fourrure) for (let i = 0; i < 26; i++) { const u = i / 25, x = lerp(-L * .95, L * .95, u), y = 118 - Math.sin(u * Math.PI) * 34 + Math.abs(u - .5) * 10; meche([x, y - 8], [x + R.entre(-10, 10), y + 14], [x + R.entre(-18, 18), y + R.entre(26, 48)], 24, i % 2 ? c.fourrure : melange(c.fourrure, NOIR, .3)); }
  if (c.perles) for (let i = 0; i <= 12; i++) { const u = i / 12 * Math.PI, x = Math.cos(u) * 70 * K, y = 88 + Math.sin(u) * 92; g.fillStyle = NOIR; g.beginPath(); g.arc(X + x, Y + y, 12.5, 0, TAU); g.fill(); g.fillStyle = c.perles; g.beginPath(); g.arc(X + x, Y + y, 10.6, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,235,200,.5)'; g.beginPath(); g.ellipse(X + x - 3.4, Y + y - 4, 3.4, 2.2, -.6, 0, TAU); g.fill(); }
  if (c.echarpe) {
    const e2 = melange(c.echarpe, NOIR, .32);
    poly([[-30, 70], [-86, 90, -150, 70], [-190, 62, -205, 92], [-160, 96, -140, 118], [-90, 132, -40, 112]], e2, 2.6);
    poly([[-52, 66], [-20, 96, 14, 98], [46, 92, 52, 66], [70, 84, 58, 112], [20, 142, -30, 128], [-66, 112, -52, 66]], c.echarpe, 2.8);
    ligne([[-44, 84], [-8, 116], [48, 98]], [.6, 4, .6], e2); ligne([[-40, 100], [0, 128], [40, 118]], [.6, 3, .6], e2); ligne([[-34, 76], [6, 103], [46, 84]], [.4, 2, .4], melange(c.echarpe, '#ffffff', .4));
    poly([[34, 112], [58, 150, 50, 214], [66, 200], [78, 226], [92, 150, 62, 104]], c.echarpe, 2.6); ligne([[52, 124], [68, 160], [66, 204]], [.5, 3, .5], e2);
  }

  /* ---- oreille ---- */
  if (st !== 'casque' && st !== 'long') { poly([[-43, -8], [-60, -20, -57, 4], [-55, 22, -42, 20]], c.peau, 2.2); ligne([[-51, -4], [-54, 6], [-47, 12]], [.5, 1.8, .5], c.omb); }
  /* ---- visage ---- */
  forme(F, c.peau);
  g.save(); g.clip();
  /* ombre portée des cheveux et modelé du côté sombre */
  poly([[-70, -70], [-70, 90], [-6, 90], [-16, 56, -30, 40], [-24, 22, -37, 8], [-34, -12, -30, -24], [-14, -34, 8, -30], [30, -36, 48, -28], [60, -70]], c.omb);
  poly([[-70, -20], [-70, 90], [-14, 90], [-24, 58, -40, 36], [-44, 12, -44, -20]], melange(c.omb, NOIR, .2));
  poly([[-6, 90], [2, 60, 16, 62], [30, 58, 44, 32], [60, 90]], rgba(melange(c.omb, NOIR, .1), .6));
  poly([[8, -14], [14, 2, 17, 20], [9, 22], [6, 6, 2, -8]], rgba(c.omb, .55));
  if (c.fard) { g.globalAlpha = c.fard; for (const [x, y, r] of [[-15, 18, 11], [29, 18, 8]]) { g.fillStyle = '#d8574a'; g.beginPath(); g.ellipse(X + x, Y + y, r, r * .5, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  g.restore();
  const Q = courbe(F.map(p => pt(p[0], p[1])), 8); trait(g, Q, [2.4, 4, 2.2], NOIR);

  /* ---- nez ---- */
  ligne([[14, -2], [17.5, 14], [21, 22]], [.4, 1.7, 1.6], melange(c.omb, NOIR, .45)); poly([[6, 25], [13, 30, 21, 23], [17, 27, 10, 26]], melange(c.omb, NOIR, .3)); ligne([[4, 21], [3, 25], [7, 27]], [.5, 1.8, .5], melange(c.omb, NOIR, .5));

  /* ---- yeux ---- */
  const yeux = (cx, larg, s) => {
    const o1 = clamp(oeil, .04, 1.3), H = (fem ? 10.2 : 7.4) * o1, by = -1, ex = s < 0 ? -1 : 1, W = larg / 2, tilt = (fem ? 4.6 : 4.4) + bi * 1.4;
    const int = [cx - ex * W, by + 3.4], ext = [cx + ex * W, by - tilt], hx = cx - ex * W * .1;
    /* creux de l'orbite */
    poly([[int[0], int[1] - 3], [cx - ex * W * .2, by - H * 1.9 - 7, ext[0] + ex * 3, ext[1] - 7], [ext[0] + ex * 3, ext[1] + 1], [cx, by - H * .9, int[0], int[1] - 3]], rgba(melange(c.omb, NOIR, .12), fem ? .45 : .62));
    if (o1 < .2) { ligne([int, [cx, by + 5.4], ext], [1.4, fem ? 4.6 : 4, 1.6], NOIR); if (fem) ligne([ext, [ext[0] + ex * 6, ext[1] - 3]], [2.6, 1.8, .4], NOIR); return; }
    const chemin = () => { g.beginPath(); g.moveTo(X + int[0], Y + int[1]); g.quadraticCurveTo(X + hx, Y + by - H * 1.75, X + ext[0], Y + ext[1]); g.quadraticCurveTo(X + cx + ex * W * .42, Y + by + H * .98, X + int[0], Y + int[1]); g.closePath(); };
    g.save(); chemin(); g.fillStyle = '#fbf3e8'; g.fill(); g.clip();
    const ix = X + cx + 1.4 * (o.regardX ?? 1), iy = Y + by - 1.6, r = (fem ? 8.4 : 6.5) * (humeur === 'surpris' || humeur === 'cri' ? .8 : 1);
    g.fillStyle = NOIR; g.beginPath(); g.ellipse(ix, iy, r * .86, r * 1.06, 0, 0, TAU); g.fill();
    g.fillStyle = c.iris; g.beginPath(); g.ellipse(ix, iy + 1.4, r * .66, r * .82, 0, 0, TAU); g.fill();
    g.fillStyle = melange(c.iris, '#ffffff', .5); g.beginPath(); g.ellipse(ix + r * .1, iy + r * .6, r * .42, r * .26, 0, 0, TAU); g.fill();
    g.fillStyle = NOIR; g.beginPath(); g.ellipse(ix, iy, r * .3, r * .46, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(30,12,14,.42)'; g.beginPath(); g.moveTo(X + int[0], Y + int[1]); g.quadraticCurveTo(X + hx, Y + by - H * 1.75, X + ext[0], Y + ext[1]); g.quadraticCurveTo(X + hx, Y + by - H * .5, X + int[0], Y + int[1]); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - r * .34, iy - r * .22, r * .22, r * .3, 0, 0, TAU); g.fill();
    g.restore();
    ligne([int, [cx - ex * W * .52, by - H * .52], [cx + ex * W * .12, by - H * .96], ext, [ext[0] + ex * (fem ? 7 : 5.4), ext[1] - (fem ? 4 : 2.4)]], [1.6, fem ? 6 : 5.4, .5], NOIR);
    if (fem) ligne([[ext[0] - ex * 4, ext[1] - 1.4], [ext[0] + ex * 2.6, ext[1] - 7.6]], [2.4, 1.4, .3], NOIR);
    ligne([[cx - ex * W * .3, by + H * .62], [cx + ex * W * .38, by + H * .6], [ext[0] - ex * 1, ext[1] + 1.6]], [.4, 1.8, 1.6], melange(c.omb, NOIR, .62));
    ligne([[int[0] + ex * 3, by - H * 1.02 - 2], [cx, by - H * 1.5 - 3], [ext[0], ext[1] - 5]], [.3, 1.4, .4], melange(c.omb, NOIR, .5));
  };
  yeux(-14, 33, -1); yeux(27, 23, 1);
  /* ---- sourcils ---- */
  const e = (c.sourcil || 1) * (fem ? 3.8 : 6.6), cs = st === 'chauve' && !c.sourcilsLongs ? c.chev : c.style === 'chauve' || c.barbe === 'longue' || c.barbe === 'fine' ? melange(c.chev, NOIR, .12) : c.contourChev ? melange(c.chev, c.contourChev, .55) : c.chev, ys = (fem ? -18 : -14.5) - (oeil > 1.05 ? 6 : 0);
  ligne([[3 + bi * 1.6, ys + bi * 5.4], [-15, ys - 5.4 - bi], [-35, ys - 5 - bi * 6]], [e * .8, e * 1.04, .4], cs); ligne([[16 - bi, ys + bi * 5.4], [28, ys - 4.6 - bi], [42, ys - 4 - bi * 4.6]], [e * .74, e * .9, .4], cs);
  if (c.sourcilsLongs) { ligne([[-30, ys - 6], [-44, ys + 18], [-46, ys + 58]], [e, e * .8, .4], cs); ligne([[36, ys - 6], [48, ys + 18], [47, ys + 52]], [e * .8, e * .7, .4], cs); }
  if (bi > .7) { ligne([[6, -20], [8, -13], [7, -7]], [.4, 1.5, .4], melange(c.omb, NOIR, .4)); ligne([[13, -21], [12, -14], [13, -8]], [.4, 1.3, .4], melange(c.omb, NOIR, .4)); }

  /* ---- bouche ---- */
  const lv = c.levres, my = 43;
  if (bo > .1) {
    const hb = 11 * bo + 3, chem = () => { g.beginPath(); g.moveTo(X - 7, Y + my - bc * 2); g.quadraticCurveTo(X + 9, Y + my - 4 + bc * 5, X + 24, Y + my - 1 - bc * 2); g.quadraticCurveTo(X + 19, Y + my + hb * 1.7, X + 8, Y + my + hb * 1.7); g.quadraticCurveTo(X - 3, Y + my + hb * 1.5, X - 7, Y + my - bc * 2); g.closePath(); }; chem(); g.fillStyle = '#5a1518'; g.fill();
    g.save(); g.clip(); g.fillStyle = '#fffaf2'; g.fillRect(X - 10, Y + my - 5, 40, 6.4 + bo * 2); g.fillStyle = '#c4504a'; g.beginPath(); g.ellipse(X + 9, Y + my + hb * 1.7, 11, hb * .7, 0, 0, TAU); g.fill(); g.restore(); chem(); g.lineWidth = lv ? 3 : 2.2; g.strokeStyle = lv || NOIR; g.stroke();
  } else {
    if (lv) { poly([[-5, my], [2, my - 5, 8, my - 3], [14, my - 5, 21, my - 1], [9, my + 2, -5, my]], lv); poly([[-3, my + 1], [8, my + 9, 19, my], [9, my + 2, -3, my + 1]], melange(lv, '#ffffff', .22)); }
    ligne([[-7 - bc * 2, my - bc * 4], [9, my + bc * 3.4 + 1], [23 + bc * 2, my - 1 - bc * 4]], [1, 2.6, 1], NOIR);
    if (humeur === 'ruse') ligne([[22, my - 5], [27, my - 9]], [1.6, 1.2, .4], NOIR);
    if (!lv) ligne([[2, my + 9], [9, my + 10.5], [15, my + 9]], [.4, 1.8, .4], c.omb);
  }

  /* ---- signes particuliers ---- */
  if (c.rides) { const r = melange(c.omb, NOIR, .28); g.save(); g.globalAlpha = c.rides; ligne([[-24, 24], [-20, 36], [-22, 48]], [.4, 1.9, .4], r); ligne([[30, 22], [31, 34], [28, 46]], [.4, 1.7, .4], r); ligne([[-26, 12], [-14, 15], [-2, 12]], [.3, 1.4, .3], r); ligne([[18, 12], [27, 14], [36, 10]], [.3, 1.3, .3], r); ligne([[-24, -44], [4, -47], [32, -44]], [.3, 1.4, .3], r); ligne([[-20, -36], [4, -38], [30, -36]], [.3, 1.2, .3], r); g.restore(); }
  if (c.balafre) { ligne([[-30, -34], [-18, 4], [-22, 36]], [1, 4.6, .8], '#7e3a28'); ligne([[-30, -34], [-18, 4], [-22, 36]], [.4, 1.6, .4], '#e9b48f'); }
  if (c.trace) { g.globalAlpha = .55; poly([[-30, 26], [-22, 22, -14, 28], [-20, 36, -30, 26]], c.trace); poly([[24, 30], [30, 27, 34, 32], [28, 36, 24, 30]], c.trace); g.globalAlpha = 1; ligne([[-9, 12], [-3, 14]], [1.2, 1.2, 1.2], '#c98f68'); }
  if (c.marque) { ligne([[8, -52], [9, -42], [8, -32]], [.6, 4, .6], c.marque); ligne([[1, -46], [3, -40], [2, -34]], [.4, 2.4, .4], c.marque); ligne([[16, -46], [15, -40], [16, -34]], [.4, 2.4, .4], c.marque); }
  if (c.masque) { poly([[-50, 8], [-20, 20, 13, 12], [30, 14, 48, 6], [44, 44], [22, 76, 6, 80], [-22, 74, -46, 42]], c.masque, 3); ligne([[14, 14], [18, 40], [9, 76]], [.6, 3.4, .6], melange(c.masque, '#ffffff', .2)); ligne([[-44, 20], [-14, 34], [12, 30]], [.4, 2, .4], melange(c.masque, '#ffffff', .22)); ligne([[-42, 36], [-12, 52], [10, 50]], [.4, 2, .4], melange(c.masque, '#ffffff', .16)); }

  /* ---- barbe ---- */
  if (c.barbe) {
    const bb = c.barbe, cb = c.chev, cl = bb === 'longue' ? 150 : bb === 'fine' ? 118 : bb === 'fournie' ? 66 : 34;
    if (bb === 'fournie') { poly([[-54, 6], [-40, 34, -22, 34], [8, 26, 30, 34], [46, 30, 52, 8], [62, 50, 44, 84], [30, 112, 6, 118], [-26, 112, -44, 86], [-64, 50, -54, 6]], cb); for (let i = 0; i < 15; i++) { const x = -46 + i * 6.8; meche([x, 60 + Math.abs(i - 7) * -2], [x + R.entre(-5, 5), 92], [x + R.entre(-12, 12), 112 + R() * 26], 14, cb); } for (let i = 0; i < 9; i++) ligne([[-40 + i * 10, 48], [-42 + i * 10.4, 74], [-38 + i * 9.6, 100]], [.4, 1.7, .4], c.refl); ligne([[-4, my], [9, my + 2], [22, my - 1]], [2, 5, 2], '#4a1a16'); }
    else {
      const l = bb === 'courte' ? 10 : 12; for (let i = 0; i < l; i++) { const u = i / (l - 1), x = lerp(-16, 30, u); meche([x, 62 + Math.sin(u * Math.PI) * 10], [lerp(x, 8, .3) + R.entre(-3, 3), 78 + cl * .4], [lerp(x, 8, .72) + R.entre(-7, 7), 74 + cl * (.6 + .5 * Math.sin(u * Math.PI))], bb === 'fine' ? 9 : 13, cb); }
      for (let i = 0; i < 6; i++) { const u = i / 5, x = lerp(-10, 26, u); ligne([[x, 74], [lerp(x, 8, .3), 78 + cl * .42], [lerp(x, 8, .7), 72 + cl * .84]], [.4, 1.5, .3], c.refl || melange(cb, NOIR, .3)); }
      for (const s of [-1, 1]) { meche([8 + s * 3, 33], [8 + s * 15, 37], [8 + s * (s < 0 ? 28 : 22), 50 + cl * .28], bb === 'courte' ? 6 : 8, cb); ligne([[8 + s * 5, 34], [8 + s * 15, 38], [8 + s * (s < 0 ? 26 : 20), 48 + cl * .22]], [.3, 1.1, .3], c.refl || melange(cb, NOIR, .3)); }
    }
  }

  /* ---- cheveux avant ---- */
  const calotte = () => { poly([[-50, 4], [-66, -44, -44, -74], [-20, -102, 14, -96], [50, -88, 50, -34], [47, -14], [42, -40, 30, -52], [-6, -60, -30, -44], [-42, -28, -40, 2]], c.chev, 2.4, cont); };
  const reflets = t => t.forEach(q => ligne(q, [.4, 2.4, .4], c.refl));
  if (st === 'heros') {
    calotte(); poly([[-52, -66], [-74, -104, -40, -106], [-14, -104, -24, -76]], c.chev, 2.4, cont); ligne([[-54, -72], [-38, -66], [-22, -74]], [2, 6, 2], c.trim);
    for (const [a, b, d, w] of [[[2, -92], [-26, -58], [-34, -16], 24], [[6, -92], [-8, -56], [-15, -24], 22], [[12, -92], [14, -58], [6, -30], 19], [[18, -90], [38, -62], [30, -24], 20], [[24, -86], [50, -56], [47, 2], 17], [[-20, -84], [-52, -50], [-50, 28], 20], [[-28, -78], [-60, -40], [-62, 14], 14]]) meche(a, b, d, w, c.chev);
    reflets([[[0, -84], [-20, -58], [-29, -28]], [[10, -84], [12, -60], [7, -38]], [[22, -82], [38, -60], [34, -34]], [[-28, -76], [-47, -48], [-48, 8]]]);
  } else if (st === 'epingles') {
    poly([[-60, -56], [-108, -96, -58, -122], [-20, -140, 10, -112], [30, -96, 0, -84]], c.chev, 2.4, cont); poly([[-48, -34], [-94, -40, -86, -4], [-78, 22, -50, 8]], c.chev, 2.4, cont); calotte();
    for (const [a, b, d, w] of [[[8, -90], [-30, -66], [-46, -8], 24], [[10, -90], [40, -70], [46, -8], 20], [[-40, -40], [-58, 10], [-50, 66], 11], [[42, -40], [52, 6], [47, 54], 8]]) meche(a, b, d, w, c.chev);
    reflets([[[4, -84], [-24, -66], [-38, -34]], [[14, -84], [32, -70], [40, -40]], [[-70, -84], [-40, -116], [-6, -108]], [[-74, -20], [-70, -2], [-58, 2]]]);
    for (const [x1, y1, x2, y2] of [[-116, -134, -34, -82], [-126, -96, -30, -98]]) { ligne([[x1, y1], [x2, y2]], [5.4, 4.6, 3.4], NOIR); ligne([[x1, y1], [x2, y2]], [3, 2.4, 1.4], c.trim); g.fillStyle = NOIR; g.beginPath(); g.arc(X + x1, Y + y1, 8.6, 0, TAU); g.fill(); g.fillStyle = c.trim; g.beginPath(); g.arc(X + x1, Y + y1, 6.4, 0, TAU); g.fill(); }
    ligne([[-116, -128], [-120, -104], [-114, -84]], [1.6, 1.6, 1.6], c.trim); g.fillStyle = c.trim; g.beginPath(); g.arc(X - 114, Y - 80, 4.4, 0, TAU); g.fill();
  } else if (st === 'long') {
    calotte();
    for (const [a, b, d, w] of [[[6, -92], [-34, -70], [-50, 4], 26], [[8, -92], [-16, -62], [-24, -30], 20], [[12, -92], [36, -68], [40, -22], 20], [[16, -92], [56, -64], [52, 12], 22], [[-38, -58], [-66, 30], [-58, 146], 24], [[44, -56], [60, 30], [54, 124], 18]]) meche(a, b, d, w, c.chev);
    if (c.contourChev) for (const q of [[[6, -90], [-36, -66], [-52, 2]], [[8, -90], [-14, -60], [-22, -32]], [[14, -90], [38, -66], [42, -24]], [[-46, -10], [-72, 50], [-60, 138]], [[52, -10], [66, 50], [56, 118]]]) ligne(q, [.5, 1.8, .5], c.contourChev);
    reflets([[[2, -84], [-28, -62], [-42, -14]], [[18, -84], [44, -62], [46, -14]], [[-50, 0], [-62, 50], [-56, 116]], [[52, 0], [57, 44], [53, 96]]]);
  } else if (st === 'couronne' || st === 'chignon') {
    poly([[-34, -78], [-50, -116, -14, -120], [20, -118, 8, -82]], c.chev, 2.4, cont); calotte();
    for (const [a, b, d, w] of [[[4, -92], [-34, -70], [-48, -12], 24], [[8, -92], [42, -72], [48, -14], 20]]) meche(a, b, d, w, c.chev);
    if (st === 'couronne') { meche([-42, -30], [-60, 24], [-50, 96], 13, c.chev); meche([46, -30], [54, 20], [49, 80], 9, c.chev); if (c.contourChev) { ligne([[-48, -20], [-66, 30], [-53, 92]], [.4, 1.6, .4], c.contourChev); ligne([[50, -20], [58, 24], [51, 76]], [.4, 1.5, .4], c.contourChev); } }
    reflets([[[0, -86], [-26, -68], [-40, -34]], [[12, -86], [34, -70], [42, -38]], [[-30, -96], [-14, -112], [2, -102]]]);
    if (c.couronne) {
      const q = c.couronne, q2 = melange(q, NOIR, .35), q3 = melange(q, '#ffffff', .6);
      ligne([[-82, -108], [-14, -112], [54, -116]], [5.6, 6.4, 5.6], NOIR); ligne([[-82, -108], [-14, -112], [54, -116]], [2.4, 3.2, 2.4], q); for (const s2 of [[-84, -108], [56, -116]]) { g.fillStyle = NOIR; g.beginPath(); g.arc(X + s2[0], Y + s2[1], 7, 0, TAU); g.fill(); g.fillStyle = q; g.beginPath(); g.arc(X + s2[0], Y + s2[1], 4.8, 0, TAU); g.fill(); }
      poly([[-44, -86], [-48, -112, -36, -122], [-28, -112, -24, -118], [-22, -138, -12, -150], [-2, -138, 0, -118], [6, -112, 12, -123], [24, -112, 18, -86], [-12, -96, -44, -86]], q, 2.8);
      poly([[-42, -90], [-12, -100, 17, -90], [18, -98], [-12, -108, -44, -98]], q2); ligne([[-12, -142], [-13, -128], [-12, -114]], [.6, 3, .6], q3); ligne([[-36, -114], [-34, -106], [-36, -98]], [.5, 2, .5], q3); ligne([[10, -114], [11, -106], [9, -98]], [.5, 2, .5], q3);
      g.fillStyle = c.gemme || SANG; g.beginPath(); g.ellipse(X - 12, Y - 110, 5, 6.4, 0, 0, TAU); g.fill(); g.lineWidth = 1.8; g.strokeStyle = NOIR; g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(X - 13.6, Y - 112.6, 1.5, 0, TAU); g.fill();
    }
    else ligne([[-38, -84], [-14, -92], [12, -84]], [2, 6, 2], c.trim);
  } else if (st === 'hirsute') {
    calotte(); for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(-46, 48, u); meche([lerp(-6, 16, u), -92], [x * .9, -66], [x + R.entre(-5, 5), -26 + Math.abs(u - .5) * 34 + R.entre(-6, 6)], 21, c.chev); }
    reflets([[[-2, -84], [-24, -66], [-36, -34]], [[6, -84], [-4, -64], [-10, -40]], [[14, -84], [24, -66], [22, -40]], [[18, -84], [40, -64], [44, -30]]]);
    if (id === 'gyu') { poly([[-54, -52], [-10, -76, 48, -50], [47, -38], [-10, -62, -56, -38]], c.trim, 2.4); meche([-50, -44], [-92, -36], [-118, 4], 13, c.trim); meche([-50, -42], [-84, -16], [-88, 34], 11, melange(c.trim, NOIR, .22)); }
  } else if (st === 'chauve') {
    const cr = melange(c.peau, '#7a4a28', .06); poly([[-46, -8], [-62, -62, -36, -92], [0, -120, 34, -92], [54, -66, 44, -22], [42, -46, 30, -54], [0, -60, -30, -48]], cr); g.save(); g.clip(); poly([[-70, -120], [-70, 0], [-34, 0], [-46, -60, -10, -112]], c.omb); g.restore(); ligne([[-46, -8], [-62, -56], [-36, -92], [0, -107], [34, -92], [51, -62], [44, -24]], [2.6, 4, 2.4], NOIR);
    lavis(g, X + 14, Y - 82, 22, 12, '#fff6e6', .8); for (const [x, y] of [[-6, -84], [10, -86], [26, -82], [-4, -70], [12, -72], [28, -69]]) { g.fillStyle = melange(c.omb, NOIR, .4); g.beginPath(); g.ellipse(X + x, Y + y, 3.6, 2.8, 0, 0, TAU); g.fill(); }
  } else if (st === 'casque') {
    poly([[-60, 40], [-70, -50, -44, -84], [0, -118, 44, -86], [62, -54, 52, 20], [42, 10], [44, -30, 34, -46], [0, -58, -32, -46], [-44, -28, -40, 34]], '#4d4a49', 3); poly([[-56, -46], [0, -76, 54, -48], [54, -34], [0, -62, -56, -32]], '#7d7672', 2.4); ligne([[-34, -84], [0, -102], [30, -88]], [.6, 3, .6], '#9c9490'); poly([[-6, -104], [-4, -140, 4, -146], [12, -138, 12, -103]], c.trim, 2.4); meche([2, -140], [-44, -164], [-88, -122], 22, c.trim);
  }
  if (id === 'cheonma') {
    const q = '#c9a227', q3 = melange(q, '#ffffff', .55), q2 = melange(q, NOIR, .4);
    for (const m of [-1, 1]) {
      const x0 = m < 0 ? -34 : 32, H1 = [[x0 - m * 10, -80], [x0 + m * 8, -88], [x0 + m * 30, -108, x0 + m * 30, -132], [x0 + m * 28, -154, x0 + m * 10, -176], [x0 + m * 8, -150, x0 + m * 8, -138], [x0 + m * 2, -110, x0 - m * 10, -80]];
      poly(H1, q, 3); ligne([[x0 + m * 4, -90], [x0 + m * 19, -120], [x0 + m * 14, -158]], [.6, 3.4, .5], q3); ligne([[x0 + m * 12, -94], [x0 + m * 27, -122], [x0 + m * 22, -150]], [.5, 3, .4], q2);
      poly([[x0 + m * 22, -112], [x0 + m * 44, -120, x0 + m * 52, -142], [x0 + m * 40, -134, x0 + m * 27, -130]], q, 2.6);
    }
    ligne([[-47, -58], [-18, -52], [8, -38]], [4.8, 4.8, 4.8], NOIR); ligne([[46, -58], [28, -50], [8, -38]], [4.8, 4.8, 4.8], NOIR); ligne([[-47, -58], [-18, -52], [8, -38]], [2.2, 2.2, 2.2], q); ligne([[46, -58], [28, -50], [8, -38]], [2.2, 2.2, 2.2], q);
    poly([[8, -52], [18, -40, 8, -24], [-2, -40, 8, -52]], '#e21f2b', 2.4); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(X + 5.6, Y - 42, 1.6, 3, .2, 0, TAU); g.fill();
    for (const m of [-1, 1]) { const e = m * 118 * K; poly([[e * .62, 112], [e * .92, 84, e * 1.3, 78], [e * 1.2, 104, e * 1.36, 122], [e * 1.2, 126, e * 1.3, 156], [e * 1.04, 150, e * .84, 178], [e * .7, 140, e * .62, 112]], '#2a1519', 3); ligne([[e * .68, 116], [e * .94, 98], [e * 1.2, 92]], [.6, 4, .6], q); ligne([[e * .72, 132], [e * .96, 124], [e * 1.2, 126]], [.6, 3.6, .6], q); }
  }
  g.restore();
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
function portraitEncrier(g, humeur, o) {
  const R = hasard(9), X = 200, Y = 196, [bi, oeil, bc, bo] = HUMEURS[humeur] || HUMEURS.neutre, t = o.t || 0; g.save();
  for (let i = 0; i < 26; i++) { const a = -Math.PI * (.06 + .88 * i / 25), r = 78 + R() * 20, w = Math.sin(t * 2 + i) * 6; trait(g, courbe([{ x: X + Math.cos(a) * 40, y: Y + Math.sin(a) * 46 }, { x: X + Math.cos(a + .1) * r, y: Y + Math.sin(a + .1) * r - 6 }, { x: X + Math.cos(a - .12) * r * 1.35 + w, y: Y + Math.sin(a) * r * R.entre(1.35, 1.95) - 14 }], 8), [44, 28, .6], i % 5 === 0 ? '#3a2226' : NOIR); }
  pinceau(g, courbe([{ x: X - 10, y: Y + 40 }, { x: X - 70, y: Y + 110 }, { x: X + 40, y: Y + 160 }, { x: X - 10, y: Y + 240 }, { x: X + 6, y: Y + 286 }], 14), { w: 96, seed: 5, sec: .35, a0: .3, a1: .45, fin: .2 });
  g.fillStyle = NOIR; g.beginPath(); g.ellipse(X, Y + 4, 78, 86, 0, 0, TAU); g.fill();
  lavis(g, X - 26, Y - 36, 60, 44, '#5d3038', .5);
  for (const s of [-1, 1]) {
    const cx = X + 6 + s * 32, h = 17 * clamp(oeil, .12, 1.3); g.save(); g.beginPath(); g.moveTo(cx - s * 22, Y - 2 + bi * 6); g.quadraticCurveTo(cx, Y - 8 - h * 1.7 + bi * 4, cx + s * 25, Y - 16 - bi * 6); g.quadraticCurveTo(cx + s * 7, Y - 6 + h * .8, cx - s * 22, Y - 2 + bi * 6); g.fillStyle = '#fff2dc'; g.fill(); g.clip(); g.fillStyle = SANG; g.beginPath(); g.arc(cx + 3, Y - 12, 7.4, 0, TAU); g.fill(); g.fillStyle = NOIR; g.beginPath(); g.ellipse(cx + 3, Y - 12, 2.2, 6, 0, 0, TAU); g.fill(); g.restore();
  }
  const m = .5 + bo * .9 + Math.max(0, bc) * .3; g.save(); g.beginPath(); g.moveTo(X - 38, Y + 32 - bc * 12); g.quadraticCurveTo(X + 6, Y + 38 + bc * 12, X + 50, Y + 28 - bc * 12); g.quadraticCurveTo(X + 32, Y + 44 + 30 * m, X + 6, Y + 44 + 30 * m); g.quadraticCurveTo(X - 24, Y + 42 + 26 * m, X - 38, Y + 32 - bc * 12); g.fillStyle = '#7d1a1c'; g.fill(); g.clip();
  g.fillStyle = '#fff2dc'; for (let i = 0; i < 9; i++) { const x = X - 38 + i * 11; g.beginPath(); g.moveTo(x, Y + 18); g.lineTo(x + 11, Y + 18); g.lineTo(x + 5.5, Y + 42 + bc * 6); g.fill(); g.beginPath(); g.moveTo(x + 4, Y + 90); g.lineTo(x + 14, Y + 90); g.lineTo(x + 9, Y + 38 + 26 * m); g.fill(); } g.restore();
  g.fillStyle = NOIR; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(X + R.entre(-150, 150), Y + R.entre(-170, 60), R.entre(1.5, 5), 0, TAU); g.fill(); }
  g.restore();
}
