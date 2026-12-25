'use strict';
/* ==========================================================================
   Menus : du HTML posé sur la toile. Un bouton porte data-a="action:valeur".
   ========================================================================== */
const UI = {
  el: null, act: {}, _ret: null, _v: 0,
  init() {
    this.el = $('#ui'); document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return; Son.reveille(); const [n, ...r] = b.dataset.a.split(':'); if (b.dataset.s !== '0') Son.fx(b.dataset.s || 'clic'); if (this.act[n]) this.act[n](r.join(':'), b); });
    document.addEventListener('keydown', ev => { if (ev.target.matches && ev.target.matches('input,textarea')) return; const k = ev.key; if (k === 'Escape' || k === 'p') { if (this.act.pause && Scene.cur && Scene.cur.occupe) { this.act.pause(); ev.preventDefault(); } } else if (Scene.cur && Scene.cur.touche && !Scene.pause) { if (Scene.cur.touche(k)) ev.preventDefault(); } });
  },
  /* Remplace l'écran courant */
  montre(html, o = {}) { this._v++; this.el.className = 'ui ' + (o.cl || ''); this.el.innerHTML = html; this.el.scrollTop = 0; for (const c of this.el.querySelectorAll('[data-por]')) this.portrait(c); for (const c of this.el.querySelectorAll('[data-fig]')) this.figure(c); const f = this.el.querySelector('[autofocus]'); if (f) f.focus({ preventScroll: true }); return this.el; },
  vide() { this.montre('', { cl: 'rien' }); },
  /* Petites toiles dans les menus */
  portrait(c) {
    const [id, h = 'neutre'] = c.dataset.por.split(':'); if (!CADRES[id]) return; if (!Images.pret(id, h)) { Images.attend(id, h).then(ok => { if (ok && c.isConnected) this.portrait(c); }); return; }
    const r = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth || 60, H = c.clientHeight || 60, z = +(c.dataset.z || 1), C = CADRES[id]; c.width = Math.round(w * r); c.height = Math.round(H * r);
    const g = c.getContext('2d'), mx = +(c.dataset.x || .5), s = Math.max(Math.min(c.width / 400, c.height / 330) * z, mx === .5 ? c.width / 400 : 0), y = Math.min(0, c.height * (+(c.dataset.y || .5)) - (C.cy + 18) * s); g.setTransform(s, 0, 0, s, mx === .5 ? clamp(c.width / 2 - C.cx * s, c.width - 400 * s, 0) : Math.max(c.width * mx - C.cx * s, c.width - 400 * s), y); dessinePortrait(g, id, h);
    if (c.dataset.ombre) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#4a4039'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; }
  },
  figure(c) { const r = Math.min(window.devicePixelRatio || 1, 2); c.width = c.clientWidth * r; c.height = c.clientHeight * r; dessineGeste(c.getContext('2d'), c.dataset.fig, c.width, c.height); },
  /* Fenêtre par-dessus tout : ne détruit pas l'écran du dessous */
  boite(html, cl = '') { this.ferme(); const d = document.createElement('div'); d.className = 'boite ' + cl; d.innerHTML = `<div class="voile" ${cl.includes('ferme') ? 'data-a="fermeBoite" data-s="retour"' : ''}></div><div class="feuille" role="dialog" aria-modal="true">${html}</div>`; $('#scene').append(d); for (const c of d.querySelectorAll('[data-por]')) this.portrait(c); for (const c of d.querySelectorAll('[data-fig]')) this.figure(c); return d; },
  ferme() { const b = $('.boite'); if (b) b.remove(); },
  /* Messages brefs, l'un après l'autre */
  _file: [], _la: false,
  avis(txt, hz) { this._file.push([txt, hz]); if (!this._la) this._avis(); },
  _avis() { const q = this._file.shift(); if (!q) { this._la = false; return; } this._la = true; const d = document.createElement('div'); d.className = 'avis' + (Scene.cur && Scene.cur.occupe ? ' plusbas' : ''); d.setAttribute('role', 'status'); d.innerHTML = `${q[1] ? `<b class="hz">${q[1]}</b>` : ''}<span>${q[0]}</span>`; $('#scene').append(d); Son.fx('gain'); setTimeout(() => d.classList.add('part'), 2300); setTimeout(() => { d.remove(); this._avis(); }, 2700); }
};
UI.act.fermeBoite = () => { UI.ferme(); if (UI._ret) { const f = UI._ret; UI._ret = null; f(); } };

const btn = (a, t, o = {}) => `<button class="btn ${o.c || ''}" data-a="${a}" ${o.s ? `data-s="${o.s}"` : ''} ${o.d ? 'disabled' : ''}>${o.hz ? `<i class="hz">${o.hz}</i>` : ''}<span>${t}</span>${o.p ? `<small>${o.p}</small>` : ''}</button>`;
const entete = (t, ret, d = '') => `<header class="entete"><button class="retour" data-a="${ret}" data-s="retour" aria-label="Retour"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4 7 12l8.5 8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><h1>${t}</h1><div class="droite">${d}</div></header>`;
const duree = s => { s = Math.round(s); return Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0'); };
const nb = v => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');

/* Un parchemin de technique */
function parchemin(id, n, o = {}) {
  const t = TECHNIQUES[id], E = ECOLES[t.e], q = o.tech ? compteEcole(o.tech, t.e) + (o.tech[id] ? 0 : 1) : 0;
  return `<${o.a ? 'button' : 'div'} class="parch r${t.r} ${o.cl || ''}" style="--c:${E.c}" ${o.a ? `data-a="${o.a}" data-s="${o.s || 'parchemin'}"` : ''}><b class="hz">${t.hz}</b><div class="txt"><h3>${t.nom}${n > 1 ? ` <em>niv. ${n}</em>` : ''}</h3><p>${t.txt(n)}</p><footer><span class="ec"><i class="hz">${E.hz}</i>${E.nom}</span>${t.r ? `<span class="rare">${RARETES[t.r]}</span>` : ''}${o.tech && q === 3 && !o.tech[id] ? `<span class="res">Résonance</span>` : ''}${o.note ? `<span class="note">${o.note}</span>` : ''}</footer></div></${o.a ? 'button' : 'div'}>`;
}

/* --------------------------------------------------------------------------
   Les gestes : petite démonstration animée ou figée de chaque figure
   -------------------------------------------------------------------------- */
const GESTES = {
  point: { p: [], e: [[62, 50]] }, lacet: { p: [[14, 74], [40, 78], [74, 66], [80, 38], [56, 22], [32, 34], [30, 62], [44, 80]], e: [[50, 48], [62, 56]] }, percee: { p: [[8, 72], [92, 30]], e: [[72, 40]] }, crochet: { p: [[12, 30], [58, 26], [64, 28], [62, 80]], e: [[62, 58]] },
  fouet: { p: [[34, 62], [66, 44]], e: [[62, 46]] }, vague: { p: [[6, 58], [24, 40], [42, 56], [60, 40], [78, 54], [94, 38]], e: [[25, 44], [50, 50], [77, 50]] }, bec: { p: [[20, 72], [78, 34], [80, 40], [30, 64], [32, 70], [84, 50]], e: [[55, 52]] }, eclosion: { p: [[8, 26], [36, 40], [22, 62], [52, 74], [82, 62]], e: [[78, 46], [92, 72], [70, 78]] }
};
function dessineGeste(g, id, w, h, t = 1) {
  const G = GESTES[id], s = Math.min(w, h) / 100; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(s, 0, 0, s, (w - 100 * s) / 2, (h - 100 * s) / 2);
  for (const [x, y] of G.e) { g.fillStyle = SANG; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); }
  if (id === 'point') { g.strokeStyle = '#17120f'; g.lineWidth = 5; for (const r of [13, 24]) { g.globalAlpha = r > 20 ? .35 : 1; g.beginPath(); g.arc(38, 54, r, 0, TAU); g.stroke(); } g.globalAlpha = 1; return; }
  const d = reechantillonne(lisse(G.p.map(([x, y]) => ({ x, y })), id === 'percee' || id === 'fouet' || id === 'crochet' || id === 'bec' ? 1 : 3), 2), n = Math.max(3, Math.round(d.length * t)); pinceau(g, d.slice(0, n), { w: 9, color: '#17120f', seed: 5, sec: .35, poils: 8 });
  if (id === 'eclosion' && t > .95) { g.strokeStyle = SANG; g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; g.moveTo(82 + Math.cos(a) * 9, 62 + Math.sin(a) * 9); g.lineTo(82 + Math.cos(a) * 21, 62 + Math.sin(a) * 21); } g.stroke(); }
}

/* --------------------------------------------------------------------------
   « Ton œuvre » : le combat, redevenu peinture
   -------------------------------------------------------------------------- */
function peinsOeuvre(r, o = {}) {
  const W = 340, H = 430, k = 2, c = toile(W * k, H * k), g = c.g; g.setTransform(k, 0, 0, k, 0, 0); papier(g, W, H, '#fbf8f0', '#f1eadb'); const y0 = r.HZ + 10, hh = r.VH - y0 - 60, s = Math.min((W - 40) / 400, (H - 110) / hh), dx = (W - 400 * s) / 2, dy = 34 - y0 * s + ((H - 110) - hh * s) / 2;
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.translate(dx, dy); g.scale(s, s); (r.fond || []).forEach((q, n, L) => { const p = q.p.length > 1 ? reechantillonne(lisse(q.p.map(([x, y]) => ({ x, y: y - 12 })), 2), 7) : []; if (p.length > 2) pinceau(g, p, { w: 11 + Math.min(12, q.n * 1.5), color: q.c === SANG ? '#d98c80' : '#8d8177', seed: n % 89 + 2, sec: .7, alpha: .1 + .24 * n / L.length, a1: .4 }); }); let i = 0; for (const q of r.oeuvre) if (q.s) tache(g, q.s[0], q.s[1], q.s[2] * 1.15, { seed: ++i * 17, dir: q.s[3], color: i % 5 === 0 ? SANG : '#17120f', plat: .75, gouttes: 9, alpha: .75, portee: 3 }); let j = 0; for (const q of r.oeuvre) if (q.p && q.p.length > 1) { const p = reechantillonne(lisse(q.p.map(([x, y]) => ({ x, y: y - 12 })), 2), 6); if (p.length > 2) pinceau(g, p, { w: 7 + Math.min(12, q.n * 1.6), color: q.c || '#17120f', seed: ++j % 97 + 1, sec: .55, alpha: .88, a1: .35 }); } g.restore();
  g.fillStyle = '#17120f'; peinsTexte(g, o.rang || '', 24, H - 38, 30, '#17120f', null, { align: 'left' }); g.font = '500 13px Interface'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#5a4d42'; g.fillText(o.legende || '', 24, H - 14); const q = sceauC(50, o.sceau || '墨', { rot: .06, seed: 9 }); g.drawImage(q, W - 80, H - 74, 68, 68); return c.c;
}

/* Garder la peinture : feuille de partage de l'iPhone, ou téléchargement */
let Telecharge = null; if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { Telecharge = d; }).catch(() => { });
UI.act.gardeImage = async (v, b) => {
  const im = $('.oeuvre img'); if (!im) return; const nom = 'lame-encre-' + dateLocale() + '.png', brut = atob(im.src.split(',')[1]), t = new Uint8Array(brut.length); for (let i = 0; i < brut.length; i++) t[i] = brut.charCodeAt(i); const f = new File([t], nom, { type: 'image/png' });
  try {
    if (Telecharge) await Telecharge.save({ filename: nom, data: f }); else if (window.claude) throw new Error('indisponible'); else if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f] });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); } b.textContent = 'Image gardée';
  } catch (e) { if (e && (e.code === 'declined' || e.name === 'AbortError')) return; b.textContent = 'Appuie longuement sur l’image'; }
};

/* --------------------------------------------------------------------------
   Réglages
   -------------------------------------------------------------------------- */
const curseur = (k, nom, a, b, p, v) => `<label class="reglage"><span>${nom}</span><input type="range" min="${a}" max="${b}" step="${p}" value="${v}" data-o="${k}"></label>`;
const bascule = (k, nom, v) => `<button class="reglage bascule" data-a="bascule:${k}" role="switch" aria-checked="${!!v}"><span>${nom}</span><i></i></button>`;
function htmlReglages() {
  const o = S.opt; return `<h2>Réglages</h2>${curseur('musique', 'Musique', 0, 1, .05, o.musique)}${curseur('effets', 'Effets', 0, 1, .05, o.effets)}${curseur('sens', 'Portée du doigt', .8, 2, .05, o.sens)}
  ${bascule('secousse', 'Secousses d’écran', o.secousse)}${bascule('eclats', 'Flashs lumineux', o.eclats)}${bascule('gaucher', 'Sceau d’Éveil à gauche', o.gaucher)}
  <div class="segment" role="radiogroup" aria-label="Difficulté">${Object.entries(DIFFICULTES).map(([k, d]) => `<button role="radio" aria-checked="${o.dif === k}" data-a="dif:${k}">${d.nom}</button>`).join('')}</div><p class="petit" id="txtdif">${DIFFICULTES[o.dif].txt}</p>`;
}
document.addEventListener('input', ev => { const k = ev.target.dataset && ev.target.dataset.o; if (!k) return; S.opt[k] = +ev.target.value; Sauve.applique(); Sauve.ecrit(); });
document.addEventListener('change', ev => { if (ev.target.dataset && ev.target.dataset.o === 'effets') Son.fx('valide'); });
UI.act.bascule = (k, b) => { S.opt[k] = typeof S.opt[k] === 'number' ? (S.opt[k] ? 0 : 1) : !S.opt[k]; b.setAttribute('aria-checked', !!S.opt[k]); Sauve.applique(); Sauve.ecrit(); };
UI.act.dif = (k, b) => { S.opt.dif = k; for (const x of b.parentNode.children) x.setAttribute('aria-checked', x === b); const t = $('#txtdif'); if (t) t.textContent = DIFFICULTES[k].txt; Sauve.ecrit(); };
UI.act.reglages = () => { UI.boite(`${htmlReglages()}<div class="rang2">${btn('sauvegardes', 'Sauvegarde', { c: 'fin' })}${btn('fermeBoite', 'Fermer', { s: 'retour' })}</div><claude-share hidden><button class="btn fin" type="button"><span>Partager le jeu</span></button></claude-share>`, 'ferme'); };
UI.act.sauvegardes = () => { UI.boite(`<h2>Sauvegarde</h2><p>Le jeu s’enregistre tout seul. Pour changer d’appareil, copie ce code et colle-le de l’autre côté.</p><textarea id="code" rows="4" readonly aria-label="Code de sauvegarde">${Sauve.code()}</textarea><div class="rang2">${btn('copieCode', 'Copier', { c: 'fin' })}${btn('colleCode', 'Coller un code', { c: 'fin' })}</div>${btn('effaceTout', 'Tout effacer', { c: 'fin danger' })}${btn('reglages', 'Retour', { s: 'retour' })}`, 'ferme'); };
UI.act.copieCode = (v, b) => { const t = $('#code'); t.select(); const ok = () => { b.firstElementChild.textContent = 'Copié'; }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(ok, () => { try { document.execCommand('copy'); ok(); } catch (e) { } }); else try { document.execCommand('copy'); ok(); } catch (e) { } };
UI.act.colleCode = (v, b) => { const t = $('#code'); if (t.readOnly) { t.readOnly = false; t.value = ''; t.placeholder = 'Colle ton code ici, puis touche « Charger »'; t.focus(); b.firstElementChild.textContent = 'Charger'; return; } if (Sauve.depuisCode(t.value)) { UI.ferme(); UI.avis('Sauvegarde chargée'); Titre.entre(); } else { b.firstElementChild.textContent = 'Code illisible'; Son.fx('refus'); } };
UI.act.effaceTout = (v, b) => { if (!b.dataset.sur) { b.dataset.sur = 1; b.firstElementChild.textContent = 'Toucher encore pour tout effacer'; return; } Sauve.efface(); UI.ferme(); Scene.va(Titre); };

/* --------------------------------------------------------------------------
   La scène de combat : la toile écoute le doigt, une pause au coin
   -------------------------------------------------------------------------- */
class SceneCombat {
  constructor(o, x = {}) { this.x = x; this.occupe = true; this.C = new Combat(o); this.eveilC = false; this.aide = x.aide || null; }
  entre() { UI.montre(`<button class="pause" data-a="pause" aria-label="Pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></button>${this.x.banniere ? `<div class="banniere"><b class="hz">${this.x.banniere.hz}</b><span>${this.x.banniere.t}</span><small>${this.x.banniere.s || ''}</small></div>` : ''}`, { cl: 'jeu' }); Son.visee(false); if (this.x.musique) Son.musique(this.x.musique, 1); }
  quitte() { Son.visee(false); Son.etouffe(false); }
  maj(dt) { const C = this.C; C.maj(dt); Son.visee(!!C.vise && C.vise.long > 20); Son.intensite(clamp((C.boss ? 2 : 1) + (C.h.elan > 1 ? 1 : 0) + (C.h.elan > 2 ? 1 : 0), 0, 3)); if (this.aide) this.aide.maj(C, dt); }
  dessine(g) { this.C.dessine(g); if (this.aide) this.aide.dessine(g, this.C); }
  presse(x, y) { const z = Ecran.zoneEveil(); this.eveilC = this.C.peutEveil() && Math.hypot(x - z.x, y - z.y) < z.r + 8; this.C.presse(x, y); }
  glisse(x, y) { this.C.glisse(x, y); }
  relache() { const C = this.C; if (this.eveilC && C.vise && C.vise.long < 15) { C.annule(); C.declencheEveil(); } else C.relache(); this.eveilC = false; }
  annule() { this.C.annule(); }
  touche(k) { if (k === ' ') { this.C.vise || this.C.parer(); return true; } if (k === 'e' || k === 'E') { this.C.declencheEveil(); return true; } return false; }
}
UI.act.pause = () => {
  const s = Scene.cur; if (!s || !s.occupe || s.C && s.C.fini) return; Scene.pause = true; s.annule && s.annule(); const L = s.x && s.x.tech ? Object.keys(s.x.tech).filter(i => s.x.tech[i]) : [];
  const d = UI.boite(`<h2>Pause</h2>${btn('reprend', 'Reprendre', { c: 'grand' })}<div class="rang2">${btn('voirFigures', 'Les figures', { c: 'fin' })}${btn('reglagesP', 'Réglages', { c: 'fin' })}</div>${L.length ? `<div class="liste">${L.map(i => parchemin(i, s.x.tech[i], { cl: 'mini' })).join('')}</div>` : ''}${btn('abandonne', s.x && s.x.abandon || 'Quitter', { c: 'fin danger' })}`); return d;
};
UI.act.reprend = () => { UI.ferme(); Scene.pause = false; };
UI.act.reglagesP = () => UI.boite(`${htmlReglages()}${btn('pause', 'Retour', { s: 'retour' })}`);
UI.act.voirFigures = () => { const s = Scene.cur, F = s && s.C ? s.C.figures : new Set(ORDRE_FIGURES); UI.boite(`<h2>Les figures</h2><div class="liste figures">${ORDRE_FIGURES.map(f => { const q = FIGURES[f]; return F.has(f) ? `<div class="fig"><canvas data-fig="${f}"></canvas><div><h3><i class="hz">${q.hz}</i> ${q.nom}</h3><p><b>${q.geste}</b> ${q.effet}</p></div></div>` : `<div class="fig close"><b class="hz">？</b><div><h3>Trait inconnu</h3><p>Ta main ne s’en souvient pas encore.</p></div></div>`; }).join('')}</div>${btn(s && s.occupe ? 'pause' : 'fermeBoite', 'Retour', { s: 'retour' })}`, s && s.occupe ? '' : 'ferme'); };
UI.act.abandonne = (v, b) => { if (!b.dataset.sur) { b.dataset.sur = 1; b.firstElementChild.textContent = 'Toucher encore pour quitter'; return; } UI.ferme(); const s = Scene.cur; Scene.pause = false; if (s && s.x && s.x.quitter) s.x.quitter(); else Scene.va(Titre); };

/* Un lieu en toile de fond pour les menus */
class SceneFond {
  constructor(lieu, o = {}) { this.lieu = lieu; this.o = o; this.t = 0; this.M = { o: { lieu }, lieu: LIEUX[lieu], meteo: [], R: hasard(5), VH: Ecran.VH, vent: { x: -60, t: 0 }, majMeteo: Combat.prototype.majMeteo, dessineMeteo: Combat.prototype.dessineMeteo }; }
  entre() { } maj(dt) { this.t += dt; this.M.vent.t += dt; this.M.VH = Ecran.VH; this.M.majMeteo(dt); }
  dessine(g) { const E = Ecran.ech, H = Ecran.VH, D = Ecran.decor(this.lieu), M = D.marge, z = 1 + .012 * Math.sin(this.t * .25); g.setTransform(E * z, 0, 0, E * z, 200 * E * (1 - z), H / 2 * E * (1 - z)); g.drawImage(D.fond, -M, -M, 400 + M * 2, H + M * 2); if (this.o.fleuri) g.drawImage(D.eclat, -M, -M, 400 + M * 2, H + M * 2); g.setTransform(E, 0, 0, E, 0, 0); this.M.dessineMeteo(g); if (this.o.voile !== 0) { g.fillStyle = `rgba(14,9,8,${this.o.voile ?? .6})`; g.fillRect(0, 0, 400, H); } }
}
