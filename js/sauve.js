'use strict';
/* ==========================================================================
   Sauvegarde : sur l'appareil, et dans ton compte quand la page le permet.
   La plus récente gagne. Tout tient dans un seul objet, S.
   ========================================================================== */
const CLE = 'lame-encre-v1';
const neuve = () => ({
  v: 1, maj: 0, cree: Date.now(),
  opt: { musique: .5, effets: .9, sens: 1.28, secousse: 1, eclats: 1, gaucher: false, vib: true, dif: 'murim' },
  rapide: { sceaux: 0, atouts: {}, perso: 'yun', ouverts: ['yun'], nouveaux: [], parties: 0, finies: 0, record: null, salleMax: 0, defi: null, duels: {}, maitres: {}, encours: null },
  histoire: null, fins: [], vus: {}, exploits: {}
});
let S = neuve();
const Sauve = {
  _t: null, distant: null, sale: false,
  fusionne(d) { const n = neuve(); if (!d || typeof d !== 'object' || d.v !== 1) return n; const m = (a, b) => { for (const k in b) if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) m(a[k], b[k]); else if (b[k] !== undefined) a[k] = b[k]; return a; }; return m(n, d); },
  lis() { try { const t = localStorage.getItem(CLE); return t ? JSON.parse(t) : null; } catch (e) { return null; } },
  charge(memoire) { const l = this.lis(), c = [l, memoire].filter(x => x && x.v === 1).sort((a, b) => (b.maj || 0) - (a.maj || 0))[0]; S = this.fusionne(c); this.applique(); },
  applique() { const o = S.opt; Ecran.sens = o.sens; Ecran.secousse = o.secousse; Ecran.eclats = o.eclats; Ecran.gaucher = o.gaucher; Son.vib = o.vib; Son.regle(o.musique, o.effets); },
  ecrit(vite) { S.maj = Date.now(); this.sale = true; clearTimeout(this._t); const f = () => { this.sale = false; try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) { } if (this.distant) this.distant.pousse(); }; if (vite) f(); else this._t = setTimeout(f, 250); },
  code() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); },
  depuisCode(t) { try { const d = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if (d.v !== 1) return false; S = this.fusionne(d); this.applique(); this.ecrit(true); return true; } catch (e) { return false; } },
  efface() { const o = S.opt; S = neuve(); S.opt = o; this.ecrit(true); }
};
window.addEventListener('pagehide', () => { if (Sauve.sale) Sauve.ecrit(true); });

/* Copie dans le compte (page ouverte dans Claude) : une écriture à la fois */
async function relieCompte() {
  try {
    if (!window.claude || !window.claude.use) return; const [db, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !u) return; const id = await u.id(); if (!id) return;
    const doc = db.doc('data/users/' + id + '/partie'); const D = { encours: false, encore: false, pret: false, async pousse() { if (!this.pret) return; if (this.encours) { this.encore = true; return; } this.encours = true; try { await doc.set({ maj: S.maj, json: JSON.stringify(S) }); } catch (e) { } this.encours = false; if (this.encore) { this.encore = false; this.pousse(); } } };
    const snap = await doc.get(); if (snap && snap.exists) { const d = snap.data(); if (d && d.json && d.maj > (S.maj || 0)) { const n = JSON.parse(d.json); const libre = !(Scene.cur && Scene.cur.occupe); if (libre) { S = Sauve.fusionne(n); Sauve.applique(); try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) { } if (window.Titre && Scene.cur === Titre) Titre.menu(); } } }
    D.pret = true; Sauve.distant = D; if (S.maj) D.pousse();
  } catch (e) { }
}
