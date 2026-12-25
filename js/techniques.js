'use strict';
/* ==========================================================================
   Techniques, écoles et lames.
   Une technique est une fiche : un nom, un texte, et ce qu'elle fait aux
   moments clés du combat (trait, coup porté, parade, mort d'un ennemi…).
   ========================================================================== */
const ECOLES = {
  prunier: { nom: 'Prunier',        hz: '梅', c: '#c8324a', res: 'Coups critiques : +10 % de chances' },
  foudre:  { nom: 'Foudre',         hz: '雷', c: '#4a5fd0', res: 'Éclairs : +40 % de dégâts' },
  glace:   { nom: 'Glace',          hz: '冰', c: '#3f8fb5', res: 'Ennemis transis : +20 % de dégâts subis' },
  poison:  { nom: 'Poison',         hz: '毒', c: '#5d8a2e', res: 'Poison : +50 % de dégâts' },
  airain:  { nom: 'Corps d’airain', hz: '金', c: '#b0811a', res: '+20 vie, −12 % de dégâts subis' },
  demon:   { nom: 'Démon',          hz: '魔', c: '#8a1424', res: 'Tous tes dégâts : +15 %' },
  ombre:   { nom: 'Ombre',          hz: '影', c: '#55527c', res: '12 % de chances d’esquiver' },
  ivresse: { nom: 'Ivresse',        hz: '醉', c: '#c46a1d', res: 'Éveil : +25 % plus vite' },
  encre:   { nom: 'Encre',          hz: '墨', c: '#2a2320', res: '+25 encre' }
};
const RESONANCE = {
  prunier: st => { st.crit += .1; }, foudre: st => { st.foudre = (st.foudre || 1) + .4; }, glace: st => { st.transi = .2; }, poison: st => { st.venin = (st.venin || 1) + .5; },
  airain: st => { st.pvMax += 20; st.reduc += .12; }, demon: st => { st.atk *= 1.15; }, ombre: st => { st.esquive += .12; }, ivresse: st => { st.eveilGain *= 1.25; }, encre: st => { st.encreMax += 25; }
};
const niv = (n, ...v) => v[clamp(n, 1, v.length) - 1], pc = v => Math.round(v * 100) + ' %', fr = v => String(v).replace('.', ',');
/* Petites briques partagées */
const lancePetale = (C, e, k, c) => { const R = C.R, s = C.hasardE(e) || (e.vie > 0 ? e : null); if (!s || C.proj.length > 70) return; C.tire(null, e.x, e.y - 26, R() * TAU, 230, { camp: 'h', type: 'petale', k: k, cherche: 9, cible: s, r: 9, vie: 2, c: c || '#e0405f' }); };
function foudroie(C, x, y, e, k, prof = 0) { if (!e || e.vie <= 0) return; C.eclair(x, y, e.x, e.y - 24); Son.fx('foudre'); C.blesse(e, C.st.atk * k * (C.st.foudre || 1), { sec: true, ang: Math.atan2(e.y - y, e.x - x), foudre: true }); if (C.a('jugement')) { C.etourdit(e, .45); if (prof < 1) { const s = C.hasardE(e); C.plusTard(.07, () => foudroie(C, e.x, e.y - 24, s || e, k * .7, 1)); } } }
const ciel = (C, e, k) => { if (e) { foudroie(C, e.x + C.R.entre(-40, 40), C.HZ - 70, e, k); C.anneau(e.x, e.y - 6, 4, 44, '#dfe4ff', .22); } };
const empoisonne = (C, e, n = 1) => { const L = C.a('mille'), k = .14 * (C.st.venin || 1) * (L ? 2 : 1); for (let i = 0; i < n; i++) C.dot(e, 'venin', C.st.atk * k, 4, L ? 12 : 5); };
const aiguille = (C, x, y, s, k, v = 1) => C.tire(null, x, y - 20, Math.atan2(s.y - y, s.x - x), 420, { camp: 'h', type: 'aiguille', k, r: 7, vie: 1.2, cible: s, cherche: 3, c: '#e8ffe0', impact: e => { if (v) empoisonne(C, e, v); } });

const TECHNIQUES = {
  /* ---------------------------------------------------------------- Prunier */
  pluie: { e: 'prunier', nom: 'Pluie de pétales', hz: '雨', txt: n => `Chaque coup a ${pc(niv(n, .28, .38, .48))} de chances de lancer un pétale chercheur.`, touche(C, n, e, o) { if (C.R() < niv(n, .28, .38, .48)) lancePetale(C, e, .45); } },
  vingt: { e: 'prunier', r: 1, nom: 'Vingt-quatre fleurs', hz: '花', txt: n => `Tous les ${niv(n, 14, 12, 10)} coups, une floraison frappe tous les ennemis (${pc(niv(n, .7, .9, 1.1))}).`, touche(C, n, e, o, d, m) { m.k = (m.k || 0) + 1; if (m.k >= niv(n, 14, 12, 10)) { m.k = 0; Son.fx('eclosion'); for (const x of C.en) if (x.vie > 0) { C.petales(x.x, x.y - 24, 9); C.blesse(x, C.st.atk * niv(n, .7, .9, 1.1), { sec: true }); } } } },
  parfum: { e: 'prunier', nom: 'Parfum de l’hiver', hz: '香', txt: n => `Critiques : +${pc(niv(n, .07, .11, .15))} de chances, +${pc(niv(n, .2, .35, .5))} de dégâts.`, stats(st, n) { st.crit += niv(n, .07, .11, .15); st.critMult += niv(n, .2, .35, .5); } },
  branche: { e: 'prunier', nom: 'Branche brisée', hz: '折', txt: n => `Chaque angle vif de ton trait éclate en pétales (${pc(niv(n, .6, .8, 1))}).`, apres(C, n, T) { for (const c of T.a.coins.slice(0, 4)) { C.petales(c.x, c.y - 12, 12); C.anneau(c.x, c.y - 8, 6, 62, '#e0405f', .28); C.zoneDegats(c.x, c.y, 60, niv(n, .6, .8, 1)); } } },
  tranchant: { e: 'prunier', r: 1, nom: 'Pétale tranchant', hz: '锋', txt: n => `Un coup critique libère ${niv(n, 'un pétale', 'deux pétales', 'trois pétales')} (60 %).`, touche(C, n, e, o) { if (o.crit) for (let i = 0; i < n; i++) lancePetale(C, e, .6, '#ffffff'); } },
  tardive: { e: 'prunier', r: 1, nom: 'Floraison tardive', hz: '晚', txt: n => `Sous 35 % de vie : +${pc(niv(n, .35, .5, .65))} de dégâts. La première fois, +15 vie.`, mult(C, n, v) { return C.h.pv / C.h.pvMax < .35 ? v * (1 + niv(n, .35, .5, .65)) : v; }, blessure(C, n, d, e, m) { if (!m.f && C.h.pv > 0 && C.h.pv / C.h.pvMax < .35) { m.f = 1; C.soigne(15); C.petales(C.h.x, C.h.y - 24, 26); C.zoneDegats(C.h.x, C.h.y, 90, 1, { pousse: 160 }); } } },
  printemps: { e: 'prunier', r: 2, nom: 'Printemps éternel', hz: '春', txt: () => 'Dès « Grand style », chaque coup est critique et fait naître un pétale.', mult(C, n, v, c) { if (C.h.elan >= 3) c.crit = true; return v; }, touche(C, n, e) { if (C.h.elan >= 3) lancePetale(C, e, .5); } },
  /* ---------------------------------------------------------------- Foudre */
  arc: { e: 'foudre', nom: 'Arc errant', hz: '电', txt: n => `Chaque coup saute sur l’ennemi le plus proche (${pc(niv(n, .28, .38, .48))}).`, touche(C, n, e) { const s = C.proche(e.x, e.y, 150, e); if (s) foudroie(C, e.x, e.y - 24, s, niv(n, .28, .38, .48)); } },
  croisement: { e: 'foudre', nom: 'Croisement', hz: '交', txt: n => `Là où ton trait se croise, la foudre tombe (${pc(niv(n, 1.2, 1.6, 2))}).`, apres(C, n, T) { T.a.crois.slice(0, 5).forEach((c, i) => C.plusTard(i * .06, () => { C.eclair(c.x + C.R.entre(-40, 40), C.HZ - 70, c.x, c.y - 10); C.anneau(c.x, c.y - 8, 6, 58, '#dfe4ff', .25); C.secoue(4); Son.fx('foudre'); C.zoneDegats(c.x, c.y, 54, niv(n, 1.2, 1.6, 2) * (C.st.foudre || 1), { foudre: true }); })); } },
  vitesse: { e: 'foudre', nom: 'Pas foudroyant', hz: '速', txt: n => `Les longs traits (deux tiers de l’écran) frappent ${pc(niv(n, .22, .33, .44))} plus fort.`, mult(C, n, v, c) { return c.T.L > 260 ? v * (1 + niv(n, .22, .33, .44)) : v; } },
  charge: { e: 'foudre', nom: 'Charge statique', hz: '蓄', txt: n => `Un trait sur quatre est chargé : +${pc(niv(n, .8, 1.1, 1.4))} de dégâts.`, trait(C, n, T, m) { m.k = (m.k || 0) + 1; if (m.k >= 4) { m.k = 0; T.base *= 1 + niv(n, .8, 1.1, 1.4); T.couleur = '#3f55d8'; C.anneau(C.h.x, C.h.y - 14, 8, 70, '#8f9dff', .3); Son.fx('foudre'); } } },
  tonnerre: { e: 'foudre', r: 1, nom: 'Tonnerre lointain', hz: '霆', txt: n => `Chaque parade foudroie ${niv(n, 2, 3, 4)} ennemis.`, pare(C, n) { const L = C.R.melange(C.en.filter(e => e.vie > 0)).slice(0, niv(n, 2, 3, 4)); L.forEach((e, i) => C.plusTard(.05 + i * .06, () => ciel(C, e, 1))); } },
  nuages: { e: 'foudre', r: 1, nom: 'Nuages noirs', hz: '云', txt: n => `Toutes les ${fr(niv(n, 2.6, 2.1, 1.6))} s, la foudre frappe un ennemi au hasard (80 %).`, pas(C, n, dt, m) { m.t = (m.t || 0) + dt; if (m.t > niv(n, 2.6, 2.1, 1.6)) { m.t = 0; ciel(C, C.hasardE(), .8); } } },
  jugement: { e: 'foudre', r: 2, nom: 'Jugement du ciel', hz: '天', txt: () => 'Chaque éclair en appelle un second et étourdit. Tes contres font tomber la foudre.', contre(C, n, e) { ciel(C, e, 1.4); } },
  /* ---------------------------------------------------------------- Glace */
  givre: { e: 'glace', nom: 'Sillage de givre', hz: '霜', txt: n => `Ton trait gèle le sol ${fr(niv(n, 2, 2.6, 3.2))} s : il blesse et ralentit.`, fin(C, n, T) { C.sillage(T.pts.slice(), niv(n, 2, 2.6, 3.2), 'givre', e => { e.froid = 1; C.blesse(e, C.st.atk * niv(n, .11, .14, .17), { sec: true, muet: true, dot: 'gel' }); }, 13); } },
  gel: { e: 'glace', r: 1, nom: 'Gel profond', hz: '冻', txt: n => `Le troisième coup reçu gèle la cible ${fr(niv(n, 1, 1.3, 1.6))} s.`, touche(C, n, e) { e.mem.gel = (e.mem.gel || 0) + 1; if (e.mem.gel >= 3) { e.mem.gel = 0; C.gelerE(e, niv(n, 1, 1.3, 1.6)); } } },
  eclats: { e: 'glace', nom: 'Éclats', hz: '碎', txt: n => `+${pc(niv(n, .28, .42, .56))} de dégâts aux ennemis transis ou gelés. Ils éclatent en mourant.`, degats(C, n, v, e) { return e.froid > 0 || e.glace > 0 ? v * (1 + niv(n, .28, .42, .56)) : v; }, mort(C, n, e) { if (e.froid > 0 || e.glace > 0) { C.eclats(e.x, e.y - 22, '#d9f4ff', 12); for (let i = 0; i < 5; i++) C.tire(null, e.x, e.y - 20, i * TAU / 5 + C.R(), 330, { camp: 'h', type: 'glacon', k: .4, r: 8, vie: .7 }); } } },
  polaire: { e: 'glace', r: 1, nom: 'Cercle polaire', hz: '环', txt: n => `Tes boucles gèlent ce qu’elles enferment ${fr(niv(n, 1.4, 1.9, 2.4))} s.`, lacet(C, n, B, nb) { for (const e of C.en) if (e.vie > 0 && dansPoly(e.x, e.y - 6, B.poly)) C.plusTard(.3, () => e.vie > 0 && C.gelerE(e, niv(n, 1.4, 1.9, 2.4))); } },
  souffle: { e: 'glace', nom: 'Souffle glacial', hz: '息', txt: n => `Ton attention dure ${pc(niv(n, .4, .65, .9))} plus longtemps.`, stats(st, n) { st.focus *= 1 + niv(n, .4, .65, .9); } },
  armure: { e: 'glace', r: 1, nom: 'Armure de givre', hz: '甲', txt: n => `Un bouclier de glace annule un coup. Il revient en ${niv(n, 13, 10, 7)} s.`, debut(C) { C.h.bouclier = 1; }, pas(C, n, dt, m) { if (C.h.bouclier > 0) { m.t = 0; return; } m.t = (m.t || 0) + dt; if (m.t > niv(n, 13, 10, 7)) { C.h.bouclier = 1; C.anneau(C.h.x, C.h.y - 14, 50, 26, '#d9f4ff', .35); Son.fx('glace'); } } },
  zero: { e: 'glace', r: 2, nom: 'Zéro absolu', hz: '寂', txt: () => 'Une parade parfaite ou un Éveil gèle tout l’écran.', _g(C) { C.flash('#d9f4ff', .45, .4); Son.fx('glace'); for (const e of C.en) if (e.vie > 0) C.gelerE(e, 1.8); }, pare(C, n, e, p) { if (p) C.plusTard(.12, () => this._g(C)); }, eveil(C) { this._g(C); } },
  /* ---------------------------------------------------------------- Poison */
  enduite: { e: 'poison', nom: 'Lame enduite', hz: '涂', txt: n => `Tes coups empoisonnent${niv(n, '', ' deux fois', ' trois fois')} (4 s, se cumule 5 fois).`, touche(C, n, e) { empoisonne(C, e, n); } },
  aiguilles: { e: 'poison', nom: 'Aiguilles cachées', hz: '针', txt: n => `La fin de chaque trait lance ${niv(n, 3, 4, 6)} aiguilles empoisonnées.`, fin(C, n, T, p) { const L = C.en.filter(e => e.vie > 0 && e.nait <= 0).sort((a, b) => dist(a, p) - dist(b, p)); if (L.length) for (let i = 0; i < niv(n, 3, 4, 6); i++) { const s = L[i % L.length]; C.plusTard(.05 + i * .03, () => aiguille(C, p.x, p.y, s, .32)); } } },
  contagion: { e: 'poison', nom: 'Contagion', hz: '疫', txt: n => `Un empoisonné qui meurt contamine ses voisins (${niv(n, 2, 3, 5)} doses).`, mort(C, n, e) { if (!e.dots.venin) return; C.anneau(e.x, e.y - 10, 8, 120, '#c5ff5e', .4); for (const x of C.en) if (x.vie > 0 && x !== e && dist(x, e) < 130) empoisonne(C, x, niv(n, 2, 3, 5)); } },
  nuage: { e: 'poison', r: 1, nom: 'Nuage toxique', hz: '雾', txt: n => `Là où tu pars, un nuage empoisonné reste ${fr(niv(n, 2.4, 3, 3.6))} s.`, trait(C, n, T) { if (T.L < 60) return; C.zone({ x: T.x0, y: T.y0, r: niv(n, 46, 54, 62), camp: 'h', d: niv(n, 2.4, 3, 3.6), pas: .5, c: '#9fd13f', style: 'bulles', effet: e => { empoisonne(C, e); C.blesse(e, C.st.atk * .1, { sec: true, muet: true, dot: 'venin' }); } }); } },
  patient: { e: 'poison', r: 1, nom: 'Venin patient', hz: '蛊', txt: n => `Les empoisonnés subissent +${pc(niv(n, .2, .3, .4))} de dégâts.`, degats(C, n, v, e, o) { return e.dots.venin && !o.dot ? v * (1 + niv(n, .2, .3, .4)) : v; } },
  antidote: { e: 'poison', nom: 'Antidote', hz: '药', txt: n => `Chaque empoisonné vaincu te rend ${niv(n, 2, 3, 4)} vie.`, mort(C, n, e) { if (e.dots.venin) C.soigne(niv(n, 2, 3, 4)); } },
  mille: { e: 'poison', r: 2, nom: 'Mille morts', hz: '千', txt: () => 'Le poison se cumule 12 fois et ronge deux fois plus vite.' },
  /* ---------------------------------------------------------------- Corps d'airain */
  cloche: { e: 'airain', nom: 'Cloche d’or', hz: '钟', txt: n => `Chaque parade résonne et repousse tout autour de toi (${pc(niv(n, .8, 1.1, 1.4))}).`, pare(C, n) { const h = C.h; C.anneau(h.x, h.y - 16, 14, 118, '#ffd76a', .35); Son.fx('gong'); C.zoneDegats(h.x, h.y, 108, niv(n, .8, 1.1, 1.4), { pousse: 230 }); } },
  peau: { e: 'airain', nom: 'Peau de bronze', hz: '铜', txt: n => `−${pc(niv(n, .14, .2, .26))} de dégâts subis.`, stats(st, n) { st.reduc += niv(n, .14, .2, .26); } },
  paume: { e: 'airain', nom: 'Paume du Bouddha', hz: '掌', txt: n => `Les traits courts frappent ${pc(niv(n, .45, .65, .85))} plus fort.`, mult(C, n, v, c) { return c.T.L < 140 ? v * (1 + niv(n, .45, .65, .85)) : v; } },
  riposte: { e: 'airain', nom: 'Riposte', hz: '返', txt: n => `Après une parade, ton prochain trait : +${pc(niv(n, .7, 1, 1.3))}.`, pare(C, n, e, p, o, m) { m.ok = 3.5; }, pas(C, n, dt, m) { if (m.ok > 0) m.ok -= dt; }, trait(C, n, T, m) { if (m.ok > 0) { m.ok = 0; T.base *= 1 + niv(n, .7, 1, 1.3); T.couleur = '#b0811a'; } } },
  dragon: { e: 'airain', nom: 'Souffle du dragon', hz: '龙', txt: n => `+${niv(n, 25, 40, 55)} vie. Chaque victoire rend ${niv(n, 5, 7, 9)} vie.`, stats(st, n) { st.pvMax += niv(n, 25, 40, 55); }, victoire(C, n) { C.soigne(niv(n, 5, 7, 9)); } },
  pietine: { e: 'airain', r: 1, nom: 'Piétinement', hz: '震', txt: n => `Ton arrivée fait trembler le sol (${pc(niv(n, .45, .6, .75))}).`, fin(C, n, T, p) { if (T.L < 70) return; C.plusTard(.05, () => { C.anneau(p.x, p.y, 10, 78, '#ffd76a', .28); C.zoneDegats(p.x, p.y, niv(n, 60, 68, 76), niv(n, .45, .6, .75), { pousse: 60 }); C.secoue(3); }); } },
  indestructible: { e: 'airain', r: 2, nom: 'Corps indestructible', hz: '刚', txt: () => 'Une fois par combat, tu refuses de mourir (40 % de vie). Parade 40 % plus facile.', stats(st) { st.parade *= 1.4; }, sursis(C, n, m) { if (m.f) return false; m.f = 1; const h = C.h; h.pv = Math.round(h.pvMax * .4); h.inv = 1.6; C.texte(h.x, h.y - 100, 'Je tiens debout !', '#ffd76a', 24); C.anneau(h.x, h.y - 16, 14, 170, '#ffd76a', .5); C.zoneDegats(h.x, h.y, 140, 1.5, { pousse: 260 }); Son.fx('gong'); return true; } },
  /* ---------------------------------------------------------------- Démon */
  soif: { e: 'demon', r: 1, nom: 'Soif de sang', hz: '血', txt: n => `Chaque ennemi vaincu te rend ${niv(n, 2, 3, 4)} vie.`, stats(st, n) { st.vol += niv(n, 2, 3, 4); } },
  flamme: { e: 'demon', nom: 'Flamme noire', hz: '焰', txt: n => `Ton trait brûle le sol ${fr(niv(n, 2, 2.5, 3))} s.`, fin(C, n, T) { C.sillage(T.pts.slice(), niv(n, 2, 2.5, 3), 'flammeNoire', e => C.blesse(e, C.st.atk * niv(n, .17, .22, .27), { sec: true, muet: true, dot: 'feu' }), 13); } },
  pacte: { e: 'demon', r: 1, nom: 'Pacte', hz: '契', txt: n => `+${pc(niv(n, .3, .42, .55))} de dégâts, mais −25 % de vie.`, stats(st, n) { st.pvMax *= .75; st.atk *= 1 + niv(n, .3, .42, .55); } },
  rage: { e: 'demon', nom: 'Rage', hz: '怒', txt: n => `Plus tu es blessé, plus tu frappes fort (jusqu’à +${pc(niv(n, .5, .7, .9))}).`, mult(C, n, v) { return v * (1 + niv(n, .5, .7, .9) * (1 - C.h.pv / C.h.pvMax)); } },
  devorer: { e: 'demon', nom: 'Dévorer l’encre', hz: '吞', txt: n => `Chaque coup rend ${niv(n, 2, 3, 4)} encre de plus.`, stats(st, n) { st.rendu += niv(n, 2, 3, 4); } },
  cent: { e: 'demon', r: 1, nom: 'Marche des cent démons', hz: '百', txt: n => `Les ennemis vaincus explosent (${pc(niv(n, .65, .9, 1.15))}).`, mort(C, n, e) { const x = e.x, y = e.y; C.plusTard(.12, () => { C.anneau(x, y - 12, 10, 78, SANG, .3); for (let i = 0; i < 9; i++) C.goutte(x, y - 14, i % 2 ? SANG : '#1a0508', 280); C.zoneDegats(x, y, 68, niv(n, .65, .9, 1.15), { pousse: 70 }); }); } },
  celeste: { e: 'demon', r: 2, nom: 'Épée du Démon Céleste', hz: '魔', txt: () => 'Tes traits longs libèrent un croissant noir qui traverse tout (130 %).', fin(C, n, T, p) { if (T.L < 160) return; const q = T.pts[Math.max(0, T.pts.length - 9)], a = Math.atan2(p.y - q.y, p.x - q.x); Son.fx('elan', 1); C.tire(null, p.x, p.y - 16, a, 460, { camp: 'h', type: 'lame', c: '#1a0508', k: 1.3, r: 24, vie: 1.3, perce: true }); } },
  /* ---------------------------------------------------------------- Ombre */
  echo: { e: 'ombre', r: 1, nom: 'Écho', hz: '回', txt: n => `Ton ombre redessine chaque trait (${pc(niv(n, .35, .48, .6))}).`, fin(C, n, T) { C.echo(T.pts, .55, niv(n, .35, .48, .6)); } },
  sanstrace: { e: 'ombre', nom: 'Pas sans trace', hz: '踏', txt: n => `${pc(niv(n, .11, .16, .21))} de chances d’esquiver un coup.`, stats(st, n) { st.esquive += niv(n, .11, .16, .21); } },
  dos: { e: 'ombre', nom: 'Frappe dans le dos', hz: '背', txt: n => `Frapper par-derrière : +${pc(niv(n, .4, .55, .7))}.`, mult(C, n, v, c) { if (!c.dos) return v; c.tags && c.tags.push('dos'); return v * (1 + niv(n, .4, .55, .7)); } },
  double: { e: 'ombre', r: 1, nom: 'Double lame', hz: '双', txt: n => `${pc(niv(n, .22, .32, .42))} de chances de frapper deux fois.`, touche(C, n, e, o) { if (o.coup && C.R() < niv(n, .22, .32, .42)) C.plusTard(.09, () => { if (e.vie > 0) { C.blesse(e, C.st.atk * .75, { sec: true, ang: (o.ang || 0) + 1.4 }); C.marques.push({ x: e.x, y: e.y - 20, ang: (o.ang || 0) + 1.4, t: 0 }); } }); } },
  assassinat: { e: 'ombre', r: 1, nom: 'Assassinat', hz: '刺', txt: n => `Achève les ennemis sous ${pc(niv(n, .16, .22, .28))} de vie. Maîtres : +30 % de dégâts sous ce seuil.`, degats(C, n, v, e) { const s = niv(n, .16, .22, .28); return e.boss && e.vie / e.vieMax < s ? v * 1.3 : v; }, touche(C, n, e) { if (!e.boss && e.vie > 0 && e.vie / e.vieMax < niv(n, .16, .22, .28)) { C.texte(e.x, e.y - 84, 'Achevé', '#d9d2ff', 15); C.blesse(e, e.vie + 5, { sec: true }); } } },
  manteau: { e: 'ombre', nom: 'Manteau de nuit', hz: '夜', txt: n => `Après chaque trait, tu restes insaisissable ${fr(niv(n, .25, .35, .45))} s.`, fin(C, n) { C.h.inv = Math.max(C.h.inv, .16 + niv(n, .25, .35, .45)); } },
  armee: { e: 'ombre', r: 2, nom: 'Armée d’ombres', hz: '军', txt: () => 'Deux ombres de plus redessinent chacun de tes traits (35 %).', fin(C, n, T) { C.echo(T.pts, .8, .35, 14); C.echo(T.pts, 1.05, .35, -14); } },
  /* ---------------------------------------------------------------- Ivresse */
  ivre: { e: 'ivresse', nom: 'Poing ivre', hz: '摇', txt: n => `Plus ton trait zigzague, plus il frappe fort (jusqu’à +${pc(niv(n, .4, .55, .7))}).`, mult(C, n, v, c) { return v * (1 + niv(n, .4, .55, .7) * clamp((1 - c.T.a.droit) * 1.5, 0, 1)); } },
  gourde: { e: 'ivresse', nom: 'Gourde percée', hz: '壶', txt: n => `Tous les dix coups d’affilée : +${niv(n, 2, 3, 4)} vie.`, touche(C, n, e, o, d, m) { m.k = (m.k || 0) + 1; if (m.k >= 10) { m.k = 0; C.soigne(niv(n, 2, 3, 4)); } } },
  chance: { e: 'ivresse', nom: 'Dé pipé', hz: '赌', txt: n => `Chaque coup est tiré au sort : de −20 % à +${pc(niv(n, .6, .8, 1))}.`, mult(C, n, v) { return v * C.R.entre(.8, 1 + niv(n, .6, .8, 1)); } },
  titube: { e: 'ivresse', r: 1, nom: 'Titubement', hz: '倒', txt: n => `Être blessé libère une onde (${pc(niv(n, 1, 1.4, 1.8))}) et rend 40 encre.`, blessure(C, n) { const h = C.h; h.encre = Math.min(C.st.encreMax, h.encre + 40); C.anneau(h.x, h.y - 14, 12, 120, '#ffb04a', .35); C.zoneDegats(h.x, h.y, 104, niv(n, 1, 1.4, 1.8), { pousse: 200 }); } },
  chien: { e: 'ivresse', nom: 'Chien fou', hz: '狂', txt: n => `+${fr(niv(n, .7, 1, 1.3))} % de dégâts par coup de la série (40 au plus).`, mult(C, n, v) { return v * (1 + Math.min(40, C.h.combo) * niv(n, .007, .01, .013)); } },
  tournee: { e: 'ivresse', nom: 'Tournée générale', hz: '酒', txt: n => `L’Éveil se remplit ${pc(niv(n, .3, .45, .6))} plus vite.`, stats(st, n) { st.eveilGain *= 1 + niv(n, .3, .45, .6); } },
  reve: { e: 'ivresse', r: 2, nom: 'Rêve ivre', hz: '梦', txt: () => 'L’Éveil dure plus longtemps, trace deux fois plus loin et rend 25 vie.', stats(st) { st.eveilLong = (st.eveilLong || 0) + 1000; st.eveilTemps = (st.eveilTemps || 0) + 2; }, eveil(C) { C.soigne(25); C.h.eveil = Math.max(C.h.eveil, 25); } },
  /* ---------------------------------------------------------------- Encre */
  profonde: { e: 'encre', nom: 'Encre profonde', hz: '深', txt: n => `+${niv(n, 22, 38, 54)} encre : des traits plus longs.`, stats(st, n) { st.encreMax += niv(n, 22, 38, 54); } },
  mainsure: { e: 'encre', nom: 'Main sûre', hz: '稳', txt: n => `L’encre revient ${pc(niv(n, .25, .4, .55))} plus vite.`, stats(st, n) { st.regen *= 1 + niv(n, .25, .4, .55); } },
  large: { e: 'encre', nom: 'Lame large', hz: '宽', txt: n => `Ta lame touche plus loin autour du trait (+${niv(n, 25, 40, 55)} %).`, stats(st, n) { st.lame += niv(n, 5, 8, 11); } },
  fine: { e: 'encre', nom: 'Plume fine', hz: '羽', txt: n => `Tes traits coûtent ${pc(niv(n, .13, .2, .27))} d’encre en moins.`, stats(st, n) { st.cout *= 1 - niv(n, .13, .2, .27); } },
  poignet: { e: 'encre', nom: 'Poignet d’acier', hz: '铁', txt: n => `+${pc(niv(n, .13, .21, .29))} de dégâts.`, stats(st, n) { st.atk *= 1 + niv(n, .13, .21, .29); } },
  vitalite: { e: 'encre', nom: 'Longue vie', hz: '寿', txt: n => `+${niv(n, 22, 36, 50)} vie.`, stats(st, n) { st.pvMax += niv(n, 22, 36, 50); } }
};
for (const id in TECHNIQUES) { const t = TECHNIQUES[id]; t.id = id; t.r = t.r || 0; t.max = t.r === 2 ? 1 : 3; }
const RARETES = ['Commune', 'Rare', 'Légendaire'];
/* Combien de techniques d'une école possède-t-on ? */
function compteEcole(tech, e) { let n = 0; for (const id in tech) if (tech[id] > 0 && TECHNIQUES[id] && TECHNIQUES[id].e === e) n++; return n; }

/* --------------------------------------------------------------------------
   Lames : une par rencontre marquante. Une seule à la main.
   -------------------------------------------------------------------------- */
const LAMES = {
  pinceau: { nom: 'Pinceau d’acier', hz: '笔', txt: 'Un manche de pinceau, une vieille lame. Il écrit droit.', stats() { } },
  sabre:   { nom: 'Sabre de Mok', hz: '刀', txt: '+15 % de dégâts sur les contres et une parade un peu plus facile.', stats(st) { st.contre += .3; st.parade += .03; } },
  bambou:  { nom: 'Lame de bambou', hz: '竹', txt: 'Légère : tes traits coûtent 15 % d’encre en moins.', stats(st) { st.cout *= .85; } },
  battant: { nom: 'Battant de cloche', hz: '钟', txt: 'Chaque parade repousse les ennemis proches (60 %).', pare(C) { C.anneau(C.h.x, C.h.y - 14, 10, 90, '#ffd76a', .3); C.zoneDegats(C.h.x, C.h.y, 84, .6, { pousse: 180 }); } },
  epingle: { nom: 'Épingle de jade', hz: '簪', txt: 'Tes coups critiques empoisonnent trois fois.', stats(st) { st.crit += .06; }, touche(C, n, e, o) { if (o.crit) empoisonne(C, e, 3); } },
  azur:    { nom: 'Azur', hz: '蓝', txt: 'L’épée des Namgung : +25 % sur les longs traits droits.', mult(C, n, v, c) { return c.percee ? v * 1.25 : v; } },
  lune:    { nom: 'Lune gelée', hz: '月', txt: 'Tes coups ralentissent. +12 % aux ennemis transis.', touche(C, n, e) { e.froid = Math.max(e.froid, 1.6); }, degats(C, n, v, e) { return e.froid > 0 ? v * 1.12 : v; } },
  croc:    { nom: 'Croc du Démon', hz: '牙', txt: '+30 % de dégâts, −15 vie, et chaque ennemi vaincu rend 1 vie.', stats(st) { st.atk *= 1.3; st.pvMax -= 15; st.vol += 1; } },
  yong:    { nom: 'Yong, l’Éternelle', hz: '永', txt: 'Les huit traits en une lame : +20 % de dégâts, +20 encre, +20 vie.', stats(st) { st.atk *= 1.2; st.encreMax += 20; st.pvMax += 20; } }
};
