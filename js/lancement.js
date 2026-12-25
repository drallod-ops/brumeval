'use strict';
/* Démarrage : polices, mesures, sauvegarde, puis l'écran-titre. */
(function () {
  const polices = () => Promise.race([Promise.all([['60px Pinceau', '墨剑'], ['24px Trait', 'Lame d’Encre é'], ['16px Texte', 'é'], ['500 16px Interface', 'é'], ['800 16px Interface', 'é']].map(([f, t]) => document.fonts.load(f, t))), new Promise(r => setTimeout(r, 4500))]).catch(() => { });
  const couche = () => innerWidth > innerHeight && innerHeight < 440, enPause = () => { if (Scene.cur && Scene.cur.C && !$('.boite')) UI.act.pause(); };
  const depart = memoire => Promise.all([polices(), Promise.race([Images.attend('yun', 'dur'), new Promise(r => setTimeout(r, 4500))])]).then(() => {
    Ecran.init(); UI.init(); Sauve.charge(memoire && memoire.json ? memoire.json : null); branchDoigt(); Scene.va(Titre); Scene.demarre(); relieCompte(); setTimeout(() => Images.tout(), 600);
    let h = null; window.addEventListener('resize', () => { clearTimeout(h); h = setTimeout(() => { if (Ecran.mesure() && Scene.cur) { if (Scene.cur === Titre) Titre.fond(); else if (Scene.cur.C) Scene.cur.C.redimensionne(); } if (couche()) enPause(); }, 120); });
    /* Un appel, un message, l'appli quittée en plein combat : le jeu t'attend sur Pause */
    document.addEventListener('visibilitychange', () => { if (document.hidden) enPause(); });
    /* La toile réveille le son : l'iPhone l'exige après un premier toucher */
    for (const t of ['touchend', 'pointerup', 'keydown']) document.addEventListener(t, () => Son.reveille(), { passive: true });
    if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window && !window.claude) navigator.serviceWorker.register('sw.js').catch(() => { });
  });
  const chaud = window.claude && window.claude.hot; if (chaud && chaud.snapshot) chaud.snapshot(() => ({ json: S }));
  if (chaud && chaud.ready) chaud.ready(depart); else depart(chaud && chaud.data);
})();
