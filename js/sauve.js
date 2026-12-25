'use strict';
/* ==========================================================================
   Sauvegarde : sur l'appareil, et dans ton compte quand la page le permet.
   La plus récente gagne. Tout tient dans un seul objet, S.
   ========================================================================== */
const CLE = 'lame-encre-v1';
/* L'iPhone réglé sur « Réduire les animations » : ni secousses ni flashs au départ */
const calme = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;
const neuve = () => ({
  v: 1, maj: 0, cree: Date.now(),
  opt: { musique: .5, effets: .9, sens: 1.28, secousse: calme, eclats: calme, gaucher: false, vib: true, dif: 'murim' },
  rapide: { sceaux: 0, atouts: {}, perso: 'yun', ouverts: ['yun'], nouveaux: [], parties: 0, finies: 0, record: null, salleMax: 0, defi: null, duels: {}, maitres: {}, encours: null },
  histoire: null, fins: [], vus: {}, exploits: {}
});
let S = neuve();
const Sauve = {
  _t: null, distant: null, sale: false, cherche: null,
  /* Les peintures de fin ne voyagent pas : elles se refont au combat suivant */
  texte() { return JSON.stringify(S, (k, v) => k === 'oeuvre' ? undefined : v); },
  entamee(d) { return !!(d && (d.histoire || d.rapide && d.rapide.parties)); },
  fusionne(d) { const n = neuve(); if (!d || typeof d !== 'object' || d.v !== 1) return n; const m = (a, b) => { for (const k in b) if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) m(a[k], b[k]); else if (b[k] !== undefined) a[k] = b[k]; return a; }; return m(n, d); },
  lis() { try { const t = localStorage.getItem(CLE); return t ? JSON.parse(t) : null; } catch (e) { return null; } },
  charge(memoire) { const l = this.lis(), c = [l, memoire].filter(x => x && x.v === 1).sort((a, b) => (b.maj || 0) - (a.maj || 0))[0]; S = this.fusionne(c); this.applique(); },
  applique() { const o = S.opt; Ecran.sens = o.sens; Ecran.secousse = o.secousse; Ecran.eclats = o.eclats; Ecran.gaucher = o.gaucher; Son.vib = o.vib; Son.regle(o.musique, o.effets); },
  ecrit(vite) { S.maj = Date.now(); this.sale = true; clearTimeout(this._t); const f = () => { this.sale = false; this.garde(); if (this.distant) this.distant.pousse(vite); }; if (vite) f(); else this._t = setTimeout(f, 250); },
  garde() { try { localStorage.setItem(CLE, this.texte()); } catch (e) { } },
  code() { return btoa(unescape(encodeURIComponent(this.texte()))); },
  depuisCode(t) { try { const d = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if (d.v !== 1) return false; S = this.fusionne(d); this.applique(); this.ecrit(true); return true; } catch (e) { return false; } },
  efface() { const o = S.opt; S = neuve(); S.opt = o; this.ecrit(true); }
};
for (const t of ['pagehide', 'visibilitychange']) (t === 'pagehide' ? window : document).addEventListener(t, () => { if (t === 'pagehide' || document.hidden) { if (Sauve.sale) Sauve.ecrit(true); else if (Sauve.distant) Sauve.distant.pousse(true); } });

/* Copie dans le compte, quand la page est ouverte dans Claude.
   Deux règles : ne rien envoyer avant d'avoir lu ce qui s'y trouve,
   et ne jamais remplacer une partie entamée sans demander.
     S.miens : dates des derniers envois faits d'ici (« cette copie, c'est la mienne »)
     S.lie   : date du dernier envoi réussi (« ici, rien de neuf depuis ») */
async function relieCompte() {
  if (!window.claude || !window.claude.use) return;
  let fini; Sauve.cherche = new Promise(r => { fini = () => { Sauve.cherche = null; r(); }; });
  try {
    const [db, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !u) return; const id = await u.id(); if (!id) return;
    const doc = db.doc('data/users/' + id + '/partie'); let snap = null;
    for (let i = 0; i < 6; i++) { try { snap = await doc.get(); if (snap && !(snap.metadata && snap.metadata.fromCache)) break; } catch (e) { } snap = null; await new Promise(r => setTimeout(r, 900 * (i + 1))); }
    if (!snap) return;
    const D = {
      occupe: false, attend: false, dernier: 0, minuterie: null,
      /* Une écriture à la fois, au plus toutes les cinq secondes, sauf en fin de combat */
      async pousse(vite) {
        clearTimeout(this.minuterie); if (!S.maj || S.lie === S.maj) return; if (this.occupe) { this.attend = true; return; } const reste = 5000 - (Date.now() - this.dernier); if (!vite && reste > 0) { this.minuterie = setTimeout(() => this.pousse(), reste); return; }
        this.occupe = true; const maj = S.maj; S.miens = [...(S.miens || []).filter(m => m !== maj), maj].slice(-8); Sauve.garde(); try { await doc.set({ maj, json: Sauve.texte() }); S.lie = maj; Sauve.garde(); } catch (e) { } this.dernier = Date.now(); this.occupe = false; if (this.attend) { this.attend = false; this.pousse(); }
      }
    };
    const branche = () => { Sauve.distant = D; D.pousse(); }, d = snap.exists ? snap.data() : null; let n = null; try { n = d && d.json ? JSON.parse(d.json) : null; } catch (e) { }
    if (!n || n.v !== 1 || !Sauve.entamee(n) || d.maj === S.maj || (S.miens || []).includes(d.maj)) return branche();
    const prends = () => { S = Sauve.fusionne(n); S.maj = S.lie = d.maj; S.miens = [d.maj]; Sauve.applique(); Sauve.garde(); Sauve.distant = D; if (Scene.cur === Titre) Titre.menu(); };
    Sauve.quandLibre(() => {
      if (!Sauve.entamee(S) || S.lie === S.maj) return prends();
      Sauve.choix = { prends, garde: branche }; UI.boite(`<h2>Une partie t’attendait</h2><p>Ta sauvegarde vient d’arriver : ${resumePartie(n)}. Ici, tu en as une autre : ${resumePartie(S)}. Une seule peut rester.</p>${btn('partieAncienne', 'Reprendre la sauvegarde', { c: 'grand', s: 'valide' })}${btn('partieNeuve', 'Garder celle d’ici', { c: 'fin', s: 'retour' })}`);
    });
  } catch (e) { } finally { fini(); }
}
/* Attend l'écran-titre avant de toucher à la partie en cours */
Sauve.quandLibre = f => { const ok = () => Scene.cur === Titre && (Sauve.attente || !$('.boite')); if (ok()) return f(); const t = setInterval(() => { if (ok()) { clearInterval(t); f(); } }, 400); };
const resumePartie = n => [n.histoire ? (n.histoire.fini ? 'histoire terminée' : `chapitre ${n.histoire.ch + 1} de l’histoire`) : '', n.rapide && n.rapide.parties ? `${n.rapide.parties} partie${n.rapide.parties > 1 ? 's' : ''} rapide${n.rapide.parties > 1 ? 's' : ''}` : ''].filter(Boolean).join(', ');
/* Au tout premier appui, laisse à la sauvegarde du compte le temps d'arriver */
async function apresSauvegarde(f) {
  if (!Sauve.cherche || Sauve.entamee(S)) return f();
  if (Sauve.attente) return; Sauve.attente = true; const t = setTimeout(() => UI.boite('<h2>Un instant</h2><p>Je cherche ta partie…</p>'), 250); await Promise.race([Sauve.cherche, new Promise(r => setTimeout(r, 5000))]); clearTimeout(t); Sauve.attente = false; UI.ferme(); f();
}
