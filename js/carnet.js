'use strict';
/* ==========================================================================
   Le Carnet : figures apprises, techniques rencontrées, exploits.
   Un exploit rapporte des sceaux, à dépenser en Partie rapide.
   ========================================================================== */
const MAITRES = ['capitaine', 'sanglier', 'hyeun', 'soha', 'namgung', 'ryeon', 'cheonma', 'ju'];
const nbDefis = () => CHAPITRES.reduce((n, c) => n + c.etapes.filter(e => e.c && e.c.defi).length, 0);
/* p() renvoie [où tu en es, objectif] ; c = bilan du dernier combat gagné */
const EXPLOITS = {
  parfait:  { nom: 'Pas une tache', hz: '净', txt: 'Gagne un combat sans être touché', c: q => q.subis === 0 && q.tues >= 4 },
  six:      { nom: 'D’un seul trait', hz: '一', txt: 'Vaincs quatre ennemis du même trait', c: q => q.tuesTrait >= 4 },
  serie:    { nom: 'Sans reprendre son souffle', hz: '连', txt: 'Une série de 60 coups', c: q => q.comboMax >= 60 },
  contre:   { nom: 'Rouge vif', hz: '反', txt: 'Huit Contres dans le même combat', c: q => q.contres >= 8 },
  parade:   { nom: 'La cloche ne sonne pas', hz: '挡', txt: 'Dix parades dans le même combat', c: q => q.parades >= 10 },
  huit:     { nom: 'Les huit traits', hz: '永', txt: 'Six figures différentes dans un combat', c: q => Object.keys(q.figures).filter(f => q.figures[f]).length >= 6 },
  eclair:   { nom: 'Encre fraîche', hz: '速', txt: 'Bats un maître en moins de 25 secondes', c: q => q.boss && q.temps < 25 },
  fil:      { nom: 'Au bord de la page', hz: '危', txt: 'Bats un maître avec moins de 10 % de vie', c: q => q.boss && q.pv / q.pvMax < .1 },
  rouleau:  { nom: 'Rouleau achevé', hz: '卷', txt: 'Termine une partie rapide', p: () => [S.rapide.finies, 1] },
  chef:     { nom: 'Chef-d’œuvre', hz: '绝', txt: '18 000 points en partie rapide', p: () => [S.rapide.record ? S.rapide.record.score : 0, 18000] },
  sansfin:  { nom: 'Hors du cadre', hz: '外', txt: 'Atteins le tableau 16', p: () => [S.rapide.salleMax, 16] },
  maitres:  { nom: 'Huit maîtres', hz: '师', txt: 'Bats les huit maîtres', p: () => [MAITRES.filter(m => S.rapide.maitres[m]).length, 8] },
  duels:    { nom: 'Rien que nous deux', hz: '决', txt: 'Gagne un duel contre cinq maîtres', p: () => [Object.keys(S.rapide.duels).length, 5] },
  troupe:   { nom: 'Mauvaise compagnie', hz: '友', txt: 'Débloque les six combattants', p: () => [S.rapide.ouverts.length, 6] },
  atouts:   { nom: 'Salle comble', hz: '印', txt: 'Grave vingt crans dans la Salle des sceaux', p: () => [Object.values(S.rapide.atouts).reduce((a, b) => a + b, 0), 20] },
  biblio:   { nom: 'Copiste', hz: '书', txt: 'Rencontre quarante techniques', p: () => [Object.keys(S.vus).filter(k => k.startsWith('t_') && TECHNIQUES[k.slice(2)]).length, Math.min(40, Object.keys(TECHNIQUES).length)] },
  moitie:   { nom: 'La moitié du caractère', hz: '半', txt: 'Termine le chapitre 4', p: () => [Math.min(4, S.vus.chapitre || 0), 4] },
  fini:     { nom: 'Éternel', hz: '终', txt: 'Termine l’histoire', p: () => [S.fins.length ? 1 : 0, 1] },
  fins:     { nom: 'Trois plumes', hz: '三', txt: 'Vois les trois fins', p: () => [S.fins.length, 3] },
  defis:    { nom: 'Élève appliqué', hz: '勤', txt: 'Réussis tous les défis d’un même cycle', p: () => [S.histoire ? Object.keys(S.histoire.sceaux).length : 0, nbDefis()] },
  souffle:  { nom: 'Souffle parfait', hz: '息', txt: 'Une percée sans lever le doigt', p: () => [S.exploits.pur || 0, 1] },
  cycle:    { nom: 'La même nuit', hz: '回', txt: 'Commence un nouveau cycle', p: () => [S.histoire && S.histoire.cycle || 0, 1] }
};
/* À appeler après chaque combat ou étape : note les exploits accomplis */
function verifieExploits(q, muet) {
  const N = []; for (const k in EXPLOITS) { if (S.exploits['x_' + k]) continue; const e = EXPLOITS[k]; let ok = false; if (e.p) { const [a, b] = e.p(); ok = a >= b; } else if (q && q.victoire) ok = !!e.c(q); if (ok) { S.exploits['x_' + k] = 1; S.rapide.sceaux += 3; N.push(e); } }
  if (!muet) annonceExploits(N); if (N.length) Sauve.ecrit(); return N;
}
function annonceExploits(N) { setTimeout(() => { for (const e of N) UI.avis(`<small>Exploit · +3 sceaux</small>${e.nom}`, e.hz); }, 800); }
/* Sur les pages de fin, les exploits tiennent en une ligne au lieu de passer un à un */
const ligneExploits = N => N.length ? `<div class="neuf ex"><b class="hz">${N[0].hz}</b><p><b>${N.length > 1 ? N.length + ' exploits' : 'Exploit'} · +${3 * N.length} sceaux</b> ${N.map(e => e.nom).join(', ')}</p></div>` : '';
const Carnet = {
  onglet: 'figures',
  montre(o) {
    if (o) this.onglet = o; if (!(Scene.cur instanceof SceneFond) || Scene.cur.lieu !== 'prunier') Scene.va(new SceneFond('prunier', { voile: .62 })); Son.musique('titre', 1); const O = { figures: 'Figures', techniques: 'Techniques', exploits: 'Exploits' };
    UI.montre(`${entete('Carnet', 'titre')}<div class="segment" role="tablist">${Object.entries(O).map(([k, n]) => `<button role="tab" aria-selected="${k === this.onglet}" data-a="onglet:${k}">${n}</button>`).join('')}</div>${this[this.onglet]()}`, { cl: 'page carnet' });
  },
  figures() { return `<p class="intro">Une figure, c’est une façon de tracer. Elle marche avec toutes les lames.</p><div class="liste figures">${ORDRE_FIGURES.map(f => { const q = FIGURES[f]; return `<div class="fig"><canvas data-fig="${f}"></canvas><div><h3><i class="hz">${q.hz}</i> ${q.nom}</h3><p><b>${typo(q.geste)}</b> ${typo(q.effet)}</p></div></div>`; }).join('')}</div>`; },
  techniques() {
    const T = Object.values(TECHNIQUES), vu = t => S.vus['t_' + t.id], n = T.filter(vu).length; return `<p class="intro">${n} techniques rencontrées sur ${T.length}. Trois de la même école s’accordent : c’est la résonance.</p>${Object.entries(ECOLES).map(([e, E]) => `<section class="ecole" style="--c:${E.c}"><h2><i class="hz">${E.hz}</i>${E.nom}</h2><p class="petit">Résonance : ${E.res}</p><div class="grille">${T.filter(t => t.e === e).map(t => vu(t) ? `<button class="case r${t.r}" data-a="fiche:${t.id}" aria-label="${t.nom}"><b class="hz">${t.hz}</b><span>${t.nom}</span></button>` : `<div class="case vide"><b class="hz">？</b><span>À découvrir</span></div>`).join('')}</div></section>`).join('')}`;
  },
  exploits() { const L = Object.entries(EXPLOITS), n = L.filter(([k]) => S.exploits['x_' + k]).length; return `<p class="intro">${n} exploit${n > 1 ? 's' : ''} sur ${L.length}. Chacun rapporte 3 sceaux.</p><div class="liste">${L.map(([k, e]) => { const ok = S.exploits['x_' + k], [a, b] = e.p ? e.p() : [0, 0]; return `<div class="exploit ${ok ? 'ok' : ''}"><b class="hz">${e.hz}</b><span><strong>${e.nom}</strong><small>${typo(e.txt)}</small>${!ok && b > 1 ? `<i class="barre"><u style="width:${Math.min(100, a / b * 100)}%"></u></i>` : ''}</span>${!ok && b > 1 ? `<em>${nb(Math.min(a, b))} / ${nb(b)}</em>` : ''}</div>`; }).join('')}</div>`; }
};
Object.assign(UI.act, {
  carnet: () => Carnet.montre(), onglet: o => Carnet.montre(o),
  fiche: id => { const t = TECHNIQUES[id]; UI.boite(`${parchemin(id, 1, {})}${t.max > 1 ? `<p class="petit">Au niveau ${t.max} : ${typo(t.txt(t.max))}</p>` : ''}${btn('fermeBoite', 'Fermer', { s: 'retour' })}`, 'ferme'); }
});
