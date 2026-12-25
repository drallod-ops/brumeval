'use strict';
/* ==========================================================================
   Rendu du combat : tout ce qui se voit, rien de ce qui se calcule.
   ========================================================================== */
const DANGER = { pavillon: '#fff0a8', culte: '#ffe08a', jardin: '#ffd1f0', temple: '#c0201c', arene: '#c0201c', bambous: '#c8261f', glace: '#c8261f', prunier: '#b3152f', blanc: '#c8261f' };
const _corpsLibres = [], ATT_ELAN = pose0(); ATTITUDES.elan(ATT_ELAN);
function peinsTexte(g, txt, x, y, taille, c, bord, o = {}) {
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.z) g.scale(o.z, o.z); if (o.a !== undefined) g.globalAlpha *= o.a;
  g.font = `${taille}px ${o.police || 'Trait'}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (bord) { g.lineWidth = Math.max(2.4, taille * .2); g.strokeStyle = bord; g.strokeText(txt, 0, 0); }
  g.fillStyle = c; g.fillText(txt, 0, 0); g.restore();
}
function coupeLignes(g, txt, l) { const o = []; let c = ''; for (const m of txt.split(' ')) { const t = c ? c + ' ' + m : m; if (g.measureText(t).width > l && c) { o.push(c); c = m; } else c = t; } if (c) o.push(c); return o; }

Object.assign(Combat.prototype, {
  /* ------------------------------------------------------------ particules */
  goutte(x, y, c, v = 160, ang) { if (this.o.sansImage || this.part.length > 280) return; const R = this.R, a = ang === undefined ? R() * TAU : ang + (R() + R() - 1) * 1.1, s = v * (.35 + R() * .9); this.part.push({ k: 0, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .7 - 50 - R() * 90, g: 560, t: 0, d: .35 + R() * .3, s: 1.2 + R() * 2.6, c }); },
  etincelles(x, y, n, c) { if (this.o.sansImage) return; const R = this.R; for (let i = 0; i < n; i++) { const a = R() * TAU, s = 110 + R() * 250; this.part.push({ k: 1, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 120, t: 0, d: .16 + R() * .2, s: 1.4 + R(), c }); } },
  eclats(x, y, c, n) { if (this.o.sansImage) return; const R = this.R; for (let i = 0; i < n; i++) { const a = R() * TAU, s = 60 + R() * 190; this.part.push({ k: 2, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, g: 520, t: 0, d: .4 + R() * .35, s: 2.5 + R() * 4, c, a: R() * 6, va: R.entre(-9, 9) }); } },
  petales(x, y, n, c = '#e0405f') { if (this.o.sansImage) return; const R = this.R; for (let i = 0; i < n; i++) { const a = R() * TAU, s = 40 + R() * 150; this.part.push({ k: 3, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, g: 40, t: 0, d: .6 + R() * .7, s: 2.6 + R() * 2.6, c, a: R() * 6, va: R.entre(-7, 7) }); } },
  anneau(x, y, r0, r1, c, d) { if (!this.o.sansImage) this.part.push({ k: 4, x, y, vx: 0, vy: 0, g: 0, t: 0, d, r0, r1, c }); },
  balaie(x, y, ang, r, ouv, c = '#ffffff') { if (!this.o.sansImage) this.part.push({ k: 6, x, y, vx: 0, vy: 0, g: 0, t: 0, d: .24, r, ouv, ang, c }); },
  fente(x0, y0, x1, y1, w, c = '#ffffff') { if (!this.o.sansImage) this.part.push({ k: 7, x: x0, y: y0, x1, y1, vx: 0, vy: 0, g: 0, t: 0, d: .26, w, c }); },
  texte(x, y, txt, c = '#fff', s = 18, bord = '#17120f') { if (this.o.sansImage) return; let yy = clamp(y, this.HZ - 60, this.VH - 40); for (const q of this.textes) if (!q.nb && q.t < .5 && Math.abs(q.x - x) < 80 && Math.abs(q.y - yy) < 20) yy = q.y - 22; const demi = Math.min(190, txt.length * s * .25 + 12); this.textes.push({ x: clamp(x, demi, 400 - demi), y: yy, txt, c, s, bord, t: 0, d: .95 }); if (this.textes.length > 26) this.textes.shift(); },
  nombre(e, d, o) { if (this.o.sansImage) return; const R = this.R, c = o.dot ? (COUL_DOT[o.dot] || '#fff') : o.contre ? '#ffe27a' : o.crit ? '#ffd23a' : '#ffffff'; this.textes.push({ nb: 1, x: e.x + R.entre(-15, 15), y: e.y - (58 + R() * 18) * e.ech, txt: String(d), c, s: o.dot ? 13 : o.contre ? 32 : o.crit ? 27 : 19, bord: o.crit || o.contre ? '#8f1216' : '#17120f', t: 0, d: o.dot ? .5 : .72, vx: R.entre(-22, 22) }); if (this.textes.length > 30) this.textes.shift(); },
  tacheSol(x, y, r, dir, c, n) { if (!this.calque) return; const g = this.calque.g; g.setTransform(this.k, 0, 0, this.k, 0, 0); tache(g, x, y, r, { seed: Math.floor(this.R() * 1e6), dir, color: c || this.lieu.encre, plat: .55, gouttes: n ?? 5, alpha: .82, portee: 3 }); },
  trace(pts, c, w = 10, seed = 1) { if (!this.calque) return; const g = this.calque.g; g.setTransform(this.k, 0, 0, this.k, 0, 0); g.save(); g.translate(0, -12); pinceau(g, pts, { w, color: c || this.lieu.encre, seed: seed % 997 + 1, sec: .62, alpha: .86, a1: .34 }); g.restore(); this.frais = { pts, t: 0, w, c }; },
  sceauBoucle(B, n) { if (this.o.sansImage) return; this.part.push({ k: 5, x: B.cx, y: B.cy, poly: B.poly, vx: 0, vy: 0, g: 0, t: 0, d: .42, c: n ? SANG : '#ffffff', n }); if (n) Son.fx('lacet'); },
  figure(id) { const f = FIGURES[id]; this.stat.figures[id] = (this.stat.figures[id] || 0) + 1; this.figA = { f, t: 0 }; this.stat.score += 5; Son.fx('figure'); },
  cadavre(a, ang, heros) {
    if (this.o.sansImage) return; const k = this.k * 1.1, T = 210, c = _corpsLibres.pop() || toile(T * 1.9, T * 1.9), g = c.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.w, c.h); const q = c.w / T; g.setTransform(q, 0, 0, q, c.w / 2, c.h * .72);
    const u = heros ? null : null; g.save(); g.scale(a.dir * a.ech, a.ech); dessineFigure(g, COSTUMES[a.costume], a.pose, { uni: u }); g.restore();
    this.corps.push({ c, T, x: a.x, y: a.y, ang, t: 0, d: heros ? 1.5 : a.boss ? 2 : .72, e: a.ech, heros }); if (this.corps.length > 10) { _corpsLibres.push(this.corps.shift().c); }
  },
  /* ------------------------------------------------------------ mises à jour */
  majVisuel(dtR, dt) {
    if (this.o.sansImage) return; const dv = Math.max(dt, dtR * .3);
    for (let i = 0; i < this.part.length; i++) { const p = this.part[i], q = p.k < 3 ? dv : dtR; p.t += q; if (p.t > p.d) { if (p.k === 0 && this.calque && this.R() < .35) { const g = this.calque.g; g.setTransform(this.k, 0, 0, this.k, 0, 0); g.globalAlpha = .7; g.fillStyle = p.c; g.beginPath(); g.ellipse(p.x, p.y, p.s * 1.2, p.s * .6, 0, 0, TAU); g.fill(); g.globalAlpha = 1; } this.part.splice(i--, 1); continue; } p.vy += p.g * q; p.x += p.vx * q; p.y += p.vy * q; if (p.va) p.a += p.va * q; if (p.k === 3) { p.vx *= .985; p.vy = p.vy * .97 + Math.sin(p.t * 6 + p.a) * 3; } }
    for (let i = 0; i < this.textes.length; i++) { const q = this.textes[i]; q.t += dtR; if (q.t > q.d) this.textes.splice(i--, 1); }
    for (let i = 0; i < this.marques.length; i++) { const q = this.marques[i]; q.t += dtR; if (q.t > .3) this.marques.splice(i--, 1); }
    for (let i = 0; i < this.eclairs.length; i++) { const q = this.eclairs[i]; q.t += dtR; if (q.t > .24) this.eclairs.splice(i--, 1); }
    for (let i = 0; i < this.corps.length; i++) { const q = this.corps[i]; q.t += Math.max(dt, dtR * .35); if (q.t > q.d) { _corpsLibres.push(q.c); this.corps.splice(i--, 1); } }
    for (let i = 0; i < this.bulles.length; i++) { const q = this.bulles[i]; q.t += dtR; if (q.t > q.d || (q.e && q.e.vie <= 0)) { this.bulles.splice(i--, 1); } else break; }
    if (this.frais) { this.frais.t += dtR; if (this.frais.t > .26) this.frais = null; } if (this.figA) { this.figA.t += dtR; if (this.figA.t > 1.15) this.figA = null; } if (this.sceauFin) this.sceauFin.t += dtR;
    this.effaceT = (this.effaceT || 0) + dt; if (this.effaceT > .7 && this.calque) { this.effaceT = 0; const g = this.calque.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, 0, this.calque.w, this.calque.h); g.globalCompositeOperation = 'source-over'; }
    const c = this.cam; c.x = damp(c.x, c.tx, 9, dtR); c.y = damp(c.y, c.ty, 9, dtR); c.z = damp(c.z, c.tz, 8, dtR); c.s = damp(c.s, 0, 9, dtR);
    this.elanA = damp(this.elanA, this.h.elan / 4, 2.2, dtR);
    animeRubans(this.h, Math.min(dtR, 1 / 40), this.vent); for (const e of this.en) if (e.nait <= 0 && !(e.glace > 0)) animeRubans(e, Math.min(Math.max(dt, dtR * .12), 1 / 40), this.vent);
    this.majMeteo(dtR * (this.vise ? .35 : 1));
  },
  majMeteo(dt) {
    const M = this.meteo, k = this.o.lieu === 'blanc' ? 10 : 24; while (M.length < k) M.push({ x: this.R() * 420 - 10, y: this.R() * this.VH, p: .5 + this.R(), a: this.R() * 6, s: this.R() }); const w = this.lieu.meteo, haut = w === 'braises' || w === 'cendres' || w === 'spores';
    for (const m of M) { m.a += dt * (1 + m.s * 2); m.x += (this.vent.x * .35 * m.p + Math.sin(m.a) * 16) * dt; m.y += (haut ? -34 : 40) * m.p * dt; if (m.y > this.VH + 10) { m.y = -10; m.x = this.R() * 460; } if (m.y < -12) { m.y = this.VH + 8; m.x = this.R() * 460; } if (m.x < -14) m.x = 412; }
  },
  dessineMeteo(g) {
    const w = this.lieu.meteo; g.save();
    for (const m of this.meteo) { g.globalAlpha = .4 + .5 * m.s; const s = 1.6 + m.p * 2; g.save(); g.translate(m.x, m.y);
      if (w === 'braises' || w === 'cendres') { g.fillStyle = m.s < .5 ? '#ffd36a' : '#ff7a35'; g.beginPath(); g.arc(0, 0, s * .5, 0, TAU); g.fill(); }
      else if (w === 'neige') { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, s * .75, 0, TAU); g.fill(); }
      else if (w === 'spores') { g.fillStyle = m.s < .5 ? '#d8ff86' : '#ffb0e6'; g.beginPath(); g.arc(0, 0, s * .55, 0, TAU); g.fill(); }
      else { g.rotate(m.a); g.fillStyle = w === 'petales' ? (m.s < .4 ? '#ffffff' : '#e0506e') : w === 'feuilles' ? '#1d6a4e' : w === 'automne' ? (m.s < .5 ? '#d2521d' : '#f1a22d') : w === 'confettis' ? ['#e0322a', '#f5b632', '#2f7fb5'][Math.floor(m.s * 3)] : '#ffffff'; g.scale(1, .45 + .4 * Math.abs(Math.sin(m.a * 1.7))); g.beginPath(); g.ellipse(0, 0, s * 1.25, s * .7, 0, 0, TAU); g.fill(); if (w === 'papier') { g.strokeStyle = 'rgba(20,16,14,.25)'; g.lineWidth = .5; g.stroke(); } }
      g.restore(); }
    g.restore();
  },

  /* ------------------------------------------------------------ image */
  dessine(g) {
    const E = Ecran.ech, c = this.cam, W = 400, H = this.VH, h = this.h, enc = this.lieu.encre, ev = this.eveil, noir = ev && ev.etat !== 'annonce' ? 1 : 0;
    const sx = c.s ? (Math.random() - .5) * c.s * 1.6 : 0, sy = c.s ? (Math.random() - .5) * c.s * 1.6 : 0;
    const base = () => g.setTransform(E, 0, 0, E, 0, 0), monde = () => { const z = E * c.z; g.setTransform(z, 0, 0, z, (W / 2 + sx - c.x * c.z) * E, (H / 2 + sy - c.y * c.z) * E); };
    monde(); const D = this.decor, M = D.marge; g.drawImage(D.fond, -M, -M, W + M * 2, H + M * 2);
    if (this.elanA > .02) { g.globalAlpha = this.elanA * .9; g.drawImage(D.eclat, -M, -M, W + M * 2, H + M * 2); g.globalAlpha = 1; }
    if (this.blanc) this.dessineBlanc(g);
    g.drawImage(this.calque.c, 0, 0, W, H);
    if (noir) { g.fillStyle = 'rgba(9,6,6,.93)'; g.fillRect(-60, -60, W + 120, H + 120); }
    /* Au sol */
    if (!noir) { this.dessineSillages(g); this.dessineZones(g); } if (!noir) for (const e of this.en) if (e.teleg) this.dessineTeleg(g, e);
    if (!h.mort) this.dessineAnneauEncre(g);
    /* Ombres */
    g.fillStyle = noir ? 'rgba(255,255,255,.08)' : rgba(enc, .26); g.beginPath(); for (const a of this.en) if (a.nait <= 0) { const s = 15 * a.ech * (COSTUMES[a.costume].carrure || 1) * (1 - Math.min(.5, (a.z || 0) / 120)); g.moveTo(a.x + s, a.y); g.ellipse(a.x, a.y, s, s * .3, 0, 0, TAU); } if (!h.mort) { g.moveTo(h.x + 17, h.y); g.ellipse(h.x, h.y, 17, 5, 0, 0, TAU); } g.fill();
    for (const q of this.corps) this.dessineCorps(g, q, noir);
    /* Acteurs, du fond vers l'avant */
    const A = this.en.slice(); if (!h.mort) A.push(h); A.sort((a, b) => a.y - b.y);
    const uni = this.traitFinal && this.blanc > .3 ? 1 : noir; if (this.traitFinal) this.dessineTraitFinal(g); for (const a of A) a === h ? this.dessineHeros(g, uni) : this.dessineEnnemi(g, a, uni);
    for (const E of this.echos) if (E.t > 0) { const n = E.pts.length - 1, k = clamp(E.t / E.d, 0, 1), j = Math.floor(k * n), q = E.pts[j], q0 = E.pts[Math.max(0, j - 4)]; g.save(); g.globalAlpha = .6; g.save(); g.translate(0, -12); trait(g, E.pts.slice(Math.max(0, j - 26), j + 1), [1, 7, 3], '#3b3860'); g.restore(); g.translate(q.x, q.y); g.scale((q.x < q0.x ? -1 : 1) * h.ech, h.ech); dessineFigure(g, COSTUMES[h.costume], ATT_ELAN, { uni: '#3b3860' }); g.restore(); }
    this.dessineProjectiles(g); this.dessineCoupures(g);
    if (this.frais) { const f = this.frais, k = f.t / .26; g.save(); g.translate(0, -12); g.globalAlpha = 1 - k; trait(g, f.pts, [f.w * .3 * (1 - k), f.w * .75 * (1 - k), 1.2], f.c ? '#fff' : '#fff'); g.restore(); }
    if (this.vise) this.dessineVise(g, this.vise, false); if (ev && ev.etat === 'dessin') this.dessineEveil(g, ev); if (ev && ev.etat === 'execution') { for (let i = 0; i < ev.idx; i++) { g.save(); g.translate(0, -12); trait(g, ev.traits[i], [4, 11, 3], '#fff'); trait(g, ev.traits[i], [2, 6, 1.4], SANG); g.restore(); } }
    this.dessineParticules(g); if (!noir && !(this.blanc > .5)) this.dessineMeteo(g); this.dessineTextes(g);
    base(); if (this.vise && this.focus > 0) { const a = .5 * doux(this.focus * 2) * clamp((this.tr - this.vise.t0) * 8, 0, 1); this.vignette(g, enc, a); } if (h.pv / h.pvMax < .3 && !h.mort) this.vignette(g, '#a3121a', .3 + .15 * Math.sin(this.tr * 6));
    for (const f of this.flashs) { g.globalAlpha = f.a * (1 - f.t / f.d); g.fillStyle = f.c; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    if (!this.o.sansHud) this.dessineHud(g); this.dessineBulles(g); if (this.annonce) this.dessineAnnonce(g); if (ev && ev.etat === 'annonce') this.dessineCutin(g, ev); if (this.sceauFin) this.dessineSceauFin(g);
    if (h.mort) { const k = clamp(h.etatT / 1.2, 0, 1); g.fillStyle = rgba('#0c0808', .72 * doux(this.phaseT / 2)); g.fillRect(0, 0, W, H); }
    if (this.phase === 'entree') { const k = 1 - doux(this.phaseT / .5); if (k > 0) { g.fillStyle = enc; const n = 9; for (let i = 0; i < n; i++) { const y0 = i * H / n; g.fillRect(i % 2 ? W * (1 - k) : 0, y0, W * k, H / n + 1); } } }
  },
  /* La Page Blanche : le décor s'efface, il ne reste que l'encre */
  dessineBlanc(g) { const k = clamp(this.blanc, 0, 1); g.globalAlpha = k; g.fillStyle = '#fdfcf8'; g.fillRect(-40, -40, 480, this.VH + 80); g.globalAlpha = 1; },
  /* Le dernier trait : celui du joueur, prolongé d'un bord à l'autre */
  dessineTraitFinal(g) {
    const T = this.traitFinal, a = Math.atan2(T.b.y - T.a.y, T.b.x - T.a.x), c = Math.cos(a), s = Math.sin(a), H = this.VH; if (!T.c) { const long = Math.hypot(400, H) * 1.15, P = []; for (let i = 0; i <= 40; i++) { const u = (i / 40 - .5) * long; P.push({ x: (T.a.x + T.b.x) / 2 + c * u, y: (T.a.y + T.b.y) / 2 + s * u + Math.sin(i * .5) * 1.6 }); } const k = this.k, q = toile(400 * k, H * k); q.g.setTransform(k, 0, 0, k, 0, 0); pinceau(q.g, P, { w: 92, pas: 3, color: '#14100e', seed: 11, sec: .5, poils: 78, a0: .02, a1: .34 }); T.c = q.c; T.d = this.tr; }
    const u = clamp((this.tr - T.d) / .16, 0, 1); g.save(); if (u < 1) { g.beginPath(); const R = 900, m = -480 + 960 * u, x0 = (T.a.x + T.b.x) / 2, y0 = (T.a.y + T.b.y) / 2; const p = (l, w) => [x0 + c * l - s * w, y0 + s * l + c * w]; g.moveTo(...p(-R, -R)); g.lineTo(...p(m, -R)); g.lineTo(...p(m, R)); g.lineTo(...p(-R, R)); g.closePath(); g.clip(); } g.globalAlpha = this.blanc === undefined ? 1 : clamp(this.blanc * 3, 0, 1); g.drawImage(T.c, 0, 0, 400, H); g.restore();
  },
  vignette(g, c, a) { const k = c + Ecran.ech; if (!this._vig || this._vigK !== k) { this._vigK = k; const v = toile(100, 100 * this.VH / 400), q = v.g, d = q.createRadialGradient(50, v.h / 2, 22, 50, v.h / 2, v.h * .62); d.addColorStop(0, rgba(c, 0)); d.addColorStop(1, rgba(c, 1)); q.fillStyle = d; q.fillRect(0, 0, 100, v.h); this._vig = v.c; } g.globalAlpha = clamp(a, 0, 1); g.drawImage(this._vig, 0, 0, 400, this.VH); g.globalAlpha = 1; },
  dessineAnneauEncre(g) {
    const h = this.h, k = this.vise ? Math.max(0, h.encre - this.vise.long * this.st.cout) / this.st.encreMax : h.encre / this.st.encreMax, a0 = -Math.PI / 2; g.save(); g.translate(h.x, h.y); g.scale(1, .42); g.lineCap = 'butt';
    g.lineWidth = 7; g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(0, 0, 27, 0, TAU); g.stroke(); g.lineWidth = 7; g.strokeStyle = h.sec > 0 ? SANG : '#17120f'; g.beginPath(); g.arc(0, 0, 27, a0, a0 + TAU * clamp(k, 0, 1)); g.stroke();
    if (h.bouclier > 0) { g.lineWidth = 4; g.strokeStyle = '#d9f4ff'; g.beginPath(); g.arc(0, 0, 36, 0, TAU); g.stroke(); } if (h.parT > 0) { g.lineWidth = 5; g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.stroke(); } g.restore();
  },
  dessineActeur(g, a, uni, o) { dessineRubans(g, { ...a, y: a.y }, uni); g.save(); g.translate(a.x + (a.recul ? (Math.random() - .5) * a.recul : 0), a.y - (a.z || 0)); g.scale(a.dir * a.ech, a.ech); dessineFigure(g, COSTUMES[a.costume], a.pose, { uni, regard: o }); g.restore(); },
  dessineHeros(g, noir) {
    const h = this.h, sombre = this.o.lieu === 'culte' || this.o.lieu === 'jardin'; if (sombre && !noir) lavis(g, h.x, h.y - 24, 46, 46, '#ffe9d0', .3); if (this.dash) { for (let i = 1; i < 6; i++) { const p = this.dash.pts[Math.max(0, this.dash.i - i * 5)]; g.save(); g.globalAlpha = .34 - i * .05; g.translate(p.x, p.y); g.scale(h.dir * h.ech, h.ech); dessineFigure(g, COSTUMES[h.costume], h.pose, { uni: i % 2 ? SANG : '#17120f' }); g.restore(); } }
    if (h.inv > 0 && h.etat !== 'fin' && !this.dash && this.phase === 'combat' && Math.floor(this.tr * 18) % 2) g.globalAlpha = .55; this.dessineActeur(g, h, noir ? '#e23a34' : h.flash > 0 ? '#fff' : null); g.globalAlpha = 1;
  },
  dessineEnnemi(g, e, noir) {
    if (e.nait > 0) { const k = 1 - e.nait / .55; g.save(); g.fillStyle = this.lieu.encre; g.beginPath(); g.ellipse(e.x, e.y, 20 * Math.min(1, k * 2.4), 7 * Math.min(1, k * 2.4), 0, 0, TAU); g.fill(); if (k > .3) { const q = (k - .3) / .7; g.translate(e.x, e.y); g.scale(e.dir * e.ech, e.ech * sortie(q)); dessineFigure(g, COSTUMES[e.costume], e.pose, { uni: this.lieu.encre }); } g.restore(); return; }
    if (e.cache) { g.save(); g.globalAlpha = .6; g.fillStyle = this.lieu.encre; g.beginPath(); g.ellipse(e.x, e.y, 15, 5.5, 0, 0, TAU); g.fill(); g.restore(); return; }
    if (e.alpha !== undefined) g.globalAlpha = e.alpha; let u = noir ? '#f6f0e2' : e.flash > 0 ? '#ffffff' : e.glace > 0 ? '#c4e8f4' : null;
    if (e.aura && !noir) lavis(g, e.x, e.y - 28 * e.ech, 58 * e.ech, 58 * e.ech, e.aura, .4 + .12 * Math.sin(this.tr * 5));
    if (e.elite && !noir) { g.save(); g.translate(e.x, e.y); g.scale(1, .42); g.lineWidth = 4; g.strokeStyle = e.elite.c || '#c9a227'; g.setLineDash([9, 6]); g.lineDashOffset = -this.t * 26; g.beginPath(); g.arc(0, 0, 25 * e.ech, 0, TAU); g.stroke(); g.restore(); }
    this.dessineActeur(g, e, u, e.eclat ? '#ff2a20' : null); g.globalAlpha = 1;
    if (e.glace > 0) { const R = hasard(7); g.save(); g.globalAlpha = .8; cristal(g, e.x, e.y + 5, 17 * e.ech, R); g.restore(); }
    if (e.bouclier > 0 && !noir) dessineBouclier(g, e.x + Math.cos(e.face) * 17, e.y - 25 + Math.sin(e.face) * 9, 18, Math.cos(e.face) < 0 ? Math.PI : 0, e.flash > 0 ? '#fff' : null);
    if (e.garde > 0 && !noir) { g.save(); g.translate(e.x, e.y - 26 * e.ech); g.strokeStyle = '#ffffff'; g.lineWidth = 2.6; g.globalAlpha = .55 + .35 * Math.sin(this.tr * 14); g.beginPath(); g.ellipse(0, 0, 25 * e.ech, 35 * e.ech, 0, 0, TAU); g.stroke(); g.restore(); }
    if (e.coupe) { const a = e.coupe.ang, l = 34 * e.ech; g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(e.x - Math.cos(a) * l, e.y - 26 * e.ech - Math.sin(a) * l); g.lineTo(e.x + Math.cos(a) * l, e.y - 26 * e.ech + Math.sin(a) * l); g.stroke(); }
    if (e.eclat) this.etoile(g, e.x + e.dir * 6, e.y - 66 * e.ech, 17 + 5 * Math.sin(this.tr * 40), '#fff', SANG);
    if (e.rompu > 0 || e.etourdi > .3) for (let i = 0; i < 3; i++) { const a = this.tr * 5 + i * TAU / 3; g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(e.x + Math.cos(a) * 15, e.y - 70 * e.ech + Math.sin(a) * 4, 2.4, 0, TAU); g.fill(); }
    const D = e.dots; if (D) { let i = 0; for (const k in D) { g.fillStyle = COUL_DOT[k] || '#fff'; g.beginPath(); g.arc(e.x - 12 + i * 7, e.y + 9, 2.6, 0, TAU); g.fill(); i++; } } if (e.froid > 0) { g.fillStyle = '#9fe0f5'; g.beginPath(); g.arc(e.x + 14, e.y + 9, 2.6, 0, TAU); g.fill(); }
    if (!e.boss && (e.vie < e.vieMax || e.elite) && !noir) { const w = e.elite ? 40 : 28, x = e.x - w / 2, y = e.y - 78 * e.ech; g.fillStyle = 'rgba(15,10,9,.8)'; g.fillRect(x - 1.5, y - 1.5, w + 3, 6); g.fillStyle = '#fff'; g.fillRect(x, y, w * clamp(e.vieA / e.vieMax, 0, 1), 3); g.fillStyle = e.elite ? '#e0b23a' : SANG; g.fillRect(x, y, w * clamp(e.vie / e.vieMax, 0, 1), 3); }
  },
  etoile(g, x, y, r, c, c2) { g.save(); g.translate(x, y); for (const [k, q] of [[1.35, c2], [.82, c]]) { g.fillStyle = q; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, R = i % 2 ? r * k * .2 : r * k; g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } g.closePath(); g.fill(); } g.restore(); },
  dessineTeleg(g, e) {
    const T = e.teleg, c = DANGER[this.o.lieu], p = clamp(T.p, 0, 1), feu = e.eclat; g.save(); g.fillStyle = c; g.strokeStyle = feu ? '#ffffff' : c; g.lineWidth = feu ? 3 : 1.8;
    const x = T.x ?? e.x, y = T.y ?? e.y;
    if (T.type === 'arc') { g.globalAlpha = .17; g.beginPath(); g.moveTo(x, y); g.arc(x, y, T.r, T.ang - T.ouv, T.ang + T.ouv); g.closePath(); g.fill(); g.globalAlpha = .34; g.beginPath(); g.moveTo(x, y); g.arc(x, y, T.r * p, T.ang - T.ouv, T.ang + T.ouv); g.closePath(); g.fill(); g.globalAlpha = .9; g.beginPath(); g.arc(x, y, T.r, T.ang - T.ouv, T.ang + T.ouv); g.stroke(); }
    else if (T.type === 'ligne') { g.translate(x, y); g.rotate(T.ang); g.globalAlpha = .17; g.fillRect(0, -T.w, T.l, T.w * 2); g.globalAlpha = .36; g.fillRect(0, -T.w * p, T.l, T.w * 2 * p); g.globalAlpha = .9; g.beginPath(); g.moveTo(0, -T.w); g.lineTo(T.l, -T.w); g.moveTo(0, T.w); g.lineTo(T.l, T.w); g.stroke(); }
    else if (T.type === 'cercle') { g.translate(x, y); g.scale(1, .8); g.globalAlpha = .17; g.beginPath(); g.arc(0, 0, T.r, 0, TAU); g.fill(); g.globalAlpha = .34; g.beginPath(); g.arc(0, 0, T.r * p, 0, TAU); g.fill(); g.globalAlpha = .9; g.beginPath(); g.arc(0, 0, T.r, 0, TAU); g.stroke(); }
    else if (T.type === 'vise') { g.globalAlpha = .25 + .6 * p; g.setLineDash([7, 6]); g.lineWidth = 1.4 + p; g.beginPath(); g.moveTo(x, y - 20); g.lineTo(x + Math.cos(T.ang) * 420, y - 20 + Math.sin(T.ang) * 420); g.stroke(); }
    else if (T.type === 'traits') { for (const s of T.traits) { g.globalAlpha = .2; g.lineWidth = s.w * 2; g.lineCap = 'round'; g.strokeStyle = c; g.beginPath(); s.p.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke(); g.globalAlpha = .75; g.lineWidth = Math.max(1.5, s.w * 1.2 * p); g.strokeStyle = feu ? '#fff' : c; g.stroke(); } }
    g.restore();
  },
  dessineZones(g) {
    for (const z of this.zones) {
      const k = z.prep ? clamp(z.t / z.prep, 0, 1) : 1, c = z.camp === 'e' ? (z.c || DANGER[this.o.lieu]) : (z.c || '#fff'); g.save(); g.translate(z.x, z.y); g.scale(1, .8);
      if (z.t < z.prep) { g.fillStyle = g.strokeStyle = DANGER[this.o.lieu]; g.globalAlpha = .16; g.beginPath(); g.arc(0, 0, z.r, 0, TAU); g.fill(); g.globalAlpha = .34; g.beginPath(); g.arc(0, 0, z.r * k, 0, TAU); g.fill(); g.globalAlpha = .9; g.lineWidth = k > .8 ? 3 : 1.8; if (k > .8) g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, z.r, 0, TAU); g.stroke(); }
      else { const f = clamp(1 - (z.t - z.prep) / z.d, 0, 1), a = Math.min(1, f * 3), R = hasard(z.graine); g.globalAlpha = a * (z.une ? .55 : .42); g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 14; i++) { const q = i / 14 * TAU, r = z.r * (1 + .07 * Math.sin(q * 5 + this.t * 3 + z.graine)); g.lineTo(Math.cos(q) * r, Math.sin(q) * r); } g.fill(); if (z.style === 'bulles') { g.globalAlpha = a * .8; for (let i = 0; i < 7; i++) { const u = (this.t * .8 + R()) % 1; g.beginPath(); g.arc(R.entre(-.7, .7) * z.r, R.entre(-.7, .7) * z.r - u * 14, (1 - u) * 4, 0, TAU); g.fill(); } } if (z.style === 'feu') { g.scale(1, 1.25); for (let i = 0; i < 8; i++) { const x = R.entre(-.75, .75) * z.r, y = R.entre(-.5, .6) * z.r, s = 7 + 4 * Math.sin(this.t * 12 + i * 2); g.globalAlpha = a; trait(g, [{ x: x - 2, y }, { x: x + 3 * Math.sin(this.t * 9 + i), y: y - s }, { x, y: y - s * 2.1 }], [s * .8, s * .55, .4], i % 2 ? (z.c2 || '#ffb43a') : c); } } if (z.style === 'glace') { g.globalAlpha = a; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 6; i++) { const q = i * TAU / 6; g.moveTo(0, 0); g.lineTo(Math.cos(q) * z.r * .9, Math.sin(q) * z.r * .9); } g.stroke(); } }
      g.restore();
    }
  },
  dessineSillages(g) {
    for (const s of this.sillages) { const a = clamp((1 - s.t / s.d) * 2.4, 0, 1), R = hasard(s.graine); g.save();
      if (s.type === 'givre') { g.globalAlpha = a * .75; trait(g, s.pts, [s.r, s.r * 1.7, s.r], '#dff5fd'); g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); for (let i = 2; i < s.pts.length; i += 4) { const p = s.pts[i], q = R() * TAU; g.moveTo(p.x - Math.cos(q) * 9, p.y - Math.sin(q) * 6); g.lineTo(p.x + Math.cos(q) * 9, p.y + Math.sin(q) * 6); } g.stroke(); }
      else if (s.type === 'venin') { g.globalAlpha = a * .5; trait(g, s.pts, [s.r, s.r * 1.8, s.r], '#8fbf3a'); }
      else { const n = s.type === 'flammeNoire'; g.globalAlpha = a * .5; trait(g, s.pts, [s.r * .6, s.r, s.r * .4], n ? '#2a0509' : '#7a1c0c'); for (let i = 0; i < s.pts.length; i += 3) { const p = s.pts[i], h = (9 + 6 * Math.sin(this.t * 13 + i)) * (.6 + R() * .8); g.globalAlpha = a; trait(g, [{ x: p.x - 2, y: p.y + 2 }, { x: p.x + 3 * Math.sin(this.t * 9 + i), y: p.y - h }, { x: p.x, y: p.y - h * 2.1 }], [h * .8, h * .55, .4], n ? (i % 2 ? '#1a0508' : '#c3202a') : (i % 2 ? '#ff7a2a' : '#ffc34d')); } }
      g.restore(); }
  },
  dessineProjectiles(g) {
    for (const p of this.proj) { g.save(); g.translate(p.x, p.y); g.rotate(p.ang); const am = p.camp === 'h';
      if (p.type === 'fleche') { g.fillStyle = am ? '#fff' : '#17120f'; g.fillRect(-15, -1.1, 26, 2.2); g.beginPath(); g.moveTo(17, 0); g.lineTo(9, -4); g.lineTo(9, 4); g.fill(); g.fillStyle = SANG; g.beginPath(); g.moveTo(-15, 0); g.lineTo(-21, -4); g.lineTo(-13, 0); g.lineTo(-21, 4); g.fill(); }
      else if (p.type === 'aiguille') { g.fillStyle = p.c || '#17120f'; g.beginPath(); g.moveTo(13, 0); g.lineTo(-9, -1.9); g.lineTo(-9, 1.9); g.fill(); g.globalAlpha = .4; g.fillRect(-24, -.6, 16, 1.2); }
      else if (p.type === 'petale') { g.rotate(p.t * 9); fleur(g, 0, 0, 6.5, p.c || '#e0405f'); }
      else if (p.type === 'lame') { g.fillStyle = p.c || '#fff'; g.beginPath(); g.moveTo(-6, -p.r * 1.5); g.quadraticCurveTo(p.r * 1.3, 0, -6, p.r * 1.5); g.quadraticCurveTo(p.r * .35, 0, -6, -p.r * 1.5); g.fill(); if (!am) { g.strokeStyle = '#17120f'; g.lineWidth = 1; g.stroke(); } }
      else if (p.type === 'fiole') { g.rotate(p.t * 11); g.fillStyle = '#8fbf3a'; g.beginPath(); g.arc(0, 0, 5.6, 0, TAU); g.fill(); g.strokeStyle = '#17120f'; g.lineWidth = 1.2; g.stroke(); }
      else if (p.type === 'glacon') { g.fillStyle = '#e6f8ff'; g.beginPath(); g.moveTo(14, 0); g.lineTo(-4, -5); g.lineTo(-11, 0); g.lineTo(-4, 5); g.closePath(); g.fill(); g.strokeStyle = '#3f7fa3'; g.lineWidth = 1; g.stroke(); }
      else { const c = p.c || SANG; g.fillStyle = c; g.beginPath(); g.arc(0, 0, p.r, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(0, 0, p.r * .45, 0, TAU); g.fill(); }
      g.restore(); }
  },
  dessineCoupures(g) {
    for (const m of this.marques) { const k = m.t / .3, l = (m.l || (m.c ? 78 : 50)) * sortie(k * 2.2), w = (m.c ? 6 : 3.6) * (1 - k); g.save(); g.translate(m.x, m.y); g.rotate(m.ang); g.fillStyle = m.c ? SANG : '#17120f'; g.beginPath(); g.moveTo(-l, 0); g.lineTo(0, -w * 1.5); g.lineTo(l, 0); g.lineTo(0, w * 1.5); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-l * .92, 0); g.lineTo(0, -w * .8); g.lineTo(l * .92, 0); g.lineTo(0, w * .8); g.fill(); g.restore(); }
    for (const z of this.eclairs) { const k = z.t / .24; g.save(); g.globalAlpha = 1 - k; const R = hasard(z.s + Math.floor(z.t * 30)); for (const [w, c] of [[5.5, '#3f55d8'], [2.2, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; const R2 = hasard(z.s + Math.floor(z.t * 30)); g.beginPath(); g.moveTo(z.x0, z.y0); const n = 6; for (let i = 1; i < n; i++) { const t = i / n; g.lineTo(lerp(z.x0, z.x1, t) + R2.entre(-11, 11), lerp(z.y0, z.y1, t) + R2.entre(-9, 9)); } g.lineTo(z.x1, z.y1); g.stroke(); } g.restore(); }
  },
  eclair(x0, y0, x1, y1) { if (!this.o.sansImage) this.eclairs.push({ x0, y0, x1, y1, t: 0, s: Math.floor(this.R() * 1e5) }); },
  dessineCorps(g, q, noir) {
    const k = q.t / q.d, T = q.T, dy = T * .22; if (q.heros) { g.save(); g.globalAlpha = 1 - entree(k); g.translate(q.x, q.y); g.rotate(-Math.min(1.5, k * 3) * .5); g.drawImage(q.c.c, -T / 2, -T * .72, T, T); g.restore(); return; }
    const e = sortie(k), dx = Math.cos(q.ang), dyy = Math.sin(q.ang); g.save(); g.globalAlpha = 1 - entree(k);
    for (const s of [-1, 1]) { g.save(); g.translate(q.x + dx * s * e * 15 - dyy * s * e * 9, q.y - 26 * q.e + dyy * s * e * 15 + dx * s * e * 9 + (s > 0 ? e * 10 : 0)); g.rotate(q.ang + s * e * .14); g.beginPath(); g.rect(-T, s > 0 ? 0 : -T, T * 2, T); g.clip(); g.rotate(-q.ang); g.drawImage(q.c.c, -T / 2, -T * .72 + 26 * q.e, T, T); g.restore(); }
    g.restore();
  },
  dessineParticules(g) {
    for (const p of this.part) { const k = p.t / p.d;
      if (p.k === 0) { g.fillStyle = p.c; const s = p.s * (1 - k * .5), v = Math.min(3, Math.hypot(p.vx, p.vy) / 110); g.beginPath(); g.ellipse(p.x, p.y, s * (1 + v * .5), s, Math.atan2(p.vy, p.vx), 0, TAU); g.fill(); }
      else if (p.k === 1) { g.strokeStyle = p.c; g.lineWidth = p.s * (1 - k); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); g.stroke(); }
      else if (p.k === 2) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = 1 - k * k; g.fillStyle = p.c; g.beginPath(); g.moveTo(-p.s, p.s * .5); g.lineTo(p.s * .8, p.s * .4); g.lineTo(0, -p.s); g.fill(); g.restore(); }
      else if (p.k === 3) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = 1 - k * k; g.fillStyle = p.c; g.beginPath(); g.ellipse(0, 0, p.s, p.s * .55, 0, 0, TAU); g.fill(); g.restore(); }
      else if (p.k === 4) { g.save(); g.translate(p.x, p.y); g.scale(1, .72); g.globalAlpha = 1 - k; g.strokeStyle = p.c; g.lineWidth = 7 * (1 - k) + .6; g.beginPath(); g.arc(0, 0, lerp(p.r0, p.r1, sortie(k)), 0, TAU); g.stroke(); g.restore(); }
      else if (p.k === 6) { const a = 1 - k, q = sortie(k * 1.8), a0 = p.ang - p.ouv, a1 = lerp(a0, p.ang + p.ouv, q); g.save(); g.globalAlpha = a; for (const [e, c, m] of [[1, '#17120f', 0], [.86, p.c, 2.4]]) { g.fillStyle = c; g.beginPath(); g.arc(p.x, p.y, p.r - m, a0, a1); g.arc(p.x + Math.cos(p.ang) * p.r * .2 * e, p.y + Math.sin(p.ang) * p.r * .2 * e, p.r * .78 + m, a1, a0, true); g.closePath(); g.fill(); } g.restore(); }
      else if (p.k === 7) { const l = [{ x: lerp(p.x, p.x1, k * .5), y: lerp(p.y, p.y1, k * .5) }, { x: lerp(p.x, p.x1, .6), y: lerp(p.y, p.y1, .6) }, { x: p.x1, y: p.y1 }]; g.save(); g.globalAlpha = 1 - k * k; trait(g, l, [1, p.w * 1.1 * (1 - k * .7), 1], '#17120f'); trait(g, l, [.4, p.w * .7 * (1 - k * .7), .4], p.c); g.restore(); }
      else if (p.k === 5) { g.save(); g.globalAlpha = (1 - k) * .55; g.fillStyle = p.c; g.beginPath(); p.poly.forEach((q, i) => i ? g.lineTo(q.x, q.y - 12) : g.moveTo(q.x, q.y - 12)); g.fill(); g.globalAlpha = 1 - k; if (p.n) peinsTexte(g, '勒', p.x, p.y - 14, 46, '#fff', null, { police: 'Pinceau', z: 1.5 - k * .5 }); g.restore(); }
    }
  },
  dessineTextes(g) { for (const q of this.textes) { const k = q.t / q.d, z = q.nb ? 1 + .7 * Math.max(0, 1 - q.t / .1) : 1 + .4 * Math.max(0, 1 - q.t / .12); peinsTexte(g, q.txt, q.x + (q.vx || 0) * q.t, q.y - sortie(k) * (q.nb ? 26 : 18), q.s, q.c, q.bord, { z, a: k > .65 ? 1 - (k - .65) / .35 : 1 }); } },

  /* Le trait en cours : encre noire, halo clair, et la figure reconnue */
  dessineVise(g, v) {
    const p = v.pts; if (v.max <= 0 || p.length < 2) return; g.save(); g.translate(0, -12); const a = v.a;
    if (a && this.figures.has('lacet')) for (const B of a.boucles) { g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); B.poly.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.fill(); peinsTexte(g, '勒', B.cx, B.cy, 34, SANG, '#fff', { police: 'Pinceau' }); }
    trait(g, p, [15, 16, 9], 'rgba(255,255,255,.62)'); pinceau(g, p, { w: 12, color: '#17120f', seed: 3, sec: .3, a1: .12, fin: .4, poils: 10 });
    const f = p[p.length - 1]; g.fillStyle = v.sec ? '#8a8078' : SANG; g.beginPath(); g.arc(f.x, f.y, 5.5, 0, TAU); g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
    if (a) { for (const c of a.coins) if (this.figures.has('crochet')) { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(c.x, c.y, 4.4, 0, TAU); g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#17120f'; g.stroke(); } if (this.figures.has('percee') && a.droit > .97 && a.L > 190) peinsTexte(g, '努', f.x, f.y - 26, 26, '#fff', SANG, { police: 'Pinceau' }); }
    g.restore();
    /* Combien de fois chaque ennemi sera traversé */
    for (const e of this.en) { if (e.nait > 0 || e.intouchable > 0) continue; let n = 0, d = false; const R = e.r + this.st.lame; for (const q of p) { const l = Math.hypot(q.x - e.x, q.y - e.y + 6); if (l < R) { if (!d) { n++; d = true; } } else if (l > R + 5) d = false; } if (n) { const y = e.y - 88 * e.ech; g.fillStyle = SANG; g.beginPath(); g.arc(e.x, y, 9.5, 0, TAU); g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#fff'; g.stroke(); peinsTexte(g, String(n), e.x, y + .5, 14, '#fff'); } }
  },
  dessineEveil(g, E) { g.save(); g.translate(0, -12); for (const p of E.traits) { trait(g, p, [9, 12, 6], 'rgba(226,58,52,.5)'); pinceau(g, p, { w: 11, color: '#fff', seed: 4, sec: .4, poils: 9 }); } if (E.cur && E.cur.pts.length > 1) pinceau(g, E.cur.pts, { w: 12, color: '#fff', seed: 6, sec: .3, poils: 10, a1: .1, fin: .4 }); g.fillStyle = SANG; g.beginPath(); const c = E.cur || { cx: E.x, cy: E.y }; g.arc(c.cx, c.cy, 6 + Math.sin(this.tr * 12) * 1.6, 0, TAU); g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); g.restore(); },

  /* ------------------------------------------------------------ interface de combat */
  dessineHud(g) {
    const h = this.h, y0 = Ecran.sh + 10, H = this.VH, ev = this.eveil; g.save(); if (ev && ev.etat !== 'annonce') { const k = ev.etat === 'dessin' ? clamp(1 - ev.t / ev.duree, 0, 1) : 0; g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(60, y0 + 52, 280, 6); g.fillStyle = SANG; g.fillRect(60, y0 + 52, 280 * k, 6); if (ev.etat === 'dessin') { if (!ev.commence) peinsTexte(g, 'Trace. Encore. Encore !', 200, y0 + 92, 27, '#fff', null, { a: .75 + .25 * Math.sin(this.tr * 8) }); g.fillStyle = '#fff'; g.fillRect(60, y0 + 62, 280 * clamp(1 - (ev.long + (ev.cur ? ev.cur.long : 0)) / ev.max, 0, 1), 3); } g.restore(); return; }
    /* Médaillon et vie */
    const m = Ecran.medaillon(this.h.costume); g.drawImage(m, 10, y0 - 3, 46, 46);
    const w = 142, k = clamp(h.pv / h.pvMax, 0, 1); this.pvA = damp(this.pvA ?? k, k, 5, .016); Ecran.barre(g, 60, y0 + 2, w, 15, 1, '#17120f'); if (this.pvA > k) Ecran.barre(g, 60, y0 + 2, w, 15, this.pvA, '#fff'); Ecran.barre(g, 60, y0 + 2, w, 15, k, k < .3 ? '#ff4a3d' : SANG); peinsTexte(g, `${Math.max(0, Math.ceil(h.pv))}`, 60 + w * .5, y0 + 10, 14, '#fff', 'rgba(23,18,15,.75)');
    const q = this.vise ? Math.max(0, h.encre - this.vise.long * this.st.cout) : h.encre; Ecran.barre(g, 62, y0 + 21, w * .8, 9, 1, 'rgba(255,255,255,.5)'); Ecran.barre(g, 62, y0 + 21, w * .8, 9, q / this.st.encreMax, h.sec > 0 ? SANG : '#17120f');
    /* Vagues ou boss */
    const b = this.boss; if (b && b.vie > 0 && this.phase !== 'annonce') { const yb = y0 + 54, wb = 300; Ecran.barre(g, 50, yb, wb, 14, 1, '#17120f'); Ecran.barre(g, 50, yb, wb, 14, b.vieA / b.vieMax, '#fff'); Ecran.barre(g, 50, yb, wb, 14, b.vie / b.vieMax, b.def.couleur || SANG); peinsTexte(g, b.def.nom, 200, yb - 9, 17, '#fff', '#17120f'); if (b.postMax) { const p = b.rompu > 0 ? 1 : clamp(1 - b.posture / b.postMax, 0, 1); g.fillStyle = 'rgba(23,18,15,.7)'; g.fillRect(110, yb + 17, 180, 4); g.fillStyle = b.rompu > 0 ? '#fff' : '#ffc93a'; g.fillRect(200 - 90 * p, yb + 17, 180 * p, 4); } }
    else if (this.chrono) { const k = clamp(this.chrono.t / this.chrono.max, 0, 1), y = y0 + 58; peinsTexte(g, 'Tiens bon', 200, y - 4, 17, '#fff', '#17120f'); Ecran.barre(g, 100, y + 8, 200, 10, 1, '#17120f'); Ecran.barre(g, 100, y + 8, 200, 10, k, '#fff'); }
    else if (this.o.titre && this.vagueN + this.vagues.length > 0 && this.phase !== 'victoire') { const n = this.vagueN + this.vagues.length; for (let i = 0; i < n; i++) { const x = 200 - (n - 1) * 7 + i * 14, y = y0 + 56; g.fillStyle = i < this.vagueN ? SANG : 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#17120f'; g.stroke(); } }
    /* Élan */
    if (h.combo >= 3 && !h.mort) { const n = Math.floor(h.combo), z = 1 + .22 * Math.max(0, 1 - (3.2 - h.comboT) * 7), x = 378, y = this.HZ + 26; peinsTexte(g, String(n), x, y, 40 + h.elan * 4, h.elan > 1 ? '#ffd23a' : '#fff', h.elan ? '#8f1216' : '#17120f', { align: 'right', z }); if (h.elan) peinsTexte(g, ELANS[h.elan], x, y + 28, 15, '#fff', '#17120f', { align: 'right' }); g.fillStyle = 'rgba(23,18,15,.55)'; g.fillRect(x - 50, y + 40, 50, 3); g.fillStyle = '#fff'; g.fillRect(x - 50 * clamp(h.comboT / 3.2, 0, 1), y + 40, 50 * clamp(h.comboT / 3.2, 0, 1), 3); }
    /* Figure réalisée */
    if (this.figA) { const f = this.figA, t = f.t, a = t < .12 ? t / .12 : t > .85 ? clamp(1 - (t - .85) / .3, 0, 1) : 1, x = lerp(-40, 22, sortie(t / .22)); g.globalAlpha = a; peinsTexte(g, f.f.hz, x + 20, this.HZ + 28, 46, SANG, '#fff', { police: 'Pinceau' }); peinsTexte(g, f.f.court, x + 48, this.HZ + 30, 20, '#fff', '#17120f', { align: 'left' }); g.globalAlpha = 1; }
    /* Sceau d'Éveil */
    if (this.o.eveilOk !== false && !h.mort) { const z = Ecran.zoneEveil(), pr = h.eveil / 100, plein = pr >= 1 && this.phase === 'combat', s = plein ? 1 + .06 * Math.sin(this.tr * 7) : 1; g.save(); g.translate(z.x, z.y); if (plein) { lavis(g, 0, 0, 62, 62, '#ff5040', .55); } g.scale(s, s); g.rotate(-.06); const t = 54; g.fillStyle = 'rgba(23,18,15,.62)'; g.fillRect(-t / 2, -t / 2, t, t); g.fillStyle = plein ? '#e0261f' : '#8f2a26'; g.fillRect(-t / 2, t / 2 - t * pr, t, t * pr); g.lineWidth = 2.4; g.strokeStyle = plein ? '#fff' : 'rgba(255,255,255,.55)'; g.strokeRect(-t / 2, -t / 2, t, t); peinsTexte(g, '醒', 0, 2, 41, plein ? '#fff' : 'rgba(255,255,255,.6)', null, { police: 'Pinceau' }); g.restore(); if (plein) peinsTexte(g, 'Éveil', z.x, z.y + 40, 15, '#fff', '#17120f'); }
    g.restore();
  },
  dessineBulles(g) {
    const b = this.bulles[0]; if (!b) return; g.save(); g.font = '500 15.5px Texte'; const L = coupeLignes(g, b.txt, 210), w = Math.max(...L.map(l => g.measureText(l).width)) + 24, hh = L.length * 19 + 14, k = rebond(Math.min(1, b.t / .18)), a = b.t > b.d - .25 ? clamp((b.d - b.t) / .25, 0, 1) : 1;
    let x, y, px, py; if (b.e) { px = b.e.x; py = b.e.y - 74 * b.e.ech; x = clamp(px, w / 2 + 10, 390 - w / 2); y = py - hh / 2 - 14; } else { x = 200; y = this.VH - 92 - Ecran.sb - hh / 2; } y = Math.max(y, Ecran.sh + 96);
    g.globalAlpha = a; g.translate(x, y); g.scale(k, k); g.fillStyle = b.e ? '#fffaf0' : 'rgba(18,12,11,.93)'; g.strokeStyle = b.e ? '#17120f' : SANG; g.lineWidth = 2; g.beginPath(); g.roundRect ? g.roundRect(-w / 2, -hh / 2, w, hh, 11) : g.rect(-w / 2, -hh / 2, w, hh); g.fill(); g.stroke(); if (b.e) { const q = clamp(px - x, -w / 2 + 16, w / 2 - 16); g.beginPath(); g.moveTo(q - 7, hh / 2 - 1.2); g.lineTo(q + 2, hh / 2 + 11); g.lineTo(q + 8, hh / 2 - 1.2); g.fillStyle = '#fffaf0'; g.fill(); g.stroke(); g.fillRect(q - 6, hh / 2 - 3, 13, 3); } else { peinsTexte(g, b.qui || 'L’Encrier', -w / 2 + 12, -hh / 2 - 2, 15, '#fff', SANG, { align: 'left' }); }
    g.fillStyle = b.e ? '#17120f' : '#fff6e6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '500 15.5px Texte'; L.forEach((l, i) => g.fillText(l, 0, -hh / 2 + 17 + i * 19)); g.restore();
  },
  dessineAnnonce(g) {
    const A = this.annonce, t = this.phaseT, H = this.VH, k = sortie(t / .35), f = t > A.d - .3 ? clamp((A.d - t) / .3, 0, 1) : 1; g.save(); g.globalAlpha = f; g.fillStyle = `rgba(10,6,6,${.72 * k})`; g.fillRect(0, 0, 400, H); const y = H * .5; g.save(); g.beginPath(); g.moveTo(0, y - 150 * k + 34); g.lineTo(400, y - 150 * k - 34); g.lineTo(400, y + 150 * k - 34); g.lineTo(0, y + 150 * k + 34); g.closePath(); g.fillStyle = A.c; g.fill(); g.clip();
    g.globalAlpha = f * .28; g.fillStyle = '#000'; const R = hasard(5); for (let i = 0; i < 22; i++) { const yy = y - 180 + R() * 360, l = 120 + R() * 240, x = ((R() * 700 - t * 900) % 760 + 760) % 760 - 200; g.fillRect(x, yy, l, 1 + R() * 4); } g.globalAlpha = f;
    peinsTexte(g, A.hz || '敌', 92, y + 6, 190, 'rgba(255,255,255,.2)', null, { police: 'Pinceau' }); if (A.id) { const p = Ecran.portrait(A.id, 'dur', this.o.lieu), s = 1.12; g.drawImage(p, lerp(420, 78, sortie(t / .45)) - (t * 7), y - 252, 400 * s, 470 * s); } g.restore();
    g.fillStyle = '#17120f'; g.save(); g.translate(0, y + 118); g.rotate(-.166); g.fillRect(-20, -6, 330 * k, 52); g.restore(); peinsTexte(g, A.nom, 24, y + 116, A.nom.length > 16 ? 25 : 31, '#fff', null, { align: 'left', rot: -.166 }); peinsTexte(g, A.titre || '', 30, y + 148, 17, '#fff', '#17120f', { align: 'left', rot: -.166 }); g.restore();
  },
  dessineCutin(g, E) {
    const t = E.t, k = sortie(t / .2), f = t > .68 ? clamp((.85 - t) / .17, 0, 1) : 1, H = this.VH, y = H * .42, hb = 86 * k * f; g.save(); g.fillStyle = `rgba(8,5,5,${.8 * k})`; g.fillRect(0, 0, 400, H); g.save(); g.beginPath(); g.moveTo(0, y - hb + 26); g.lineTo(400, y - hb - 26); g.lineTo(400, y + hb - 26); g.lineTo(0, y + hb + 26); g.closePath(); g.fillStyle = SANG; g.fill(); g.clip(); g.fillStyle = 'rgba(0,0,0,.35)'; const R = hasard(8); for (let i = 0; i < 26; i++) { const yy = y - 110 + R() * 220, l = 90 + R() * 260, x = ((R() * 800 + t * 1500) % 800) - 220; g.fillRect(x, yy, l, 1 + R() * 3.5); }
    const p = Ecran.portrait(this.o.portrait || 'yun', 'colere', 'culte', true), r = p.width / 400; const C = CADRES[this.o.portrait] || CADRES.yun; g.drawImage(p, (C.cx - 130) * r, (C.cy - 72) * r, 260 * r, 147 * r, lerp(-90, 14, sortie(t / .3)) + t * 16, y - 108, 380, 215); g.restore();
    const d = this.o.eveil || { hz: '墨界', nom: 'Monde d’encre' }; if (t > .16) { const q = rebond((t - .16) / .22); peinsTexte(g, d.hz, 292, y + 104, 96, '#fff', '#17120f', { police: 'Pinceau', z: q, a: f, rot: -.05 }); peinsTexte(g, d.nom, 200, y + 172, 26, '#fff', SANG, { a: f * clamp((t - .25) / .15, 0, 1) }); } g.restore();
  },
  dessineSceauFin(g) { const t = this.sceauFin.t, z = t < .16 ? lerp(3.2, 1, entree(t / .16)) : 1, a = clamp(t / .1, 0, 1), y = this.VH * .42; g.save(); g.globalAlpha = a; g.translate(200, y); g.scale(z, z); g.drawImage(Ecran.sceauVictoire(), -65, -65, 130, 130); g.restore(); if (t > .16 && t < .2) this.secoue(7); }
});
const COUL_DOT = { venin: '#c5ff5e', feu: '#ffb04a', saigne: '#ff6a5e' };
