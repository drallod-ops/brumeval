'use strict';
/* ==========================================================================
   Partie rapide : le déroulé (menus, choix, fin), les atouts, les déblocages.
   ========================================================================== */
const ATOUTS = {
  poignet:  { nom: 'Poignet ferme',      hz: '腕', max: 5, cout: n => 3 + n * 3, txt: n => `+${4 * n} % de dégâts`, fx(st, n) { st.atk *= 1 + .04 * n; } },
  souffle:  { nom: 'Poumons de cerf',    hz: '肺', max: 5, cout: n => 3 + n * 3, txt: n => `+${6 * n} vie`, fx(st, n) { st.pvMax += 6 * n; } },
  encrier:  { nom: 'Encrier profond',    hz: '砚', max: 5, cout: n => 3 + n * 3, txt: n => `+${6 * n} encre`, fx(st, n) { st.encreMax += 6 * n; } },
  oeil:     { nom: 'Œil du peintre',     hz: '目', max: 5, cout: n => 3 + n * 3, txt: n => `+${2 * n} % de coups critiques`, fx(st, n) { st.crit += .02 * n; } },
  reflexe:  { nom: 'Réflexes',           hz: '反', max: 4, cout: n => 4 + n * 4, txt: n => `Parade ${6 * n} % plus facile`, fx(st, n) { st.parade *= 1 + .06 * n; } },
  sang:     { nom: 'Premier sang',       hz: '醒', max: 2, cout: n => 8 + n * 8, txt: n => `L’Éveil commence à ${40 * n} %` },
  memoire:  { nom: 'Mémoire de la main', hz: '忆', max: 2, cout: n => 12 + n * 14, txt: n => n > 1 ? 'Deux techniques au départ' : 'Une technique au départ' },
  relance:  { nom: 'Main hésitante',     hz: '再', max: 3, cout: n => 6 + n * 6, txt: n => `${n} relance${n > 1 ? 's' : ''} de parchemins par partie` },
  quatre:   { nom: 'Quatrième parchemin', hz: '四', max: 1, cout: () => 30, txt: () => 'Un choix de plus à chaque tableau' },
  seconde:  { nom: 'Second souffle',     hz: '生', max: 1, cout: () => 36, txt: () => 'Une fois par partie, tu te relèves avec 40 % de vie' }
};
const OUVERTURES = {
  gyu:   { txt: 'Joue deux parties', ok: () => S.rapide.parties >= 2 || etape(2) }, hyeun: { txt: 'Bats un premier maître', ok: () => Object.keys(S.rapide.maitres).length >= 1 || etape(3) },
  soha:  { txt: 'Atteins le tableau 8', ok: () => S.rapide.salleMax >= 8 || etape(4) }, ryeon: { txt: 'Termine un rouleau', ok: () => S.rapide.finies >= 1 || etape(6) }, hyeol: { txt: 'Bats le Démon Céleste', ok: () => !!S.rapide.maitres.cheonma || etape(7) }
};
/* A-t-on terminé tel chapitre de l'histoire ? */
const etape = n => (S.vus.chapitre || 0) >= n;
function verifieOuvertures() { const L = []; for (const k in OUVERTURES) if (!S.rapide.ouverts.includes(k) && OUVERTURES[k].ok()) { S.rapide.ouverts.push(k); L.push(k); } return L; }
const dateLocale = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

const Rapide = {
  r: null,
  /* ------------------------------------------------------------ accueil */
  menu() {
    if (!(Scene.cur instanceof SceneFond) || Scene.cur.lieu !== 'bambous') Scene.va(new SceneFond('bambous', { voile: .5 })); Son.musique('titre', 1); verifieOuvertures(); const q = S.rapide; if (!q.ouverts.includes(q.perso)) q.perso = 'yun'; const P = COMBATTANTS[q.perso], E = ECOLES[P.ecole];
    const defiFait = q.defi && q.defi.date === dateLocale() ? q.defi : null;
    UI.montre(`${entete('Partie rapide', 'titre', `<span class="sceaux"><i class="hz">印</i>${q.sceaux}</span>`)}
      <section class="perso" style="--c:${P.ecole === 'encre' ? SANG : E.c}"><canvas class="grandportrait" data-por="${P.portrait}:dur" data-z="1.02" data-x=".72" data-y=".52"></canvas><div class="fiche"><h2>${P.nom}</h2><h3>${P.titre} <span class="ec" style="--c:${E.c}"><i class="hz">${E.hz}</i>${E.nom}</span></h3><p>${P.txt}</p></div></section>
      <nav class="ronde">${Object.entries(COMBATTANTS).map(([k, p]) => { const o = q.ouverts.includes(k); return `<button class="tete ${k === q.perso ? 'la' : ''} ${o ? '' : 'close'}" data-a="perso:${k}" aria-label="${p.nom}${o ? '' : ', à débloquer'}"><canvas data-por="${p.portrait}:neutre" data-z="1.55" data-y=".5" ${o ? '' : 'data-ombre="1"'}></canvas></button>`; }).join('')}</nav><p class="petit" id="cle"></p>
      <div class="pied">${q.encours ? btn('reprendsRun', 'Reprendre', { c: 'grand', s: 'valide', p: `Tableau ${q.encours.k} · ${COMBATTANTS[q.encours.perso].nom} · ${Math.round(q.encours.pv)} vie` }) + btn('lance', 'Nouveau rouleau', { c: 'fin', s: 'valide' }) : btn('lance', 'Commencer', { c: 'grand', s: 'valide', p: 'Dix tableaux · deux maîtres' })}
      <div class="rang3">${btn('defi', 'Défi', { c: 'fin', p: defiFait ? nb(defiFait.score) + ' pts' : 'du jour' })}${btn('duels', 'Duel', { c: 'fin', p: 'un maître' })}${btn('sceaux', 'Sceaux', { c: 'fin', p: 'atouts' })}</div>
      <div class="segment" role="radiogroup" aria-label="Difficulté">${Object.entries(DIFFICULTES).map(([k, d]) => `<button role="radio" aria-checked="${S.opt.dif === k}" data-a="dif:${k}">${d.nom}</button>`).join('')}</div></div>`, { cl: 'page rapide' });
  },
  base(perso, atouts = true) { const P = COMBATTANTS[perso], st = Object.assign({}, STATS0, P.stats); if (atouts) for (const k in ATOUTS) if (ATOUTS[k].fx && S.rapide.atouts[k]) ATOUTS[k].fx(st, S.rapide.atouts[k]); return st; },
  lance(type = 'rouleau') {
    const defi = type === 'defi', graine = defi ? graineTexte('defi' + dateLocale()) : Math.floor(alea() * 1e9), at = defi ? {} : S.rapide.atouts, R = hasard(graine); let perso = S.rapide.perso; if (defi) perso = R.choix(Object.keys(COMBATTANTS)); const P = COMBATTANTS[perso], dif = defi ? 'murim' : S.opt.dif;
    const r = this.r = { type, graine, perso, dif, k: 1, trace: traceRouleau(hasard(graine + 1)), tech: {}, pv: null, eveil: (at.sang || 0) * 40, score: 0, temps: 0, tues: 0, combo: 0, parfaits: 0, relances: at.relance || 0, seconde: at.seconde || 0, defi: defi ? dateLocale() : null, etat: 'salle', figures: {} };
    const n = (P.hasard || 0) + (at.memoire || 0); for (let i = 0; i < n; i++) { const id = tireParchemins(R, r.tech, { ecole: P.ecole, n: 1 })[0]; if (id) r.tech[id] = (r.tech[id] || 0) + 1; }
    S.rapide.parties++; r.pv = Math.round(this.vieMax(r)); S.rapide.encours = r; Sauve.ecrit(); this.salle();
  },
  vieMax(r) { const st = this.base(r.perso, r.type !== 'defi'); for (const id in r.tech) if (TECHNIQUES[id].stats) TECHNIQUES[id].stats(st, r.tech[id]); for (const e in ECOLES) if (compteEcole(r.tech, e) >= 3) RESONANCE[e](st); return Math.max(20, Math.round(st.pvMax)); },
  /* ------------------------------------------------------------ un tableau */
  salle() {
    const r = this.r, P = COMBATTANTS[r.perso], R = hasard(r.graine * 7 + r.k * 1013); let T = r.trace[r.k - 1]; if (!T) { T = salleSansFin(hasard(r.graine + r.k * 31), r.k); r.trace[r.k - 1] = T; } r.etat = 'salle'; S.rapide.encours = r; Sauve.ecrit();
    const o = { lieu: T.lieu, graine: r.graine % 99991 + r.k * 17, mult: multSalle(r.k, r.dif), jetons: r.k >= 9 ? 4 : r.k >= 5 ? 3 : 2, titre: 1, portrait: P.portrait, eveil: P.eveil, heros: { costume: P.costume, stats: this.base(r.perso, r.type !== 'defi'), don: P.don, tech: r.tech, pv: r.pv, eveil: r.eveil }, fin: q => this.finSalle(q) };
    if (r.seconde > 0) o.sursis = () => { r.seconde = 0; return true; };
    if (T.type === 'boss') o.boss = T.boss; else o.vagues = composeSalle(R, r.k, T.lieu, { elite: T.type === 'elite' });
    const L = LIEUX[T.lieu], premiere = !S.vus.lecon; Scene.va(new SceneCombat(o, { musique: T.type === 'boss' ? (T.boss === 'cheonma' ? 'culte' : T.boss === 'ju' ? 'final' : 'boss') : T.lieu, tech: r.tech, quitter: () => { S.rapide.encours = r; Sauve.ecrit(true); Rapide.menu(); }, abandon: 'Quitter (partie gardée)', aide: premiere ? new Aide() : null, banniere: T.type === 'boss' ? null : { hz: '第' + (r.k <= 10 ? '一二三四五六七八九十'[r.k - 1] : r.k), t: `Tableau ${r.k}`, s: T.type === 'elite' ? L.nom + ' · un champion rôde' : L.nom } }));
  },
  finSalle(q) {
    const r = this.r, T = r.trace[r.k - 1], D = DIFFICULTES[r.dif], boss = T.type === 'boss'; r.temps += q.temps; r.tues += q.tues; r.combo = Math.max(r.combo, q.comboMax); for (const f in q.figures) r.figures[f] = (r.figures[f] || 0) + q.figures[f];
    let pts = q.score; if (q.victoire) { pts += 90 + 30 * r.k; if (boss) { pts += r.k <= 5 ? 700 : 1500; S.rapide.maitres[T.boss] = (S.rapide.maitres[T.boss] || 0) + 1; } if (!q.subis) { pts += 250; r.parfaits++; } } r.score += Math.round(pts * D.score); S.vus.lecon = 1; S.rapide.salleMax = Math.max(S.rapide.salleMax, r.k + (q.victoire ? 1 : 0)); const vieux = r.oeuvre ? [...r.oeuvre.fond, ...r.oeuvre.oeuvre.filter(x => x.p)].slice(-42) : []; r.oeuvre = { lieu: q.lieu, VH: q.VH, HZ: q.HZ, oeuvre: q.oeuvre, fond: vieux };
    const ex = verifieExploits(q, true); if (!q.victoire) return this.fin(false, ex);
    const max = this.vieMax(r), soin = P => Math.round(max * P * (COMBATTANTS[r.perso].stats.soin === 0 ? 0 : 1)); r.pv = Math.min(max, q.pv + soin(boss ? .4 : .08)); r.eveil = q.eveil; r.dernier = { subis: q.subis, combo: q.comboMax, temps: q.temps, boss };
    if (r.k === 10 && !r.sansfin) return this.fin(true, ex); r.offre = null; annonceExploits(ex); this.choix();
  },
  choix() {
    const r = this.r, P = COMBATTANTS[r.perso], T = r.trace[r.k - 1]; r.etat = 'choix'; const R = hasard(r.graine * 3 + r.k * 7919 + (r.tir || 0) * 101); if (!r.offre) r.offre = tireParchemins(R, r.tech, { ecole: P.ecole, rare: T.type !== 'salle', n: S.rapide.atouts.quatre && r.type !== 'defi' ? 4 : 3 }); if (!r.offre.length) return this.suite();
    for (const id of r.offre) S.vus['t_' + id] = 1; S.rapide.encours = r; Sauve.ecrit(); const max = this.vieMax(r), d = r.dernier || {}, n = Object.keys(r.tech).length;
    if (!(Scene.cur instanceof SceneFond)) Scene.va(new SceneFond(T.lieu, { voile: .68, fleuri: true })); Son.musique('calme', 1);
    UI.montre(`<div class="haut"><div class="fil">${Array.from({ length: Math.max(10, r.k + 1) }, (_, i) => i).slice(Math.max(0, r.k - 9)).map(i => `<i class="${i < r.k ? 'fait' : ''} ${(i + 1) % 5 === 0 ? 'chef' : ''}"></i>`).join('')}</div>
      <h1>${T.type === 'boss' ? 'Maître vaincu' : d.subis === 0 ? 'Tableau parfait' : 'Tableau nettoyé'}</h1><p class="ligne"><b>${Math.round(r.pv)}</b> / ${max} vie · <b>${nb(r.score)}</b> points${d.combo > 9 ? ` · série de <b>${d.combo}</b>` : ''}</p></div>
      <div class="offre">${r.offre.map(id => parchemin(id, (r.tech[id] || 0) + 1, { a: 'prends:' + id, tech: r.tech, s: 'tampon', note: r.tech[id] ? 'Amélioration' : '' })).join('')}</div>
      <div class="pied">${r.relances > 0 ? btn('relance', `Relancer (${r.relances})`, { c: 'fin', s: 'parchemin' }) : ''}${n ? btn('mesTech', `Mes techniques (${n})`, { c: 'fin' }) : ''}</div>`, { cl: 'page choix' });
  },
  prends(id) { const r = this.r; if (r.etat !== 'choix' || !r.offre || !r.offre.includes(id)) return; const av = this.vieMax(r); r.tech[id] = (r.tech[id] || 0) + 1; const ap = this.vieMax(r); r.pv = clamp(r.pv + (COMBATTANTS[r.perso].stats.soin === 0 ? 0 : Math.max(0, ap - av)), 1, ap); r.offre = null; r.tir = 0; r.etat = 'pris'; const b = $(`[data-a="prends:${id}"]`); if (b) { b.classList.add('pris'); $('.offre').classList.add('fini'); } setTimeout(() => this.suite(), b ? 430 : 0); },
  suite() { const r = this.r; r.k++; this.salle(); },
  /* ------------------------------------------------------------ fin */
  fin(ok, ex = []) {
    const r = this.r, q = S.rapide; if (r.type !== 'duel') { const rang = rangDe(r.score), rec = !q.record || r.score > q.record.score; r.gain = Math.max(1, (r.k - (ok ? 0 : 1)) + (r.k > 5 || ok && r.k >= 5 ? 3 : 0) + (ok && r.k >= 10 || r.k > 10 ? 6 : 0) + Math.floor(r.score / 3500)) + (rec ? 2 : 0);
      if (r.type === 'defi') { if (!q.defi || q.defi.date !== r.defi || r.score > q.defi.score) q.defi = { date: r.defi, score: r.score, k: r.k }; } else if (rec) q.record = { score: r.score, rang, k: r.k, perso: r.perso, date: dateLocale() }; if (ok && !r.compte) { q.finies++; r.compte = 1; } if (!r.paye) q.sceaux += r.gain; else { q.sceaux += Math.max(0, r.gain - r.paye); } r.paye = r.gain; r.rec = rec; r.rang = rang; }
    const neufs = verifieOuvertures(); ex.push(...verifieExploits(null, true)); q.encours = null; Sauve.ecrit(true); const T = r.trace[r.k - 1], P = COMBATTANTS[r.perso]; Scene.va(new SceneFond(T.lieu, { voile: .72 })); Son.musique('calme', 1);
    const im = peinsOeuvre(r.oeuvre, { rang: RANGS[r.rang][0], legende: `${P.nom} · ${nb(r.score)} points · ${dateLocale().split('-').reverse().join('.')}`, sceau: ECOLES[P.ecole].hz }).toDataURL('image/png');
    UI.montre(`<div class="haut"><h1>${ok ? 'Rouleau achevé' : 'L’encre a séché'}</h1><p class="ligne">${r.type === 'defi' ? 'Défi du jour · ' : ''}${ok ? 'Dix tableaux, deux maîtres' : `Tableau ${r.k} · ${LIEUX[T.lieu].nom}`}</p></div>
      <figure class="oeuvre"><img src="${im}" alt="Peinture de ta partie"><figcaption>Ta partie, peinte par ta lame. <button data-a="gardeImage" data-s="valide">Garder l’image</button></figcaption></figure>
      <div class="bilan"><div class="note"><b>${nb(r.score)}</b><span>${RANGS[r.rang][0]}${r.rec && r.type !== 'defi' ? ' · record !' : ''}</span></div><dl><div><dt>Temps</dt><dd>${duree(r.temps)}</dd></div><div><dt>Vaincus</dt><dd>${r.tues}</dd></div><div><dt>Série</dt><dd>${r.combo}</dd></div><div><dt>Sceaux</dt><dd>+${r.gain}</dd></div></dl></div>
      ${neufs.map(k => `<div class="neuf"><canvas data-por="${COMBATTANTS[k].portrait}:sourire" data-z="1.5"></canvas><p><b>${COMBATTANTS[k].nom}</b> rejoint les combattants.</p></div>`).join('')}${ligneExploits(ex)}
      <div class="pied">${ok ? btn('sansfin', 'Continuer sans fin', { c: 'grand', s: 'valide', p: 'jusqu’à ce que l’encre sèche' }) : btn(r.type === 'defi' ? 'defi2' : 'lance', 'Rejouer', { c: 'grand', s: 'valide' })}<div class="rang2">${btn('sceaux', `Sceaux (${q.sceaux})`, { c: 'fin' })}${btn('rapide', 'Terminer', { c: 'fin', s: 'retour' })}</div></div>`, { cl: 'page fin' });
    if (ok) Son.fx('gain');
  },
  /* ------------------------------------------------------------ duels */
  menuDuels() { const q = S.rapide, L = ['capitaine', 'sanglier', 'hyeun', 'soha', 'namgung', 'ryeon', 'cheonma', 'ju']; UI.montre(`${entete('Duel', 'rapide')}<p class="intro">Un maître, toi, rien d’autre. Seul le temps compte.</p><div class="maitres">${L.map(b => { const e = ENNEMIS[b], ok = q.maitres[b], t = q.duels[b]; return `<button class="maitre ${ok ? '' : 'close'}" style="--c:${e.couleur}" ${ok ? `data-a="duel:${b}" data-s="valide"` : 'disabled'}><canvas data-por="${e.portrait}:dur" data-z="1.35" data-y=".5" ${ok ? '' : 'data-ombre="1"'}></canvas><span><b>${ok ? e.nom : 'Inconnu'}</b><small>${ok ? (t ? 'Record ' + duree(t) : 'Jamais vaincu en duel') : 'À rencontrer d’abord'}</small></span></button>`; }).join('')}</div>`, { cl: 'page' }); },
  duel(b) { const P = COMBATTANTS[S.rapide.perso], m = multSalle(5, S.opt.dif); m.pvBoss *= .8; m.deg *= .8; Scene.va(new SceneCombat({ lieu: b === 'ju' ? 'blanc' : Object.keys(BIOMES).find(k => BIOMES[k].boss === b), boss: b, bossMem: { seul: 1 }, mult: m, jetons: 3, portrait: P.portrait, eveil: P.eveil, heros: { costume: P.costume, stats: this.base(S.rapide.perso), don: P.don, tech: {} }, fin: q => this.finDuel(b, q) }, { musique: b === 'ju' ? 'final' : b === 'cheonma' ? 'culte' : 'boss', quitter: () => Rapide.menuDuels2() })); },
  menuDuels2() { Scene.va(new SceneFond('arene', { voile: .62 })); Son.musique('titre', 1); this.menuDuels(); },
  finDuel(b, q) { const e = ENNEMIS[b], av = S.rapide.duels[b]; let rec = false; if (q.victoire) { S.rapide.maitres[b] = (S.rapide.maitres[b] || 0) + 1; rec = !av || q.temps < av; if (rec) { S.rapide.duels[b] = q.temps; S.rapide.sceaux += av ? 1 : 3; } } verifieOuvertures(); const ex = verifieExploits(q, true); Sauve.ecrit(true); Scene.va(new SceneFond(q.lieu, { voile: .72 })); Son.musique('calme', 1);
    UI.montre(`<div class="haut"><h1>${q.victoire ? 'Duel gagné' : 'Duel perdu'}</h1><p class="ligne">${e.nom} · ${e.titre}</p></div><section class="perso duel"><canvas class="grandportrait" data-por="${e.portrait}:${q.victoire ? 'surpris' : 'sourire'}" data-z="1.15" data-y=".46"></canvas></section><div class="bilan"><div class="note"><b>${duree(q.temps)}</b><span>${rec ? 'Nouveau record' : av ? 'Record ' + duree(S.rapide.duels[b]) : ''}</span></div><dl><div><dt>Contres</dt><dd>${q.contres}</dd></div><div><dt>Parades</dt><dd>${q.parades}</dd></div><div><dt>Série</dt><dd>${q.comboMax}</dd></div><div><dt>Subis</dt><dd>${q.subis}</dd></div></dl></div>${ligneExploits(ex)}<div class="pied">${btn('duel:' + b, q.victoire ? 'Encore' : 'Revanche', { c: 'grand', s: 'valide' })}${btn('duels', 'Autres maîtres', { c: 'fin', s: 'retour' })}</div>`, { cl: 'page fin' }); },
  /* ------------------------------------------------------------ atouts */
  menuSceaux(ret) { if (ret) this._ret = ret; const q = S.rapide; UI.montre(`${entete('Salle des sceaux', 'rapide', `<span class="sceaux"><i class="hz">印</i>${q.sceaux}</span>`)}<p class="intro">Chaque partie rapporte des sceaux. Ce que tu graves ici reste, partie après partie.</p><div class="atouts">${Object.entries(ATOUTS).map(([k, a]) => { const n = q.atouts[k] || 0, plein = n >= a.max, c = plein ? 0 : a.cout(n); return `<button class="atout ${plein ? 'plein' : ''}" data-a="grave:${k}" data-s="0" ${plein || q.sceaux < c ? 'aria-disabled="true"' : ''}><b class="hz">${a.hz}</b><span><strong>${a.nom}</strong><small>${a.txt(Math.min(a.max, n + 1))}</small><i class="crans">${Array.from({ length: a.max }, (_, i) => `<u class="${i < n ? 'on' : ''}"></u>`).join('')}</i></span><em>${plein ? 'Gravé' : `<i class="hz">印</i>${c}`}</em></button>`; }).join('')}</div>`, { cl: 'page' }); },
  grave(k) { const q = S.rapide, a = ATOUTS[k], n = q.atouts[k] || 0; if (n >= a.max || q.sceaux < a.cout(n)) { Son.fx('refus'); return; } q.sceaux -= a.cout(n); q.atouts[k] = n + 1; Son.fx('tampon'); verifieExploits(); Sauve.ecrit(); const y = UI.el.scrollTop; this.menuSceaux(); UI.el.scrollTop = y; }
};
Object.assign(UI.act, {
  titre: () => Scene.va(Titre), rapide: () => Rapide.menu(), perso: k => { if (!S.rapide.ouverts.includes(k)) { const c = $('#cle'); c.textContent = `${COMBATTANTS[k].nom} : ${OUVERTURES[k].txt.toLowerCase()}.`; Son.fx('refus'); return; } S.rapide.perso = k; Sauve.ecrit(); Rapide.menu(); },
  lance: () => Rapide.lance(), reprendsRun: () => { Rapide.r = S.rapide.encours; if (Rapide.r.etat === 'salle' || !Rapide.r.dernier) Rapide.salle(); else if (Rapide.r.etat === 'pris') Rapide.suite(); else Rapide.choix(); }, prends: id => Rapide.prends(id),
  relance: () => { const r = Rapide.r; if (r.relances <= 0) return; r.relances--; r.tir = (r.tir || 0) + 1; r.offre = null; Rapide.choix(); }, mesTech: () => { const r = Rapide.r; UI.boite(`<h2>Mes techniques</h2><div class="liste">${Object.keys(r.tech).map(i => parchemin(i, r.tech[i], { cl: 'mini' })).join('')}</div>${resonances(r.tech)}${btn('fermeBoite', 'Fermer', { s: 'retour' })}`, 'ferme'); },
  sansfin: () => { const r = Rapide.r; r.sansfin = 1; r.offre = null; S.rapide.encours = r; Rapide.choix(); }, duels: () => { if (Scene.cur instanceof SceneFond && Scene.cur.lieu === 'arene') Rapide.menuDuels(); else Rapide.menuDuels2(); }, duel: b => Rapide.duel(b), sceaux: () => Rapide.menuSceaux(), grave: k => Rapide.grave(k), defi2: () => Rapide.lance('defi'),
  defi: () => { const q = S.rapide.defi, d = dateLocale(), P = COMBATTANTS[hasard(graineTexte('defi' + d)).choix(Object.keys(COMBATTANTS))]; UI.boite(`<h2>Défi du jour</h2><section class="perso petitp"><canvas class="grandportrait" data-por="${P.portrait}:dur" data-z="1.2" data-y=".5"></canvas><p>Aujourd’hui, tu es <b>${P.nom}</b>. Même rouleau et mêmes parchemins toute la journée, difficulté Murim, sans atouts.</p></section>${q && q.date === d ? `<p class="petit">Ton meilleur score du jour : <b>${nb(q.score)}</b>, tableau ${q.k}.</p>` : ''}${btn('defi2', 'Relever le défi', { c: 'grand', s: 'valide' })}${btn('fermeBoite', 'Plus tard', { c: 'fin', s: 'retour' })}`, 'ferme'); }
});
const lanceO = UI.act.lance; UI.act.lance = () => { UI.ferme(); lanceO(); }; UI.act.defi2 = () => { UI.ferme(); Rapide.lance('defi'); };
function resonances(tech) { const L = Object.keys(ECOLES).map(e => [e, compteEcole(tech, e)]).filter(x => x[1]); return `<div class="resons">${L.map(([e, n]) => `<p class="${n >= 3 ? 'on' : ''}" style="--c:${ECOLES[e].c}"><i class="hz">${ECOLES[e].hz}</i><span><b>${ECOLES[e].nom} ${Math.min(n, 3)}/3</b> ${ECOLES[e].res}</span></p>`).join('')}</div>`; }

/* --------------------------------------------------------------------------
   Premiers pas : un conseil à la fois, tant qu'il n'a pas servi
   -------------------------------------------------------------------------- */
class Aide {
  constructor(L) { this.i = 0; this.t = 0; this.L = L || [
    { t: 'Glisse ton doigt n’importe où : la lame suit ton trait.', ok: C => C.stat.traits >= 2, geste: 1 }, { t: 'Traverse plusieurs ennemis d’un seul trait. Chaque coup te rend de l’encre.', ok: (C, A) => C.stat.comboMax >= 5 || A.t > 9 },
    { t: 'L’éclat rouge brille ? Touche l’écran d’un coup bref : tu dévies.', ok: (C, A) => C.stat.parades >= 1 || A.t > 16 }, { t: 'Ou tranche-le pendant l’éclat : c’est un Contre, deux fois plus fort.', ok: (C, A) => C.stat.contres >= 1 || A.t > 14 }, { t: 'Le sceau est plein : touche-le, puis trace sans t’arrêter.', quand: C => C.peutEveil(), ok: C => !!C.eveil }]; }
  maj(C, dt) { const q = this.L[this.i]; if (!q || C.phase !== 'combat') return; if (q.quand && !this.vu) { if (!q.quand(C)) return; this.vu = true; } this.t += dt; if (this.t > .5 && q.ok(C, this)) { this.i++; this.t = 0; this.vu = false; Son.fx('figure'); } }
  dessine(g, C) {
    const q = this.L[this.i]; if (!q || C.phase !== 'combat' || q.quand && !this.vu || C.eveil || C.bulles.length) return; const E = Ecran.ech, a = clamp(this.t * 4, 0, 1), y = Ecran.VH - 40 - Ecran.sb; g.setTransform(E, 0, 0, E, 0, 0); g.save(); g.globalAlpha = a; g.font = '700 16.5px Interface'; const L = coupeLignes(g, q.t, 268), h = L.length * 20 + 16, w = Math.max(...L.map(l => g.measureText(l).width)) + 30; const cx = Ecran.gaucher ? 220 : 180; g.fillStyle = 'rgba(18,12,11,.92)'; g.beginPath(); g.moveTo(cx - w / 2 - 6, y - h + 3); g.lineTo(cx + w / 2, y - h - 2); g.lineTo(cx + w / 2 + 6, y - 3); g.lineTo(cx - w / 2, y + 2); g.fill(); g.fillStyle = SANG; g.fillRect(cx - w / 2 - 6, y - h + 4, 5, h - 6); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((l, i) => g.fillText(l, cx + 2, y - h + 18 + i * 20));
    if (q.geste && !C.vise && !C.dash) { const e = C.proche(C.h.x, C.h.y, 900); if (e) { const u = (this.t * .75) % 1.35, k = doux(clamp(u, 0, 1)), an = Math.atan2(e.y - C.h.y, e.x - C.h.x), x1 = e.x + Math.cos(an) * 44, y1 = e.y + Math.sin(an) * 44, x = lerp(C.h.x, x1, k), yy = lerp(C.h.y, y1, k); g.globalAlpha = a * (u > 1 ? 1 - (u - 1) / .35 : 1) * .85; trait(g, [{ x: C.h.x, y: C.h.y - 12 }, { x: (C.h.x + x) / 2, y: (C.h.y + yy) / 2 - 12 }, { x, y: yy - 12 }], [9, 8, 4], '#fff'); g.fillStyle = '#fff'; g.strokeStyle = '#17120f'; g.lineWidth = 2.4; g.beginPath(); g.arc(x, yy - 12, 12, 0, TAU); g.fill(); g.stroke(); } }
    g.restore();
  }
}
