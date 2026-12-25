/* Le jeu sans réseau : tout est gardé sur le téléphone à la première visite.
   Après une modification, changer VERSION : c'est ce qui signale la nouveauté.
   Elle est téléchargée au lancement suivant, et jouée à celui d'après. */
const VERSION = 'encre-7d8f0595';
const FICHIERS = [
  './', 'index.html', 'manifest.json', 'css/style.css', 'js/base.js',
  'js/carnet.js', 'js/combat.js', 'js/decors.js', 'js/ecran.js', 'js/encre.js',
  'js/ennemis.js', 'js/figures.js', 'js/histoire.js', 'js/images.js', 'js/lancement.js',
  'js/partie.js', 'js/portraits.js', 'js/rapide.js', 'js/recit.js', 'js/rendu.js',
  'js/sauve.js', 'js/son.js', 'js/techniques.js', 'js/titre.js', 'js/ui.js',
  'polices/interface-gras.woff2', 'polices/interface.woff2', 'polices/pinceau.woff2', 'polices/texte-gras.woff2', 'polices/texte-ital.woff2',
  'polices/texte.woff2', 'polices/trait.woff2', 'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png',
  'icones/icone-masque-512.png', 'images/abbe.webp', 'images/abbe_clos.webp', 'images/abbe_sourire.webp', 'images/abbe_surpris.webp',
  'images/aubergiste.webp', 'images/bourreau.webp', 'images/capitaine.webp', 'images/capitaine_clos.webp', 'images/capitaine_colere.webp',
  'images/capitaine_surpris.webp', 'images/capitaine_triste.webp', 'images/cheonma.webp', 'images/cheonma_clos.webp', 'images/cheonma_colere.webp',
  'images/cheonma_rire.webp', 'images/cheonma_surpris.webp', 'images/cheonma_triste.webp', 'images/encrier.webp', 'images/encrier_clos.webp',
  'images/encrier_colere.webp', 'images/encrier_triste.webp', 'images/garde.webp', 'images/garde_clos.webp', 'images/garde_cri.webp',
  'images/gyu.webp', 'images/gyu_clos.webp', 'images/gyu_colere.webp', 'images/gyu_rire.webp', 'images/gyu_surpris.webp',
  'images/gyu_triste.webp', 'images/ho.webp', 'images/ho_clos.webp', 'images/ho_sourire.webp', 'images/ho_surpris.webp',
  'images/ho_triste.webp', 'images/hyeun.webp', 'images/hyeun_colere.webp', 'images/hyeun_sourire.webp', 'images/hyeun_surpris.webp',
  'images/ju.webp', 'images/ju_clos.webp', 'images/ju_colere.webp', 'images/ju_surpris.webp', 'images/ju_triste.webp',
  'images/matriarche.webp', 'images/matriarche_clos.webp', 'images/matriarche_ruse.webp', 'images/matriarche_surpris.webp', 'images/namgung.webp',
  'images/namgung_clos.webp', 'images/namgung_colere.webp', 'images/namgung_sourire.webp', 'images/namgung_surpris.webp', 'images/namgung_triste.webp',
  'images/ryeon.webp', 'images/ryeon_colere.webp', 'images/ryeon_sourire.webp', 'images/ryeon_surpris.webp', 'images/ryeon_triste.webp',
  'images/sanglier.webp', 'images/sanglier_colere.webp', 'images/sanglier_rire.webp', 'images/sanglier_surpris.webp', 'images/sanglier_triste.webp',
  'images/soha.webp', 'images/soha_clos.webp', 'images/soha_colere.webp', 'images/soha_rire.webp', 'images/soha_sourire.webp',
  'images/soha_surpris.webp', 'images/yun.webp', 'images/yun_clos.webp', 'images/yun_colere.webp', 'images/yun_cri.webp',
  'images/yun_sourire.webp', 'images/yun_surpris.webp', 'images/yun_triste.webp'
];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('encre-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
