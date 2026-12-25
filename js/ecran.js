'use strict';
/* ==========================================================================
   L'écran : mesures, tampons d'images, doigt, horloge.
   Tout le jeu raisonne en unités : la page fait toujours 400 de large.
   ========================================================================== */
const Ecran = {
  cv: null, g: null, ech: 1, VH: 844, HZ: 228, sb: 0, sh: 0, sens: 1.28, secousse: 1, eclats: 1, gaucher: false, cadre: { x: 0, y: 0, w: 390, h: 844 },
  _dec: new Map(), _por: new Map(), _med: new Map(), _sv: null,
  init() { this.cv = $('#toile'); this.g = this.cv.getContext('2d', { alpha: false }); this.mesure(); },
  mesure() {
    const W = window.innerWidth || 390, H = window.innerHeight || 844, w = Math.min(W, Math.round(H * .66)), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const s = $('#scene'); s.style.width = w + 'px'; s.style.height = H + 'px'; const ech = w * dpr / 400, VH = 400 * H / w;
    const cs = getComputedStyle($('#sonde')), px = v => parseFloat(v) || 0, u = 400 / w; this.sh = px(cs.paddingTop) * u; this.sb = px(cs.paddingBottom) * u;
    const change = Math.abs(ech - this.ech) > .001 || Math.abs(VH - this.VH) > .5; this.ech = ech; this.VH = VH; this.HZ = clamp(VH * .27, 160, 236); this.cadre = { x: (W - w) / 2, y: 0, w, h: H, u };
    const cw = Math.round(w * dpr), ch = Math.round(H * dpr); if (this.cv.width !== cw || this.cv.height !== ch) { this.cv.width = cw; this.cv.height = ch; }
    document.documentElement.style.setProperty('--u', (w / 400) + 'px'); if (change) { this._dec.clear(); this._por.clear(); this._med.clear(); this._sv = null; } return change;
  },
  unites(ev) { const c = this.cadre; return { x: (ev.clientX - c.x) * c.u, y: (ev.clientY - c.y) * c.u }; },
  _garde(M, k, fab, max) { let v = M.get(k); if (v) { M.delete(k); M.set(k, v); return v; } v = fab(); M.set(k, v); if (M.size > max) M.delete(M.keys().next().value); return v; },
  decor(id) { return this._garde(this._dec, id, () => peinsLieu(id, this.VH, this.HZ, this.ech, graineTexte(id)), 3); },
  portrait(id, h = 'neutre', lieu = '', eveil) { if (!Images.pret(id, h)) return this._vide || (this._vide = toile(400, 470).c); return this._garde(this._por, [id, h, lieu, eveil ? 1 : 0].join(':'), () => { const k = Math.min(this.ech * 1.3, 2.6), c = toile(400 * k, 470 * k); c.g.setTransform(k, 0, 0, k, 0, 0); dessinePortrait(c.g, id, h, { t: 0, lieu, eveil }); return c.c; }, 8); },
  medaillon(id) { id = CADRES[id] ? id : 'yun'; return this._garde(this._med, id + (Images.pret(id, 'dur') ? '' : '?'), () => { const k = Math.max(2, this.ech), S = 46, c = toile(S * k, S * k), g = c.g; g.setTransform(k, 0, 0, k, 0, 0); g.save(); g.beginPath(); g.arc(23, 23, 20, 0, TAU); g.fillStyle = '#35507e'; g.fill(); g.clip(); const s = .23, C = CADRES[id]; g.translate(23 - C.cx * s, 21 - C.cy * s); g.scale(s, s); dessinePortrait(g, id, 'dur'); g.restore(); g.lineWidth = 4.4; g.strokeStyle = '#17120f'; g.beginPath(); g.arc(23, 23, 20.6, 0, TAU); g.stroke(); g.lineWidth = 1.6; g.strokeStyle = SANG; g.beginPath(); g.arc(23, 23, 20.4, 0, TAU); g.stroke(); return c.c; }, 8); },
  barre(g, x, y, w, h, k, c) { if (k <= 0) return; const l = w * clamp(k, 0, 1), s = h * .5; g.fillStyle = c; g.beginPath(); g.moveTo(x + s * .5, y); g.lineTo(x + l * .7, y - h * .05); g.lineTo(x + l + s * .5, y + h * .03); g.lineTo(x + l + s * .1, y + h * .42); g.lineTo(x + l + s * .24, y + h * .55); g.lineTo(x + l - s * .4, y + h); g.lineTo(x + l * .4, y + h * 1.05); g.lineTo(x - s * .3, y + h * .97); g.closePath(); g.fill(); },
  zoneEveil() { return { x: this.gaucher ? 40 : 360, y: this.VH - 50 - this.sb, r: 38 }; },
  sceauVictoire() { if (!this._sv) { const k = this.ech, c = toile(130 * k, 130 * k); c.g.setTransform(k, 0, 0, k, 0, 0); sceau(c.g, 65, 65, 112, '胜', { rot: -.09, seed: 5 }); this._sv = c.c; } return this._sv; }
};

/* La scène affichée reçoit le doigt et le temps */
const Scene = { cur: null, pause: false, t: 0,
  va(s) { if (this.cur && this.cur.quitte) this.cur.quitte(); this.cur = s; this.pause = false; if (s && s.entre) s.entre(); },
  boucle(ts) { requestAnimationFrame(Scene.image); const dt = clamp((ts - Scene.t) / 1000, 0, .05); Scene.t = ts; const s = Scene.cur; if (!s) return; if (!Scene.pause) s.maj(dt); s.dessine(Ecran.g); },
  image(ts) { Scene.boucle(ts); },
  demarre() { this.t = performance.now(); requestAnimationFrame(Scene.image); }
};
function branchDoigt() {
  const s = $('#toile'); let id = null, der = null; const ok = () => Scene.cur && !Scene.pause;
  s.addEventListener('pointerdown', ev => { ev.preventDefault(); if (Son.reveille) Son.reveille(); if (id !== null || !ok()) return; id = ev.pointerId; try { s.setPointerCapture(id); } catch (e) { } der = Ecran.unites(ev); Scene.cur.presse && Scene.cur.presse(der.x, der.y); });
  s.addEventListener('pointermove', ev => { if (ev.pointerId !== id || !ok()) return; const L = ev.getCoalescedEvents ? ev.getCoalescedEvents() : null; for (const q of (L && L.length ? L : [ev])) { der = Ecran.unites(q); Scene.cur.glisse && Scene.cur.glisse(der.x, der.y); } });
  const fin = (ev, ann) => { if (ev.pointerId !== id) return; id = null; if (!Scene.cur) return; if (ann || Scene.pause) Scene.cur.annule && Scene.cur.annule(); else Scene.cur.relache && Scene.cur.relache(der ? der.x : 0, der ? der.y : 0); };
  s.addEventListener('pointerup', ev => fin(ev, false)); s.addEventListener('pointercancel', ev => fin(ev, true)); s.addEventListener('lostpointercapture', ev => { if (ev.pointerId === id) fin(ev, true); });
  for (const t of ['touchstart', 'touchmove', 'touchend']) s.addEventListener(t, ev => ev.preventDefault(), { passive: false });
  s.addEventListener('contextmenu', ev => ev.preventDefault());
}
