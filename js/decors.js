'use strict';
/* ==========================================================================
   Décors. Chaque lieu a son papier teinté, son horizon et son sol.
   fond  : toujours visible.  eclat : ce qui fleurit quand l'Élan monte.
   Repère : largeur 400, hauteur VH, horizon à H.
   ========================================================================== */
const LIEUX = {
  pavillon: { nom: 'Le Pavillon des Dix Mille Rouleaux', ciel: ['#3b0f12', '#e2502a'], sol: ['#d9733c', '#8f2f1f'], brume: '#f39a5a', meteo: 'braises', encre: '#1a0c0a' },
  bambous:  { nom: 'La forêt qui murmure', ciel: ['#0f5a4c', '#8fd0a5'], sol: ['#a9d6a8', '#3f8d6c'], brume: '#d8f0d2', meteo: 'feuilles', encre: '#0d2320' },
  temple:   { nom: 'Le Temple des Cent Huit Marches', ciel: ['#d1781f', '#f7d47a'], sol: ['#f0cd84', '#c98b3a'], brume: '#fff0c4', meteo: 'automne', encre: '#2a160a' },
  jardin:   { nom: 'Le Jardin des Dix Mille Venins', ciel: ['#2a1c4d', '#a06bb0'], sol: ['#9f86b8', '#4d3a74'], brume: '#d7bfe6', meteo: 'spores', encre: '#150d26' },
  arene:    { nom: 'L’Arène du Dragon et du Phénix', ciel: ['#2f7fb5', '#d5ecf2'], sol: ['#ecdfc3', '#c4a97c'], brume: '#ffffff', meteo: 'confettis', encre: '#1b1614' },
  glace:    { nom: 'La mer de glace', ciel: ['#17406b', '#b7e0ee'], sol: ['#e8f5f8', '#9cc8dc'], brume: '#ffffff', meteo: 'neige', encre: '#0f2233' },
  culte:    { nom: 'Les Dix Mille Montagnes', ciel: ['#12070b', '#b3181f'], sol: ['#8e2023', '#350c12'], brume: '#e0402f', meteo: 'cendres', encre: '#0a0406' },
  blanc:    { nom: 'La page blanche', ciel: ['#ffffff', '#f4f1ea'], sol: ['#fbf9f4', '#e9e4d8'], brume: '#ffffff', meteo: 'papier', encre: '#17120f' },
  prunier:  { nom: 'Le mont du Prunier', ciel: ['#c4405c', '#fbd3c4'], sol: ['#fdf1ea', '#e6b9b4'], brume: '#fff4ee', meteo: 'petales', encre: '#26121a' }
};

/* Peint un lieu dans une toile. Renvoie { fond, eclat } */
function peinsLieu(id, VH, H, ech, graine) {
  const L = LIEUX[id], W = 400, M = 14, R = hasard(graine || graineTexte(id));
  const f = toile((W + M * 2) * ech, (VH + M * 2) * ech), e = toile((W + M * 2) * ech, (VH + M * 2) * ech), g = f.g, k = e.g;
  for (const q of [g, k]) { q.scale(ech, ech); q.translate(M, M); }
  const enc = L.encre, w2 = W + M * 2;
  /* Ciel */
  let d = g.createLinearGradient(0, -M, 0, H + 10); d.addColorStop(0, L.ciel[0]); d.addColorStop(1, L.ciel[1]); g.fillStyle = d; g.fillRect(-M, -M, w2, H + M + 20);
  /* Ciel peint : bancs de nuages taillés à la brosse, ombre, corps, lumière */
  if (NUEES[id]) { const Q = hasard(graineTexte(id) + 5); for (const [y, h, a] of [[.1, .3, .8], [.36, .3, .85], [.62, .26, .9]]) { const s = Q.signe(), x0 = 200 + s * Q.entre(70, 150); nuees(g, x0, H * y + 8, Q.entre(120, 180), H * h, Q, NUEES[id], a); if (Q() < .7) nuees(g, 400 - x0 + Q.entre(-20, 20), H * (y + .1), Q.entre(50, 90), H * h * .5, Q, NUEES[id], a * .8); } }
  const sol = () => {
    const q = g.createLinearGradient(0, H, 0, VH); q.addColorStop(0, L.sol[0]); q.addColorStop(1, L.sol[1]); g.fillStyle = q; g.fillRect(-M, H, w2, VH - H + M);
    /* Grands pans d'ombre en biais, comme une lumière rasante de planche */
    if (id !== 'blanc') { const Q = hasard(77); g.save(); g.beginPath(); g.rect(-M, H, w2, VH - H + M); g.clip(); for (let i = 0; i < 6; i++) { const x = -160 + i * 108 + Q.entre(-20, 20), l = Q.entre(20, 58); g.fillStyle = rgba(melange(enc, '#2a2060', .4), Q.entre(.05, .1)); g.beginPath(); g.moveTo(x + 150, H); g.lineTo(x + 150 + l * .5, H); g.lineTo(x - 60 + l * 2, VH + M); g.lineTo(x - 60, VH + M); g.closePath(); g.fill(); } g.restore(); }
    brume(g, W, H + 4, 26, L.brume, .75, 7);
  };
  const semis = (n, fn) => { for (let i = 0; i < n; i++) { const y = lerp(H + 26, VH, Math.pow(R(), .8)), p = (y - H) / (VH - H); fn(R.entre(-6, 406), y, p, i); } };

  if (id === 'pavillon') {
    lavis(g, 200, H * .92, 300, H * .7, '#ffb347', .75);
    chaine(g, W, H * .95, H * .5, { seed: 4, color: '#5a1512', alpha: .85 });
    pavillon(g, 205, H + 6, 190, { etages: 3, color: enc, mur: '#2a100c', lumiere: '#ffce6b', baies: 6, faitage: '#5b1a12' });
    pavillon(g, 52, H + 8, 100, { etages: 2, color: enc, mur: '#2a100c', lumiere: '#ff9d3c', baies: 4 }); pavillon(g, 356, H + 8, 108, { etages: 2, color: enc, mur: '#2a100c', lumiere: '#ff9d3c', baies: 4 });
    for (let i = 0; i < 34; i++) { const x = R.entre(100, 310), y = H * R.entre(.25, .95), s = R.entre(5, 20); trait(g, courbe([{ x: x - s * .3, y }, { x: x + s * .35, y: y - s }, { x: x - s * .1, y: y - s * 2.3 }], 5), [s * .8, s * .55, .3], R.choix(['#ff8a2a', '#ffc04d', '#e8401f'])); }
    for (let i = 0; i < 9; i++) lavis(g, R.entre(60, 340), H * R.entre(.02, .3), R.entre(50, 110), R.entre(16, 40), '#1a0a0a', .5);
    sol(); lavis(g, 200, H + 60, 260, 120, '#ffb554', .5);
    /* dalles de pierre */
    dalles(g, H, VH, rgba('#3a120c', .35), R); semis(26, (x, y, p) => { g.save(); g.translate(x, y); g.rotate(R.entre(-.5, .5)); g.globalAlpha = .75; const s = lerp(5, 13, p); g.fillStyle = '#f3dfbd'; g.fillRect(-s, -s * .3, s * 2, s * .6); g.fillStyle = '#2a120c'; for (let i = 0; i < 4; i++) g.fillRect(-s * .8 + i * s * .42, -s * .16, s * .24, s * .3); g.restore(); });
    for (let i = 0; i < 44; i++) { const x = R.entre(60, 350), y = H * R.entre(.1, 1), s = R.entre(6, 24); trait(k, courbe([{ x: x - s * .3, y }, { x: x + s * .35, y: y - s }, { x: x - s * .1, y: y - s * 2.4 }], 5), [s * .9, s * .6, .3], R.choix(['#fff0b0', '#ffd75e', '#ff9a30'])); }
    lavis(k, 200, H * .8, 280, H * .8, '#ffd27a', .7);
  }
  else if (id === 'bambous') {
    lavis(g, 260, H * .45, 170, 120, '#f4ffe2', .7); g.fillStyle = '#f7fbe4'; g.beginPath(); g.arc(270, H * .46, 34, 0, TAU); g.fill();
    pic(g, 90, H + 8, 130, H * .8, { seed: 3, color: '#3f8f78', alpha: .5, pins: 3 }); pic(g, 330, H + 8, 120, H * .62, { seed: 6, color: '#3f8f78', alpha: .5, pins: 3 }); brume(g, W, H * .9, 50, L.brume, .8, 4);
    for (let i = 0; i < 17; i++) bambou(g, i * 25 + R.entre(-8, 8), H + 14, -20, { seed: i + 3, w: R.entre(3.4, 5), color: '#2c7a63', alpha: .5, penche: R.entre(-14, 14), feuilles: .5 });
    brume(g, W, H + 2, 34, L.brume, .7, 9);
    sol(); for (let i = 0; i < 5; i++) lavis(g, R.entre(0, 400), R.entre(H + 40, VH), R.entre(60, 130), 20, '#e4f7d8', .4);
    semis(46, (x, y, p) => { g.globalAlpha = .5; feuillesBambou(g, x, y, lerp(7, 15, p), R, '#1c5946', R.signe()); g.globalAlpha = 1; });
    for (const [x, w, pe, s] of [[-2, 13, 10, 21], [22, 9, 16, 22], [398, 14, -12, 23], [374, 8, -18, 24]]) bambou(g, x, VH + 20, -30, { seed: s, w, color: '#123f36', lum: '#5fae8a', penche: pe, feuilles: .5 });
    for (let i = 0; i < 10; i++) { lavis(k, R.entre(0, 400), R.entre(H, VH * .9), R.entre(18, 50), R.entre(18, 50), '#fff7a8', .5); }
    for (let i = 0; i < 60; i++) { k.fillStyle = rgba('#fffbd0', R.entre(.5, 1)); k.beginPath(); k.arc(R.entre(0, 400), R.entre(0, VH), R.entre(.8, 2.4), 0, TAU); k.fill(); }
  }
  else if (id === 'temple') {
    lavis(g, 120, H * .4, 170, 130, '#fff3c0', .9); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(112, H * .42, 40, 0, TAU); g.fill();
    chaine(g, W, H * .96, H * .55, { seed: 9, color: '#a24f1c', alpha: .55 }); pic(g, 330, H + 6, 170, H * .84, { seed: 5, color: '#7a3513', lum: '#f0a94a', pins: 6 }); pic(g, 40, H + 6, 110, H * .55, { seed: 12, color: '#8a401a', lum: '#f0a94a', pins: 4 });
    brume(g, W, H * .93, 44, L.brume, .75, 4); pavillon(g, 200, H + 7, 210, { etages: 2, color: '#2a140a', mur: '#7c2a18', lumiere: '#ffdf95', baies: 7, faitage: '#d9a53f' });
    sol(); dalles(g, H, VH, rgba('#6a3a12', .3), R); enso(g, 200, lerp(H, VH, .52), 128, { seed: 4, plat: .62, w: 13, color: '#8a4a1a', alpha: .3, sec: .75 });
    semis(70, (x, y, p) => { g.fillStyle = R.choix(['#c4441c', '#e0761f', '#a8321a', '#f0a030']); g.globalAlpha = .8; g.save(); g.translate(x, y); g.rotate(R() * TAU); const s = lerp(1.6, 4, p); g.beginPath(); g.ellipse(0, 0, s, s * .5, 0, 0, TAU); g.fill(); g.restore(); g.globalAlpha = 1; });
    for (const s of [-1, 1]) lanterne(g, 200 + s * 184, H + 84, 1.1, '#3a1a0c', '#ffdf95');
    for (const s of [-1, 1]) { const x = s < 0 ? -8 : 408; pinceau(g, courbe([{ x, y: VH * .62 }, { x: x - s * 26, y: H + 40 }, { x: x - s * 8, y: H - 60 }], 8), { w: 17, color: '#2a140a', seed: 3 + s, a1: .8, sec: .3 }); for (let i = 0; i < 90; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 74; const c = R.choix(['#d8541e', '#f08c22', '#b93517', '#f7b53a']); g.fillStyle = c; g.beginPath(); g.ellipse(x - s * 22 + Math.cos(a) * r, H - 62 + Math.sin(a) * r * .72, R.entre(3, 7), R.entre(2, 4), R() * 3, 0, TAU); g.fill(); } }
    for (let i = 0; i < 120; i++) { k.fillStyle = R.choix(['#ff5a1f', '#ffb52e', '#ffe07a']); k.globalAlpha = R.entre(.6, 1); k.save(); k.translate(R.entre(0, 400), R.entre(0, VH)); k.rotate(R() * 6); k.beginPath(); k.ellipse(0, 0, R.entre(2, 5), R.entre(1, 2.6), 0, 0, TAU); k.fill(); k.restore(); } k.globalAlpha = 1; lavis(k, 200, H, 260, 90, '#fff2a8', .7);
  }
  else if (id === 'jardin') {
    lavis(g, 300, H * .36, 150, 120, '#f0c8ff', .55); g.fillStyle = '#f7e6ff'; g.beginPath(); g.arc(306, H * .36, 30, 0, TAU); g.fill();
    chaine(g, W, H * .95, H * .6, { seed: 15, color: '#3a2560', alpha: .8 }); pavillon(g, 110, H + 6, 150, { etages: 2, color: '#170d2b', mur: '#33224f', lumiere: '#c8f07a', baies: 5, faitage: '#c9b03a' });
    brume(g, W, H * .95, 36, L.brume, .55, 6);
    for (let i = 0; i < 12; i++) plante(g, R.entre(180, 400), H + 8, R.entre(24, 62), '#251640', R.choix(['#b7e04a', '#e85aa0', '#7de0c0']), R);
    sol(); for (let i = 0; i < 7; i++) { const x = R.entre(20, 380), y = lerp(H + 50, VH - 20, R()); g.save(); g.globalAlpha = .35; g.fillStyle = '#b7e04a'; g.beginPath(); g.ellipse(x, y, R.entre(16, 40), R.entre(5, 12), 0, 0, TAU); g.fill(); g.restore(); }
    semis(30, (x, y, p) => { g.globalAlpha = .7; herbe(g, x, y, lerp(8, 17, p), '#2f2152', R); g.globalAlpha = 1; });
    for (const [x, h, c] of [[-4, 120, '#b7e04a'], [18, 78, '#e85aa0'], [404, 132, '#7de0c0'], [382, 84, '#b7e04a']]) plante(g, x, VH + 6, h, '#170d2b', c, R);
    for (let i = 0; i < 46; i++) { const x = R.entre(0, 400), y = R.entre(H * .5, VH), r = R.entre(1.4, 4); lavis(k, x, y, r * 6, r * 6, R.choix(['#d6ff7a', '#ff8fd0', '#8fffe0']), .55); k.fillStyle = '#ffffff'; k.beginPath(); k.arc(x, y, r * .6, 0, TAU); k.fill(); }
  }
  else if (id === 'arene') {
    for (let i = 0; i < 6; i++) lavis(g, R.entre(0, 400), H * R.entre(.12, .5), R.entre(50, 100), R.entre(10, 22), '#ffffff', .75);
    chaine(g, W, H * .82, H * .42, { seed: 22, color: '#4a86a8', alpha: .5 }); pavillon(g, 200, H * .86, 150, { etages: 2, color: '#241613', mur: '#8c2a22', lumiere: '#ffe6ad', baies: 5, faitage: '#d9a53f' });
    /* gradins : une foule de têtes et de chapeaux */
    for (let r = 0; r < 4; r++) { const y = H * (.8 + r * .062); g.fillStyle = ['#7d3a2c', '#6b2f25', '#59261f', '#481e1a'][r]; g.fillRect(-M, y, w2, H * .08); for (let i = 0; i < 40; i++) { const x = i * 10.6 + R.entre(-3, 3), s = 3.4 + r * .5; g.fillStyle = R.choix(['#1e1613', '#3a2a22', '#8a3328', '#d8cbb0', '#46606e', '#b98a3a']); g.beginPath(); g.ellipse(x, y + 1, s * 1.2, s * 1.4, 0, Math.PI, 0); g.fill(); g.fillStyle = R.choix(['#e4c09a', '#d8ab80', '#efd0b0']); g.beginPath(); g.arc(x, y - s * 1.2, s * .8, 0, TAU); g.fill(); if (R() < .3) { g.fillStyle = '#c8a566'; g.beginPath(); g.moveTo(x - s * 1.7, y - s * 1.4); g.lineTo(x, y - s * 3); g.lineTo(x + s * 1.7, y - s * 1.4); g.fill(); } else { g.fillStyle = '#1a1412'; g.beginPath(); g.arc(x, y - s * 1.6, s * .8, Math.PI, 0); g.fill(); } } }
    sol(); g.fillStyle = '#8c2a22'; g.fillRect(-M, H + 2, w2, 7); g.fillStyle = '#d9a53f'; g.fillRect(-M, H + 9, w2, 2);
    planches(g, H + 11, VH, rgba('#6b4a24', .32), R); enso(g, 200, lerp(H, VH, .52), 142, { seed: 8, plat: .66, w: 11, color: '#b0302a', alpha: .55, sec: .5 });
    g.save(); g.globalAlpha = .14; g.fillStyle = '#7a1c18'; g.font = '190px Pinceau'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.setTransform(ech, 0, 0, ech * .72, (200 + M) * ech, (lerp(H, VH, .52) + M) * ech); g.fillText('武', 0, 0); g.restore();
    for (const s of [-1, 1]) banniere(g, 200 + s * 180, H + 4, H * .94, s < 0 ? '#b0302a' : '#27507c', s < 0 ? '龙' : '凤');
    for (let i = 0; i < 130; i++) { k.fillStyle = R.choix(['#e0322a', '#f5b632', '#2f7fb5', '#ffffff']); k.save(); k.translate(R.entre(0, 400), R.entre(0, VH)); k.rotate(R() * 6); k.fillRect(-2.4, -1.2, 4.8, 2.4); k.restore(); }
  }
  else if (id === 'glace') {
    for (let i = 0; i < 7; i++) { const c = R.choix(['#7ff0c8', '#7fd8ff', '#c0a0ff']); trait(g, courbe([{ x: R.entre(-20, 120), y: H * R.entre(.02, .3) }, { x: R.entre(120, 260), y: H * R.entre(0, .4) }, { x: R.entre(280, 420), y: H * R.entre(0, .25) }], 12), [2, R.entre(8, 26), 2], rgba(c, .2)); }
    chaine(g, W, H * .97, H * .55, { seed: 31, color: '#2d6186', alpha: .7 }); for (const [x, l, h, s] of [[60, 130, .72, 3], [345, 150, .86, 7], [210, 90, .4, 9]]) pic(g, x, H + 4, l, H * h, { seed: s, color: '#3d7499', lum: '#eafaff', raide: .8, rides: .8 });
    brume(g, W, H * .95, 34, '#ffffff', .8, 3); sol();
    /* fissures */
    g.strokeStyle = rgba('#4a8fb0', .45); g.lineWidth = 1.1; for (let i = 0; i < 13; i++) { let x = R.entre(0, 400), y = lerp(H + 30, VH, R()), a = R.entre(-.5, .5) + (R() < .5 ? 0 : Math.PI); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { a += R.entre(-.6, .6); x += Math.cos(a) * R.entre(12, 34); y += Math.sin(a) * R.entre(6, 18); g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 9; i++) lavis(g, R.entre(0, 400), lerp(H + 30, VH, R()), R.entre(40, 90), R.entre(6, 16), '#ffffff', .8);
    for (const [x, y, s, z] of [[8, VH - 6, 58, 2], [396, VH - 30, 66, 5], [388, H + 60, 30, 8], [14, H + 74, 26, 11]]) cristal(g, x, y, s, R);
    for (let i = 0; i < 6; i++) { const c = R.choix(['#8affd6', '#8fe0ff', '#d0b0ff']); trait(k, courbe([{ x: -20, y: H * R.entre(.05, .5) }, { x: 200, y: H * R.entre(0, .5) }, { x: 420, y: H * R.entre(.05, .4) }], 14), [4, R.entre(18, 46), 4], rgba(c, .4)); } for (let i = 0; i < 90; i++) { k.fillStyle = rgba('#ffffff', R.entre(.5, 1)); k.beginPath(); k.arc(R.entre(0, 400), R.entre(0, VH), R.entre(.6, 2.6), 0, TAU); k.fill(); }
  }
  else if (id === 'culte') {
    lavis(g, 200, H * .48, 190, 150, '#ff5a3a', .55); g.fillStyle = '#f0331f'; g.beginPath(); g.arc(200, H * .46, 62, 0, TAU); g.fill();
    for (const [x, l, h, s] of [[30, 120, .95, 2], [110, 70, .55, 4], [296, 80, .62, 6], [372, 130, 1, 8]]) pic(g, x, H + 8, l, H * h, { seed: s, color: '#1a090d', lum: '#a8201f', raide: .7 });
    pavillon(g, 200, H + 6, 150, { etages: 3, color: '#0c0507', mur: '#2a0b10', lumiere: '#ff6a3a', baies: 5, faitage: '#c9a227' }); brume(g, W, H * .98, 30, '#e8452f', .5, 5);
    sol(); dalles(g, H, VH, rgba('#120407', .55), R); g.save(); g.globalAlpha = .4; for (let i = 0; i < 9; i++) { let x = R.entre(0, 400), y = lerp(H + 40, VH, R()), a = R() * 6; g.strokeStyle = '#ff5a2a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { a += R.entre(-.7, .7); x += Math.cos(a) * 20; y += Math.sin(a) * 11; g.lineTo(x, y); } g.stroke(); } g.restore();
    for (const s of [-1, 1]) { banniere(g, 200 + s * 186, H + 30, H * .8, '#120609', '魔', '#e0302a'); lanterne(g, 200 + s * 158, H + 58, .9, '#0c0507', '#ff6a3a'); }
    for (let i = 0; i < 50; i++) { const x = R.entre(0, 400), y = R.entre(H * .3, VH), s = R.entre(5, 16); trait(k, courbe([{ x, y }, { x: x + s * .4, y: y - s }, { x: x - s * .1, y: y - s * 2.2 }], 5), [s * .6, s * .4, .3], R.choix(['#ff4a2a', '#ff8a3a', '#ffd070'])); } lavis(k, 200, H * .46, 240, 200, '#ff7a4a', .6);
  }
  else if (id === 'prunier') {
    g.fillStyle = '#fff6ea'; g.beginPath(); g.arc(280, H * .42, 50, 0, TAU); g.fill(); lavis(g, 280, H * .42, 150, 120, '#fff0e0', .6);
    chaine(g, W, H * .96, H * .5, { seed: 41, color: '#a04a66', alpha: .5 }); for (const [x, l, h, s] of [[70, 140, .9, 3], [190, 80, .5, 5], [350, 120, .66, 8]]) pic(g, x, H + 6, l, H * h, { seed: s, color: '#6e2a44', lum: '#f7a7a0', pins: 5 });
    brume(g, W, H * .95, 44, L.brume, .85, 5); pavillon(g, 236, H + 6, 110, { etages: 2, color: '#2a121c', mur: '#7c2c3e', lumiere: '#ffe0b0', baies: 4 }); sol();
    for (let i = 0; i < 8; i++) lavis(g, R.entre(0, 400), lerp(H + 30, VH, R()), R.entre(60, 120), R.entre(8, 20), '#ffffff', .75);
    semis(60, (x, y, p) => fleur(g, x, y, lerp(1.4, 3.4, p), R.choix(['#d6385a', '#e86a84', '#c22a4a']), R() * 6)); semis(14, (x, y, p) => { g.globalAlpha = .6; herbe(g, x, y, lerp(6, 13, p), '#7a4a56', R); g.globalAlpha = 1; });
    g.save(); prunier(g, -14, VH * .66, 300, { seed: 5, angle: -1.05, gen: 4, color: '#26121a', fleurColor: '#d6385a', taille: .85 }); g.translate(400, 0); g.scale(-1, 1); prunier(g, -16, VH * .5, 210, { seed: 14, angle: -1.15, gen: 4, color: '#26121a', fleurColor: '#e25a76', taille: .9 }); g.restore();
    for (let i = 0; i < 150; i++) fleur(k, R.entre(0, 400), R.entre(0, VH), R.entre(1.6, 4.6), R.choix(['#ff3f68', '#ff8fa6', '#ffffff']), R() * 6);
  }
  else { /* page blanche */
    g.save(); g.globalAlpha = .2; pic(g, 90, H + 6, 140, H * .7, { seed: 3, color: '#b9b2a4' }); pic(g, 310, H + 6, 170, H * .85, { seed: 6, color: '#b9b2a4' }); g.restore(); brume(g, W, H, 60, '#ffffff', 1, 4); sol();
    g.save(); g.globalAlpha = .5; for (let i = 0; i < 9; i++) { const x = 30 + i * 43; g.fillStyle = rgba('#17120f', .05); for (let j = 0; j < 16; j++) g.fillRect(x, H + 40 + j * 40, 1, 34); } g.restore();
    enso(k, 200, lerp(H, VH, .5), 150, { seed: 5, plat: .7, w: 26, color: '#17120f', alpha: .55, sec: .7 });
  }
  /* Vignette douce, grain */
  const v = g.createLinearGradient(0, VH * .78, 0, VH + M); v.addColorStop(0, rgba(enc, 0)); v.addColorStop(1, rgba(enc, id === 'blanc' ? .06 : .3)); g.fillStyle = v; g.fillRect(-M, VH * .78, w2, VH * .22 + M);
  for (const s of [0, 1]) { const q = g.createLinearGradient(s ? W + M : -M, 0, s ? W - 40 : 40, 0); q.addColorStop(0, rgba(enc, id === 'blanc' ? .05 : .26)); q.addColorStop(1, rgba(enc, 0)); g.fillStyle = q; g.fillRect(s ? W - 40 : -M, -M, 54, VH + M * 2); }
  g.setTransform(1, 0, 0, 1, 0, 0); texture(g, f.w, f.h, .9);
  return { fond: f.c, eclat: e.c, marge: M };
}

/* ombre, corps, lumière */
const NUEES = {
  pavillon: ['#4a0f14', '#8c2618', '#e2602c'], bambous: ['#2a7565', '#58a98a', '#a4dab0'], temple: ['#b0602a', '#e09844', '#ffdf9c'], jardin: ['#2c1c56', '#5c3c8c', '#a97cc6'], arene: ['#5a97c0', '#a4cde2', '#ffffff'],
  glace: ['#1c4774', '#3c78a4', '#8cc2dc'], culte: ['#1c070c', '#520e15', '#a8241a'], prunier: ['#ac4460', '#e28c92', '#ffdccf']
};
function nuees(g, x, y, l, h, R, c, a = 1) {
  /* Un banc : des bouffées de tailles inégales qui se chevauchent, base plate, crête éclairée */
  const B = []; for (let i = 0; i < 15; i++) { const u = i / 14 * 2 - 1, k = Math.sqrt(1 - u * u * .9); B.push([x + u * l, y + h * .12 * (1 - k), h * R.entre(.24, .62) * k + 3]); }
  const P = B.map(() => Array.from({ length: 13 }, () => R.entre(.88, 1.1)));
  g.save(); g.globalAlpha = a; g.beginPath(); g.rect(x - l * 2, y - h * 2, l * 4, h * 2.22); g.clip();
  for (let q = 0; q < 3; q++) { g.fillStyle = c[q]; g.beginPath(); B.forEach(([bx, by, r], i) => { if (q === 2 && r < h * .3) return; const k = [1, .9, .66][q], X = bx + r * .14 * q, Y = by - r * [0, .02, .26][q]; for (let j = 0; j <= 13; j++) { const t = j / 13 * TAU, m = r * k * P[i][j % 13], px = X + Math.cos(t) * m * 1.35, py = Y + Math.sin(t) * m * (Math.sin(t) > 0 ? [.5, .12, .1][q] : .95); j ? g.lineTo(px, py) : g.moveTo(px, py); } }); g.fill('nonzero'); }
  g.restore();
}
function dalles(g, H, VH, c, R) {
  g.save(); g.strokeStyle = c; g.lineWidth = 1.1; const n = 11, ys = []; for (let i = 0; i <= n; i++) ys.push(lerp(H + 8, VH + 14, Math.pow(i / n, 1.55)));
  for (let i = 0; i < n; i++) { const y0 = ys[i], y1 = ys[i + 1], p0 = (y0 - H) / (VH - H), p1 = (y1 - H) / (VH - H); g.globalAlpha = lerp(.4, 1, p0); g.beginPath(); g.moveTo(-14, y0 + R.entre(-1, 1)); g.lineTo(414, y0 + R.entre(-1, 1)); const l = 62, dec = (i % 2) * l / 2; for (let x = -8; x <= 8; x++) { const u = x * l + dec; g.moveTo(200 + u * lerp(.62, 1.15, p0), y0); g.lineTo(200 + u * lerp(.62, 1.15, p1), y1); } g.stroke(); }
  g.restore();
}
function planches(g, y0, VH, c, R) { g.save(); g.strokeStyle = c; g.lineWidth = 1.1; g.beginPath(); for (let i = -9; i <= 9; i++) { g.moveTo(200 + i * 27, y0); g.lineTo(200 + i * 46, VH + 14); } g.stroke(); g.globalAlpha = .7; g.beginPath(); for (let i = 0; i < 26; i++) { const t = R(), y = lerp(y0, VH, t), j = R.int(-8, 8), a = 200 + j * lerp(27, 46, t), b = 200 + (j + 1) * lerp(27, 46, t); g.moveTo(a, y); g.lineTo(b, y); } g.stroke(); g.restore(); }
function lanterne(g, x, y, s, c, l) { g.save(); g.translate(x, y); g.scale(s, s); lavis(g, 0, -34, 40, 40, l, .5); g.fillStyle = c; g.fillRect(-4, -26, 8, 26); g.fillRect(-9, -3, 18, 5); g.fillRect(-10, -42, 20, 17); g.fillStyle = l; g.fillRect(-6, -39, 12, 11); g.fillStyle = c; g.fillRect(-1, -39, 2, 11); toit(g, 0, -41, 26, 9, { color: c }); g.restore(); }
function banniere(g, x, y, h, c, txt, tc) { g.save(); g.fillStyle = '#2a1812'; g.fillRect(x - 1.6, y - h, 3.2, h); g.fillRect(x - 17, y - h + 4, 34, 3); g.fillStyle = c; g.beginPath(); g.moveTo(x - 15, y - h + 7); g.lineTo(x + 15, y - h + 7); g.lineTo(x + 15, y - h * .3); g.lineTo(x, y - h * .36); g.lineTo(x - 15, y - h * .3); g.closePath(); g.fill(); g.fillStyle = tc || '#fff1d6'; g.font = '27px Pinceau'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y - h * .74); g.restore(); }
function cristal(g, x, y, s, R) { for (const [dx, h, w, a] of [[-.45, .8, .3, -.3], [.4, .9, .32, .28], [0, 1.35, .42, 0]]) { g.save(); g.translate(x + dx * s, y); g.rotate(a); const H = h * s, W = w * s; g.fillStyle = '#bfe6f3'; g.beginPath(); g.moveTo(-W / 2, 0); g.lineTo(-W / 2, -H * .72); g.lineTo(0, -H); g.lineTo(W / 2, -H * .72); g.lineTo(W / 2, 0); g.closePath(); g.fill(); g.fillStyle = '#6fb3d0'; g.beginPath(); g.moveTo(W * .06, 0); g.lineTo(W * .06, -H * .66); g.lineTo(0, -H); g.lineTo(W / 2, -H * .72); g.lineTo(W / 2, 0); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-W * .3, -H * .1); g.lineTo(-W * .3, -H * .66); g.stroke(); g.restore(); } }
function plante(g, x, y, h, c, fl, R) { const k = R.entre(-.25, .25), e = { x: x + k * h, y: y - h }; trait(g, courbe([{ x, y }, { x: x + k * h * .2, y: y - h * .5 }, e], 6), [h * .06, h * .045, h * .03], c); for (let i = 0; i < 3; i++) { const t = R.entre(.2, .7), s = R.signe(), px = lerp(x, e.x, t * t), py = y - h * t; trait(g, courbe([{ x: px, y: py }, { x: px + s * h * .16, y: py - h * .12 }, { x: px + s * h * .3, y: py + h * .02 }], 5), [.6, h * .075, .4], c); } lavis(g, e.x, e.y, h * .3, h * .3, fl, .5); for (let i = 0; i < 6; i++) { const a = -Math.PI * i / 5; trait(g, courbe([e, { x: e.x + Math.cos(a) * h * .1, y: e.y + Math.sin(a) * h * .16 }, { x: e.x + Math.cos(a) * h * .2, y: e.y + Math.sin(a) * h * .14 }], 4), [.6, h * .05, .3], fl); } }
