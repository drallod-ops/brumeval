'use strict';
/* ==========================================================================
   Portraits de dialogue : de vraies illustrations, rangées dans images/.
   Chaque personnage a une image de base (détourée), et une retouche du visage
   par expression, posée par-dessus. Le cadre de sortie fait 400 × 470.
   CADRES (images.js) donne, pour chacun : l'échelle, la place des yeux et du
   menton, et la place de chaque retouche.
   ========================================================================== */
const PORTRAITS = {
  yun: 'Yun',
  encrier: 'L’Encrier',
  ho: 'Maître Ho',
  gyu: 'Gyu',
  hyeun: 'Frère Hye-un',
  soha: 'Tang So-ha',
  ryeon: 'Baek Ryeon',
  namgung: 'Namgung Jin',
  capitaine: 'Lame sans visage',
  sanglier: 'Go le Sanglier',
  abbe: 'L’Abbé Gongmyeong',
  matriarche: 'La Matriarche Tang',
  cheonma: 'Hyeol, le Démon Céleste',
  ju: 'Ju Cheon-hak',
  garde: 'Garde',
  aubergiste: 'L’aubergiste',
  bourreau: 'Le juge de l’Alliance'
};

/* ------------------------------------------------------------- les images */
const Images = { _i: {}, attente: new Map(),
  /* une expression qui n'existe pas prend la plus proche */
  humeur(id, h) { const L = CADRES[id].h; for (const x of [h, ...(PROCHES[h] || [])]) { if (x === 'base') return ''; if (L[x]) return x; } return ''; },
  prend(n) { let m = this._i[n]; if (!m) { m = this._i[n] = new Image(); m.decoding = 'async'; m.pret = new Promise(ok => { m.onload = () => { (m.decode ? m.decode().catch(() => { }) : Promise.resolve()).then(() => { m.ok = 1; ok(1); }); }; m.onerror = () => { delete this._i[n]; ok(0); }; }); m.src = `images/${n}.webp`; } return m; },
  noms(id, h) { const x = this.humeur(id, h); return x ? [id, id + '_' + x] : [id]; },
  pret(id, h) { return !CADRES[id] || this.noms(id, h).map(n => this.prend(n)).every(m => m.ok); },
  attend(id, h) { return CADRES[id] ? Promise.all(this.noms(id, h).map(n => this.prend(n).pret)).then(r => r.every(Boolean)) : Promise.resolve(false); },
  /* tout est appelé d'avance, l'un après l'autre, sans gêner le démarrage */
  async tout() { for (const id in CADRES) for (const n of [id, ...Object.keys(CADRES[id].h).map(h => id + '_' + h)]) await this.prend(n).pret; }
};
const PROCHES = { dur: ['base'], neutre: ['base'], ruse: ['sourire', 'base'], sourire: ['ruse', 'rire', 'base'], rire: ['sourire', 'ruse', 'base'], cri: ['colere', 'base'], colere: ['cri', 'base'], surpris: ['base'], triste: ['clos', 'base'], clos: ['triste', 'base'] };

/* Deux brouillons servent à tous les portraits : l'iPhone compte chaque toile créée */
const BROUILLON = [null, null];
function brouillon(i, w, h) { w = Math.ceil(w); h = Math.ceil(h); let b = BROUILLON[i]; if (!b || b.w < w || b.h < h) b = BROUILLON[i] = toile(Math.max(w, b ? b.w : 0), Math.max(h, b ? b.h : 0)); b.g.setTransform(1, 0, 0, 1, 0, 0); b.g.globalAlpha = 1; b.g.globalCompositeOperation = 'source-over'; b.g.clearRect(0, 0, b.w, b.h); return { c: b.c, g: b.g, w, h }; }
/* Lumière propre à chaque lieu : teinte des ombres, liseré de contre-jour */
const LUMIERES = {
  pavillon: { bas: '#8a2413', bord: '#ffb45a', f: 1.1 }, bambous: { bas: '#1d5a5c', bord: '#d6ffd8', f: 1 }, temple: { bas: '#7a3a1c', bord: '#ffe2a0', f: .9 }, jardin: { bas: '#4a2a86', bord: '#e6b8ff', f: 1.1 }, arene: { bas: '#2f5590', bord: '#ffffff', f: .85 },
  glace: { bas: '#1f5596', bord: '#dff6ff', f: 1.15 }, culte: { bas: '#6a0f1c', bord: '#ff7a4a', f: 1.25 }, blanc: { bas: '#5c5870', bord: '#ffffff', f: .7 }, prunier: { bas: '#7a2c58', bord: '#ffe0e0', f: .9 }
};

/* Dessine un portrait dans le cadre 400 × 470. Rend faux si l'image n'est pas encore là. */
function dessinePortrait(g, id, humeur = 'neutre', o = {}) {
  const c = CADRES[id]; if (!c || !Images.pret(id, humeur)) return false; if (o.lieu) o = { ...o, amb: LUMIERES[o.lieu] };
  const m = g.getTransform(), k = Math.min(3, Math.max(.4, Math.hypot(m.a, m.b))), T = brouillon(0, 400 * k, 470 * k), q = T.g, h = Images.humeur(id, humeur);
  q.imageSmoothingQuality = 'high'; q.setTransform(k * c.s, 0, 0, k * c.s, k * c.x, k * c.y); q.drawImage(Images.prend(id), 0, 0, c.w, c.ht); if (h) { const p = c.h[h]; q.drawImage(Images.prend(id + '_' + h), p[0], p[1], p[2], p[3]); }
  eclaire(T, k, o); if (o.eveil) lueurs(q, k, c);
  g.save(); g.imageSmoothingQuality = 'high'; g.drawImage(T.c, 0, 0, 400 * k, 470 * k, 0, 0, 400, 470); g.restore(); return true;
}
/* Lumière de scène : une teinte légère du lieu, un liseré de contre-jour, seulement sur le personnage */
function eclaire(T, k, o) {
  const g = T.g, w = 400 * k, h = 470 * k, A = o.amb; if (!A && !o.eveil) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
  if (A) { let d = g.createLinearGradient(0, h * .55, 0, h); d.addColorStop(0, rgba(A.bas, 0)); d.addColorStop(1, rgba(A.bas, .42 * A.f)); g.fillStyle = d; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-atop'; d = g.createRadialGradient(w * .5, h * .46, h * .2, w * .5, h * .46, h * .62); d.addColorStop(0, rgba(A.bord, 0)); d.addColorStop(1, rgba(A.bord, .15 * A.f)); g.fillStyle = d; g.fillRect(0, 0, w, h); }
  if (o.eveil) { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(60,4,10,.55)'); d.addColorStop(.42, 'rgba(20,4,10,.45)'); d.addColorStop(1, 'rgba(90,10,14,.6)'); g.fillStyle = d; g.fillRect(0, 0, w, h); }
  g.restore();
}
/* Yeux qui brûlent, pendant l'Éveil */
function lueurs(g, k, c) {
  g.save(); g.setTransform(k, 0, 0, k, 0, 0); g.globalCompositeOperation = 'lighter';
  for (const [x, y] of [c.oeilG, c.oeilD]) { lavis(g, x, y, 46, 26, '#ff2a20', .6); lavis(g, x, y, 15, 9, '#ffd2b0', .9); trait(g, [{ x, y: y - 3 }, { x: x + (x < 200 ? -14 : 14), y: y - 20 }, { x: x + (x < 200 ? -22 : 22), y: y - 52 }], [2, 3, .3], '#ff8a3c'); }
  g.restore();
}
