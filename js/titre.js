'use strict';
/* ==========================================================================
   Écran-titre : un soleil blanc, un ciel vermillon, un copiste sur sa falaise.
   Les pétales qui tombent se tranchent au doigt.
   ========================================================================== */
/* Un sceau dans sa propre toile (ses éclats restent transparents) */
function sceauC(t, txt, o = {}) { const k = 2.4, c = toile(t * 1.36 * k, t * 1.36 * k); c.g.setTransform(k, 0, 0, k, 0, 0); sceau(c.g, t * .68, t * .68, t, txt, o); return c.c; }

/* 永 : les huit traits, dans l'ordre. Boîte de 100 × 100. */
const YONG = [
  { p: [[43, 8], [50, 12], [57, 21]], w: 9.5 }, { p: [[31, 32], [41, 30.5], [53, 29]], w: 7.5 }, { p: [[52.5, 28], [52.5, 52], [52, 86]], w: 8.5 }, { p: [[52, 86], [46, 88], [37, 79]], w: 7 },
  { p: [[11, 47], [23, 44.5], [39, 39]], w: 7.5 }, { p: [[39, 39], [32, 59], [9, 82]], w: 8 }, { p: [[84, 29], [73, 38.5], [58, 47]], w: 7.5 }, { p: [[56, 44], [69, 66], [93, 85]], w: 10.5 }
];
const traitYong = i => reechantillonne(courbe(YONG[i].p.map(([x, y]) => ({ x, y })), 12), 1.5);
function dessineYong(g, x, y, t, n, o = {}) {
  g.save(); g.translate(x - t / 2, y - t / 2); g.scale(t / 100, t / 100);
  for (let i = 0; i < 8; i++) { const p = traitYong(i), w = YONG[i].w * (o.gras || 1); if (i < Math.floor(n)) pinceau(g, p, { w, color: o.c || '#17120f', seed: i + 3, sec: o.sec ?? .2, poils: 8, fin: i === 7 || i === 5 ? .1 : .5 }); else { if (o.pale !== null) trait(g, p, [w * .5, w * .55, w * .35], o.pale || 'rgba(23,18,15,.16)'); if (i === Math.floor(n) && n % 1 > 0) pinceau(g, p.slice(0, Math.max(3, Math.round(p.length * (n % 1)))), { w, color: o.vif || SANG, seed: i + 3, sec: .2, poils: 8 }); } }
  g.restore();
}

const Titre = {
  occupe: false, t: 0, pet: [], tr: null, f: null,
  entre() { Son.musique('titre', 1); this.fond(); this.R = hasard(9); if (!this.pet.length) for (let i = 0; i < 15; i++) this.pet.push(this.petale(true)); this.a = { x: 0, y: 0, dir: -1, ech: 2.35, pose: pose0(), costume: 'yun', rubans: rubansDe('yun') }; ATTITUDES.libre(this.a.pose, 0); this.vent = { x: -190, t: 0 }; this.traces = []; this.moities = []; this.menu(); },
  petale(p) { const R = this.R || Math.random; return { x: R() * 460 - 20, y: p ? R() * Ecran.VH : -14, s: 4.4 + R() * 4.6, a: R() * 6, va: (R() - .5) * 4, v: 34 + R() * 34, ph: R() * 6 }; },
  mes() { const H = Ecran.VH; return { H, sx: 236, sy: H * .425, sr: Math.min(106, H * .124), fy: H * .425 + Math.min(106, H * .124) * .82 }; },
  fond() {
    const { H, sx, sy, sr, fy } = this.mes(), E = Ecran.ech, c = toile(400 * E, H * E), g = c.g, R = hasard(21); g.setTransform(E, 0, 0, E, 0, 0);
    const d = g.createLinearGradient(0, 0, 0, H * .66); d.addColorStop(0, '#b3161c'); d.addColorStop(.45, '#d8291f'); d.addColorStop(1, '#f0683a'); g.fillStyle = d; g.fillRect(0, 0, 400, H); texture(g, 400, H);
    for (let i = 0; i < 9; i++) pinceau(g, [{ x: -30, y: H * (.05 + i * .052) + R() * 14 }, { x: 160, y: H * (.045 + i * .052) + R() * 18 }, { x: 440, y: H * (.055 + i * .052) + R() * 14 }], { w: 26 + R() * 26, color: i % 2 ? '#a51219' : '#ec4a2c', seed: i + 2, sec: .85, alpha: .2, poils: 20 });
    lavis(g, sx, sy, sr * 1.75, sr * 1.75, '#ffd9a8', .5); g.fillStyle = '#fffaf0'; g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, r = sr * (1 + .008 * Math.sin(a * 7) + .006 * Math.sin(a * 13 + 1)); g.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } g.fill();
    chaine(g, 400, H * .60, H * .13, { seed: 6, color: '#8c1418', alpha: .8, freq: 3.4 }); brume(g, 400, H * .57, H * .05, '#ffb080', .5); chaine(g, 400, H * .70, H * .17, { seed: 14, color: '#3d0c10', alpha: 1, freq: 2.6 }); brume(g, 400, H * .64, H * .05, '#ff9a66', .4);
    g.fillStyle = '#120c0b'; g.beginPath(); g.moveTo(-10, H * .73); const F = [[40, H * .70], [96, H * .705], [128, H * .665], [150, fy + 46], [168, fy + 16], [186, fy + 2], [318, fy], [352, fy + 9], [410, fy + 4], [410, H + 10], [-10, H + 10]]; for (const [x, y] of F) g.lineTo(x, y); g.closePath(); g.fill(); for (let i = 0; i < 26; i++) { const x = 176 + R() * 230; pinceau(g, [{ x, y: fy + 6 + R() * 6 }, { x: x - 8 - R() * 14, y: fy + 46 + R() * 70 }], { w: 3 + R() * 7, color: i % 3 ? '#241917' : '#0b0706', seed: i + 40, sec: .8, alpha: .8 }); } for (let i = 0; i < 24; i++) herbe(g, 178 + R() * 220, fy + 4 + R() * 3, 9 + R() * 10, '#120c0b', R);
    pin(g, 384, fy + 12, H * .2, { seed: 11, color: '#120c0b', dir: 1 });
    this.f = c.c;
    const T = this.tit = toile(400 * E, H * .33 * E), q = T.g; q.setTransform(E, 0, 0, E, 0, 0); const s = Math.min(158, H * .186); q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `${s}px Pinceau`; q.fillStyle = '#120c0b'; q.fillText('墨', 104, H * .128); q.fillText('剑', 104 + s * .87, H * .142); q.save(); q.translate(203, H * .268); q.rotate(-.045); pinceau(q, [{ x: -178, y: 3 }, { x: -40, y: -3 }, { x: 176, y: 2 }], { w: 50, color: '#120c0b', seed: 8, sec: .45, poils: 22, a1: .5 }); peinsTexte(q, 'Lame d’Encre', 0, 1, 43, '#fff', null); q.restore(); const z = sceauC(38, '武侠', { rot: .05, seed: 3 }); q.drawImage(z, 330, H * .055, 52, 52);
  },
  menu() {
    const h = S.histoire, r = S.rapide, ch = h ? CHAPITRES[Math.min(h.ch, CHAPITRES.length - 1)] : null, fini = h && h.fini;
    UI.montre(`<div class="bas"><button class="btn grand hist" data-a="entre:histoire" data-s="valide"><span>Histoire</span><small>${!h ? 'Le copiste et l’encrier' : fini ? 'Terminée · rejoue ou recommence' : `Chapitre ${h.ch + 1} · ${ch.titre}`}</small><canvas class="yong" aria-hidden="true"></canvas></button>
      <button class="btn grand clair" data-a="entre:rapide" data-s="valide"><span>Partie rapide</span><small>${r.encours ? `En cours · tableau ${r.encours.k}` : r.record ? `Record ${nb(r.record.score)} · ${RANGS[r.record.rang][0]}` : 'Dix tableaux, deux maîtres, huit minutes'}</small></button>
      <div class="rang2">${btn('carnet', 'Carnet', { c: 'fin' })}${btn('reglages', 'Réglages', { c: 'fin' })}</div></div>`, { cl: 'titre' });
    const y = $('.yong'), k = Math.min(window.devicePixelRatio || 1, 2); y.width = y.clientWidth * k; y.height = y.clientHeight * k; dessineYong(y.getContext('2d'), y.width / 2, y.height / 2, y.width, h ? Math.min(8, h.ch + (fini ? 1 : 0)) : 0, { c: '#ffffff', pale: 'rgba(255,255,255,.28)', gras: 1.15 });
  },
  maj(dt) {
    this.t += dt; this.vent.t += dt; const { fy, H } = this.mes(), a = this.a; a.x = 232; a.y = fy + 3; a.ech = Math.min(2.35, (fy - H * .268 - 26) / 66); /* la tête ne touche jamais le titre */ ATTITUDES.libre(a.pose, this.t); a.pose.arme = 1.7; animeRubans(a, Math.min(dt, 1 / 40), this.vent);
    for (const p of this.pet) { p.a += p.va * dt; p.y += p.v * dt; p.x += (-34 + Math.sin(this.t * 1.4 + p.ph) * 26) * dt; if (p.y > H + 14 || p.x < -24) Object.assign(p, this.petale(false), { x: 40 + Math.random() * 440 }); }
    for (let i = 0; i < this.moities.length; i++) { const m = this.moities[i]; m.t += dt; m.x += m.vx * dt; m.y += m.vy * dt; m.vy += 130 * dt; m.a += m.va * dt; if (m.t > .9) this.moities.splice(i--, 1); }
    for (let i = 0; i < this.traces.length; i++) if ((this.traces[i].t += dt) > .7) this.traces.splice(i--, 1);
  },
  dessine(g) {
    const E = Ecran.ech, H = Ecran.VH; g.setTransform(E, 0, 0, E, 0, 0); g.drawImage(this.f, 0, 0, 400, H); g.drawImage(this.tit.c, 0, 0, 400, H * .33); const a = this.a; dessineRubans(g, a); g.save(); g.translate(a.x, a.y); g.scale(a.dir * a.ech, a.ech); dessineFigure(g, COSTUMES.yun, a.pose, {}); g.restore();
    for (const p of this.pet) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, .5 + .4 * Math.sin(p.a * 1.6)); g.fillStyle = '#fff3ee'; g.beginPath(); g.ellipse(0, 0, p.s, p.s * .58, 0, 0, TAU); g.fill(); g.restore(); }
    for (const m of this.moities) { g.save(); g.translate(m.x, m.y); g.rotate(m.a); g.globalAlpha = 1 - m.t / .9; g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, m.s, 0, Math.PI); g.fill(); g.restore(); }
    for (const q of this.traces) { const k = q.t / .7; if (q.p.length > 2) { g.globalAlpha = 1 - k; trait(g, q.p, [2, 9 * (1 - k), 1], '#120c0b'); trait(g, q.p, [1, 4 * (1 - k), .6], '#fff'); g.globalAlpha = 1; } } if (this.tr && this.tr.length > 2) { trait(g, lisse(this.tr, 1), [3, 11, 4], '#120c0b'); trait(g, lisse(this.tr, 1), [1, 4, 1.4], '#fff'); }
  },
  presse(x, y) { this.tr = [{ x, y }]; this.n = 0; }, glisse(x, y) { const T = this.tr; if (!T) return; const l = T[T.length - 1]; if (Math.hypot(x - l.x, y - l.y) < 4) return; T.push({ x, y }); if (T.length > 60) T.shift(); for (const p of this.pet) if (distSeg(p.x, p.y, l.x, l.y, x, y) < p.s + 5) { const an = Math.atan2(y - l.y, x - l.x); for (const s of [-1, 1]) this.moities.push({ x: p.x, y: p.y, s: p.s * .9, a: an + (s < 0 ? Math.PI : 0), va: s * 5, vx: -Math.sin(an) * s * 46, vy: Math.cos(an) * s * 46 - 26, t: 0 }); Son.fx('note', this.n++); S.exploits.petales = (S.exploits.petales || 0) + 1; Object.assign(p, this.petale(false)); } },
  relache() { if (this.tr) this.traces.push({ p: lisse(this.tr, 1), t: 0 }); this.tr = null; }, annule() { this.tr = null; }
};
window.Titre = Titre;
Object.assign(UI.act, { entre: ou => apresSauvegarde(() => UI.act[ou]()), partieAncienne: () => { UI.ferme(); Sauve.choix.prends(); }, partieNeuve: () => { UI.ferme(); Sauve.choix.garde(); } });
