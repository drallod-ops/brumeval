'use strict';
/* ==========================================================================
   Partie rapide : dix tableaux, deux maîtres, un rouleau différent à chaque
   fois. Tout est tiré d'une graine : le Défi du jour est le même toute la journée.
   ========================================================================== */
const COUT = { bandit: 1, masque: 1.2, archer: 1.2, lancier: 1.5, bouclier: 2, assassin: 1.9, brute: 3, tang: 1.8, talisman: 1.2, tambour: 2, jiangshi: 1.8, moine: 2.6, duelliste: 2.4, cultiste: 2.2, glace: 2 };
const RARES = { tambour: 1, brute: 2, bouclier: 2, moine: 2, tang: 2 };
const BIOMES = {
  bambous:  { acte: 1, boss: 'sanglier',  p: { bandit: 6, archer: 3, lancier: 2, brute: 1, tambour: 1 } },
  pavillon: { acte: 1, boss: 'capitaine', p: { masque: 6, archer: 2, assassin: 2, talisman: 1 } },
  temple:   { acte: 1, boss: 'hyeun',     p: { bandit: 2, lancier: 4, bouclier: 2, moine: 2, archer: 2 } },
  jardin:   { acte: 1, boss: 'soha',      p: { tang: 3, masque: 4, assassin: 2, talisman: 2 } },
  arene:    { acte: 2, boss: 'namgung',   p: { duelliste: 4, lancier: 3, bouclier: 2, archer: 2, tambour: 1 } },
  glace:    { acte: 2, boss: 'ryeon',     p: { glace: 4, jiangshi: 3, assassin: 2, archer: 2 } },
  culte:    { acte: 2, boss: 'cheonma',   p: { cultiste: 4, talisman: 3, brute: 2, jiangshi: 2, tambour: 1 } },
  prunier:  { acte: 2, boss: 'namgung',   p: { duelliste: 3, moine: 3, assassin: 3, archer: 1 } }
};
/* Compose les vagues d'un tableau */
function composeSalle(R, k, biome, o = {}) {
  const P = BIOMES[biome].p, n = k < 3 ? 2 : 3, total = Math.min(26, 6.5 + k * 1.35) * (o.dose || 1), V = [], cpt = {};
  for (let i = 0; i < n; i++) {
    let b = total * (i === 0 ? .3 : i === n - 1 ? .42 : .34); if (n === 2) b = total * (i ? .56 : .44); const m = {}; let nb = 0;
    if (o.elite && i === n - 1) { const t = R.choix(Object.keys(P).filter(x => !['talisman', 'tambour', 'tang'].includes(x))), e = o.eliteId ? ELITES[o.eliteId] : ELITES[R.choix(Object.keys(ELITES))]; V.push([[t, 1, { elite: e }]]); b = b * .5; m._v = V[V.length - 1]; }
    while (nb < 7) { const L = Object.keys(P).filter(t => COUT[t] <= b + .4 && (cpt[t] || 0) < (RARES[t] ? RARES[t] + Math.floor(k / 6) : 99) && (k > 2 || COUT[t] < 2)); if (!L.length) break; const t = R.poids(L, x => P[x]); m[t] = (m[t] || 0) + 1; cpt[t] = (cpt[t] || 0) + 1; b -= COUT[t]; nb++; }
    const v = Object.keys(m).filter(t => t !== '_v').map(t => [t, m[t]]); if (m._v) m._v.push(...v); else if (v.length) V.push(v);
  }
  return V;
}
/* Montée en puissance : vie, dégâts, cadence */
const DIFFICULTES = {
  conte:   { nom: 'Conte',   txt: 'Pour l’histoire et le geste.',          pv: .82, deg: .52, prep: 1.22,  score: .7 },
  murim:   { nom: 'Murim',   txt: 'Le monde martial, tel qu’il est.',      pv: 1,   deg: 1,   prep: 1,    score: 1 },
  legende: { nom: 'Légende', txt: 'Pour ceux qui dévient les yeux fermés.', pv: 1.15, deg: 1.35, prep: .86, score: 1.5 }
};
function multSalle(k, dif = 'murim') { const D = DIFFICULTES[dif] || DIFFICULTES.murim, x = k - 1, sf = Math.max(0, k - 10); return { pv: D.pv * (1 + .19 * x + .05 * sf * sf), pvBoss: D.pv * (k <= 5 ? 1.5 : k <= 10 ? 2.7 : 2.7 + .45 * sf), deg: D.deg * (1.05 + .11 * x + .04 * sf), vit: 1 + Math.min(.25, .02 * x), prep: D.prep * (1 - Math.min(.18, .014 * x)) }; }
/* Trace d'une partie : lieux et maîtres */
function traceRouleau(R) {
  const a1 = R.melange(['bambous', 'pavillon', 'temple', 'jardin']), a2 = R.melange(['arene', 'glace', 'culte', 'prunier']); const L = [];
  for (let k = 1; k <= 10; k++) { const b = k <= 2 ? a1[0] : k <= 5 ? a1[1] : k <= 7 ? a2[0] : (a2[1] === 'prunier' ? a2[2] : a2[1]); L.push({ k, lieu: b, type: k === 5 || k === 10 ? 'boss' : k === 3 || k === 8 ? 'elite' : 'salle', boss: k === 5 || k === 10 ? BIOMES[b].boss : null }); } return L;
}
function salleSansFin(R, k) { const b = R.choix(Object.keys(BIOMES)), t = k % 5 === 0 ? 'boss' : k % 5 === 3 ? 'elite' : 'salle'; return { k, lieu: k % 15 === 0 ? 'blanc' : b, type: t, boss: t === 'boss' ? (k % 15 === 0 ? 'ju' : BIOMES[b].boss) : null }; }
/* Trois parchemins, penchés vers les écoles déjà pratiquées */
function tireParchemins(R, tech, o = {}) {
  const L = Object.values(TECHNIQUES).filter(t => (tech[t.id] || 0) < t.max && (t.r < 2 || compteEcole(tech, t.e) >= 3) && !(o.exclus || []).includes(t.id));
  const poids = t => { let p = [10, 4.2, 5][t.r]; if (o.rare) p = [0, 8, 9][t.r]; if (t.e === o.ecole) p *= 2.2; const n = compteEcole(tech, t.e); p *= 1 + n * .38; if (tech[t.id]) p *= 1.15; return p; };
  const out = []; let M = L; if (o.rare && M.filter(t => t.r).length >= 3) M = M.filter(t => t.r); while (out.length < (o.n || 3) && M.length) { const t = R.poids(M, poids); out.push(t.id); M = M.filter(x => x !== t && !(out.length === 2 && x.e === t.e && TECHNIQUES[out[0]].e === t.e)); } return out;
}
/* Combattants jouables */
const COMBATTANTS = {
  yun:   { nom: 'Yun', titre: 'Le Copiste', ecole: 'encre', costume: 'yun', portrait: 'yun', txt: 'Ses huit figures frappent 25 % plus fort. Équilibré.', eveil: { hz: '永', nom: 'Les huit traits' }, stats: {}, don: { mult(C, n, v, c) { return c.T && (c.T.fig || c.percee || c.crochet) || c.boucle ? v * 1.25 : v; } } },
  hyeun: { nom: 'Hye-un', titre: 'La Cloche silencieuse', ecole: 'airain', costume: 'hyeun', portrait: 'hyeun', txt: '140 vie. Ses parades repoussent la foule. Encre plus lente.', eveil: { hz: '钟', nom: 'Cent huit coups' }, stats: { pvMax: 140, regen: 20, lame: 23, parade: .31 }, don: { pare(C) { const h = C.h; C.anneau(h.x, h.y - 14, 12, 104, '#ffd76a', .32); Son.fx('gong'); C.zoneDegats(h.x, h.y, 96, .8, { pousse: 210 }); } } },
  soha:  { nom: 'So-ha', titre: 'Mille aiguilles', ecole: 'poison', costume: 'soha', portrait: 'soha', txt: 'Chaque trait lance deux aiguilles empoisonnées. Fragile et vive.', eveil: { hz: '花', nom: 'Pluie de fleurs' }, stats: { pvMax: 84, regen: 26, cout: .215 }, don: { fin(C, n, T, p) { const L = C.en.filter(e => e.vie > 0 && e.nait <= 0).sort((a, b) => dist(a, p) - dist(b, p)); for (let i = 0; i < 2 && L.length; i++) { const s = L[i % L.length]; C.plusTard(.04 + i * .05, () => aiguille(C, p.x, p.y, s, .42)); } } } },
  ryeon: { nom: 'Ryeon', titre: 'Lotus de glace', ecole: 'glace', costume: 'ryeon', portrait: 'ryeon', txt: 'Attention plus longue. Ses critiques gèlent la cible.', eveil: { hz: '雪', nom: 'Neige immobile' }, stats: { pvMax: 92, focus: 1.35, crit: .13 }, don: { touche(C, n, e, o) { if (o.crit && !e.boss && e.vie > 0) C.gelerE(e, .8); else e.froid = Math.max(e.froid, .9); } } },
  gyu:   { nom: 'Gyu', titre: 'L’Apprenti mendiant', ecole: 'ivresse', costume: 'gyu', portrait: 'gyu', txt: 'Commence avec deux techniques au hasard. Porte chance, dit-il.', eveil: { hz: '醉', nom: 'Huit immortels ivres' }, stats: { pvMax: 96, esquive: .08, eveilGain: 1.2 }, hasard: 2, don: {} },
  hyeol: { nom: 'Hyeol', titre: 'Le Démon Céleste', ecole: 'demon', costume: 'cheonma', portrait: 'cheonma', txt: '+35 % de dégâts, se nourrit des vaincus, mais ne se soigne pas autrement.', eveil: { hz: '魔', nom: 'Marche du Démon' }, stats: { pvMax: 100, atk: 27, soin: 0, regen: 21 }, don: { mort(C) { const h = C.h; if (h.mort || h.pv >= h.pvMax) return; h.pv = Math.min(h.pvMax, h.pv + 2); C.texte(h.x, h.y - 70, '+2', '#ff8a8a', 15); } } }
};
const RANGS = [['Brouillon', 0], ['Esquisse', 2500], ['Étude', 6000], ['Œuvre', 11000], ['Chef-d’œuvre', 18000]];
const rangDe = s => { let r = 0; RANGS.forEach((q, i) => { if (s >= q[1]) r = i; }); return r; };
