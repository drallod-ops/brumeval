'use strict';
/* ==========================================================================
   Le combat. Ton doigt trace, le temps retient son souffle, la lame suit.
   maj(dt) et dessine(g) sont séparés : les tests peuvent simuler sans afficher.
   ========================================================================== */

/* Les huit traits de 永 : huit figures que le geste peut former */
const FIGURES = {
  point:   { hz: '侧', nom: 'Le Point',    court: 'Déviation',    geste: 'Touche l’écran à l’instant du coup.', effet: 'Dévie l’attaque, renvoie les flèches, rend de l’encre.' },
  lacet:   { hz: '勒', nom: 'Le Lacet',    court: 'Encerclement', geste: 'Referme une boucle autour d’eux.', effet: 'Frappe et étourdit tout ce qui est dedans. Brise les gardes.' },
  percee:  { hz: '努', nom: 'La Percée',   court: 'Percée',       geste: 'Un long trait bien droit.', effet: 'Plus tu viens de loin, plus tu frappes fort (jusqu’à +60 %).' },
  crochet: { hz: '跃', nom: 'Le Crochet',  court: 'Crochet',      geste: 'Change brusquement de direction.', effet: 'Les coups portés juste après l’angle sont critiques.' },
  fouet:   { hz: '策', nom: 'Le Fouet',    court: 'Fouet',        geste: 'Un trait court et vif.', effet: 'Coûte moitié moins d’encre et repousse la cible.' },
  vague:   { hz: '掠', nom: 'La Vague',    court: 'Vague',        geste: 'Traverse au moins trois ennemis.', effet: 'Chaque ennemi de plus augmente les dégâts de tous.' },
  bec:     { hz: '啄', nom: 'Le Bec',      court: 'Bec',          geste: 'Repasse trois fois sur la même cible.', effet: 'Un dernier coup, perforant, conclut la série.' },
  eclosion:{ hz: '磔', nom: 'L’Éclosion',  court: 'Éclosion',     geste: 'Vide ton encre en un seul trait.', effet: 'La fin du trait explose tout autour de toi.' }
};
const ORDRE_FIGURES = Object.keys(FIGURES);
const ELANS = ['', 'Trait sûr', 'Main libre', 'Grand style', 'État de grâce'], SEUILS = [0, 8, 18, 32, 50];

const STATS0 = {
  atk: 20, pvMax: 100, encreMax: 100, regen: 23, cout: .24, rendu: 7, renduMort: 11, lame: 20, crit: .06, critMult: 1.7,
  parade: .27, contre: 2, eveilGain: 1, reduc: 0, focus: 1, multi: .1, repasse: .62, esquive: 0, soin: 1, boucle: 1, vol: 0
};

class Combat {
  constructor(o) {
    this.o = o; this.lieu = LIEUX[o.lieu]; this.R = hasard((o.graine ?? alea() * 1e9) >>> 0);
    this.VH = Ecran.VH; this.HZ = Ecran.HZ; this.bas = this.VH - 58 - Ecran.sb;
    this.decor = o.sansImage ? null : Ecran.decor(o.lieu);
    this.k = Math.min(Ecran.ech, 1.7);
    this.calque = o.sansImage ? null : toile(400 * this.k, this.VH * this.k);
    this.en = []; this.proj = []; this.zones = []; this.sillages = []; this.part = []; this.textes = []; this.corps = []; this.differes = []; this.echos = []; this.marques = []; this.eclairs = [];
    this.t = 0; this.tr = 0; this.arret = 0; this.lent = { f: 1, t: 0 }; this.focus = 1; this.ts = 1; this.jetonT = 0;
    this.cam = { x: 200, y: this.VH / 2, z: 1, s: 0, tx: 200, ty: this.VH / 2, tz: 1 };
    this.flashs = []; this.vent = { x: -70, t: 0 }; this.elanA = 0; this.vise = null; this.dash = null; this.eveil = null; this.phase = 'entree'; this.phaseT = 0;
    this.vagues = (o.vagues || []).slice(); this.vagueN = 0; this.vagueT = 0; this.attenteVague = .5; this.bulles = []; this.annonce = null;
    this.stat = { temps: 0, subis: 0, comboMax: 0, tues: 0, traits: 0, contres: 0, parades: 0, figures: {}, oeuvre: [], score: 0, tuesTrait: 0 };
    this.mult = Object.assign({ pv: 1, deg: 1, vit: 1 }, o.mult);
    this.figures = o.figures || new Set(ORDRE_FIGURES);
    this.creeHeros(o.heros); this.meteo = []; this.fini = false; this.jetons = o.jetons || 2;
    if (o.script) this.script = o.script(this);
  }
  /* La barre de Safari apparaît, le téléphone pivote : chacun garde sa place */
  redimensionne() {
    const z0 = this.HZ, b0 = this.bas; this.VH = Ecran.VH; this.HZ = Ecran.HZ; this.bas = this.VH - 58 - Ecran.sb; if (this.o.sansImage) return;
    const vus = new Set(), pose = p => { if (!p || typeof p !== 'object' || vus.has(p)) return; vus.add(p); if (typeof p.y === 'number') p.y = this.HZ + (p.y - z0) * (this.bas - this.HZ) / (b0 - z0); if (Array.isArray(p.pts)) p.pts.forEach(pose); };
    this.annule(); [this.h, this.dash, ...this.en, ...this.proj, ...this.zones, ...this.corps, ...this.sillages, ...this.echos, ...this.textes].forEach(pose);
    this.k = Math.min(Ecran.ech, 1.7); const c = toile(400 * this.k, this.VH * this.k); c.g.drawImage(this.calque.c, 0, 0, c.w, c.h); this.calque = c; this.decor = Ecran.decor(this.o.lieu); this._vigK = null; this.meteo = []; this.cam0();
  }
  /* ---------------------------------------------------------------- héros */
  creeHeros(d) {
    const st = Object.assign({}, STATS0, d.stats);
    this.tech = []; for (const id in (d.tech || {})) if (TECHNIQUES[id] && d.tech[id] > 0) this.tech.push({ id, n: d.tech[id], t: TECHNIQUES[id], m: {} });
    if (d.lame && LAMES[d.lame]) this.tech.push({ id: 'lame_' + d.lame, n: 1, t: LAMES[d.lame], m: {} });
    if (d.don) this.tech.push({ id: 'don', n: 1, t: d.don, m: {} }); for (const t of d.plus || []) this.tech.push({ id: 'plus', n: 1, t, m: {} });
    for (const q of this.tech) if (q.t.stats) q.t.stats(st, q.n, this);
    for (const e in ECOLES) if (compteEcole(d.tech || {}, e) >= 3) RESONANCE[e](st);
    st.pvMax = Math.max(20, Math.round(st.pvMax)); this.st = st;
    const c = d.costume || 'yun';
    this.h = { x: 200, y: lerp(this.HZ, this.VH, .66), dir: 1, costume: c, ech: (COSTUMES[c].taille || 1) * 1.24, pose: pose0(), cible: pose0(), rubans: rubansDe(c), r: 13, etat: 'garde', etatT: 0,
      pvMax: Math.round(st.pvMax), pv: d.pv ? Math.min(d.pv, Math.round(st.pvMax)) : Math.round(st.pvMax), encre: st.encreMax, eveil: d.eveil || 0, combo: 0, comboT: 0, elan: 0, inv: 0, parT: 0, parCd: 0, bouclier: 0, mort: false, sec: 0, mods: {} };
    ATTITUDES.garde(this.h.pose, 0);
    this.appelle('debut');
  }
  a(id) { const q = this.tech.find(x => x.id === id); return q ? q.n : 0; }
  appelle(nom, ...args) { for (const q of this.tech) if (q.t[nom]) q.t[nom](this, q.n, ...args, q.m); }
  module(nom, v, ...args) { for (const q of this.tech) if (q.t[nom]) v = q.t[nom](this, q.n, v, ...args, q.m); return v; }

  /* ---------------------------------------------------------------- doigt */
  presse(x, y) {
    if (this.fini || this.h.mort) return;
    if (this.phase === 'annonce') { this.phaseT = Math.max(this.phaseT, this.annonce.d - .25); return; }
    if (this.eveil) { if (this.eveil.etat === 'dessin') this.eveilPresse(x, y); return; }
    if (this.phase !== 'combat' && this.phase !== 'entree') return;
    const p = this.dash ? this.dash.pts[this.dash.pts.length - 1] : this.h;
    this.vise = { px: x, py: y, cx: p.x, cy: p.y, brut: [{ x: p.x, y: p.y }], pts: [{ x: p.x, y: p.y }], long: 0, t0: this.tr, max: this.h.encre / this.st.cout, a: null, sale: true };
    if (this.h.encre < 6) { this.vise.max = 0; }
    Son.fx('souffle');
  }
  glisse(x, y) {
    if (this.eveil) { if (this.eveil.etat === 'dessin') this.eveilGlisse(x, y); return; }
    const v = this.vise; if (!v) return;
    this.etire(v, (x - v.px) * Ecran.sens, (y - v.py) * Ecran.sens); v.px = x; v.py = y;
  }
  etire(v, dx, dy) {
    let nx = clamp(v.cx + dx, 20, 380), ny = clamp(v.cy + dy, this.HZ + 30, this.bas), d = Math.hypot(nx - v.cx, ny - v.cy);
    if (d < .01) return; const reste = v.max - v.long;
    if (d >= reste) { const k = Math.max(0, reste) / d; nx = v.cx + (nx - v.cx) * k; ny = v.cy + (ny - v.cy) * k; d = Math.max(0, reste); if (!v.sec) { v.sec = true; Son.fx('sec'); if (this.h.encre < 6) { this.h.sec = .5; this.texte(this.h.x, this.h.y - 86, 'Plus d’encre', '#fff', 15); } } }
    v.cx = nx; v.cy = ny; v.long += d; const l = v.brut[v.brut.length - 1];
    if (Math.hypot(nx - l.x, ny - l.y) >= 3.5) { v.brut.push({ x: nx, y: ny }); v.sale = true; if (v.brut.length % 5 === 0) Son.fx('pinceau', clamp(d / 14, .2, 1)); }
  }
  tracer(v) { if (!v.sale) return; v.sale = false; const b = v.brut.slice(); const l = b[b.length - 1]; if (Math.hypot(v.cx - l.x, v.cy - l.y) > .5) b.push({ x: v.cx, y: v.cy }); v.pts = reechantillonne(lisse(b, 1), 5); v.a = analyse(v.pts, 5); }
  relache() {
    if (this.eveil) { if (this.eveil.etat === 'dessin') this.eveilRelache(); return; }
    const v = this.vise; if (!v) return; this.vise = null;
    const d = this.tr - v.t0;
    if (v.long < 15) { if (d < .3) this.parer(); return; }
    if (this.dash) { this.finDash(); }
    v.sale = true; this.tracer(v); v.duree = d; this.lance(v);
  }
  annule() { this.vise = null; if (this.eveil && this.eveil.etat === 'dessin') this.eveilRelache(); }
  parer() {
    const h = this.h; if (h.parCd > 0 || this.dash || h.mort) return;
    h.parT = this.st.parade; for (const e of this.en) if (e.eclat && e.vie > 0) h.parT = Math.max(h.parT, e.reste + .1); h.parDebut = this.t; /* toucher pendant l'éclat suffit toujours */ h.parCd = .42; h.etat = 'parade'; h.etatT = 0; Son.fx('garde');
    const m = this.menace(); if (m) h.dir = m.x < h.x ? -1 : 1;
  }
  menace() { let b = null, bd = 1e9; for (const e of this.en) if (e.vie > 0) { const d = dist(e, this.h) - (e.teleg ? 200 : 0); if (d < bd) { bd = d; b = e; } } return b; }

  /* ---------------------------------------------------------------- trait */
  lance(v) {
    const h = this.h, pts = v.pts; if (pts.length < 3) return;
    const cout = v.long * this.st.cout, a = v.a || analyse(pts, 5), court = v.long < 105 && v.duree < .5;
    const vide = v.sec && v.long > 190;
    const T = { pts, L: a.L, s: 0, i: 0, a, v: clamp(a.L / .16, 1500, 3400), vus: new Map(), coups: [], n: 0, x0: h.x, y0: h.y, fig: null, fouet: court && this.figures.has('fouet'), vide: vide && this.figures.has('eclosion'), id: ++this.stat.traits, dern: null, base: 1, extra: 0, tues: 0 };
    h.encre = Math.max(0, h.encre - cout * (T.fouet ? .5 : 1)); h.etat = 'elan'; h.etatT = 0; h.inv = Math.max(h.inv, .1);
    this.dash = T; this.appelle('trait', T); Son.fx('elan', clamp(a.L / 400, .2, 1));
    this.anneau(h.x, h.y - 10, 6, 46, '#ffffff', .22); for (let i = 0; i < 7; i++) this.goutte(h.x, h.y - 12, this.lieu.encre, 90);
  }
  avanceDash(dt) {
    const T = this.dash, h = this.h; T.s += T.v * dt; const fin = Math.min(T.pts.length - 1, Math.floor(T.s / 5));
    while (T.i < fin) {
      const a = T.pts[T.i], b = T.pts[++T.i]; h.x = b.x; h.y = b.y; if (Math.abs(b.x - a.x) > .6) h.dir = b.x > a.x ? 1 : -1; T.ang = Math.atan2(b.y - a.y, b.x - a.x);
      this.croise(T, b.x, b.y, T.i * 5);
    }
    if (T.i >= T.pts.length - 1) this.finDash();
  }
  croise(T, x, y, s) {
    for (const e of this.en) {
      if (e.vie <= 0 || e.intouchable > 0) continue; const d = Math.hypot(x - e.x, y - e.y + 6), R = e.r + this.st.lame; let m = T.vus.get(e);
      if (d < R) { if (!m) { m = { n: 0, dedans: false, s: s }; T.vus.set(e, m); } if (!m.dedans || s - m.s > R * 2.6) { m.dedans = true; m.s = s; m.n++; this.coupDeTrait(T, e, m, x, y, s); } }
      else if (m && m.dedans && d > R + 5) m.dedans = false;
    }
    for (const p of this.proj) if (p.camp === 'e' && !p.mort && Math.hypot(x - p.x, y - 12 - p.y) < this.st.lame + 12) { p.mort = true; this.h.encre = Math.min(this.st.encreMax, this.h.encre + 4); this.etincelles(p.x, p.y, 5, '#fff'); Son.fx('tinte'); }
    this.appelle('passe', T, x, y, s);
  }
  coupDeTrait(T, e, m, x, y, s) {
    const st = this.st, distinct = T.vus.size, c = { e, T, x, y, ang: T.ang, mult: 1, crit: false, contre: false, repasse: m.n > 1, bloque: false, tags: [], ordre: T.coups.length };
    if (e.eclat) { c.contre = true; c.mult *= st.contre; this.stat.contres++; }
    if (m.n > 1) c.mult *= st.repasse; else c.mult *= 1 + Math.min(.5, (distinct - 1) * st.multi);
    const F = this.figures;
    if (F.has('percee')) { const l = droitAvant(T.pts, T.i, 5); if (l > 150) { c.mult *= 1 + clamp((l - 150) / 200, .15, .6); T.fig = T.fig || 'percee'; c.percee = l; } }
    if (F.has('crochet')) for (const k of T.a.coins) if (s > k.s && s - k.s < 95) { c.crit = true; T.fig = 'crochet'; c.crochet = true; break; }
    if (F.has('bec') && m.n === 3) { T.fig = 'bec'; c.bec = true; }
    if (T.fouet) T.fig = T.fig || 'fouet';
    c.dos = Math.abs(angleDiff(T.ang, e.face)) < 1.05;
    /* Garde et bouclier : il faut contourner, encercler ou contrer */
    if (!c.contre) {
      if (e.garde > 0) { if (!(c.percee > 210)) c.bloque = true; else c.brise = true; }
      else if (e.bouclier > 0) { const av = T.pts[Math.max(0, T.i - 6)], q = Math.atan2(av.y - e.y, av.x - e.x); if (Math.abs(angleDiff(q, e.face)) < 1.15) c.bloque = true; }
    }
    c.mult *= T.base; c.crit = c.crit || this.R() < st.crit + (c.dos ? .1 : 0); c.mult = this.module('mult', c.mult, c);
    if (c.crit) c.mult *= st.critMult;
    T.coups.push(c); e.coupe = { ang: T.ang, t: .5 }; e.gele = Math.max(e.gele, e.boss ? .08 : .22);
    this.marques.push({ x, y: y - 14, ang: T.ang, t: 0, c: c.crit || c.contre });
    Son.fx(c.bloque ? 'bloc' : 'tranche', T.coups.length); if (c.contre) { this.contre(e, x, y); }
  }
  contre(e, x, y) { this.relance(e); e.etourdi = Math.max(e.etourdi, e.boss ? .75 : 1.1); this.texte(e.x, e.y - 84 * e.ech, 'Contre !', '#fff', 27, SANG); this.arret = Math.max(this.arret, .09); this.ralenti(.25, .28); this.anneau(x, y - 16, 10, 92, '#ffffff', .3); this.flash('#ffffff', .22, .12); Son.fx('contre'); this.h.eveil = Math.min(100, this.h.eveil + 7 * this.st.eveilGain); this.appelle('contre', e); }
  finDash() {
    const T = this.dash, h = this.h; if (!T) return; const der = T.pts[T.pts.length - 1];
    while (T.i < T.pts.length - 1) { const a = T.pts[T.i], b = T.pts[++T.i]; h.x = b.x; h.y = b.y; T.ang = Math.atan2(b.y - a.y, b.x - a.x); this.croise(T, b.x, b.y, T.i * 5); }
    h.x = der.x; h.y = der.y; this.dash = null; h.etat = 'fin'; h.etatT = 0; h.repos = .22; h.inv = Math.max(h.inv, .16);
    /* Lacet : tout ce que la boucle enferme */
    if (this.figures.has('lacet')) for (const B of T.a.boucles.slice(0, 3)) {
      let n = 0; for (const e of this.en) if (e.vie > 0 && !(e.intouchable > 0) && dansPoly(e.x, e.y - 6, B.poly)) { n++; const c = { e, T, x: e.x, y: e.y, ang: this.R() * TAU, mult: this.module('mult', 1.1 * this.st.boucle * T.base, { e, T, boucle: true }), crit: this.R() < this.st.crit, lacet: true, tags: ['lacet'], ordre: T.coups.length }; if (c.crit) c.mult *= this.st.critMult; T.coups.push(c); e.gele = Math.max(e.gele, .3); }
      this.sceauBoucle(B, n); if (n) { T.fig = 'lacet'; this.appelle('lacet', B, n, T); }
    }
    const distinct = new Set(T.coups.map(c => c.e)).size; T.distinct = distinct;
    if (this.figures.has('vague') && distinct >= 3) { T.fig = T.fig === 'lacet' ? T.fig : 'vague'; const k = 1 + .12 * (distinct - 2); for (const c of T.coups) c.mult *= k; }
    if (T.vide) { T.fig = 'eclosion'; this.eclosion(der.x, der.y); }
    this.appelle('fin', T, der);
    this.resous(T); this.trace(T.pts, T.couleur, clamp(9 + T.coups.length * .7, 9, 17), T.id);
    if (T.fig && (distinct || T.fig === 'eclosion')) this.figure(T.fig, der);
    if (this.stat.oeuvre.length < 90) this.stat.oeuvre.push({ p: T.pts.filter((_, i) => i % 4 === 0 || i === T.pts.length - 1).map(p => [Math.round(p.x), Math.round(p.y)]), c: T.couleur || 0, n: T.coups.length });
    if (T.coups.length >= 3) { this.cam.tz = 1.05; this.cam.tx = lerp(200, h.x, .35); this.cam.ty = lerp(this.VH / 2, h.y, .3); this.plusTard(.32, () => this.cam0()); }
  }
  /* L'ombre rejoue le trait un instant plus tard */
  echo(pts, delai, k, dec = 0) { const p = dec ? pts.map(q => ({ x: clamp(q.x + dec, 16, 384), y: q.y + dec * .6 })) : pts; if (p.length < 4 || this.echos.length > 6) return; this.echos.push({ pts: p, t: -delai, d: .22, k, vus: new Set() }); }
  majEchos(dt) { for (let i = 0; i < this.echos.length; i++) { const E = this.echos[i]; E.t += dt; if (E.t < 0) continue; const n = Math.min(E.pts.length - 1, Math.floor(E.t / E.d * E.pts.length)); for (let j = E.i || 0; j <= n; j += 2) { const q = E.pts[j]; for (const e of this.en) if (e.vie > 0 && !E.vus.has(e) && !(e.intouchable > 0) && Math.hypot(q.x - e.x, q.y - e.y + 6) < e.r + this.st.lame) { E.vus.add(e); this.blesse(e, this.st.atk * E.k, { sec: true, ang: this.R() * TAU }); this.marques.push({ x: e.x, y: e.y - 20, ang: this.R() * TAU, t: 0 }); } } E.i = n; if (E.t > E.d) this.echos.splice(i--, 1); } }
  cam0() { this.cam.tz = 1; this.cam.tx = 200; this.cam.ty = this.VH / 2; }
  /* Les coupures n'éclatent qu'après le passage : une note de cithare par coup */
  resous(T) {
    const n = T.coups.length; if (!n) return; const pas = Math.min(.052, .42 / n); let d = .07;
    T.coups.forEach((c, i) => { this.plusTard(d, () => this.porte(c, i, n)); d += pas; });
    this.plusTard(d + .02, () => { this.appelle('apres', T); if (n >= 4) { this.secoue(3 + Math.min(6, n * .5)); } });
  }
  porte(c, i, n) {
    const e = c.e; if (!e || e.vie <= 0) return; Son.fx('note', i); const lourd = c.crit || c.contre;
    if (c.bloque) { this.bloquer(c); return; }
    if (c.bec) { this.plusTard(.12, () => { if (e.vie > 0) { this.blesse(e, this.st.atk * 1.1 * c.T.base, { ang: c.ang, crit: true, x: e.x, y: e.y, T: c.T }); this.anneau(e.x, e.y - 20, 4, 46, SANG, .2); } }); }
    if (c.T && c.T.fouet && !e.boss) { e.px += Math.cos(c.ang) * 210; e.py += Math.sin(c.ang) * 210; e.etourdi = Math.max(e.etourdi, .5); }
    if ((c.lacet || c.brise) && e.garde > 0) { this.relance(e); e.etourdi = Math.max(e.etourdi, e.boss ? 1 : 1.4); e.aura = null; this.texte(e.x, e.y - 92 * e.ech, 'Garde percée', '#fff', 19, SANG); Son.fx('brise'); if (e.posture !== undefined) e.posture -= 5; }
    if (c.lacet) this.etourdit(e, .75);
    if (c.contre) this.etourdit(e, 1.1, 26);
    this.blesse(e, this.st.atk * c.mult, { ang: c.ang, crit: c.crit, contre: c.contre, x: c.x, y: c.y, T: c.T, coup: c });
    this.gagne(c);
    if (lourd) this.arret = Math.max(this.arret, .035);
  }
  bloquer(c) {
    const e = c.e; Son.fx('bloc'); this.etincelles(e.x + Math.cos(e.face) * 16, e.y - 24, 9, '#ffe6a0'); this.texte(e.x, e.y - 74 * e.ech, 'Paré', '#fff', 15);
    if (e.garde > 0) { e.riposte = true; e.garde = Math.max(0, e.garde - .01); this.blesse(e, this.st.atk * c.mult * .1, { ang: c.ang, muet: true }); }
    else { e.bouclier--; this.blesse(e, this.st.atk * c.mult * .2, { ang: c.ang, muet: true }); if (e.bouclier <= 0) { this.texte(e.x, e.y - 88 * e.ech, 'Bouclier brisé', '#fff', 17, SANG); this.etourdit(e, 1.6); Son.fx('brise'); this.eclats(e.x, e.y - 24, '#7d3b28', 12); } }
  }
  gagne(c) {
    const h = this.h, st = this.st; h.combo = Math.floor(h.combo) + 1; h.comboT = 3.2; this.stat.comboMax = Math.max(this.stat.comboMax, h.combo);
    let el = 0; for (let i = 1; i < 5; i++) if (h.combo >= SEUILS[i]) el = i; if (el > h.elan) { this.texte(h.x, h.y - 104, ELANS[el], '#fff', 19 + el * 2, SANG); Son.fx('elanUp', el); } h.elan = el;
    h.encre = Math.min(st.encreMax, h.encre + st.rendu * (c.repasse ? .5 : 1) + (c.contre ? 18 : 0)); h.eveil = Math.min(100, h.eveil + 1.9 * st.eveilGain);
  }
  /* ---------------------------------------------------------------- dégâts infligés */
  blesse(e, d, o = {}) {
    if (e.vie <= 0 || e.intouchable > 0) return 0; const h = this.h;
    d *= 1 + h.elan * .05; if (e.rompu > 0) d *= 1.5; if (e.vulner > 0) d *= 1.25; if (this.st.transi && (e.froid > 0 || e.glace > 0)) d *= 1 + this.st.transi; d = this.module('degats', d, e, o); d *= .94 + this.R() * .12; d = Math.max(1, Math.round(d));
    e.vie -= d; e.flash = .09; e.toucheT = this.t; if (!o.muet || d > 4) this.nombre(e, d, o);
    if (!o.dot) {
      const a = o.ang ?? this.R() * TAU; e.recul = Math.min(6, (e.recul || 0) + 3); if (!e.boss) { e.px += Math.cos(a) * 46; e.py += Math.sin(a) * 46; }
      for (let i = 0; i < (o.crit ? 9 : 5); i++) this.goutte(e.x, e.y - 24 * e.ech, i % 3 ? this.lieu.encre : SANG, o.crit ? 240 : 170, a);
      if (this.calque && this.R() < .5) this.tacheSol(e.x + Math.cos(a) * 16, e.y + Math.sin(a) * 9, 4 + this.R() * 4, a, this.R() < .3 ? SANG : null);
      if (e.posture !== undefined && !(e.rompu > 0)) { e.posture -= (o.crit ? 1.6 : 1) * (o.contre ? 5 : 1); e.postT = 2.4; if (e.posture <= 0) this.rompt(e); }
      if (!o.sec) this.appelle('touche', e, o, d);
    }
    if (e.vie <= 0) { if (e.def.survit && e.def.survit(this, e)) { e.vie = Math.max(1, e.vie); return d; } this.tue(e, o); }
    return d;
  }
  rompt(e) { e.rompu = e.def.rupture || 3; e.posture = e.postMax; this.relance(e); this.texte(e.x, e.y - 100 * e.ech, 'Garde brisée', '#fff', 25, '#c9a227'); this.anneau(e.x, e.y - 24, 12, 130, '#ffd76a', .4); this.arret = .1; this.ralenti(.3, .4); this.secoue(8); Son.fx('rompt'); this.appelle('rompu', e); }
  etourdit(e, s, post) { if (e.boss || e.elite) { if (post && e.posture !== undefined) e.posture -= post * .18; if (e.boss) return; s *= .6; } e.etourdi = Math.max(e.etourdi, s); e.garde = 0; this.relance(e); }
  relance(e) { e.ia = null; e.teleg = null; e.eclat = false; e.garde = 0; e.riposte = false; e.att0 = null; e.attV = undefined; e.vif = null; e.z = 0; e.mem.fige = false; if (e.cache) { e.cache = false; e.fantome = false; e.intouchable = 0; } this.jetonLibre(e); }
  tue(e, o) {
    const h = this.h, a = o.ang ?? 0; e.vie = 0; this.jetonLibre(e); this.stat.tues++; h.encre = Math.min(this.st.encreMax, h.encre + this.st.renduMort); h.eveil = Math.min(100, h.eveil + 2.2 * this.st.eveilGain); if (o.T) this.stat.tuesTrait = Math.max(this.stat.tuesTrait, ++o.T.tues);
    this.stat.score += Math.round((e.def.pts || 10) * (1 + h.elan * .25)); Son.fx('mort', e.boss ? 1 : .4);
    this.cadavre(e, a); for (let i = 0; i < 12; i++) this.goutte(e.x, e.y - 26 * e.ech, i % 4 ? this.lieu.encre : SANG, 290, a);
    if (this.calque) this.tacheSol(e.x + Math.cos(a) * 12, e.y + Math.sin(a) * 6, 10 * e.ech + this.R() * 6, a, null, 16);
    if (this.stat.oeuvre.length < 130) this.stat.oeuvre.push({ s: [Math.round(e.x), Math.round(e.y), e.boss ? 26 : 9, +a.toFixed(2)] });
    if (this.st.vol) this.soigne(this.st.vol); this.appelle('mort', e, o); if (e.def.trepas) e.def.trepas(this, e); if (e.elite && e.elite.trepas) e.elite.trepas(this, e);
    if (e.boss) this.finBoss(e);
  }
  finBoss(e) { for (const x of this.en) if (x !== e && x.vie > 0) { x.vie = 0; this.cadavre(x, this.R() * TAU); } this.proj.length = 0; this.zones = this.zones.filter(z => z.camp !== 'e'); this.arret = .14; this.ralenti(.12, 1.5); this.flash('#ffffff', .85, .5); this.secoue(12); this.cam.tz = 1.16; this.cam.tx = clamp(e.x, 120, 280); this.cam.ty = clamp(e.y - 40, 220, this.VH - 220); this.plusTard(1.5, () => this.cam0()); }
  soigne(v) { const h = this.h; v = Math.round(v * this.st.soin); if (v <= 0 || h.mort || h.pv >= h.pvMax) return; h.pv = Math.min(h.pvMax, h.pv + v); this.texte(h.x + 14, h.y - 70, '+' + v, '#7bd88a', 17); }

  /* ---------------------------------------------------------------- dégâts subis */
  /* Une attaque touche-t-elle ? Renvoie 'pare', 'touche' ou 'rate' */
  frappeHeros(e, deg, o = {}) {
    const h = this.h; if (h.mort || this.phase === 'victoire' || this.eveil) return 'rate';
    if (h.parT > 0 && !o.imparable) { this.pare(e, o); return 'pare'; }
    if (h.inv > 0 || this.dash) return 'rate';
    if (this.st.esquive && this.R() < this.st.esquive) { this.texte(h.x, h.y - 76, 'Esquive', '#fff', 16); h.inv = .3; return 'rate'; }
    if (h.bouclier > 0) { h.bouclier--; h.inv = .6; this.texte(h.x, h.y - 78, 'Bloqué', '#bfe9ff', 17); Son.fx('glace'); this.eclats(h.x, h.y - 24, '#bfe9ff', 10); this.appelle('bouclierBrise', e); return 'rate'; }
    deg = deg * this.mult.deg * (1 - clamp(this.st.reduc, 0, .7)); deg = this.module('subit', deg, e); deg = Math.max(1, Math.round(deg * (.92 + this.R() * .16)));
    h.pv -= deg; this.stat.subis += deg; h.inv = .75; h.combo = Math.floor(h.combo / 2); h.elan = 0; for (let i = 1; i < 5; i++) if (h.combo >= SEUILS[i]) h.elan = i; h.flash = .16; h.etat = 'touche'; h.etatT = 0;
    this.vise = null; this.texte(h.x, h.y - 80, '−' + deg, '#ff5a4d', 24); this.flash(SANG, .34, .26); this.secoue(9); this.arret = Math.max(this.arret, .07); Son.fx('blessure');
    if (e && e.x !== undefined) { const a = Math.atan2(h.y - e.y, h.x - e.x); h.x = clamp(h.x + Math.cos(a) * 16, 20, 380); h.y = clamp(h.y + Math.sin(a) * 12, this.HZ + 30, this.bas); h.dir = e.x < h.x ? -1 : 1; }
    for (let i = 0; i < 10; i++) this.goutte(h.x, h.y - 26, SANG, 200); this.appelle('blessure', deg, e);
    if (h.pv <= 0) { if (this.tech.some(q => q.t.sursis && q.t.sursis(this, q.n, q.m))) return 'touche'; if (this.o.sursis && this.o.sursis()) { h.pv = Math.round(h.pvMax * .4); h.inv = 1.8; this.texte(h.x, h.y - 100, 'Second souffle', '#fff', 25, SANG); this.anneau(h.x, h.y - 16, 12, 180, '#ffffff', .5); this.zoneDegats(h.x, h.y, 130, .8, { pousse: 280 }); this.ralenti(.2, .6); Son.fx('gong'); return 'touche'; } this.meurt(); }
    return 'touche';
  }
  pare(e, o) {
    const h = this.h, parfait = this.t - h.parDebut < .12; this.stat.parades++; h.inv = Math.max(h.inv, .22); h.parT = Math.max(h.parT, .1); h.parCd = 0; h.combo = Math.floor(h.combo) + 1; h.comboT = 3.2; this.stat.comboMax = Math.max(this.stat.comboMax, h.combo);
    h.encre = Math.min(this.st.encreMax, h.encre + (parfait ? 34 : 20)); h.eveil = Math.min(100, h.eveil + (parfait ? 8 : 5) * this.st.eveilGain);
    const a = e ? Math.atan2(e.y - h.y, e.x - h.x) : 0, x = h.x + Math.cos(a) * 20, y = h.y - 26 + Math.sin(a) * 12; this.etincelles(x, y, parfait ? 16 : 9, '#fff2c0'); this.anneau(x, y, 4, parfait ? 74 : 44, '#ffffff', .22);
    this.arret = Math.max(this.arret, parfait ? .1 : .055); if (parfait) { this.flash('#ffffff', .25, .12); this.ralenti(.3, .3); this.texte(h.x, h.y - 92, 'Déviation parfaite', '#fff', 20, SANG); } else this.texte(h.x, h.y - 84, 'Dévié', '#fff', 17);
    Son.fx('parade', parfait ? 1 : 0); this.secoue(parfait ? 5 : 3); if (!this.vuFig) this.vuFig = {}; this.stat.figures.point = (this.stat.figures.point || 0) + 1;
    if (e && e.vie > 0 && !o.projectile) { if (e.posture !== undefined) { e.posture -= parfait ? 5 : 3; e.postT = 2.4; if (e.posture <= 0 && !(e.rompu > 0)) this.rompt(e); } if (!e.boss) this.etourdit(e, parfait ? 1.5 : 1.05); e.px += Math.cos(a) * 130; e.py += Math.sin(a) * 130; }
    this.appelle('pare', e, parfait, o);
  }
  meurt() { const h = this.h; h.pv = 0; h.mort = true; h.etat = 'mort'; h.etatT = 0; this.vise = this.dash = null; this.phase = 'defaite'; this.phaseT = 0; this.ralenti(.1, 1.6); this.flash('#000000', .7, .8); Son.fx('defaite'); this.cam.tz = 1.2; this.cam.tx = clamp(h.x, 130, 270); this.cam.ty = clamp(h.y - 30, 230, this.VH - 230); this.cadavre(h, -.7, true); }

  /* Formes d'attaque ennemies */
  coupArc(e, ang, portee, ouv, deg, o) { const h = this.h, d = Math.hypot(h.x - e.x, h.y - e.y); if (d < portee + h.r && (d < 24 || Math.abs(angleDiff(ang, Math.atan2(h.y - e.y, h.x - e.x))) < ouv)) return this.frappeHeros(e, deg, o); return 'rate'; }
  coupLigne(e, x0, y0, x1, y1, w, deg, o) { if (distSeg(this.h.x, this.h.y, x0, y0, x1, y1) < w + this.h.r) return this.frappeHeros(e, deg, o); return 'rate'; }
  coupCercle(e, x, y, r, deg, o) { if (Math.hypot(this.h.x - x, (this.h.y - y) * 1.25) < r + this.h.r * .6) return this.frappeHeros(e, deg, o); return 'rate'; }
  /* Dégâts de zone infligés par les techniques du héros */
  zoneDegats(x, y, r, k, o = {}) { let n = 0; for (const e of this.en) if (e.vie > 0 && !(e.intouchable > 0) && e !== o.sauf && Math.hypot(e.x - x, e.y - y) < r + e.r) { n++; this.blesse(e, this.st.atk * k, Object.assign({ ang: Math.atan2(e.y - y, e.x - x), sec: true }, o)); if (o.pousse) { const a = Math.atan2(e.y - y, e.x - x); if (!e.boss) { e.px += Math.cos(a) * o.pousse; e.py += Math.sin(a) * o.pousse; } } if (o.stun) this.etourdit(e, o.stun); } return n; }
  eclosion(x, y) { this.anneau(x, y - 10, 12, 96, SANG, .35); this.zoneDegats(x, y, 84, .9, { pousse: 120 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + .4; this.marques.push({ x, y: y - 14, ang: a, t: 0, c: true, l: 170 }); } this.secoue(6); Son.fx('eclosion'); }

  /* ---------------------------------------------------------------- éveil */
  peutEveil() { return this.o.eveilOk !== false && this.h.eveil >= 100 && !this.eveil && !this.h.mort && this.phase === 'combat' && !this.dash; }
  declencheEveil() {
    if (!this.peutEveil()) return; this.vise = null; this.h.eveil = 0; const h = this.h;
    this.eveil = { etat: 'annonce', t: 0, traits: [], cur: null, long: 0, max: 1150 + (this.st.eveilLong || 0), duree: 3.5 + (this.st.eveilTemps || 0), x: h.x, y: h.y, coups: [], idx: 0 }; Son.fx('eveil'); Son.etouffe(true);
  }
  eveilPresse(x, y) { const E = this.eveil; E.commence = true; E.cur = { px: x, py: y, cx: E.x, cy: E.y, brut: [{ x: E.x, y: E.y }], pts: [{ x: E.x, y: E.y }], long: 0, max: E.max - E.long, sale: true }; }
  eveilGlisse(x, y) { const c = this.eveil.cur; if (!c) { this.eveilPresse(x, y); return; } /* le doigt était déjà posé pendant l'annonce */ this.etire(c, (x - c.px) * Ecran.sens, (y - c.py) * Ecran.sens); c.px = x; c.py = y; }
  eveilRelache() { const E = this.eveil, c = E.cur; E.cur = null; if (!c || c.long < 12) return; c.sale = true; this.tracer(c); E.traits.push(c.pts); E.long += c.long; E.x = c.cx; E.y = c.cy; if (E.long >= E.max - 14) this.eveilExecute(); }
  eveilExecute() {
    const E = this.eveil; if (E.etat !== 'dessin') return; if (E.cur) this.eveilRelache(); if (this.eveil !== E || E.etat !== 'dessin') return; if (!E.traits.length) { this.h.eveil = 70; this.eveil = null; Son.etouffe(false); return; } E.etat = 'execution'; E.t = 0; E.idx = 0; Son.fx('eveilCoupe');
    const n = new Map(); for (const p of E.traits) { const ins = new Map(); for (const q of p) for (const e of this.en) if (e.vie > 0 && !(e.intouchable > 0)) { const d = Math.hypot(q.x - e.x, q.y - e.y + 6), R = e.r + this.st.lame + 4; if (d < R) { if (!ins.get(e)) { ins.set(e, true); const k = n.get(e) || 0; n.set(e, k + 1); E.coups.push({ e, k, x: q.x, y: q.y, ang: this.R() * TAU }); } } else if (d > R + 5) ins.set(e, false); } }
  }
  majEveil(dt) {
    const E = this.eveil, h = this.h; E.t += dt;
    if (E.etat === 'annonce') { if (E.t > .85) { E.etat = 'dessin'; E.t = 0; } }
    else if (E.etat === 'dessin') { if (E.cur) this.tracer(E.cur); if (E.t > E.duree || (!E.commence && E.t > 5)) this.eveilExecute(); }
    else if (E.etat === 'execution') {
      const pas = Math.max(.05, .5 / E.traits.length), i = Math.floor(E.t / pas); if (i > E.idx && E.idx < E.traits.length) { while (E.idx < Math.min(i, E.traits.length)) { const p = E.traits[E.idx++]; this.trace(p, SANG, 13, 900 + E.idx); const f = p[p.length - 1]; h.x = f.x; h.y = f.y; Son.fx('elan', .8); } }
      if (E.idx >= E.traits.length && E.t > pas * E.traits.length + .3) {
        h.etat = 'rengaine'; h.etatT = 0; this.eveil = null; Son.etouffe(false); this.flash('#ffffff', .95, .4); this.secoue(10); h.inv = 1.3; Son.fx('rengaine');
        const L = E.coups, m = Math.min(.04, .9 / Math.max(1, L.length)); L.forEach((c, j) => this.plusTard(.28 + j * m, () => { Son.fx('note', j); if (c.e.vie > 0) { this.blesse(c.e, this.st.atk * 1.7 * Math.pow(.9, c.k) * (1 + (this.st.eveilMult || 0)), { ang: c.ang, crit: c.k === 0 || this.R() < .3, x: c.x, y: c.y, eveil: true }); this.marques.push({ x: c.e.x, y: c.e.y - 22, ang: c.ang, t: 0, c: true, l: 120 }); if (c.e.posture !== undefined && c.e.vie > 0 && !(c.e.rompu > 0)) { c.e.posture -= .7; if (c.e.posture <= 0) this.rompt(c.e); } } }));
        this.appelle('eveil', E); this.stat.oeuvre.push(...E.traits.slice(0, 10).map(p => ({ p: p.filter((_, i) => i % 4 === 0).map(q => [Math.round(q.x), Math.round(q.y)]), c: SANG, n: 6 })));
      }
    }
  }

  /* ---------------------------------------------------------------- vagues */
  cree(type, x, y, o = {}) {
    const d = ENNEMIS[type]; if (!d) throw new Error('Ennemi inconnu : ' + type); const E = d.boss ? 1.18 : 1.2, s = COSTUMES[d.costume || type], m = this.mult;
    const pv = Math.round(d.pv * (d.boss ? (m.pvBoss || m.pv) : m.pv) * (o.elite ? 2.6 : 1));
    const e = { type, def: d, x, y, dir: x < this.h.x ? 1 : -1, face: 0, costume: d.costume || type, ech: (s.taille || 1) * E * (o.elite ? 1.16 : 1), pose: pose0(), cible: pose0(), rubans: rubansDe(d.costume || type), r: d.r || 15, vie: pv, vieMax: pv, vieA: pv, vit: (d.vit || 62) * m.vit, deg: (d.deg || 9) * (o.elite ? 1.25 : 1), etat: 'garde', etatT: 0, nait: d.boss ? 0 : .55, px: 0, py: 0, etourdi: 0, gele: 0, froid: 0, garde: 0, bouclier: d.bouclier || 0, intouchable: 0, rompu: 0, vulner: 0, dots: {}, boss: !!d.boss, elite: o.elite || null, ph: this.R() * 10, age: 0, mem: {}, cd: this.R() * .8 };
    if (d.posture) e.posture = e.postMax = d.posture; if (o.elite) { e.posture = e.postMax = 9; if (o.elite.effet) o.elite.effet(e); } if (o.mem) Object.assign(e.mem, o.mem);
    ATTITUDES.garde(e.pose, 0); this.en.push(e); if (this.calque && !d.boss) this.tacheSol(x, y, 11, undefined, null, 8); return e;
  }
  placeLibre(loin = 125) { for (let i = 0; i < 24; i++) { const x = this.R.entre(36, 364), y = this.R.entre(this.HZ + 44, this.bas - 20); if (Math.hypot(x - this.h.x, y - this.h.y) > loin && this.en.every(e => e.vie <= 0 || Math.hypot(x - e.x, y - e.y) > 34)) return { x, y }; } return { x: this.h.x < 200 ? 340 : 60, y: this.HZ + 80 }; }
  lanceVague() {
    const v = this.vagues.shift(); this.vagueN++; let d = 0; const L = []; for (const [t, n, o] of v) for (let i = 0; i < n; i++) L.push([t, o]);
    for (const [t, o] of L) { this.aNaitre = (this.aNaitre || 0) + 1; this.plusTard(d, () => { this.aNaitre--; if (this.h.mort) return; const p = this.placeLibre(); this.cree(t, p.x, p.y, o || {}); Son.fx('goutte'); }); d += .16; }
  }
  jeton(e) { if (e.jet) return true; if (this.t < this.jetonT) return false; let n = 0; for (const x of this.en) if (x.vie > 0 && x.jet) n++; if (n >= this.jetons) return false; e.jet = true; this.jetonT = this.t + .32; return true; }
  jetonLibre(e) { e.jet = false; }

  /* ---------------------------------------------------------------- horloge */
  plusTard(s, fn) { this.differes.push({ t: s, fn }); }
  ralenti(f, t) { if (f < this.lent.f || this.lent.t <= 0) this.lent = { f, t }; else this.lent.t = Math.max(this.lent.t, t); }
  secoue(v) { this.cam.s = Math.max(this.cam.s, v * Ecran.secousse); }
  flash(c, a, d) { this.flashs.push({ c, a: a * Ecran.eclats, d, t: 0 }); }
  bulle(txt, o = {}) { this.bulles.push({ txt, d: o.d || Math.max(2.2, txt.length * .062), t: 0, e: o.e || null, qui: o.qui }); }

  maj(dtR) {
    dtR = Math.min(dtR, .05); this.tr += dtR; this.vent.t += dtR; const h = this.h;
    for (let i = 0; i < this.flashs.length; i++) if ((this.flashs[i].t += dtR) > this.flashs[i].d) this.flashs.splice(i--, 1);
    /* Effets différés : en temps réel, pour garder le rythme même pendant la visée */
    if (this.differes.length && !(this.eveil && this.eveil.etat !== 'x')) { const D = this.differes; this.differes = []; for (const q of D) { q.t -= dtR; if (q.t <= 0) q.fn(); else this.differes.push(q); } }
    if (this.eveil) { this.majEveil(dtR); this.majVisuel(dtR, dtR * .06); return; }
    /* Écoulement du temps */
    let ts = 1;
    if (this.vise) { this.tracer(this.vise); this.focus = Math.max(0, this.focus - dtR / (1.25 * this.st.focus)); if (this.vise.max > 0) ts = Math.min(ts, lerp(.9, .1, doux(this.focus * 2.4))); }
    else this.focus = Math.min(1, this.focus + dtR / 1.5);
    if (this.dash) ts = Math.min(ts, .42);
    if (this.lent.t > 0) { this.lent.t -= dtR; ts = Math.min(ts, this.lent.f); }
    if (this.arret > 0) { this.arret -= dtR; ts = Math.min(ts, .02); }
    this.ts = damp(this.ts, ts, ts < this.ts ? 40 : 16, dtR); const dt = dtR * this.ts; this.t += dt; this.phaseT += dtR;
    if (this.dash) this.avanceDash(this.arret > 0 ? dtR * .1 : dtR);
    /* Phases */
    if (this.phase === 'entree') { if (this.phaseT > .5) { if (this.o.boss) this.annonceBoss(); else { this.phase = 'combat'; this.phaseT = 0; } } }
    else if (this.phase === 'annonce') { if (this.phaseT > this.annonce.d) { this.phase = 'combat'; this.phaseT = 0; this.annonce = null; } }
    else if (this.phase === 'combat') {
      this.stat.temps += dt; this.majVagues(dt);
    } else if (this.phase === 'victoire') { if (this.phaseT > (this.finD || 1.9) && !this.fini) { this.fini = true; this.o.fin && this.o.fin(this.resultat(true)); } }
    else if (this.phase === 'defaite') { if (this.phaseT > 2.3 && !this.fini) { this.fini = true; this.o.fin && this.o.fin(this.resultat(false)); } }
    if (this.script) { const r = this.script.next(dtR); if (r.done) this.script = null; }
    this.majHeros(dt, dtR);
    if (this.phase !== 'annonce') { this.majEnnemis(dt); this.majProjectiles(dt); this.majZones(dt); if (this.echos.length) this.majEchos(dtR); }
    for (const q of this.tech) if (q.t.pas && this.phase === 'combat') q.t.pas(this, q.n, dt, q.m);
    this.majVisuel(dtR, dt);
  }
  majVagues(dt) {
    if (this.o.libre) return; const v = this.en.filter(e => e.vie > 0).length + (this.aNaitre || 0);
    if (this.vagues.length) { this.attenteVague -= dt; if ((v === 0 || (v <= 1 && !this.o.stricte && this.vagueN > 0)) && this.attenteVague <= 0) { this.attenteVague = .7; this.lanceVague(); } }
    else if (v === 0 && this.vagueN + (this.o.boss ? 1 : 0) > 0 && !this.dash && !this.script) this.victoire();
  }
  victoire() {
    if (this.phase === 'victoire') return; this.phase = 'victoire'; this.phaseT = 0; this.vise = null; const h = this.h; h.inv = 9; this.proj.forEach(p => p.mort = true);
    if (!this.o.boss) { this.ralenti(.16, .8); this.flash('#ffffff', .5, .35); } this.finD = this.o.boss ? 3 : 1.7; this.plusTard(this.o.boss ? 1.5 : .55, () => { h.etat = 'rengaine'; h.etatT = 0; Son.fx('rengaine'); }); this.plusTard(this.o.boss ? 1.9 : .75, () => { this.sceauFin = { t: 0 }; Son.fx('gong'); this.appelle('victoire'); });
  }
  annonceBoss() { const b = this.o.boss, d = ENNEMIS[b]; const e = this.boss = this.cree(b, 200, this.HZ + 96, { mem: this.o.bossMem }); e.nait = 0; this.phase = 'annonce'; this.phaseT = 0; this.annonce = { d: this.o.sansAnnonce ? .1 : 2.5, id: d.portrait, nom: d.nom, titre: d.titre, hz: d.hz, c: d.couleur || SANG }; if (!this.o.sansAnnonce) Son.fx('boss'); this.vagueN = 1; }
  resultat(v) { const s = this.stat, h = this.h; return { victoire: v, pv: Math.max(0, Math.round(h.pv)), pvMax: h.pvMax, eveil: h.eveil, temps: s.temps, subis: s.subis, comboMax: s.comboMax, tues: s.tues, contres: s.contres, parades: s.parades, figures: s.figures, oeuvre: s.oeuvre, score: s.score, tuesTrait: s.tuesTrait, boss: !!this.o.boss, lieu: this.o.lieu, VH: this.VH, HZ: this.HZ }; }

  majHeros(dt, dtR) {
    const h = this.h, st = this.st, C = h.cible; h.etatT += dt; h.sec = Math.max(0, h.sec - dtR); h.flash = Math.max(0, (h.flash || 0) - dtR);
    if (h.inv > 0 && !this.dash) h.inv -= dt; if (h.parT > 0) h.parT -= dt; if (h.parCd > 0) h.parCd -= dt;
    if (h.repos > 0) h.repos -= dt; else if (this.phase === 'combat' && !this.vise && !this.dash) h.encre = Math.min(st.encreMax, h.encre + st.regen * dt);
    if (h.comboT > 0) h.comboT -= dt; else if (h.combo > 0 && this.phase === 'combat') { h.combo = Math.max(0, h.combo - dt * 9); let el = 0; for (let i = 1; i < 5; i++) if (h.combo >= SEUILS[i]) el = i; h.elan = el; }
    if (h.mort) return;
    if (h.etat === 'parade' && h.etatT > .34) h.etat = 'garde'; if (h.etat === 'touche' && h.etatT > .28) h.etat = 'garde'; if (h.etat === 'fin' && h.etatT > .36) h.etat = 'garde';
    let k = 16; if (this.vise && !this.dash) { ATTITUDES.affut(C, this.tr); k = 26; const v = this.vise; if (v.pts.length > 3) { const q = v.pts[3]; if (Math.abs(q.x - h.x) > 3) h.dir = q.x > h.x ? 1 : -1; } }
    else if (this.dash) { ATTITUDES.elan(C); k = 60; } else if (h.etat === 'fin') { ATTITUDES.fin(C); k = 44; } else if (h.etat === 'parade') { ATTITUDES.parade(C); k = 50; } else if (h.etat === 'touche') { ATTITUDES.touche(C); k = 40; } else if (h.etat === 'rengaine') { ATTITUDES.rengaine(C); k = 7; }
    else { ATTITUDES.garde(C, this.t); const m = this.menace(); if (m && Math.abs(m.x - h.x) > 6) h.dir = m.x < h.x ? -1 : 1; }
    poseVers(h.pose, C, 1 - Math.exp(-k * dtR));
  }

  majEnnemis(dt) {
    const L = this.en, h = this.h;
    for (let i = 0; i < L.length; i++) {
      const e = L[i]; if (e.vie <= 0) { L.splice(i--, 1); continue; } e.age += dt; e.etatT += dt; e.vieA = damp(e.vieA, e.vie, 5, dt); if (e.flash > 0) e.flash -= dt; if (e.coupe && (e.coupe.t -= dt * 3) < 0) e.coupe = null; e.recul = damp(e.recul || 0, 0, 9, dt);
      if (e.nait > 0) { e.nait -= dt; continue; } if (e.intouchable > 0) e.intouchable -= dt; if (e.vulner > 0) e.vulner -= dt; if (e.froid > 0) e.froid -= dt; if (e.rage > 0 && (e.rage -= dt) <= 0) e.aura = null; if (e.elite && e.elite.pas) e.elite.pas(this, e, dt);
      /* Poussées */
      if (e.px || e.py) { e.x += e.px * dt; e.y += e.py * dt; const f = Math.exp(-7 * dt); e.px *= f; e.py *= f; if (Math.abs(e.px) + Math.abs(e.py) < 2) e.px = e.py = 0; }
      /* Brûlures, venins */
      for (const k in e.dots) { const d = e.dots[k]; d.t -= dt; d.a = (d.a || 0) - dt; if (d.a <= 0) { d.a = .5; const v = this.blesse(e, d.d * d.n * .5, { dot: k, muet: true, sec: true }); if (d.quand) d.quand(e, v); if (e.vie <= 0) break; } if (d.t <= 0) delete e.dots[k]; }
      if (e.vie <= 0) continue;
      if (e.postMax && e.postT > 0) e.postT -= dt; else if (e.postMax && !(e.rompu > 0)) e.posture = Math.min(e.postMax, e.posture + dt * e.postMax * .06);
      if (e.gele > 0) { e.gele -= dt; continue; } if (e.glace > 0) { e.glace -= dt; if (e.glace <= 0) this.eclats(e.x, e.y - 20, '#cfeffc', 6); continue; }
      const C = e.cible, vf = e.froid > 0 ? .5 : 1, d2 = dt * vf;
      if (e.rompu > 0) { e.rompu -= dt; ATTITUDES.etourdi(C, this.t); poseVers(e.pose, C, 1 - Math.exp(-10 * dt)); this.borne(e); continue; }
      if (e.etourdi > 0) { e.etourdi -= dt; ATTITUDES[e.etourdi > .3 ? 'etourdi' : 'garde'](C, this.t); C.rot = e.mem.couche && e.etourdi > .4 ? -1.35 : 0; poseVers(e.pose, C, 1 - Math.exp(-14 * dt)); this.borne(e); continue; }
      if (!e.ia) e.ia = e.def.ia(this, e);
      if (!e.mem.fige) { const a = Math.atan2(h.y - e.y, h.x - e.x); e.face += angleDiff(e.face, a) * Math.min(1, dt * (e.def.tourne || 7)); if (Math.abs(h.x - e.x) > 5 && !e.teleg) e.dir = h.x > e.x ? 1 : -1; }
      e.att = e.att0 || (e.def.repos || 'garde'); const r = e.ia.next(d2); if (r.done) e.ia = null;
      const f = ATTITUDES[e.att] || ATTITUDES.garde; f(C, this.t + e.ph, e.attV ?? 1); poseVers(e.pose, C, 1 - Math.exp(-(e.vif || 14) * dt)); this.borne(e);
    }
    /* Écartement */
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.nait > 0 || b.nait > 0 || a.fantome || b.fantome) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = (a.r + b.r) * .95; if (d < m) { const k = (m - d) / d * .5 * Math.min(1, dt * 12), ka = a.boss ? .1 : 1, kb = b.boss ? .1 : 1; a.x -= dx * k * ka; a.y -= dy * k * ka; b.x += dx * k * kb; b.y += dy * k * kb; } }
  }
  borne(e) { e.x = clamp(e.x, 18, 382); e.y = clamp(e.y, this.HZ + 26, this.bas + 6); }
  tire(e, x, y, ang, v, o = {}) { this.proj.push(Object.assign({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, ang, r: 7, deg: e ? e.deg : 8, camp: 'e', src: e, t: 0, type: 'fleche', vie: 4 }, o)); }
  majProjectiles(dt) {
    const h = this.h, P = this.proj;
    for (let i = 0; i < P.length; i++) {
      const p = P[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.cherche && p.camp === 'h') { const c = p.cible && p.cible.vie > 0 ? p.cible : (p.cible = this.proche(p.x, p.y + 20, 400)); if (c) { const a = Math.atan2(c.y - 20 - p.y, c.x - p.x), v = Math.hypot(p.vx, p.vy), na = Math.atan2(p.vy, p.vx) + clamp(angleDiff(Math.atan2(p.vy, p.vx), a), -p.cherche * dt, p.cherche * dt); p.vx = Math.cos(na) * v; p.vy = Math.sin(na) * v; p.ang = na; } }
      if (p.suit) { const a = Math.atan2(h.y - 16 - p.y, h.x - p.x), v = Math.hypot(p.vx, p.vy), na = Math.atan2(p.vy, p.vx) + clamp(angleDiff(Math.atan2(p.vy, p.vx), a), -p.suit * dt, p.suit * dt); p.vx = Math.cos(na) * v; p.vy = Math.sin(na) * v; p.ang = na; }
      if (!p.mort && p.camp === 'e') { if (Math.hypot(p.x - h.x, p.y - (h.y - 16)) < p.r + h.r + 2) { const r = this.frappeHeros(p, p.deg, { projectile: true }); if (r === 'pare') { p.camp = 'h'; const s = p.src && p.src.vie > 0 ? p.src : this.proche(h.x, h.y, 500), a = s ? Math.atan2(s.y - 20 - p.y, s.x - p.x) : p.ang + Math.PI, v = Math.hypot(p.vx, p.vy) * 1.7; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; p.ang = a; p.k = 1.8; p.renvoi = true; } else if (r === 'touche') { p.mort = true; if (p.effet) p.effet(this); } } }
      else if (!p.mort) for (const e of this.en) if (e.vie > 0 && !(e.intouchable > 0) && e.nait <= 0 && !(p.vus && p.vus.has(e)) && Math.hypot(p.x - e.x, p.y - (e.y - 18)) < p.r + e.r) { this.blesse(e, this.st.atk * (p.k || .5), { ang: p.ang, sec: !p.actif, src: p.type }); if (p.impact) p.impact(e); if (p.perce) { (p.vus = p.vus || new Set()).add(e); continue; } p.mort = true; break; }
      if (p.mort || p.t > p.vie || p.x < -30 || p.x > 430 || p.y < this.HZ - 60 || p.y > this.VH + 30) P.splice(i--, 1);
    }
  }
  proche(x, y, r, sauf) { let b = null, bd = r; for (const e of this.en) if (e.vie > 0 && !(e.intouchable > 0) && e !== sauf) { const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; b = e; } } return b; }
  hasardE(sauf) { const L = this.en.filter(e => e.vie > 0 && e !== sauf && !(e.intouchable > 0)); return L.length ? L[Math.floor(this.R() * L.length)] : null; }
  /* Zones au sol : { x, y, r, camp, d (durée), type, deg, prep (avertissement), une (un seul coup) } */
  zone(z) { this.zones.push(Object.assign({ t: 0, a: 0, prep: 0, d: 1, camp: 'e', type: 'cercle', graine: Math.floor(this.R() * 999) }, z)); return this.zones[this.zones.length - 1]; }
  majZones(dt) {
    const h = this.h;
    for (let i = 0; i < this.zones.length; i++) {
      const z = this.zones[i]; z.t += dt; if (z.suit) { z.x = z.suit.x; z.y = z.suit.y; }
      if (z.t < z.prep) continue;
      if (!z.actif) { z.actif = true; if (z.quand) z.quand(z); if (z.une) { this.coupCercle(z.src || { x: z.x, y: z.y }, z.x, z.y, z.r, z.deg, z.opt || {}); this.secoue(4); } }
      z.a -= dt; if (z.a <= 0 && !z.une) { z.a = z.pas || .4; if (z.camp === 'e') { if (Math.hypot(h.x - z.x, (h.y - z.y) * 1.25) < z.r && !this.dash && h.inv <= 0) { const r = this.frappeHeros(z, z.deg, { imparable: true, sol: true }); if (r === 'touche') h.inv = Math.max(h.inv, .5); } } else for (const e of this.en) if (e.vie > 0 && Math.hypot(e.x - z.x, e.y - z.y) < z.r + e.r * .5) z.effet(e, z); }
      if (z.t > z.prep + z.d) this.zones.splice(i--, 1);
    }
    for (let i = 0; i < this.sillages.length; i++) { const s = this.sillages[i]; s.t += dt; s.a -= dt; if (s.a <= 0) { s.a = .3; for (const e of this.en) if (e.vie > 0 && !(e.intouchable > 0)) for (let j = 0; j < s.pts.length; j += 3) if (Math.hypot(e.x - s.pts[j].x, e.y - s.pts[j].y) < s.r + e.r) { s.effet(e); break; } } if (s.t > s.d) this.sillages.splice(i--, 1); }
  }
  sillage(pts, d, type, effet, r = 14) { this.sillages.push({ pts, d, type, effet, r, t: 0, a: 0, graine: Math.floor(this.R() * 999) }); if (this.sillages.length > 6) this.sillages.shift(); }
  dot(e, type, d, t, max = 1, quand) { const q = e.dots[type]; if (q) { q.n = Math.min(max, q.n + 1); q.t = t; q.d = Math.max(q.d, d); } else e.dots[type] = { n: 1, d, t, quand }; return e.dots[type].n; }
  gelerE(e, s) { if (e.boss) { e.froid = Math.max(e.froid, s * 1.6); return; } if (e.elite) s *= .6; e.glace = Math.max(e.glace || 0, s); this.relance(e); Son.fx('glace'); }
}

/* --------------------------------------------------------------------------
   Lecture du geste : angles, croisements, boucles
   -------------------------------------------------------------------------- */
function analyse(p, pas) {
  const n = p.length, L = (n - 1) * pas, r = { L, coins: [], boucles: [], crois: [], corde: n > 1 ? Math.hypot(p[n - 1].x - p[0].x, p[n - 1].y - p[0].y) : 0 }; r.droit = L ? r.corde / L : 0; if (n < 6) return r;
  const k = 3; let der = -99;
  for (let i = k; i < n - k; i++) { const a = Math.atan2(p[i].y - p[i - k].y, p[i].x - p[i - k].x), b = Math.atan2(p[i + k].y - p[i].y, p[i + k].x - p[i].x), d = Math.abs(angleDiff(a, b)); if (d > 1.3 && i - der > 7) { der = i; r.coins.push({ x: p[i].x, y: p[i].y, s: i * pas, d }); if (r.coins.length > 6) break; } }
  boucle: for (let i = 0; i < n - 6; i++) for (let j = i + 5; j < n - 1; j++) {
    const x = coupe(p[i], p[i + 1], p[j], p[j + 1]); if (!x) continue; r.crois.push({ x: x.x, y: x.y, s: j * pas });
    const poly = p.slice(i + 1, j + 1); poly.push(x); const A = aire(poly); if (A > 620 && r.boucles.length < 3) r.boucles.push({ poly, A, i, j, ...centre(poly) }); if (r.crois.length > 7) break boucle; break;
  }
  /* Boucle presque fermée : on est indulgent */
  if (!r.boucles.length && L > 130) { const f = p[n - 1]; for (let i = 0; i < n - 22; i++) if (Math.hypot(p[i].x - f.x, p[i].y - f.y) < 26) { const poly = p.slice(i), A = aire(poly); if (A > 1100) r.boucles.push({ poly, A, i, j: n - 1, ...centre(poly) }); break; } }
  return r;
}
function coupe(a, b, c, d) { const r = { x: b.x - a.x, y: b.y - a.y }, s = { x: d.x - c.x, y: d.y - c.y }, q = r.x * s.y - r.y * s.x; if (Math.abs(q) < 1e-6) return null; const t = ((c.x - a.x) * s.y - (c.y - a.y) * s.x) / q, u = ((c.x - a.x) * r.y - (c.y - a.y) * r.x) / q; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? { x: a.x + r.x * t, y: a.y + r.y * t } : null; }
function aire(p) { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j].x + p[i].x) * (p[j].y - p[i].y); return Math.abs(a / 2); }
function centre(p) { let x = 0, y = 0; for (const q of p) { x += q.x; y += q.y; } return { cx: x / p.length, cy: y / p.length }; }
/* Longueur de ligne droite parcourue juste avant le point i */
function droitAvant(p, i, pas) { const f = p[i]; let l = 0; for (let j = i - 4; j >= 0; j -= 4) { const d = Math.hypot(p[j].x - f.x, p[j].y - f.y), arc = (i - j) * pas; if (d / arc < .965) break; l = d; } return l; }
