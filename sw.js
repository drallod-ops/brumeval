/* Le jeu sans réseau : tout est gardé sur le téléphone à la première visite.
   Après une modification, changer VERSION : c'est ce qui signale la nouveauté.
   Elle est téléchargée au lancement suivant, et jouée à celui d'après. */
const VERSION = 'encre-d1b32d7b';
const FICHIERS = [
  './', 'index.html', 'manifest.json', 'css/style.css', 'js/base.js',
  'js/carnet.js', 'js/combat.js', 'js/decors.js', 'js/ecran.js', 'js/encre.js',
  'js/ennemis.js', 'js/figures.js', 'js/histoire.js', 'js/images.js', 'js/lancement.js',
  'js/partie.js', 'js/portraits.js', 'js/rapide.js', 'js/recit.js', 'js/rendu.js',
  'js/sauve.js', 'js/son.js', 'js/techniques.js', 'js/titre.js', 'js/ui.js',
  'polices/interface-gras.woff2', 'polices/interface.woff2', 'polices/pinceau.woff2', 'polices/texte-gras.woff2', 'polices/texte-ital.woff2',
  'polices/texte.woff2', 'polices/trait.woff2', 'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png',
  'icones/icone-masque-512.png', 'images/abbe.webp', 'images/aubergiste.webp', 'images/bourreau.webp', 'images/capitaine.webp',
  'images/cheonma.webp', 'images/encrier.webp', 'images/garde.webp', 'images/gyu.webp', 'images/ho.webp',
  'images/hyeun.webp', 'images/ju.webp', 'images/matriarche.webp', 'images/namgung.webp', 'images/ryeon.webp',
  'images/sanglier.webp', 'images/soha.webp', 'images/yun.webp', 'images/yun_clos.webp', 'images/yun_colere.webp',
  'images/yun_cri.webp', 'images/yun_sourire.webp'
];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('encre-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
